<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="goBack" style="margin-bottom:12px;">← Kembali</BrutalButton>

    <div v-if="roomFull" class="squircle-card" style="text-align:center;">
      <h2>Room Sudah Penuh</h2>
      <p>Mode Photobooth Berdua hanya untuk 2 orang (1 Host + 1 Guest).</p>
    </div>

    <template v-else>
      <div class="room-header">
        <h1>Photobooth Berdua 📸</h1>
        <p class="room-meta">
          Sesi: {{ sessionId }} — Kamu: {{ store.displayName || (isHost ? 'Host' : 'Guest') }} ({{ isHost ? 'host' : 'guest' }})
        </p>
      </div>

      <!-- Tombol undang (share link) -->
      <div class="share-row squircle-card" style="margin-bottom:16px;">
        <span class="share-label">Undang teman:</span>
        <button class="brutal-btn" @click="copyLink">{{ copied ? 'Tersalin!' : 'Salin Link Undangan' }}</button>
        <span class="share-url">{{ shareUrl }}</span>
      </div>

      <!-- Voice chat -->
      <div class="voice-row squircle-card" style="margin-bottom:16px;">
        <span class="share-label">Obrolan Suara:</span>
        <BrutalButton @click="toggleMic" :variant="micMuted ? 'secondary' : 'danger'">
          {{ micMuted ? 'Unmute Mikrofon' : 'Mute Mikrofon' }}
        </BrutalButton>
        <span class="share-url">{{ micReady ? (micMuted ? 'Mikrofon dimatikan' : 'Mikrofon aktif') : 'Meminta izin mikrofon...' }}</span>
      </div>

      <!-- Kontrol (hanya host) -->
      <div v-if="isHost" class="squircle-card" style="margin-bottom:16px;">
        <h3>Kontrol Host</h3>

        <div class="layout-options">
          <span>Layout:</span>
          <button
            v-for="opt in layoutOptions"
            :key="opt.value"
            type="button"
            class="layout-btn"
            :class="{ 'layout-btn--active': store.layout === opt.value }"
            @click="store.layout = opt.value"
            :disabled="store.photos.length > 0"
          >
            {{ opt.label }} ({{ opt.count }})
          </button>
        </div>

        <div class="orientation-options">
          <span>Orientasi:</span>
          <button
            type="button"
            class="layout-btn"
            :class="{ 'layout-btn--active': store.orientation === 'vertical' }"
            @click="store.orientation = 'vertical'"
          >
            Vertikal
          </button>
          <button
            type="button"
            class="layout-btn"
            :class="{ 'layout-btn--active': store.orientation === 'horizontal' }"
            @click="store.orientation = 'horizontal'"
          >
            Horizontal
          </button>
        </div>

        <div class="timer-options">
          <span>Timer:</span>
          <button
            v-for="t in [3, 5, 10]"
            :key="t"
            type="button"
            class="timer-btn"
            :class="{ 'timer-btn--active': store.timerSeconds === t }"
            @click="store.timerSeconds = t"
          >
            {{ t }}s
          </button>
        </div>

        <div class="filter-options">
          <span>Filter:</span>
          <select v-model="store.customization.filter" class="brutal-input" style="max-width:220px;">
            <option value="natural">Natural</option>
            <option value="vintage">Vintage</option>
            <option value="grainy">Grainy</option>
            <option value="bw">Hitam Putih</option>
            <option value="soft">Soft Tone</option>
          </select>
        </div>

        <div class="frame-style-options">
          <span>Bingkai:</span>
          <select v-model="store.customization.frameStyle" class="brutal-input" style="max-width:260px;">
            <option value="sharp">Sudut Tegas / Kotak</option>
            <option value="rounded">Sudut Melengkung / Rounded</option>
            <option value="polaroid">Bingkai Polaroid Klasik</option>
            <option value="film">Strip Film Bioskop</option>
            <option value="minimalist">Bingkai Aesthetic Minimalis</option>
          </select>
        </div>

        <div class="frame-presets">
          <span>Warna Frame:</span>
          <button type="button" class="frame-preset" style="background:#FFFFFF;border-color:#1A1A1A" @click="setFrame('#FFFFFF','#1A1A1A')"></button>
          <button type="button" class="frame-preset" style="background:#1A1A1A;border-color:#FFFFFF" @click="setFrame('#1A1A1A','#FFFFFF')"></button>
          <button type="button" class="frame-preset" style="background:#FFD93D;border-color:#1A1A1A" @click="setFrame('#FFD93D','#1A1A1A')"></button>
          <button type="button" class="frame-preset" style="background:#FF6B9D;border-color:#1A1A1A" @click="setFrame('#FF6B9D','#1A1A1A')"></button>
          <button type="button" class="frame-preset" style="background:#4D96FF;border-color:#FFFFFF" @click="setFrame('#4D96FF','#FFFFFF')"></button>
        </div>

        <div class="camera-actions" style="margin-top:12px;">
          <BrutalButton
            @click="startSequence"
            :disabled="cameraBusy || store.photos.length >= requiredCount"
            variant="danger"
          >
            {{ cameraBusy ? 'Memotret...' : (store.photos.length > 0 ? 'Lanjut Foto' : 'Mulai Foto') }}
          </BrutalButton>
          <BrutalButton
            v-if="store.photos.length > 0"
            @click="retake"
            variant="ghost"
          >
            Retake
          </BrutalButton>
          <BrutalButton
            v-if="store.photos.length >= requiredCount"
            @click="endSession"
            variant="secondary"
          >
            Selesai
          </BrutalButton>
          <span class="photo-progress">Foto: {{ store.photos.length }} / {{ requiredCount }}</span>
        </div>
      </div>
      <div v-else class="squircle-card" style="margin-bottom:16px;">
        <p>Menunggu host mengatur & menangkap foto...</p>
        <p class="photo-progress">Foto: {{ store.photos.length }} / {{ requiredCount }}</p>
      </div>

      <!-- Kamera live berdua -->
      <div class="squircle-card camera-card" style="margin-bottom:16px;">
        <div class="camera-grid-live">
          <div class="camera-preview">
            <span class="cam-label">Kamu</span>
            <video ref="videoRef" autoplay playsinline muted class="camera-video"></video>
            <div v-if="countdown > 0" class="countdown-overlay">{{ countdown }}</div>
          </div>
          <div class="camera-preview">
            <span class="cam-label">Partner</span>
            <video ref="remoteVideoRef" autoplay playsinline class="camera-video"></video>
            <div v-if="!connected" class="cam-waiting">Menunggu partner...</div>
          </div>
        </div>
        <p v-if="camera.error" class="error-text">{{ camera.error }}</p>
        <p class="conn-status">
          Channel: {{ channelStatus }} | Peer: {{ peerFound ? 'Found' : 'Searching' }} | ICE: {{ iceState }}
        </p>
        <div class="photo-thumbs">
          <img v-for="(p, i) in store.photos" :key="i" :src="p" alt="foto" />
        </div>
      </div>

      <!-- Editor setelah foto lengkap -->
      <div v-if="store.photos.length >= requiredCount" class="squircle-card" style="margin-top:16px;">
        <h3>Foto lengkap! Editor (kontrol host).</h3>
        <StripEditor />
      </div>
    </template>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SquircleCard from '../../components/ui/SquircleCard.vue'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import { useCamera } from '../../composables/useCamera.js'
import { useDuoBooth } from '../../composables/useDuoBooth.js'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import StripEditor from '../../components/photobooth/StripEditor.vue'
import { updateRoomStatus } from '../../services/supabase/photobooth.repository.js'

const route = useRoute()
const router = useRouter()
const store = usePhotoboothStore()
const camera = useCamera()
const videoRef = camera.videoRef
const remoteVideoRef = ref(null)

const sessionId = route.params.sessionId
const shareUrl = window.location.href

const micStream = ref(null)
const micTrack = ref(null)
const micMuted = ref(false)
const micReady = ref(false)

const duo = useDuoBooth(sessionId, camera.stream, store.displayName, micStream)
const isHost = computed(() => duo.isHost.value)
const connected = duo.connected
const peerFound = duo.peerFound
const iceState = duo.iceState
const channelStatus = duo.channelStatus
const roomFull = duo.roomFull

const cameraBusy = ref(false)
const countdown = ref(0)
const copied = ref(false)

const layoutOptions = [
  { value: 'strip-1x3', label: 'Strip 1x3', count: 3 },
  { value: 'strip-1x4', label: 'Strip 1x4 (klasik)', count: 4 },
  { value: 'grid-2x2', label: 'Grid 2x2', count: 4 },
  { value: 'grid-3x3', label: 'Grid 3x3', count: 9 },
  { value: 'grid-4x4', label: 'Grid 4x4', count: 16 },
]

const requiredCount = computed(() => {
  const opt = layoutOptions.find((o) => o.value === store.layout)
  return opt ? opt.count : 4
})

function countForLayout(layout) {
  const opt = layoutOptions.find((o) => o.value === layout)
  return opt ? opt.count : 4
}

// Sinkronkan role dari composable ke store
watch(duo.role, (r) => {
  if (r && store.role !== r) {
    store.setSession(sessionId, r, store.displayName || (r === 'host' ? 'Host' : 'Guest'))
  }
  if (r === 'guest' && !store.displayName) store.displayName = 'Guest'
})

// Bind remote stream ke elemen video
watch(duo.remoteStream, (stream) => {
  if (remoteVideoRef.value && stream) remoteVideoRef.value.srcObject = stream
})
watch(remoteVideoRef, (el) => {
  if (el && duo.remoteStream.value) el.srcObject = duo.remoteStream.value
})

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)) }

function captureComposite() {
  const localVideo = camera.videoRef.value
  const remoteVideo = remoteVideoRef.value
  if (!localVideo) return null
  const vw = localVideo.videoWidth || 640
  const vh = localVideo.videoHeight || 480
  const canvas = document.createElement('canvas')
  canvas.width = vw * 2
  canvas.height = vh
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.translate(vw, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(localVideo, 0, 0, vw, vh)
  ctx.restore()
  if (remoteVideo && remoteVideo.readyState >= 2) {
    ctx.drawImage(remoteVideo, vw, 0, vw, vh)
  } else {
    ctx.fillStyle = '#cccccc'
    ctx.fillRect(vw, 0, vw, vh)
  }
  return canvas.toDataURL('image/jpeg', 0.92)
}

async function startSequence() {
  if (cameraBusy.value) return
  if (!camera.isActive.value) await camera.start('user')
  cameraBusy.value = true
  try {
    const remaining = requiredCount.value - store.photos.length
    const seconds = store.timerSeconds || 3
    for (let i = 0; i < remaining; i++) {
      duo.broadcast('START_COUNTDOWN', { seconds, pose: store.photos.length + 1 })
      for (let c = seconds; c > 0; c--) {
        countdown.value = c
        await sleep(1000)
      }
      countdown.value = 0
      const dataUrl = captureComposite()
      if (dataUrl) {
        store.addPhoto(dataUrl)
        duo.broadcast('CAPTURE_FRAME', { dataUrl, index: store.photos.length })
      }
      await sleep(700)
      if (store.photos.length >= requiredCount.value) break
    }
  } finally {
    cameraBusy.value = false
    countdown.value = 0
    if (store.photos.length >= requiredCount.value) camera.stop()
  }
}

async function retake() {
  if (!isHost.value) return
  store.removeLastPhoto()
  duo.broadcast('RETAKE', {})
  await camera.start('user')
}

async function endSession() {
  if (!isHost.value) return
  duo.broadcast('SESSION_END', {})
  try { await updateRoomStatus(store.roomCode, 'closed') } catch (e) { /* ignore */ }
}

function setFrame(bg, border) {
  store.customization.background = bg
  store.customization.borderColor = border
  if (isHost.value) duo.broadcast('CHANGE_FRAME', { background: bg, borderColor: border, layout: store.layout, orientation: store.orientation, frameStyle: store.customization.frameStyle })
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch (e) {
    const ta = document.createElement('textarea')
    ta.value = window.location.href
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  }
}

async function toggleMic() {
  if (!micTrack.value) return
  micMuted.value = !micMuted.value
  micTrack.value.enabled = !micMuted.value
}

function goBack() {
  if (micStream.value) micStream.value.getTracks().forEach((t) => t.stop())
  camera.stop()
  duo.leave()
  store.reset()
  router.push('/photobooth')
}

// Guest sync handlers
duo.on('START_COUNTDOWN', async (payload) => {
  if (isHost.value) return
  const seconds = payload?.seconds || store.timerSeconds || 3
  if (cameraBusy.value) return
  cameraBusy.value = true
  try {
    for (let c = seconds; c > 0; c--) {
      countdown.value = c
      await sleep(1000)
    }
    countdown.value = 0
  } finally {
    cameraBusy.value = false
  }
})

duo.on('CAPTURE_FRAME', (payload) => {
  if (isHost.value) return
  if (payload?.dataUrl) store.addPhoto(payload.dataUrl)
})

duo.on('RETAKE', () => {
  if (isHost.value) return
  store.removeLastPhoto()
})

duo.on('CHANGE_FILTER', (payload) => {
  if (isHost.value) return
  if (payload?.filter) store.customization.filter = payload.filter
})

duo.on('CHANGE_FRAME', (payload) => {
  if (isHost.value) return
  if (payload?.layout) store.layout = payload.layout
  if (payload?.orientation) store.orientation = payload.orientation
  if (payload?.background) store.customization.background = payload.background
  if (payload?.borderColor) store.customization.borderColor = payload.borderColor
  if (payload?.frameStyle) store.customization.frameStyle = payload.frameStyle
})

duo.on('EDITOR_SYNC', (payload) => {
  if (isHost.value) return
  if (payload?.customization) store.customization = payload.customization
})

// Host broadcast filter/frame/layout changes
watch(() => store.customization.filter, (v) => {
  if (isHost.value) duo.broadcast('CHANGE_FILTER', { filter: v })
})
watch(() => store.layout, (v) => {
  if (isHost.value) duo.broadcast('CHANGE_FRAME', { layout: v, orientation: store.orientation, frameStyle: store.customization.frameStyle, background: store.customization.background, borderColor: store.customization.borderColor })
})
watch(() => store.orientation, (v) => {
  if (isHost.value) duo.broadcast('CHANGE_FRAME', { layout: store.layout, orientation: v, frameStyle: store.customization.frameStyle, background: store.customization.background, borderColor: store.customization.borderColor })
})
watch(() => store.customization.frameStyle, (v) => {
  if (isHost.value) duo.broadcast('CHANGE_FRAME', { layout: store.layout, orientation: store.orientation, frameStyle: v, background: store.customization.background, borderColor: store.customization.borderColor })
})
watch(() => store.customization, (v) => {
  if (isHost.value) duo.broadcast('EDITOR_SYNC', { customization: JSON.parse(JSON.stringify(v)) })
}, { deep: true })

onMounted(async () => {
  if (!sessionId) {
    router.replace('/photobooth')
    return
  }
  store.setMode('duo')
  await camera.start('user')

  // Voice chat: minta akses mikrofon
  try {
    const ms = await navigator.mediaDevices.getUserMedia({ audio: true })
    micStream.value = ms
    micTrack.value = ms.getAudioTracks()[0] || null
    micReady.value = true
  } catch (e) {
    micReady.value = false
  }

  await duo.join()
})

onUnmounted(() => {
  if (micStream.value) micStream.value.getTracks().forEach((t) => t.stop())
  camera.stop()
  duo.leave()
})
</script>

<style scoped>
.room-header { margin-bottom: var(--space-4); }
.room-meta { opacity: 0.7; }
.share-row, .voice-row { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
.share-label { font-family: var(--font-display); }
.share-url { font-size: 0.8rem; opacity: 0.6; word-break: break-all; }
.layout-options, .timer-options, .filter-options, .frame-presets, .orientation-options, .frame-style-options {
  display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; margin-top: var(--space-3);
}
.layout-btn, .timer-btn {
  padding: 8px 12px; border: 2px solid var(--color-border); border-radius: var(--radius-squircle);
  background-color: #FFFFFF; font-family: var(--font-display); cursor: pointer;
}
.layout-btn--active, .timer-btn--active { background-color: var(--color-yellow); }
.camera-card { text-align: center; }
.camera-grid-live { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); max-width: 900px; margin: 0 auto; }
.camera-preview { position: relative; border: var(--border-width) solid var(--color-border); border-radius: var(--radius-squircle); overflow: hidden; box-shadow: var(--shadow-brutal); aspect-ratio: 4/3; width: 100%; background-color: #d9d3c8; }
.cam-label { position: absolute; top: 8px; left: 8px; z-index: 2; background-color: rgba(0,0,0,0.6); color: #FFFFFF; padding: 4px 8px; border-radius: 8px; font-size: 0.8rem; font-weight: 600; }
.cam-waiting { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #FFFFFF; background-color: rgba(0,0,0,0.4); font-weight: 600; }
.camera-video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
.countdown-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 5rem; font-family: var(--font-display); color: #FFFFFF; text-shadow: 4px 4px 0 var(--color-ink); background-color: rgba(0,0,0,0.35); }
.camera-actions { display: flex; align-items: center; gap: var(--space-4); justify-content: center; margin-top: var(--space-4); flex-wrap: wrap; }
.photo-progress { font-family: var(--font-display); }
.photo-thumbs { display: flex; flex-wrap: wrap; gap: var(--space-2); justify-content: center; margin-top: var(--space-4); }
.photo-thumbs img { width: 60px; height: 60px; object-fit: cover; border: 2px solid var(--color-border); border-radius: 8px; }
.frame-presets { display: flex; gap: var(--space-2); align-items: center; }
.frame-preset { width: 32px; height: 32px; border: 2px solid var(--color-border); border-radius: 8px; cursor: pointer; }
.error-text { color: var(--color-pink); font-weight: 600; }
.conn-status { font-size: 0.75rem; opacity: 0.7; margin-top: var(--space-2); }
.filter-options select, .frame-style-options select { margin-left: var(--space-2); }
@media (max-width: 720px) { .camera-grid-live { grid-template-columns: 1fr; } }
</style>