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

defineProps({
  locked: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
})
const emit = defineEmits(['change-template'])

const store = usePhotoboothStore()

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
</script>

<style scoped>
.preview-card { display: flex; flex-direction: column; gap: var(--space-3); }
.preview-card__head {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: var(--space-3); flex-wrap: wrap;
}
.preview-card__head h2 { font-family: var(--font-display); margin-bottom: 2px; }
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
  min-height: 180px;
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
  background-color: rgba(0, 0, 0, 0.04);
}
.preview-slot img { width: 100%; height: auto; object-fit: contain; display: block; }
.preview-placeholder { opacity: 0.45; font-family: var(--font-display); font-size: 0.85rem; padding: 18px 0; }
.photo-progress { font-family: var(--font-display); font-size: 0.85rem; }

@media (max-width: 760px) {
  .preview-frame { min-height: 140px; max-height: 280px; padding: 10px; }
  .subtitle { display: none; }
}
</style>
