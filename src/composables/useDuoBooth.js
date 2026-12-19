// ============================================================
// Composable useDuoBooth
// Menangani koneksi Supabase Realtime (Presence + Broadcast),
// signaling WebRTC, dan state hak akses host/guest untuk mode
// "Photobooth Berdua" (/booth/duo/:sessionId).
// ============================================================
import { ref, computed, onUnmounted } from 'vue'
import { getSupabase } from '../services/supabase/client.js'
import { useWebRTC } from './useWebRTC.js'

export function useDuoBooth(sessionId, localStream, displayNameRef, audioStream) {
  const getAudio = () => (audioStream && typeof audioStream === 'object' && 'value' in audioStream)
    ? audioStream.value
    : audioStream
  const getName = () => (displayNameRef && typeof displayNameRef === 'object' && 'value' in displayNameRef)
    ? displayNameRef.value
    : (displayNameRef || '')

  const role = ref(null)                 // 'host' | 'guest'
  const isHost = computed(() => role.value === 'host')
  const channelRef = ref(null)
  const remoteStream = ref(null)
  const connected = ref(false)
  const roomFull = ref(false)
  const error = ref(null)
  const channelStatus = ref('connecting')
  const presenceUsers = ref([])
  // Sesi baru dimulai oleh Host; Guest membuka alur foto setelah event ini.
  const sessionStarted = ref(false)

  // WebRTC (role ref diserahkan agar dinamis)
  const webrtc = useWebRTC(channelRef, localStream, role, audioStream)

  // Sinkronkan remote stream & status koneksi dari WebRTC
  // (watch dilakukan di komponen; di sini kita ekspos ref webrtc)
  const rtc = webrtc

  let channel = null
  let decided = false

  // Handler broadcast generik (didaftarkan komponen)
  const handlers = new Map()

  function on(event, cb) {
    if (!handlers.has(event)) handlers.set(event, [])
    handlers.get(event).push(cb)
  }

  function off(event, cb) {
    if (!handlers.has(event)) return
    const list = handlers.get(event).filter((fn) => fn !== cb)
    handlers.set(event, list)
  }

  function emit(event, payload) {
    const list = handlers.get(event) || []
    list.forEach((cb) => {
      try { cb(payload) } catch (e) { /* ignore */ }
    })
  }

  function broadcast(event, payload) {
    if (!channel) return
    channel.send({ type: 'broadcast', event, payload })
  }

  function evaluatePresence() {
    if (!channel) return
    if (decided) {
      // Update daftar user saja
      const state = channel.presenceState()
      presenceUsers.value = Object.values(state).flat()
      return
    }
    const state = channel.presenceState()
    const users = Object.values(state).flat()
    presenceUsers.value = users

    const hasHost = users.some((u) => u && u.role === 'host')

    if (!hasHost) {
      // Jadikan host
      role.value = 'host'
      decided = true
    } else if (users.length >= 2) {
      // Room penuh
      roomFull.value = true
      decided = true
      return
    } else {
      role.value = 'guest'
      decided = true
    }

    // Daftarkan presence diri setelah peran ditentukan
    channel.track({ role: role.value, name: getName() || (role.value === 'host' ? 'Host' : 'Guest') })
      .then(() => {
        try {
          if (role.value === 'guest') rtc.announceReady()
          else rtc.announceJoin()
        } catch (e) { /* ignore */ }
      })
      .catch(() => {})
  }

  async function join() {
    const supabase = getSupabase()
    if (!supabase) {
      error.value = 'Supabase belum terhubung.'
      return
    }
    if (!sessionId) {
      error.value = 'Session ID tidak valid.'
      return
    }

    channel = supabase.channel(`room:${sessionId}`, {
      config: { presence: { key: (crypto.randomUUID ? crypto.randomUUID() : String(Math.random())) } },
    })
    channelRef.value = channel

    // Presence sync
    channel.on('presence', { event: 'sync' }, () => {
      evaluatePresence()
      // Host: coba kirim offer jika guest sudah ada
      if (role.value === 'host') {
        const state = channel.presenceState()
        const users = Object.values(state).flat()
        if (users.some((u) => u && u.role === 'guest')) {
          try { rtc.makeOffer() } catch (e) { /* ignore */ }
        }
      }
    })

    channel.on('presence', { event: 'join' }, ({ newPresences }) => {
      const joinedGuest = (newPresences || []).some((p) => p && p.role === 'guest')
      if (role.value === 'host' && joinedGuest) {
        try { rtc.makeOffer() } catch (e) { /* ignore */ }
      }
    })

    // Broadcast: signaling WebRTC
    channel.on('broadcast', { event: 'signal' }, ({ payload }) => {
      rtc.handleSignal(payload)
    })

    // Broadcast: event aplikasi (diteruskan ke handler komponen)
    const appEvents = [
      'SESSION_START', 'START_COUNTDOWN', 'SEQUENCE_STOP', 'CAPTURE_FRAME', 'CHANGE_FILTER',
      'CHANGE_FRAME', 'RETAKE', 'EDITOR_SYNC', 'SESSION_END', 'CAMERA_MODE', 'PHOTO',
    ]
    appEvents.forEach((ev) => {
      channel.on('broadcast', { event: ev }, ({ payload }) => {
        emit(ev, payload)
      })
    })

    await new Promise((resolve) => {
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') { channelStatus.value = 'connected'; resolve() }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          channelStatus.value = 'error'
          error.value = 'Gagal terhubung ke room.'
          resolve()
        }
      })
    })

    // Presence sync akan dipicu otomatis; jika tidak, panggil manual
    setTimeout(() => {
      if (!decided) evaluatePresence()
    }, 800)
  }

  function leave() {
    try { rtc.close() } catch (e) { /* ignore */ }
    if (channel) {
      try { channel.unsubscribe() } catch (e) { /* ignore */ }
      channel = null
      channelRef.value = null
    }
    decided = false
    role.value = null
    sessionStarted.value = false
  }

  onUnmounted(() => leave())

  return {
    role,
    isHost,
    channelRef,
    remoteStream: rtc.remoteStream,
    connected: rtc.connected,
    peerFound: rtc.peerFound,
    iceState: rtc.iceState,
    channelStatus,
    sessionStarted,
    roomFull,
    error,
    presenceUsers,
    webrtc: rtc,
    on,
    off,
    broadcast,
    join,
    leave,
  }
}
