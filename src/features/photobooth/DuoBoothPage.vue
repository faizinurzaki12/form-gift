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
          Host memilih style di kiri, kamera live di kanan. Partner bergabung lewat link undangan.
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
        <!-- Kiri: style & kontrol host -->
        <div class="studio-left">
          <div class="squircle-card">
            <TemplateStudioPanel
              :locked="sessionStarted || store.photos.length > 0"
              :readonly="!isHost"
            />
          </div>

          <div v-if="isHost" class="squircle-card host-card">
            <h2>Kontrol Sesi</h2>
            <p class="subtitle">Sesi dimulai setelah partner bergabung.</p>

            <label class="field">
              <span>Posisi Kamera</span>
              <select v-model="store.cameraMode" class="brutal-input">
                <option value="together">Bareng (2 kamera)</option>
                <option value="host">Host saja</option>
                <option value="guest">Guest saja</option>
                <option value="alternate">Bergantian per slot</option>
              </select>
            </label>

            <div class="camera-actions">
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
                  @click="startSequence"
                  :disabled="cameraBusy || store.photos.length >= requiredCount"
                  variant="danger"
                >
                  {{ cameraBusy ? 'Memotret...' : (store.photos.length > 0 ? 'Foto Berikutnya' : 'Ambil Foto') }}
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
            </div>
            <p class="photo-progress">Foto: {{ store.photos.length }} / {{ requiredCount }}</p>
            <p v-if="!partnerReady" class="hint">Bagikan link undangan. Sesi bisa dimulai setelah partner bergabung.</p>
          </div>

          <div v-else class="squircle-card">
            <h2>Menunggu Host</h2>
            <p class="subtitle">
              {{ sessionStarted ? 'Host sudah memulai sesi. Ikuti countdown dan biarkan kamera menyala.' : 'Host belum memulai sesi. Kamera dan mikrofonmu sudah aktif.' }}
            </p>
            <p class="photo-progress">Foto: {{ store.photos.length }} / {{ requiredCount }}</p>
          </div>
        </div>

        <!-- Kanan: kamera live + hasil -->
        <div class="studio-right">
          <div class="squircle-card camera-card">
            <h2>Kamera Live</h2>
            <p class="subtitle">Mikrofon bisa dimatikan masing-masing di bawah kamera.</p>

            <div class="camera-grid-live">
              <div class="camera-preview">
                <span class="cam-label">Kamu ({{ isHost ? 'Host' : 'Guest' }})</span>
                <video ref="videoRef" autoplay playsinline muted class="camera-video"></video>
                <div v-if="countdown > 0" class="countdown-overlay">{{ countdown }}</div>
                <div class="mic-bar">
                  <span>
                    Mikrofon kamu:
                    {{ micReady ? (micMuted ? 'dimatikan' : 'aktif') : 'menunggu izin' }}
                  </span>
                  <button
                    type="button"
                    class="mic-btn"
                    :disabled="!micReady"
                    @click="toggleMic"
                  >
                    {{ micMuted ? 'Unmute' : 'Mute' }}
                  </button>
                </div>
              </div>

              <div class="camera-preview">
                <span class="cam-label">Partner ({{ isHost ? 'Guest' : 'Host' }})</span>
                <video ref="remoteVideoRef" autoplay playsinline class="camera-video"></video>
                <div v-if="!connected" class="cam-waiting">
                  {{ waitingPartner ? 'Mencari partner...' : 'Menghubungkan...' }}
                </div>
                <div class="mic-bar">
                  <span>Mikrofon partner: {{ connected ? 'tersambung' : 'menunggu' }}</span>
                  <span class="mic-placeholder">—</span>
                </div>
              </div>
            </div>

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

            <p v-if="camera.error" class="error-text">{{ camera.error }}</p>
            <div v-if="store.photos.length" class="photo-results">
              <figure
                v-for="(photo, i) in store.photos"
                :key="i"
                class="result-item"
                :style="resultStyle"
              >
                <img :src="photo" alt="Foto hasil" />
                <figcaption>Foto {{ i + 1 }}</figcaption>
              </figure>
            </div>
          </div>

          <div v-if="store.photos.length >= requiredCount" class="squircle-card">
            <h2>Hasil Foto</h2>
            <p class="subtitle">Host bisa menambahkan judul/stiker, lalu mengunduh atau mencetak.</p>
            <StripEditor />
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import TemplateStudioPanel from '../../components/photobooth/TemplateStudioPanel.vue'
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
const copied = ref(false)

const requiredCount = computed(() => photoCountForLayout(store.layout))
const resultStyle = computed(() => ({
  borderColor: store.customization.borderColor,
  borderRadius: store.customization.radius + 'px',
  backgroundColor: store.customization.background,
}))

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
    store.setSession(sessionId, r, store.displayName || (r === 'host' ? 'Host' : 'Guest'))
  }
  if (r === 'guest' && !store.displayName) store.displayName = 'Guest'
})

watch(duo.remoteStream, (stream) => {
  if (remoteVideoRef.value && stream) remoteVideoRef.value.srcObject = stream
})
watch(remoteVideoRef, (el) => {
  if (el && duo.remoteStream.value) el.srcObject = duo.remoteStream.value
})

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)) }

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

function startSession() {
  if (!isHost.value || !partnerReady.value || sessionStarted.value) return
  sessionStarted.value = true
  duo.broadcast('SESSION_START', currentConfig())
}

async function startSequence() {
  if (!isHost.value || !sessionStarted.value || cameraBusy.value) return
  if (!camera.isActive.value) await camera.start('user')
  cameraBusy.value = true
  try {
    const remaining = requiredCount.value - store.photos.length
    const seconds = store.timerSeconds || 0
    for (let i = 0; i < remaining; i++) {
      const pose = store.photos.length + 1
      duo.broadcast('START_COUNTDOWN', { seconds, pose, cameraMode: store.cameraMode })
      for (let c = seconds; c > 0; c--) {
        countdown.value = c
        await sleep(1000)
      }
      countdown.value = 0
      const dataUrl = captureComposite(pose - 1)
      if (dataUrl) {
        store.customization.filterBaked = true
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
  store.customization.filterBaked = store.photos.length > 0
  duo.broadcast('RETAKE', {})
  await camera.start('user')
}

async function endSession() {
  if (!isHost.value) return
  duo.broadcast('SESSION_END', {})
  try { await updateRoomStatus(store.roomCode, 'closed') } catch (e) { /* ignore */ }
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
})

duo.on('CAMERA_MODE', (payload) => {
  if (isHost.value) return
  if (payload?.mode) store.cameraMode = payload.mode
})

duo.on('START_COUNTDOWN', async (payload) => {
  if (isHost.value) return
  const seconds = payload?.seconds || store.timerSeconds || 0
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
  await camera.start('user')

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
.share-row h2, .status-row, .host-card h2, .camera-card h2 { font-family: var(--font-display); }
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
  grid-template-columns: minmax(300px, 380px) minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}
.studio-left, .studio-right { display: flex; flex-direction: column; gap: var(--space-5); min-width: 0; }
.host-card h2 { margin-bottom: var(--space-2); }
.field { display: flex; flex-direction: column; gap: 6px; margin-top: var(--space-3); }
.field span { font-family: var(--font-display); font-size: 0.85rem; }
.camera-actions { display: flex; gap: var(--space-3); flex-wrap: wrap; margin-top: var(--space-4); }
.photo-progress { font-family: var(--font-display); margin-top: var(--space-3); }
.hint { font-size: 0.78rem; opacity: 0.7; margin-top: 6px; }

.camera-card h2 { margin-bottom: var(--space-2); }
.camera-grid-live { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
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
.mic-btn {
  padding: 4px 10px;
  border: 2px solid var(--color-border);
  border-radius: 8px;
  background-color: var(--color-yellow);
  font-family: var(--font-display);
  font-size: 0.72rem;
  cursor: pointer;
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
.photo-results {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: var(--space-2); margin-top: var(--space-3);
}
.result-item { margin: 0; border-style: solid; border-width: 3px; padding: 5px; text-align: center; }
.result-item img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
.result-item figcaption { font-family: var(--font-display); font-size: 0.68rem; margin-top: 4px; }

@media (max-width: 960px) {
  .studio-layout { grid-template-columns: 1fr; }
  .camera-grid-live { grid-template-columns: 1fr; }
}
</style>
