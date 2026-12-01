// ============================================================
// Composable WebRTC (peer-to-peer) untuk live preview 2 kamera
// Signaling dilakukan via channel Supabase (broadcast).
// ============================================================
import { ref, onUnmounted } from 'vue'

export function useWebRTC(channelRef, localStream, role, audioStream) {
  const getAudioStream = () => (audioStream && typeof audioStream === 'object' && 'value' in audioStream)
    ? audioStream.value
    : audioStream
  // Dukung ref maupun nilai langsung
  const getChannel = () => (channelRef && typeof channelRef === 'object' && 'value' in channelRef)
    ? channelRef.value
    : channelRef
  const getRole = () => (role && typeof role === 'object' && 'value' in role)
    ? role.value
    : role
  const getStream = () => (localStream && typeof localStream === 'object' && 'value' in localStream)
    ? localStream.value
    : localStream
  const remoteStream = ref(null)
  const connected = ref(false)
  let pc = null
  let offerSent = false
  const iceCandidateQueue = []

  const rtcConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' },
    ],
  }

  function createPeer() {
    pc = new RTCPeerConnection(rtcConfig)

    // Tambahkan track lokal (video)
    const ls = getStream()
    if (ls) {
      ls.getTracks().forEach((track) => {
        pc.addTrack(track, ls)
      })
    }
    // Tambahkan track audio (voice chat) bila ada
    const as = getAudioStream()
    if (as) {
      as.getTracks().forEach((track) => {
        pc.addTrack(track, as)
      })
    }

    // Terima track remote
    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        remoteStream.value = event.streams[0]
        connected.value = true
      }
    }

    // Kirim ICE candidate via signaling
    pc.onicecandidate = (event) => {
      const ch = getChannel()
      if (event.candidate && ch) {
        ch.send({
          type: 'broadcast',
          event: 'signal',
          payload: { kind: 'candidate', candidate: event.candidate, from: getRole() },
        })
      }
    }

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') connected.value = true
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        connected.value = false
      }
    }
  }

  // Host: buat offer saat guest bergabung
  async function makeOffer() {
    if (offerSent) return
    offerSent = true
    if (!pc) createPeer()
    const offer = await pc.createOffer()
    await pc.setLocalDescription(offer)
    getChannel()?.send({
      type: 'broadcast',
      event: 'signal',
      payload: { kind: 'offer', sdp: pc.localDescription, from: getRole() },
    })
  }

  // Guest: terima offer, buat answer
  async function handleOffer(sdp) {
    if (!pc) createPeer()
    await pc.setRemoteDescription(new RTCSessionDescription(sdp))
    // Flush antrian ICE candidate
    while (iceCandidateQueue.length) {
      const c = iceCandidateQueue.shift()
      try { await pc.addIceCandidate(new RTCIceCandidate(c)) } catch (e) { /* ignore */ }
    }
    const answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)
    getChannel()?.send({
      type: 'broadcast',
      event: 'signal',
      payload: { kind: 'answer', sdp: pc.localDescription, from: getRole() },
    })
  }

  async function handleAnswer(sdp) {
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(sdp))
      while (iceCandidateQueue.length) {
        const c = iceCandidateQueue.shift()
        try { await pc.addIceCandidate(new RTCIceCandidate(c)) } catch (e) { /* ignore */ }
      }
    }
  }

  async function handleCandidate(candidate) {
    if (!pc) return
    if (!pc.remoteDescription) {
      iceCandidateQueue.push(candidate)
      return
    }
    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate))
    } catch (e) {
      // Abaikan error ICE minor
    }
  }

  function handleSignal(payload) {
    const r = getRole()
    if (!payload || payload.from === r) return
    switch (payload.kind) {
      case 'joined':
        if (r === 'host') makeOffer()
        break
      case 'guest-ready':
        if (r === 'host') makeOffer()
        break
      case 'offer':
        if (r === 'guest') handleOffer(payload.sdp)
        break
      case 'answer':
        if (r === 'host') handleAnswer(payload.sdp)
        break
      case 'candidate':
        handleCandidate(payload.candidate)
        break
      default:
        break
    }
  }

  function announceJoin() {
    getChannel()?.send({
      type: 'broadcast',
      event: 'signal',
      payload: { kind: 'joined', from: getRole() },
    })
  }

  function announceReady() {
    getChannel()?.send({
      type: 'broadcast',
      event: 'signal',
      payload: { kind: 'guest-ready', from: getRole() },
    })
  }

  function close() {
    if (pc) {
      pc.close()
      pc = null
    }
    offerSent = false
    iceCandidateQueue.length = 0
    remoteStream.value = null
    connected.value = false
  }

  onUnmounted(() => close())

  return { remoteStream, connected, handleSignal, announceJoin, announceReady, makeOffer, close }
}