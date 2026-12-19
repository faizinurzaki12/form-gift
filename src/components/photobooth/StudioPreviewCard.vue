<template>
  <div class="preview-card">
    <div class="preview-card__head">
      <div>
        <h2>Pratinjau Hasil</h2>
        <p class="subtitle">Foto yang sudah dijepret langsung masuk ke bingkai ini.</p>
      </div>
      <BrutalButton
        v-if="!readonly && !locked"
        variant="ghost"
        @click="emit('change-template')"
      >
        Ganti Template
      </BrutalButton>
    </div>

    <div class="chosen-template">
      <span class="chosen-template__swatch" :style="swatchStyle"></span>
      <span>
        <strong>{{ store.customization.templateName || 'Template GiftBooth' }}</strong>
        <small v-if="store.customization.templateCategory">
          {{ store.customization.templateCategory }}
        </small>
      </span>
    </div>

    <div class="preview-frame" :style="frameCss">
      <div v-if="store.customization.title" class="preview-title">{{ store.customization.title }}</div>
      <div class="preview-grid" :style="gridStyle">
        <div
          v-for="n in photoCount"
          :key="n"
          class="preview-slot"
          :style="{ borderRadius: photoRadius + 'px' }"
        >
          <img
            v-if="store.photos[n - 1]"
            :src="store.photos[n - 1]"
            alt="Foto hasil"
            :style="{ filter: previewFilter }"
          />
          <span v-else class="preview-placeholder">{{ n }}</span>
        </div>
      </div>
      <div class="preview-footer">{{ store.customization.footer || 'GiftBooth' }}</div>
    </div>

    <p class="photo-progress">Foto: {{ store.photos.length }} / {{ photoCount }}</p>

    <template v-if="!readonly">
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
      <h3 class="section-title">Style dari Host</h3>
      <p>Template: {{ store.customization.templateName || 'GiftBooth' }}</p>
      <p>Filter: {{ store.customization.filter }} • Timer: {{ store.timerSeconds }} detik</p>
      <p class="hint">Guest mengikuti pilihan Host.</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import BrutalButton from '../ui/BrutalButton.vue'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import {
  filterToCss,
  gridForLayout,
  photoCountForLayout,
  photoRadiusForFrame,
} from '../../utils/photobooth.js'

const props = defineProps({
  locked: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
})
const emit = defineEmits(['change-template'])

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

const photoCount = computed(() => photoCountForLayout(store.layout))
const photoRadius = computed(() => photoRadiusForFrame(
  store.customization.frameStyle,
  store.customization.radius,
))
const frameCss = computed(() => ({
  backgroundColor: store.customization.background,
  backgroundImage: store.customization.pattern || 'none',
  backgroundRepeat: 'repeat',
  color: store.customization.textColor || '#1A1A1A',
  fontFamily: store.customization.font || "'Space Grotesk', sans-serif",
  borderColor: store.customization.borderColor,
  borderWidth: (store.customization.borderWidth || 3) + 'px',
  borderRadius: (store.customization.radius || 0) + 'px',
}))
const swatchStyle = computed(() => ({
  backgroundColor: store.customization.background,
  backgroundImage: store.customization.pattern || 'none',
  borderColor: store.customization.borderColor,
}))
const gridStyle = computed(() => {
  const { cols, rows } = gridForLayout(store.layout, store.orientation)
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gridTemplateRows: `repeat(${rows}, 1fr)`,
    gap: (store.customization.gap || 8) + 'px',
  }
})
const previewFilter = computed(() => (
  store.customization.filterBaked ? 'none' : filterToCss(store.customization.filter)
))

function setFrame(bg, border) {
  if (props.locked || props.readonly) return
  store.customization.background = bg
  store.customization.borderColor = border
}
</script>

<style scoped>
.preview-card { display: flex; flex-direction: column; gap: var(--space-3); }
.preview-card__head {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: var(--space-3); flex-wrap: wrap;
}
.preview-card__head h2, .section-title { font-family: var(--font-display); }
.preview-card__head h2 { margin-bottom: 2px; }
.subtitle { opacity: 0.7; font-size: 0.8rem; line-height: 1.45; }
.chosen-template {
  display: flex; align-items: center; gap: 8px;
  padding: 8px; border: 2px solid var(--color-border); border-radius: 10px;
  background-color: #FFFFFF;
}
.chosen-template__swatch {
  width: 34px; height: 34px; flex: 0 0 34px;
  border: 2px solid; border-radius: 8px;
}
.chosen-template strong { display: block; font-family: var(--font-display); font-size: 0.85rem; }
.chosen-template small { display: block; font-size: 0.7rem; opacity: 0.65; }

/* Pratinjau memakai warna template, bukan variabel tema aplikasi. */
.preview-frame {
  position: relative;
  border-style: solid;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 200px;
  max-height: 360px;
  overflow: hidden;
}
.preview-title, .preview-footer {
  text-align: center;
  font-family: inherit;
  color: inherit;
  font-size: 0.75rem;
  letter-spacing: 0.02em;
}
.preview-grid { flex: 1; min-height: 0; }
.preview-slot {
  min-height: 36px;
  border: 2px solid rgba(0, 0, 0, 0.12);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.preview-slot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.preview-placeholder { opacity: 0.45; font-family: var(--font-display); font-size: 0.85rem; }
.photo-progress { font-family: var(--font-display); font-size: 0.85rem; }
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
.guest-summary p { margin: 3px 0; font-size: 0.8rem; }
</style>
