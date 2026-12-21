<template>
  <div class="style-card">
    <div class="style-card__head">
      <h2>Edit Style</h2>
      <p class="subtitle">Atur orientasi, timer, filter, dan warna bingkai. Hasil pratinjau menyesuaikan otomatis.</p>
    </div>

    <template v-if="!readonly">
      <label v-if="showCameraMode" class="field">
        <span>Posisi Kamera</span>
        <select v-model="store.cameraMode" class="brutal-input" :disabled="sessionStarted">
          <option value="together">Bareng (2 kamera)</option>
          <option value="host">Host saja</option>
          <option value="guest">Guest saja</option>
          <option value="alternate">Bergantian per slot</option>
        </select>
      </label>

      <h3 class="section-title">Orientasi Template</h3>
      <div class="option-row">
        <button
          v-for="option in orientationOptions"
          :key="option.value"
          type="button"
          class="option-btn"
          :class="{ 'option-btn--active': store.orientation === option.value }"
          :disabled="locked"
          @click="store.orientation = option.value"
        >
          {{ option.label }}
        </button>
      </div>

      <h3 class="section-title">Timer</h3>
      <div class="option-row">
        <button
          v-for="t in [3, 5]"
          :key="t"
          type="button"
          class="option-btn"
          :class="{ 'option-btn--active': store.timerSeconds === t }"
          :disabled="locked"
          @click="store.timerSeconds = t"
        >
          {{ t }} detik
        </button>
      </div>

      <h3 class="section-title">Filter &amp; Bingkai</h3>
      <label class="field">
        <span>Filter foto</span>
        <select v-model="store.customization.filter" class="brutal-input" :disabled="locked">
          <option value="natural">Natural</option>
          <option value="vintage">Vintage</option>
          <option value="grainy">Grainy</option>
          <option value="bw">Hitam Putih</option>
          <option value="soft">Soft Tone</option>
        </select>
      </label>
      <label class="field">
        <span>Bingkai foto</span>
        <select v-model="store.customization.frameStyle" class="brutal-input" :disabled="locked">
          <option value="sharp">Sudut Tegas / Kotak</option>
          <option value="rounded">Sudut Melengkung</option>
          <option value="polaroid">Polaroid Klasik</option>
          <option value="film">Strip Film</option>
          <option value="minimalist">Minimalis</option>
        </select>
      </label>

      <h3 class="section-title">Warna Template</h3>
      <div class="color-row">
        <label>
          <span>Latar</span>
          <input type="color" v-model="store.customization.background" :disabled="locked" />
        </label>
        <label>
          <span>Bingkai</span>
          <input type="color" v-model="store.customization.borderColor" :disabled="locked" />
        </label>
      </div>
      <div class="color-row color-row--chips">
        <button
          v-for="frame in frameColors"
          :key="frame.bg"
          type="button"
          class="color-chip"
          :style="{ backgroundColor: frame.bg, borderColor: frame.border }"
          :disabled="locked"
          :title="frame.name"
          @click="setFrame(frame.bg, frame.border)"
        ></button>
      </div>
      <p v-if="locked" class="hint">Pengaturan dikunci setelah foto pertama diambil.</p>
    </template>

    <div v-else class="guest-summary">
      <p><strong>Template:</strong> {{ store.customization.templateName || 'GiftBooth' }}</p>
      <p><strong>Filter:</strong> {{ store.customization.filter }} • <strong>Timer:</strong> {{ store.timerSeconds }} detik</p>
      <p v-if="showCameraMode"><strong>Posisi kamera:</strong> {{ cameraModeLabel }}</p>
      <p class="hint">{{ sessionStarted ? 'Host sudah memulai sesi. Ikuti countdown dan biarkan kamera menyala.' : 'Host belum memulai sesi. Kamera dan mikrofonmu sudah aktif.' }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'

const props = defineProps({
  locked: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  showCameraMode: { type: Boolean, default: false },
  sessionStarted: { type: Boolean, default: false },
})

const store = usePhotoboothStore()
const orientationOptions = [
  { value: 'vertical', label: 'Vertikal' },
  { value: 'horizontal', label: 'Horizontal' },
]
const frameColors = [
  { name: 'Putih', bg: '#FFFFFF', border: '#1A1A1A' },
  { name: 'Hitam', bg: '#1A1A1A', border: '#FFFFFF' },
  { name: 'Kuning', bg: '#FFD93D', border: '#1A1A1A' },
  { name: 'Pink', bg: '#FF6B9D', border: '#1A1A1A' },
  { name: 'Biru', bg: '#4D96FF', border: '#FFFFFF' },
]

const cameraModeLabel = computed(() => {
  const map = { together: 'Bareng (2 kamera)', host: 'Host saja', guest: 'Guest saja', alternate: 'Bergantian per slot' }
  return map[store.cameraMode] || store.cameraMode
})

function setFrame(bg, border) {
  if (props.locked || props.readonly) return
  store.customization.background = bg
  store.customization.borderColor = border
}
</script>

<style scoped>
.style-card { display: flex; flex-direction: column; gap: var(--space-3); }
.style-card__head h2, .section-title { font-family: var(--font-display); }
.style-card__head h2 { margin-bottom: 2px; }
.subtitle { opacity: 0.7; font-size: 0.8rem; line-height: 1.45; }
.section-title { font-size: 0.9rem; margin-top: var(--space-2); }
.option-row, .color-row { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
.option-btn {
  padding: 6px 12px;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-squircle);
  background-color: #FFFFFF;
  font-family: var(--font-display);
  font-size: 0.8rem;
  cursor: pointer;
}
.option-btn--active { background-color: var(--color-yellow); }
.option-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field span { font-family: var(--font-display); font-size: 0.8rem; }
.field select { padding: 8px; font-size: 0.8rem; }
.color-row label { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; }
.color-row input[type='color'] { width: 40px; height: 30px; padding: 0; border: 2px solid var(--color-border); border-radius: 6px; background: none; cursor: pointer; }
.color-chip { width: 26px; height: 26px; border: 2px solid; border-radius: 8px; cursor: pointer; }
.color-chip:disabled { cursor: not-allowed; }
.hint { font-size: 0.72rem; opacity: 0.7; }
.guest-summary p { margin: 4px 0; font-size: 0.85rem; }

@media (max-width: 760px) {
  .subtitle { display: none; }
  .option-row { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 2px; -webkit-overflow-scrolling: touch; }
  .option-btn { flex: 0 0 auto; white-space: nowrap; }
  .color-row--chips { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 2px; }
  .color-chip { flex: 0 0 26px; }
  .field select { width: 100%; }
}
</style>
