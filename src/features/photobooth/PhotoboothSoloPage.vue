<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="goBack" style="margin-bottom:12px;">← Kembali</BrutalButton>

    <div class="room-header">
      <h1>Photobooth Sendiri 📸</h1>
      <p class="subtitle">
        Satu klik mengambil semua foto dengan timer 3s atau 5s sebelum tiap jepretan. Atur style, lalu mulai foto.
      </p>
    </div>

    <div class="studio-layout">
      <!-- Card 1: Kamera (mobile paling atas, desktop kanan) -->
      <div class="studio-camera">
        <div class="squircle-card camera-card">
          <h2>Kamera</h2>
          <p class="subtitle">Klik "Buka Kamera" bila kamera belum menyala.</p>
          <div class="camera-preview">
            <video ref="videoRef" autoplay playsinline muted class="camera-video"></video>
            <div v-if="countdown > 0" class="countdown-overlay">{{ countdown }}</div>
            <div v-if="flash" class="flash-overlay"></div>
            <div v-if="!camera.isActive.value" class="cam-waiting">Kamera belum dibuka</div>
          </div>

          <div class="camera-actions">
            <BrutalButton
              @click="cameraBusy ? stopSequence() : captureSequence()"
              :disabled="!cameraBusy && store.photos.length >= requiredCount"
              variant="danger"
            >
              {{ cameraBusy ? 'Hentikan' : (store.photos.length > 0 ? 'Foto Berikutnya' : 'Ambil Foto') }}
            </BrutalButton>
            <BrutalButton
              v-if="!camera.isActive.value || camera.error || cameraError"
              @click="startCamera"
              variant="secondary"
            >
              Buka Kamera
            </BrutalButton>
            <BrutalButton
              v-if="store.photos.length > 0"
              @click="retakeLast"
              variant="ghost"
            >
              Ambil Ulang
            </BrutalButton>
          </div>

          <p v-if="camera.error || cameraError" class="error-text">{{ camera.error || cameraError }}</p>
        </div>
      </div>

      <!-- Card 2 + Card 3 (mobile: bawah kamera) -->
      <div class="studio-side">
        <div class="squircle-card">
          <StudioPreviewCard
            :locked="store.photos.length > 0"
            @change-template="changeTemplate"
          />
        </div>

        <div class="squircle-card">
          <StudioStyleCard :locked="store.photos.length > 0" />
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
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import StudioPreviewCard from '../../components/photobooth/StudioPreviewCard.vue'
import StudioStyleCard from '../../components/photobooth/StudioStyleCard.vue'
import StripEditor from '../../components/photobooth/StripEditor.vue'
import { useCamera } from '../../composables/useCamera.js'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { filterToCss, photoCountForLayout } from '../../utils/photobooth.js'

const router = useRouter()
const store = usePhotoboothStore()
const camera = useCamera()
const videoRef = camera.videoRef

const cameraBusy = ref(false)
const countdown = ref(0)
const flash = ref(false)
const showEditor = ref(false)
const cameraError = ref('')

const requiredCount = computed(() => photoCountForLayout(store.layout))

onMounted(async () => {
  if (!store.customization.templateId) {
    router.replace({ path: '/photobooth/style', query: { mode: 'solo' } })
    return
  }
  store.photos = []
  store.sessionId = null
  store.roomCode = null
  store.role = null
  store.sessionStarted = false
  store.setMode('single')
  await startCamera()
})

onUnmounted(() => {
  camera.stop()
})

async function startCamera() {
  cameraError.value = ''
  await camera.start('user')
  if (camera.error.value) cameraError.value = camera.error.value
}

const stopRequested = ref(false)

// Filter sudah dibakar pada foto pertama, sehingga tidak boleh diterapkan dua kali.
const captureFilter = computed(() => (
  store.customization.filterBaked ? 'none' : filterToCss(store.customization.filter)
))

async function captureSequence() {
  if (cameraBusy.value) return
  if (!camera.isActive.value) await startCamera()
  if (camera.error.value || cameraError.value) return

  cameraBusy.value = true
  stopRequested.value = false
  try {
    // Satu klik mengambil semua slot tersisa. Countdown muncul sebelum tiap jepretan.
    while (store.photos.length < requiredCount.value) {
      const seconds = store.timerSeconds || 0
      for (let i = seconds; i > 0; i--) {
        countdown.value = i
        await new Promise((resolve) => setTimeout(resolve, 1000))
        if (stopRequested.value) break
      }
      if (stopRequested.value) break
      countdown.value = 0

      const dataUrl = camera.capture(captureFilter.value)
      if (!dataUrl) {
        cameraError.value = 'Gagal mengambil gambar. Pastikan kamera sudah menyala.'
        break
      }
      flash.value = true
      store.customization.filterBaked = true
      store.addPhoto(dataUrl)
      await new Promise((resolve) => setTimeout(resolve, 180))
      flash.value = false
    }
    if (store.photos.length >= requiredCount.value) camera.stop()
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
}

async function retakeLast() {
  if (!store.photos.length) return
  stopRequested.value = true
  countdown.value = 0
  flash.value = false
  store.removeLastPhoto()
  store.customization.filterBaked = store.photos.length > 0
  showEditor.value = false
  await startCamera()
}

function changeTemplate() {
  camera.stop()
  router.push({ path: '/photobooth/style', query: { mode: 'solo' } })
}

function goBack() {
  camera.stop()
  store.reset()
  router.push('/')
}
</script>

<style scoped>
.room-header { margin-bottom: var(--space-5); }
.subtitle { opacity: 0.7; font-size: 0.9rem; line-height: 1.5; }
.studio-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 380px);
  gap: var(--space-5);
  align-items: start;
}
.studio-camera { order: 2; display: flex; flex-direction: column; min-width: 0; }
.studio-side { order: 1; display: flex; flex-direction: column; gap: var(--space-5); min-width: 0; }
.camera-card { text-align: center; }
.camera-card h2 { font-family: var(--font-display); margin-bottom: var(--space-2); }
.camera-preview {
  position: relative;
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-squircle);
  overflow: hidden;
  box-shadow: var(--shadow-brutal);
  aspect-ratio: 4 / 3;
  width: 100%;
  background-color: #d9d3c8;
  margin-top: var(--space-3);
}
.camera-video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
.countdown-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4.5rem;
  font-family: var(--font-display);
  color: #FFFFFF;
  text-shadow: 4px 4px 0 var(--color-ink);
  background-color: rgba(0, 0, 0, 0.35);
}
.cam-waiting {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  background-color: rgba(0, 0, 0, 0.45);
  font-weight: 600;
}
.flash-overlay {
  position: absolute;
  inset: 0;
  background-color: #FFFFFF;
  opacity: 0.85;
  pointer-events: none;
}
.camera-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  justify-content: center;
  margin-top: var(--space-4);
  flex-wrap: wrap;
}
.error-text { color: var(--color-pink); font-weight: 600; }
.complete-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-top: var(--space-5);
  flex-wrap: wrap;
}
.complete-bar h2 { font-family: var(--font-display); margin-bottom: 2px; }

@media (max-width: 760px) {
  .studio-layout { grid-template-columns: 1fr; gap: var(--space-4); }
  .studio-camera { order: 1; }
  .studio-side { order: 2; gap: var(--space-4); }
  .camera-card > .subtitle { display: none; }
  .camera-preview { max-height: none; }
  .countdown-overlay { font-size: 3.2rem; text-shadow: 2px 2px 0 var(--color-ink); }
}

@media (max-width: 480px) {
  .camera-card { padding: var(--space-3); }
}
</style>
