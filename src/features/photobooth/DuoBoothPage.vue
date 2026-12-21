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
        <p class="subtitle">
          Satu klik mengambil semua foto dengan timer 3s atau 5s sebelum tiap jepretan. Host memilih template; Guest mengikuti.
        </p>
        <p class="room-meta">
          Sesi: {{ sessionId }} — Kamu: {{ store.displayName || (isHost ? 'Host' : 'Guest') }} ({{ isHost ? 'host' : 'guest' }})
        </p>
      </div>

      <div class="squircle-card share-row" style="margin-bottom:16px;">
        <h2>Undang Partner</h2>
        <p class="subtitle">Bagikan link ini. Saat partner membukanya, kamera dan panggilan aktif otomatis.</p>
        <div class="share-actions">
          <button class="brutal-btn" @click="copyLink">{{ copied ? 'Tersalin!' : 'Salin Link Undangan' }}</button>
          <span class="share-url">{{ shareUrl }}</span>
        </div>
      </div>

      <div class="squircle-card status-row" style="margin-bottom:16px;">
        <span class="call-status" :class="{ 'call-status--live': isCallLive }">
          <span v-if="!isCallLive" class="call-pulse"></span>
          {{ callStatusText }}
        </span>
        <span class="conn-status">Channel: {{ channelStatus }} • Peer: {{ peerFound ? 'Found' : 'Searching' }}</span>
      </div>

      <div class="studio-layout">
        <!-- Card 1: Kamera live (mobile paling atas, lebar penuh) -->
        <div class="studio-camera">
          <div class="squircle-card camera-card">
            <h2>Kamera Live</h2>
            <p class="subtitle">Kamera kiri Host, kanan Partner. Mikrofon bisa dimatikan di bawah kamera masing-masing.</p>

            <div class="camera-grid-live">
              <!-- Kiri: Host -->
              <div class="camera-preview" :class="{ 'camera-preview--self': isHost }">
                <span class="cam-label">Host{{ isHost ? ' (Kamu)' : '' }}</span>
                <video
                  v-if="isHost"
                  ref="videoRef"
                  autoplay
                  playsinline
                  muted
                  class="camera-video"
                ></video>
                <video
                  v-else
                  ref="remoteVideoRef"
                  autoplay
                  playsinline
                  class="camera-video"
                ></video>
                <div v-if="countdown > 0 && isHost" class="countdown-overlay">{{ countdown }}</div>
                <div v-if="flash" class="flash-overlay"></div>
                <div v-if="!isHost && !connected" class="cam-waiting">
                  {{ waitingPartner ? 'Mencari host...' : 'Menghubungkan...' }}
                </div>
                <div class="mic-bar">
                  <template v-if="isHost">
                    <span>Mikrofon: {{ micReady ? (micMuted ? 'dimatikan' : 'aktif') : 'menunggu izin' }}</span>
                    <button type="button" class="mic-btn" :disabled="!micReady" @click="toggleMic">
                      {{ micMuted ? 'Unmute' : 'Mute' }}
                    </button>
                  </template>
                  <template v-else>
                    <span>Mikrofon host: {{ connected ? 'tersambung' : 'menunggu' }}</span>
                    <span class="mic-placeholder">—</span>
                  </template>
                </div>
              </div>

              <!-- Kanan: Partner/Guest -->
              <div class="camera-preview" :class="{ 'camera-preview--self': !isHost }">
                <span class="cam-label">Partner{{ !isHost ? ' (Kamu)' : '' }}</span>
                <video
                  v-if="isHost"
                  ref="remoteVideoRef"
                  autoplay
                  playsinline
                  class="camera-video"
                ></video>
                <video
                  v-else
                  ref="videoRef"
                  autoplay
                  playsinline
                  muted
                  class="camera-video"
                ></video>
                <div v-if="countdown > 0 && !isHost" class="countdown-overlay">{{ countdown }}</div>
                <div v-if="flash" class="flash-overlay"></div>
                <div v-if="isHost && !connected" class="cam-waiting">
                  {{ waitingPartner ? 'Mencari partner...' : 'Menghubungkan...' }}
                </div>
                <div class="mic-bar">
                  <template v-if="!isHost">
                    <span>Mikrofon: {{ micReady ? (micMuted ? 'dimatikan' : 'aktif') : 'menunggu izin' }}</span>
                    <button type="button" class="mic-btn" :disabled="!micReady" @click="toggleMic">
                      {{ micMuted ? 'Unmute' : 'Mute' }}
                    </button>
                  </template>
                  <template v-else>
                    <span>Mikrofon partner: {{ connected ? 'tersambung' : 'menunggu' }}</span>
                    <span class="mic-placeholder">—</span>
                  </template>
                </div>
              </div>
            </div>

            <div class="camera-actions">
              <template v-if="isHost">
                <BrutalButton
                  v-if="!sessionStarted"
                  @click="startSession"
                  :disabled="!partnerReady"
                  variant="danger"
                >
                  {{ partnerReady ? 'Mulai Photobooth' : 'Menunggu partner...' }}
                </BrutalButton>
                <template v-else>
                  <BrutalButton
                    @click="cameraBusy ? stopSequence() : captureSequence()"
                    :disabled="!cameraBusy && store.photos.length >= requiredCount"
                    variant="danger"
                  >
                    {{ cameraBusy ? 'Hentikan' : (store.photos.length > 0 ? 'Foto Berikutnya' : 'Ambil Foto') }}
                  </BrutalButton>
                  <BrutalButton
                    v-if="!camera.isActive.value || camera.error"
                    @click="startCamera"
                    variant="secondary"
                  >
                    Buka Kamera
                  </BrutalButton>
                  <BrutalButton
                    v-if="store.photos.length > 0"
                    @click="retake"
                    variant="ghost"
                  >
                    Ambil Ulang
                  </BrutalButton>
                  <BrutalButton
                    v-if="store.photos.length >= requiredCount"
                    @click="endSession"
                    variant="secondary"
                  >
                    Selesai
                  </BrutalButton>
                </template>
              </template>
              <p v-else class="guest-note">
                {{ sessionStarted ? 'Sesi berjalan. Ikuti countdown dan biarkan kamera menyala.' : 'Menunggu Host memulai sesi.' }}
              </p>
            </div>
            <p v-if="isHost && !partnerReady && !sessionStarted" class="hint">Bagikan link undangan. Sesi bisa dimulai setelah partner bergabung.</p>

            <div class="slot-strip">
              <span
                v-for="slot in slotLabels"
                :key="slot.index"
                class="slot-chip"
                :class="{ 'slot-chip--active': slot.active, 'slot-chip--done': slot.index <= store.photos.length }"
              >
                {{ slot.index }} · {{ slot.label }}
              </span>
            </div>

            <p v-if="camera.error || captureError" class="error-text">{{ camera.error || captureError }}</p>
          </div>
        </div>

        <!-- Card 2 + Card 3 -->
        <div class="studio-side">
          <div class="squircle-card">
            <StudioPreviewCard
              :locked="store.photos.length > 0"
              :readonly="!isHost"
              @change-template="changeTemplate"
            />
          </div>

          <div class="squircle-card">
            <StudioStyleCard
              :locked="store.photos.length > 0"
              :readonly="!isHost"
              :show-camera-mode="true"
              :session-started="sessionStarted"
            />
          </div>
        </div>
      </div>

      <div v-if="store.photos.length >= requiredCount" class="squircle-card complete-bar">
        <div>
          <h2>Foto lengkap</h2>
          <p class="subtitle">Semua foto sudah masuk frame. Tambahkan judul atau stiker, lalu ekspor.</p>
        </div>
        <BrutalButton @click="showEditor = true">Buka Editor &amp; Ekspor</BrutalButton>
      </div>

      <StripEditor v-if="showEditor" />
    </template>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import StudioPreviewCard from '../../components/photobooth/StudioPreviewCard.vue'
import StudioStyleCard from '../../components/photobooth/StudioStyleCard.vue'
import StripEditor from '../../components/photobooth/StripEditor.vue'
import { useCamera } from '../../composables/useCamera.js'
import { useDuoBooth } from '../../composables/useDuoBooth.js'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { updateRoomStatus } from '../../services/supabase/photobooth.repository.js'
import { getTemplatePreset, applyTemplatePreset } from '../../data/photoboothTemplates.js'
import { filterToCss, photoCountForLayout } from '../../utils/photobooth.js'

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
const channelStatus = duo.channelStatus
const sessionStarted = duo.sessionStarted
const roomFull = duo.roomFull
const presenceUsers = duo.presenceUsers

const cameraBusy = ref(false)
const countdown = ref(0)
const flash = ref(false)
const stopRequested = ref(false)
const captureError = ref('')
const copied = ref(false)
const showEditor = ref(false)

const requiredCount = computed(() => photoCountForLayout(store.layout))

const partnerReady = computed(() => (
  presenceUsers.value.length >= 2 || peerFound.value || connected.value
))
const waitingPartner = computed(() => isHost.value && !partnerReady.value && !sessionStarted.value)
const isCallLive = computed(() => connected.value && partnerReady.value)

const callStatusText = computed(() => {
  if (channelStatus.value === 'error') return 'Gagal terhubung ke room.'
  if (waitingPartner.value) return 'Mencari partner…'
  if (!partnerReady.value) return 'Menunggu partner membuka link…'
  if (!connected.value) return 'Menghubungkan panggilan…'
  return micReady.value
    ? (micMuted.value ? 'Panggilan tersambung • mikrofon dimatikan' : 'Panggilan tersambung • mikrofon aktif')
    : 'Panggilan tersambung • mikrofon tidak tersedia'
})

const captureFilter = computed(() => (
  store.customization.filterBaked ? 'none' : filterToCss(store.customization.filter)
))

const slotLabels = computed(() => Array.from({ length: requiredCount.value }, (_, index) => {
  const mode = store.cameraMode
  let label = 'Bareng'
  if (mode === 'host') label = 'Host'
  else if (mode === 'guest') label = 'Guest'
  else if (mode === 'alternate') label = index % 2 === 0 ? 'Host' : 'Guest'
  return {
    index: index + 1,
    label,
    active: index === store.photos.length && countdown.value > 0,
  }
}))

watch(duo.role, (r) => {
  if (r && store.role !== r) {
    const wasStarted = store.sessionStarted
    store.setSession(sessionId, r, store.displayName || (r === 'host' ? 'Host' : 'Guest'))
    store.sessionStarted = wasStarted
  }
  if (r === 'guest' && !store.displayName) store.displayName = 'Guest'
  if (r === 'host' && store.sessionStarted && !sessionStarted.value) {
    sessionStarted.value = true
    setTimeout(() => duo.broadcast('SESSION_START', currentConfig()), 50)
  }
})

watch(duo.remoteStream, (stream) => {
  if (remoteVideoRef.value && stream) remoteVideoRef.value.srcObject = stream
})
watch(remoteVideoRef, (el) => {
  if (el && duo.remoteStream.value) el.srcObject = duo.remoteStream.value
})

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)) }

function captureComposite(poseIndex = store.photos.length) {
  const localVideo = camera.videoRef.value
  if (!localVideo) return null
  const sourceWidth = localVideo.videoWidth || 1280
  const sourceHeight = localVideo.videoHeight || 720
  const scale = Math.min(1, 1280 / sourceWidth)
  const width = Math.round(sourceWidth * scale)
  const height = Math.round(sourceHeight * scale)

  const mode = store.cameraMode
  const showHost = mode === 'together' || mode === 'host' || (mode === 'alternate' && poseIndex % 2 === 0)
  const showGuest = mode === 'together' || mode === 'guest' || (mode === 'alternate' && poseIndex % 2 === 1)
  const slots = [showHost, showGuest].filter(Boolean)
  if (!slots.length) slots.push(true)

  const canvas = document.createElement('canvas')
  canvas.width = width * slots.length
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.filter = captureFilter.value

  let x = 0
  if (showHost) {
    ctx.save()
    ctx.translate(x + width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(localVideo, 0, 0, width, height)
    ctx.restore()
    x += width
  }
  if (showGuest) {
    const remoteVideo = remoteVideoRef.value
    if (remoteVideo && remoteVideo.readyState >= 2) {
      ctx.drawImage(remoteVideo, x, 0, width, height)
    } else {
      ctx.fillStyle = '#cccccc'
      ctx.fillRect(x, 0, width, height)
    }
  }
  return canvas.toDataURL('image/jpeg', 0.95)
}

function currentConfig() {
  return {
    layout: store.layout,
    orientation: store.orientation,
    timerSeconds: store.timerSeconds,
    cameraMode: store.cameraMode,
    customization: JSON.parse(JSON.stringify(store.customization)),
  }
}

async function startSession() {
  if (!isHost.value || !partnerReady.value || sessionStarted.value) return
  sessionStarted.value = true
  store.sessionStarted = true
  captureError.value = ''
  duo.broadcast('SESSION_START', currentConfig())
  // Beri jeda agar Guest menerima konfigurasi sebelum countdown pertama.
  await sleep(50)
  await captureSequence()
}

// Satu klik mengambil semua slot tersisa. Countdown muncul sebelum tiap jepretan.
async function captureSequence() {
  if (!isHost.value || !sessionStarted.value || cameraBusy.value) return
  if (!camera.isActive.value) await startCamera()
  cameraBusy.value = true
  stopRequested.value = false
  captureError.value = ''
  try {
    const total = requiredCount.value
    while (store.photos.length < total) {
      const pose = store.photos.length + 1
      const seconds = store.timerSeconds || 0
      duo.broadcast('START_COUNTDOWN', { seconds, pose, cameraMode: store.cameraMode })
      for (let c = seconds; c > 0; c--) {
        countdown.value = c
        await sleep(1000)
        if (stopRequested.value) break
      }
      if (stopRequested.value) break
      countdown.value = 0

      const dataUrl = captureComposite(pose - 1)
      if (!dataUrl) {
        captureError.value = 'Gagal mengambil gambar. Pastikan kamera sudah menyala.'
        break
      }
      flash.value = true
      store.customization.filterBaked = true
      store.addPhoto(dataUrl)
      duo.broadcast('CAPTURE_FRAME', { dataUrl, index: store.photos.length })
      await sleep(180)
      flash.value = false
    }
    if (store.photos.length >= total) camera.stop()
  } finally {
    cameraBusy.value = false
    stopRequested.value = false
    countdown.value = 0
  }
}

function stopSequence() {
  stopRequested.value = true
  countdown.value = 0
  flash.value = false
  duo.broadcast('SEQUENCE_STOP', {})
}

async function startCamera() {
  await camera.start('user')
}

async function retake() {
  if (!isHost.value) return
  stopRequested.value = true
  countdown.value = 0
  flash.value = false
  store.removeLastPhoto()
  store.customization.filterBaked = store.photos.length > 0
  showEditor.value = false
  captureError.value = ''
  duo.broadcast('RETAKE', {})
  await startCamera()
}

async function endSession() {
  if (!isHost.value) return
  stopRequested.value = true
  duo.broadcast('SEQUENCE_STOP', {})
  duo.broadcast('SESSION_END', {})
  sessionStarted.value = false
  store.sessionStarted = false
  cameraBusy.value = false
  countdown.value = 0
  try { await updateRoomStatus(store.roomCode, 'closed') } catch (e) { /* ignore */ }
}

function changeTemplate() {
  if (!isHost.value || store.photos.length > 0) return
  router.push({ path: '/photobooth/style', query: { mode: 'duo', sessionId } })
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

duo.on('SESSION_START', (payload) => {
  if (isHost.value) return
  if (payload?.layout) store.layout = payload.layout
  if (payload?.orientation) store.orientation = payload.orientation
  if (typeof payload?.timerSeconds === 'number') store.timerSeconds = payload.timerSeconds
  if (payload?.cameraMode) store.cameraMode = payload.cameraMode
  if (payload?.customization) store.customization = payload.customization
  sessionStarted.value = true
  store.sessionStarted = true
})

duo.on('CAMERA_MODE', (payload) => {
  if (isHost.value) return
  if (payload?.mode) store.cameraMode = payload.mode
})

let guestSequenceStopped = false

duo.on('START_COUNTDOWN', async (payload) => {
  if (isHost.value) return
  const seconds = payload?.seconds || store.timerSeconds || 0
  if (cameraBusy.value) return
  guestSequenceStopped = false
  cameraBusy.value = true
  try {
    for (let c = seconds; c > 0; c--) {
      countdown.value = c
      await sleep(1000)
      if (guestSequenceStopped) break
    }
    countdown.value = 0
  } finally {
    cameraBusy.value = false
    guestSequenceStopped = false
  }
})

duo.on('SEQUENCE_STOP', () => {
  if (isHost.value) return
  guestSequenceStopped = true
  countdown.value = 0
})

duo.on('CAPTURE_FRAME', (payload) => {
  if (isHost.value) return
  if (payload?.dataUrl) {
    store.customization.filterBaked = true
    store.addPhoto(payload.dataUrl)
  }
})

duo.on('RETAKE', () => {
  if (isHost.value) return
  store.removeLastPhoto()
  store.customization.filterBaked = store.photos.length > 0
})

duo.on('SESSION_END', () => {
  if (isHost.value) return
  guestSequenceStopped = true
  cameraBusy.value = false
  sessionStarted.value = false
  store.sessionStarted = false
  showEditor.value = false
  countdown.value = 0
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

watch(() => store.customization.filter, (v) => {
  if (isHost.value) duo.broadcast('CHANGE_FILTER', { filter: v })
})
watch(() => store.cameraMode, (v) => {
  if (isHost.value) duo.broadcast('CAMERA_MODE', { mode: v })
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
  if (!store.customization.templateId) applyTemplatePreset(store, getTemplatePreset('klasik-sepia'))
  store.setMode('duo')
  await startCamera()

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
.room-header { margin-bottom: var(--space-5); }
.room-meta { opacity: 0.7; font-size: 0.85rem; margin-top: 6px; }
.subtitle { opacity: 0.7; font-size: 0.9rem; line-height: 1.5; }
.share-row h2, .status-row, .camera-card h2 { font-family: var(--font-display); }
.share-actions { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; margin-top: var(--space-2); }
.share-url { font-size: 0.8rem; opacity: 0.6; word-break: break-all; }
.status-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
.call-status { display: inline-flex; align-items: center; gap: 8px; font-size: 0.9rem; }
.call-status--live { color: #2E7D32; }
.call-pulse {
  width: 10px; height: 10px; border-radius: 50%;
  background-color: #FF6B9D; animation: pulse 1.4s infinite;
}
@keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(1.4); } }
.conn-status { font-size: 0.75rem; opacity: 0.7; }

.studio-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 380px);
  gap: var(--space-5);
  align-items: start;
}
.studio-camera { order: 2; display: flex; flex-direction: column; min-width: 0; }
.studio-side { order: 1; display: flex; flex-direction: column; gap: var(--space-5); min-width: 0; }
.camera-actions { display: flex; gap: var(--space-3); flex-wrap: wrap; justify-content: center; margin-top: var(--space-4); }
.hint { font-size: 0.78rem; opacity: 0.7; margin-top: 6px; text-align: center; }
.guest-note { font-size: 0.9rem; opacity: 0.8; font-family: var(--font-display); }

.camera-card h2 { margin-bottom: var(--space-2); }
.camera-grid-live { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); margin-top: var(--space-3); }
.camera-preview {
  position: relative;
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-squircle);
  overflow: hidden;
  box-shadow: var(--shadow-brutal);
  aspect-ratio: 4 / 3;
  width: 100%;
  background-color: #d9d3c8;
}
.cam-label {
  position: absolute; top: 8px; left: 8px; z-index: 2;
  background-color: rgba(0, 0, 0, 0.6); color: #FFFFFF;
  padding: 4px 8px; border-radius: 8px; font-size: 0.75rem;
}
.camera-video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
.cam-waiting {
  position: absolute; inset: 0 0 var(--space-6) 0;
  display: flex; align-items: center; justify-content: center;
  color: #FFFFFF; background-color: rgba(0, 0, 0, 0.45); font-weight: 600;
  font-size: 0.8rem;
}
.flash-overlay {
  position: absolute;
  inset: 0 0 var(--space-6) 0;
  background-color: #FFFFFF;
  opacity: 0.85;
  pointer-events: none;
}
.countdown-overlay {
  position: absolute; inset: 0 0 var(--space-6) 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 4rem; font-family: var(--font-display); color: #FFFFFF;
  text-shadow: 4px 4px 0 var(--color-ink); background-color: rgba(0, 0, 0, 0.35);
}
.mic-bar {
  position: absolute; left: 0; right: 0; bottom: 0;
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 6px 8px; background-color: rgba(255, 255, 255, 0.92);
  font-size: 0.72rem;
}
.mic-bar > span:first-child { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mic-btn {
  padding: 4px 10px;
  border: 2px solid var(--color-border);
  border-radius: 8px;
  background-color: var(--color-yellow);
  font-family: var(--font-display);
  font-size: 0.72rem;
  cursor: pointer;
  flex: 0 0 auto;
}
.mic-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.mic-placeholder { opacity: 0.5; }

.slot-strip { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: var(--space-3); }
.slot-chip {
  padding: 6px 10px; border: 2px solid var(--color-border); border-radius: 999px;
  background-color: #FFFFFF; font-size: 0.75rem; font-family: var(--font-display);
}
.slot-chip--done { background-color: var(--color-green); }
.slot-chip--active { background-color: var(--color-yellow); animation: pulse 1s infinite; }
.error-text { color: var(--color-pink); font-weight: 600; }
.complete-bar {
  display: flex; align-items: center; justify-content: space-between;
  gap: var(--space-4); margin-top: var(--space-5); flex-wrap: wrap;
}
.complete-bar h2 { font-family: var(--font-display); margin-bottom: 2px; }

@media (max-width: 760px) {
  .studio-layout { grid-template-columns: 1fr; gap: var(--space-4); }
  .studio-camera { order: 1; }
  .studio-side { order: 2; gap: var(--space-4); }
  .camera-card > .subtitle { display: none; }
  .camera-grid-live { gap: 8px; }
  .camera-preview { max-height: none; }
  .cam-label { top: 6px; left: 6px; padding: 3px 6px; font-size: 0.68rem; }
  .mic-bar { padding: 4px 6px; font-size: 0.65rem; }
  .mic-btn { padding: 3px 8px; font-size: 0.65rem; }
  .countdown-overlay { font-size: 2.6rem; text-shadow: 2px 2px 0 var(--color-ink); }
  .slot-chip { padding: 5px 8px; font-size: 0.7rem; }
  .camera-actions { gap: var(--space-2); }
}

@media (max-width: 480px) {
  .camera-card { padding: var(--space-3); }
  .camera-grid-live { gap: 6px; }
  .cam-label { font-size: 0.62rem; }
  .mic-bar { font-size: 0.58rem; }
}
</style>
