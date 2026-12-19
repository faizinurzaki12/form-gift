<template>
  <div class="editor">
    <h2>Editor Hasil Foto</h2>
    <p class="subtitle">Template dipilih saat pengambilan foto. Tambahkan judul &amp; stiker, lalu ekspor hasilnya.</p>
    <p class="template-label">
      Template: {{ store.customization.templateName || 'Custom' }}
      <span v-if="store.customization.templateCategory">• {{ store.customization.templateCategory }}</span>
    </p>

    <!-- Area preview strip -->
    <div class="editor__preview">
      <div
        ref="stripRef"
        class="strip"
        :class="'frame-' + (store.customization.frameStyle || 'rounded')"
        :style="{
          backgroundColor: store.customization.background,
          backgroundImage: store.customization.pattern || 'none',
          color: store.customization.textColor || '#1A1A1A',
          fontFamily: store.customization.font || `'Space Grotesk', sans-serif`,
          borderColor: store.customization.borderColor,
          borderWidth: store.customization.borderWidth + 'px',
          borderRadius: store.customization.radius + 'px',
          gap: store.customization.gap + 'px',
        }"
      >
        <div class="strip__title" v-if="store.customization.title">{{ store.customization.title }}</div>

        <div class="strip__grid" :style="gridStyle">
          <div
            v-for="(photo, i) in store.photos"
            :key="i"
            class="strip__photo"
            :style="{ borderRadius: store.customization.radius + 'px' }"
          >
            <img :src="photo" alt="foto" :style="{ filter: filterCss }" />
          </div>
        </div>

        <div class="strip__footer">{{ store.customization.footer || 'GiftBooth' }}</div>

        <!-- Stiker -->
        <div
          v-for="s in store.customization.stickers"
          :key="s.id"
          class="sticker"
          :style="{
            left: s.x + '%',
            top: s.y + '%',
            fontSize: s.size + 'px',
            transform: `rotate(${s.rotation}deg)`,
          }"
          @pointerdown="startDrag(s, $event)"
        >
          {{ s.emoji }}
        </div>
      </div>
    </div>

    <!-- Kontrol custom (hanya host / mode solo) -->
    <div v-if="store.role !== 'guest'" class="editor__controls squircle-card">
      <div class="control">
        <label>Judul</label>
        <input v-model="store.customization.title" class="brutal-input" placeholder="Judul strip" />
      </div>

      <!-- Stiker picker -->
      <div class="control">
        <label>Stiker Lucu</label>
        <div class="sticker-picker">
          <button
            v-for="e in stickerOptions"
            :key="e"
            type="button"
            class="sticker-option"
            @click="addSticker(e)"
          >{{ e }}</button>
        </div>
        <p class="hint">Klik stiker untuk menambahkan; drag untuk memindahkan.</p>
      </div>

      <!-- Slider ukuran & rotasi stiker terpilih -->
      <div v-if="selectedSticker" class="control">
        <label>Ukuran Stiker: {{ selectedSticker.size }}px</label>
        <input type="range" min="24" max="96" v-model.number="selectedSticker.size" />
        <label>Rotasi: {{ selectedSticker.rotation }}°</label>
        <input type="range" min="-180" max="180" v-model.number="selectedSticker.rotation" />
        <BrutalButton variant="danger" @click="removeSelectedSticker">Hapus Stiker</BrutalButton>
      </div>
    </div>

    <!-- Aksi export (semua user) -->
    <div class="editor__actions" style="margin-top:12px;">
      <BrutalButton @click="downloadPng" variant="secondary">Download PNG</BrutalButton>
      <BrutalButton @click="printStrip" variant="ghost">Cetak</BrutalButton>
      <BrutalButton v-if="store.role !== 'guest'" @click="saveToSupabase" :loading="saving">Simpan & Dapatkan Link</BrutalButton>
    </div>
    <p v-if="saveLink" class="save-link">
      Link: <a :href="saveLink" target="_blank">{{ saveLink }}</a>
    </p>
    <p v-if="error" class="error-text">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import BrutalButton from '../ui/BrutalButton.vue'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { toPng } from 'html-to-image'
import { saveStrip, uploadFile } from '../../services/supabase/photobooth.repository.js'
import { filterToCss, gridForLayout } from '../../utils/photobooth.js'

const router = useRouter()
const store = usePhotoboothStore()

const stripRef = ref(null)
const saving = ref(false)
const saveLink = ref(null)
const error = ref(null)

const stickerOptions = ['🧸', '🐰', '🐱', '🐶', '🐻', '🐼', '🦊', '🐸', '🦄', '⭐', '💖', '🌸', '🎀', '👑', '🌈']

const selectedStickerId = ref(null)
const selectedSticker = computed(() => store.customization.stickers.find((s) => s.id === selectedStickerId.value) || null)

const gridStyle = computed(() => {
  const { cols, rows } = gridForLayout(store.layout, store.orientation)
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gridTemplateRows: `repeat(${rows}, 1fr)`,
    gap: store.customization.gap + 'px',
  }
})

// Jika filter sudah dibakar saat capture, jangan diterapkan dua kali.
const filterCss = computed(() => {
  if (store.customization.filterBaked) return 'none'
  return filterToCss(store.customization.filter)
})

function addSticker(emoji) {
  const id = 'stk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)
  store.customization.stickers.push({ id, emoji, x: 10, y: 10, size: 48, rotation: 0 })
  selectedStickerId.value = id
}

function removeSelectedSticker() {
  if (!selectedStickerId.value) return
  store.customization.stickers = store.customization.stickers.filter((s) => s.id !== selectedStickerId.value)
  selectedStickerId.value = null
}

// Drag sticker
let draggingId = null
let offset = { x: 0, y: 0 }

function startDrag(sticker, event) {
  selectedStickerId.value = sticker.id
  draggingId = sticker.id
  const rect = event.currentTarget.parentElement.getBoundingClientRect()
  offset.x = event.clientX - (rect.left + (sticker.x / 100) * rect.width)
  offset.y = event.clientY - (rect.top + (sticker.y / 100) * rect.height)
  window.addEventListener('pointermove', onDrag)
  window.addEventListener('pointerup', endDrag)
}

function onDrag(event) {
  if (!draggingId) return
  const sticker = store.customization.stickers.find((s) => s.id === draggingId)
  if (!sticker) return
  const strip = stripRef.value
  if (!strip) return
  const rect = strip.getBoundingClientRect()
  const x = ((event.clientX - offset.x - rect.left) / rect.width) * 100
  const y = ((event.clientY - offset.y - rect.top) / rect.height) * 100
  sticker.x = Math.max(0, Math.min(90, x))
  sticker.y = Math.max(0, Math.min(90, y))
}

function endDrag() {
  draggingId = null
  window.removeEventListener('pointermove', onDrag)
  window.removeEventListener('pointerup', endDrag)
}

// Render strip menjadi PNG resolusi tinggi (dipakai download, cetak, dan simpan).
async function renderStrip() {
  if (!stripRef.value) return null
  return toPng(stripRef.value, { cacheBust: true, pixelRatio: 3 })
}

async function downloadPng() {
  try {
    const dataUrl = await renderStrip()
    if (!dataUrl) return
    const link = document.createElement('a')
    link.download = `giftbooth-${store.customization.templateId || 'strip'}.png`
    link.href = dataUrl
    link.click()
  } catch (e) {
    error.value = 'Gagal mengunduh gambar.'
  }
}

// Cetak melalui dialog browser. Sama untuk mode solo maupun berdua.
async function printStrip() {
  try {
    const dataUrl = await renderStrip()
    if (!dataUrl) return
    const win = window.open('', '_blank')
    if (!win) {
      error.value = 'Browser memblokir jendela cetak. Izinkan popup lalu coba lagi.'
      return
    }
    win.document.write(
      '<!DOCTYPE html><html><head><title>Cetak Foto GiftBooth</title></head>' +
      '<body style="margin:0;display:flex;justify-content:center;background:#fff;">' +
      `<img src="${dataUrl}" style="max-width:100%;height:auto;" onload="window.print();window.close();" />` +
      '</body></html>',
    )
    win.document.close()
  } catch (e) {
    error.value = 'Gagal menyiapkan cetakan.'
  }
}

async function saveToSupabase() {
  if (!stripRef.value) return
  saving.value = true
  error.value = null
  try {
    const dataUrl = await renderStrip()
    if (!dataUrl) return
    // Convert dataUrl ke Blob
    const res = await fetch(dataUrl)
    const blob = await res.blob()
    const file = new File([blob], 'strip.png', { type: 'image/png' })
    const path = `strips/${Date.now()}.png`
    const publicUrl = await uploadFile('photobooth', path, file)
    const record = await saveStrip(store.roomCode, path, publicUrl, store.customization)
    if (record?.id) {
      saveLink.value = `${window.location.origin}/photobooth/strip/${record.id}`
    }
  } catch (e) {
    error.value = e.message || 'Gagal menyimpan ke Supabase.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.editor { display: flex; flex-direction: column; gap: var(--space-6); }
.editor__preview { display: flex; justify-content: center; }
.subtitle { opacity: 0.7; font-size: 0.9rem; line-height: 1.5; margin-top: -12px; }
.template-label { font-size: 0.85rem; opacity: 0.75; }

/* Strip sengaja memakai nilai eksplisit, bukan variabel tema aplikasi,
   agar gaya photobooth tidak berubah saat Settings diubah. */
.strip {
  position: relative;
  border-style: solid;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 260px;
  max-width: 420px;
  background-repeat: repeat;
  background-size: auto;
}
.strip__title, .strip__footer {
  text-align: center;
  font-family: inherit;
  color: inherit;
  letter-spacing: 0.02em;
}
.strip__grid {
  display: grid;
  gap: inherit;
}
.strip__grid--1x4 { grid-template-columns: 1fr; }
.strip__grid--2-horizontal { grid-template-columns: repeat(2, 1fr); }
.strip__grid--2x2 { grid-template-columns: repeat(2, 1fr); }
.strip__grid--3x3 { grid-template-columns: repeat(3, 1fr); }
.strip__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Bingkai foto presets */
.frame-sharp .strip__photo { border-radius: 0; }
.frame-sharp { border-radius: 0; }
.frame-rounded .strip__photo { border-radius: var(--radius-squircle); }
.frame-polaroid { padding: 16px 16px 40px; background: #FFFFFF; }
.frame-polaroid .strip__photo { border: 1px solid #ddd; }
.frame-film { background: #1A1A1A; padding: 12px; }
.frame-film .strip__photo { border: 4px solid #333; }
.frame-minimalist .strip__photo { border: 1px solid #e0e0e0; box-shadow: none; }
.sticker {
  position: absolute;
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.editor__controls {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.control { display: flex; flex-direction: column; gap: var(--space-2); }
.control label { font-family: var(--font-display); font-size: 0.9rem; }
.sticker-picker { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.sticker-option {
  font-size: 1.5rem;
  padding: 6px;
  border: 2px solid var(--color-border);
  border-radius: 8px;
  background-color: #FFFFFF;
  cursor: pointer;
}
.hint { font-size: 0.8rem; opacity: 0.7; }
.editor__actions { display: flex; gap: var(--space-3); flex-wrap: wrap; }
.save-link { word-break: break-all; }
.error-text { color: var(--color-pink); font-weight: 600; }

.frame-presets { display: flex; gap: var(--space-2); }
.frame-preset {
  width: 32px;
  height: 32px;
  border: 2px solid var(--color-border);
  border-radius: 8px;
  cursor: pointer;
}
</style>