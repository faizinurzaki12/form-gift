<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="goBack" style="margin-bottom:12px;">← Kembali</BrutalButton>

    <div class="room-header">
      <h1>Photobooth Sendiri 📸</h1>
      <p class="subtitle">Atur style di sebelah kiri, ambil foto di sebelah kanan. Hasil langsung tersimpan.</p>
    </div>

    <div class="studio-layout">
      <!-- Kiri: style & template -->
      <div class="studio-left">
        <div class="squircle-card">
          <TemplateStudioPanel :locked="store.photos.length > 0" />
        </div>
      </div>

      <!-- Kanan: kamera + hasil -->
      <div class="studio-right">
        <div class="squircle-card camera-card">
          <h2>Kamera</h2>
          <p class="subtitle">Klik "Buka Kamera" bila kamera belum menyala.</p>
          <div class="camera-preview">
            <video ref="videoRef" autoplay playsinline muted class="camera-video"></video>
            <div v-if="countdown > 0" class="countdown-overlay">{{ countdown }}</div>
            <div v-if="!camera.isActive.value" class="cam-waiting">Kamera belum dibuka</div>
          </div>

          <div class="camera-actions">
            <BrutalButton
              @click="handleCapture"
              :disabled="cameraBusy || store.photos.length >= requiredCount"
              variant="danger"
            >
              {{ cameraBusy ? 'Memotret...' : (store.photos.length > 0 ? 'Foto Berikutnya' : 'Ambil Foto') }}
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
          <p class="photo-progress">Foto: {{ store.photos.length }} / {{ requiredCount }}</p>
        </div>

        <div class="squircle-card results-card">
          <h2>Hasil Foto</h2>
          <p class="subtitle">Foto tersimpan otomatis mengikuti bingkai template.</p>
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
          <p v-else class="empty-hint">Belum ada foto. Mulai dengan tombol "Ambil Foto".</p>
        </div>

        <div v-if="store.photos.length >= requiredCount" class="squircle-card">
          <h2>Foto lengkap</h2>
          <p class="subtitle">Tambahkan judul atau stiker, lalu unduh PNG atau cetak.</p>
          <BrutalButton @click="showEditor = true" block>Buka Editor &amp; Ekspor</BrutalButton>
        </div>
      </div>
    </div>

    <StripEditor v-if="showEditor" />
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import TemplateStudioPanel from '../../components/photobooth/TemplateStudioPanel.vue'
import StripEditor from '../../components/photobooth/StripEditor.vue'
import { useCamera } from '../../composables/useCamera.js'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { getTemplatePreset, applyTemplatePreset } from '../../data/photoboothTemplates.js'
import { filterToCss, photoCountForLayout } from '../../utils/photobooth.js'

const router = useRouter()
const store = usePhotoboothStore()
const camera = useCamera()
const videoRef = camera.videoRef

const cameraBusy = ref(false)
const countdown = ref(0)
const showEditor = ref(false)
const cameraError = ref('')

const requiredCount = computed(() => photoCountForLayout(store.layout))
const resultStyle = computed(() => ({
  borderColor: store.customization.borderColor,
  borderRadius: store.customization.radius + 'px',
  backgroundColor: store.customization.background,
}))

onMounted(async () => {
  if (!store.customization.templateId) {
    store.reset()
    applyTemplatePreset(store, getTemplatePreset('klasik-sepia'))
  }
  // Bersihkan sisa sesi lain, tapi pertahankan template pilihan.
  store.photos = []
  store.sessionId = null
  store.roomCode = null
  store.role = null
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

async function handleCapture() {
  if (cameraBusy.value) return
  cameraBusy.value = true
  try {
    const t = store.timerSeconds
    if (t > 0) {
      for (let i = t; i > 0; i--) {
        countdown.value = i
        await new Promise((r) => setTimeout(r, 1000))
      }
      countdown.value = 0
    }
    // Filter preset di-bakar ke gambar agar hasil export tidak bergantung CSS.
    const dataUrl = camera.capture(filterToCss(store.customization.filter))
    if (dataUrl) {
      store.customization.filterBaked = true
      store.addPhoto(dataUrl)
    }
    if (store.photos.length >= requiredCount.value) camera.stop()
  } finally {
    cameraBusy.value = false
    countdown.value = 0
  }
}

async function retakeLast() {
  if (!store.photos.length) return
  store.photos.pop()
  store.customization.filterBaked = store.photos.length > 0
  showEditor.value = false
  await startCamera()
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
  grid-template-columns: minmax(300px, 380px) minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}
.studio-left, .studio-right { display: flex; flex-direction: column; gap: var(--space-5); min-width: 0; }
.camera-card h2, .results-card h2 { font-family: var(--font-display); margin-bottom: var(--space-2); }
.camera-card { text-align: center; }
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
.camera-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  justify-content: center;
  margin-top: var(--space-4);
  flex-wrap: wrap;
}
.photo-progress { font-family: var(--font-display); margin-top: var(--space-2); }
.photo-results {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  gap: var(--space-3);
  margin-top: var(--space-3);
}
.result-item {
  margin: 0;
  border-style: solid;
  border-width: 3px;
  padding: 6px;
  text-align: center;
}
.result-item img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
.result-item figcaption { font-family: var(--font-display); font-size: 0.72rem; margin-top: 6px; }
.empty-hint { opacity: 0.7; font-size: 0.85rem; }
.error-text { color: var(--color-pink); font-weight: 600; }

@media (max-width: 960px) {
  .studio-layout { grid-template-columns: 1fr; }
}
</style>
