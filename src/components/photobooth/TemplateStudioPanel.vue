<template>
  <div class="studio-panel">
    <div class="studio-panel__head">
      <h2>Style &amp; Template</h2>
      <p class="subtitle">
        Klik template untuk melihat pratinjau. Pilihan baru dipakai setelah menekan
        <strong>Gunakan Template</strong>.
      </p>
    </div>

    <div class="studio-panel__grid">
      <!-- Kiri: daftar template per kategori -->
      <section class="picker">
        <h3>1. Pilih Template</h3>
        <div v-for="category in categories" :key="category.id" class="category">
          <h4>{{ category.icon }} {{ category.name }}</h4>
          <p class="category__desc">{{ category.description }}</p>
          <div class="preset-grid">
            <button
              v-for="preset in category.presets"
              :key="preset.id"
              type="button"
              class="preset-card"
              :class="{ 'preset-card--active': isHighlighted(preset) }"
              :disabled="locked || readonly"
              @click="pick(preset)"
            >
              <span
                class="preset-swatch"
                :style="{
                  backgroundColor: preset.background,
                  backgroundImage: preset.backgroundImage,
                  borderColor: preset.borderColor,
                }"
              ></span>
              <span class="preset-name">{{ preset.name }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Kanan: pratinjau hasil + pengaturan style -->
      <section class="preview-column">
        <h3>2. Pratinjau Hasil</h3>
        <p class="subtitle">Bingkai ini mengikuti template yang dipilih.</p>

        <div class="preview-frame" :style="previewStyle">
          <div v-if="previewPreset.title" class="preview-title">{{ previewPreset.title }}</div>
          <div class="preview-grid" :style="previewGrid">
            <div
              v-for="n in photoCount"
              :key="n"
              class="preview-slot"
              :style="{ borderRadius: previewPreset.radius + 'px' }"
            >
              <img
                v-if="showPhoto(n)"
                :src="store.photos[n - 1]"
                alt="Foto hasil"
                :style="{ filter: photoFilter }"
              />
              <span v-else class="preview-placeholder">{{ n }}</span>
            </div>
          </div>
          <div class="preview-footer">{{ store.customization.footer || 'GiftBooth' }}</div>
        </div>

        <BrutalButton
          v-if="!readonly"
          @click="apply"
          :disabled="locked || !picked"
          block
          style="margin-top: 12px;"
        >
          {{ picked ? 'Gunakan Template Ini' : 'Template Sedang Dipakai' }}
        </BrutalButton>
        <p v-if="locked" class="hint">Template dikunci setelah sesi dimulai atau foto diambil.</p>
        <p v-else class="hint">Terpakai: {{ activePreset.categoryName }} — {{ activePreset.name }}</p>

        <template v-if="!readonly">
          <h3 class="section-title">3. Timer</h3>
          <div class="timer-options">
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

          <h3 class="section-title">4. Filter &amp; Bingkai</h3>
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
          <div class="color-row">
            <span>Warna bingkai</span>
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
        </template>

        <div v-else class="guest-summary">
          <h3 class="section-title">Style dari Host</h3>
          <p>Template: {{ activePreset.categoryName }} — {{ activePreset.name }}</p>
          <p>Filter: {{ store.customization.filter }} • Timer: {{ store.timerSeconds }} detik</p>
          <p class="hint">Guest mengikuti pilihan Host.</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import BrutalButton from '../ui/BrutalButton.vue'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import {
  PHOTOBOOTH_TEMPLATE_CATEGORIES,
  getTemplatePreset,
  applyTemplatePreset,
} from '../../data/photoboothTemplates.js'
import { filterToCss, gridForLayout, photoCountForLayout } from '../../utils/photobooth.js'

const props = defineProps({
  locked: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
})

const store = usePhotoboothStore()
const categories = PHOTOBOOTH_TEMPLATE_CATEGORIES
const frameColors = [
  { name: 'Putih', bg: '#FFFFFF', border: '#1A1A1A' },
  { name: 'Hitam', bg: '#1A1A1A', border: '#FFFFFF' },
  { name: 'Kuning', bg: '#FFD93D', border: '#1A1A1A' },
  { name: 'Pink', bg: '#FF6B9D', border: '#1A1A1A' },
  { name: 'Biru', bg: '#4D96FF', border: '#FFFFFF' },
]

const picked = ref(null)
const activePreset = computed(() => getTemplatePreset(store.customization.templateId))
const previewPreset = computed(() => picked.value || activePreset.value)

const previewStyle = computed(() => ({
  backgroundColor: previewPreset.value.background,
  backgroundImage: previewPreset.value.backgroundImage || 'none',
  backgroundRepeat: 'repeat',
  color: previewPreset.value.textColor || '#1A1A1A',
  fontFamily: previewPreset.value.font || "'Space Grotesk', sans-serif",
  borderColor: previewPreset.value.borderColor,
  borderWidth: (previewPreset.value.borderWidth || 3) + 'px',
  borderRadius: (previewPreset.value.radius || 0) + 'px',
}))

const previewGrid = computed(() => {
  const { cols, rows } = gridForLayout(previewPreset.value.layout, previewPreset.value.orientation)
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gridTemplateRows: `repeat(${rows}, 1fr)`,
    gap: (previewPreset.value.gap || 8) + 'px',
  }
})

const photoCount = computed(() => photoCountForLayout(previewPreset.value.layout))
const photoFilter = computed(() => filterToCss(previewPreset.value.filter))

function showPhoto(n) {
  return previewPreset.value.id === store.customization.templateId && Boolean(store.photos[n - 1])
}

function isHighlighted(preset) {
  if (picked.value) return picked.value.id === preset.id
  return store.customization.templateId === preset.id
}

function pick(preset) {
  if (props.locked || props.readonly) return
  picked.value = preset
}

function apply() {
  if (props.locked || props.readonly || !picked.value) return
  applyTemplatePreset(store, picked.value)
  picked.value = null
}

function setFrame(bg, border) {
  if (props.locked || props.readonly) return
  store.customization.background = bg
  store.customization.borderColor = border
}
</script>

<style scoped>
.studio-panel { display: flex; flex-direction: column; gap: var(--space-4); }
.studio-panel__head h2, .section-title { margin-bottom: var(--space-2); }
.subtitle { opacity: 0.7; font-size: 0.9rem; line-height: 1.5; }
.studio-panel__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 340px);
  gap: var(--space-5);
  align-items: start;
}
.picker h3, .preview-column > h3:first-child {
  font-family: var(--font-display);
  font-size: 1rem;
  margin-bottom: var(--space-3);
}
.category { margin-top: var(--space-4); }
.category h4 { font-family: var(--font-display); margin-bottom: 2px; }
.category__desc { font-size: 0.78rem; opacity: 0.7; margin-bottom: var(--space-2); }
.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: var(--space-2);
}
.preset-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border: 2px solid var(--color-border);
  border-radius: 10px;
  background-color: #FFFFFF;
  cursor: pointer;
  text-align: left;
}
.preset-card--active {
  background-color: var(--color-yellow);
  box-shadow: var(--shadow-brutal-sm);
}
.preset-card:disabled { cursor: not-allowed; opacity: 0.9; }
.preset-swatch {
  display: block;
  width: 100%;
  height: 38px;
  border: 2px solid;
  border-radius: 6px;
}
.preset-name {
  font-family: var(--font-display);
  font-size: 0.75rem;
  line-height: 1.2;
}

/* Pratinjau sengaja memakai nilai eksplisit, bukan variabel tema aplikasi. */
.preview-frame {
  position: relative;
  border-style: solid;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 260px;
}
.preview-title, .preview-footer {
  text-align: center;
  font-family: inherit;
  color: inherit;
  font-size: 0.8rem;
  letter-spacing: 0.02em;
}
.preview-grid { flex: 1; }
.preview-slot {
  min-height: 52px;
  border: 2px solid rgba(0, 0, 0, 0.12);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.preview-slot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.preview-placeholder { opacity: 0.45; font-family: var(--font-display); }
.hint { font-size: 0.78rem; opacity: 0.7; margin-top: 6px; }
.section-title { font-family: var(--font-display); font-size: 1rem; margin-top: var(--space-4); }
.timer-options, .color-row { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
.option-btn {
  padding: 8px 14px;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-squircle);
  background-color: #FFFFFF;
  font-family: var(--font-display);
  cursor: pointer;
}
.option-btn--active { background-color: var(--color-yellow); }
.option-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.field { display: flex; flex-direction: column; gap: 6px; margin-top: var(--space-2); }
.field span { font-family: var(--font-display); font-size: 0.85rem; }
.color-chip { width: 28px; height: 28px; border: 2px solid; border-radius: 8px; cursor: pointer; }
.color-chip:disabled { cursor: not-allowed; }
.guest-summary p { margin: 4px 0; font-size: 0.85rem; }

@media (max-width: 900px) {
  .studio-panel__grid { grid-template-columns: 1fr; }
  .preset-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
