<template>
  <div class="editor">
    <h2>Editor Hasil Foto</h2>
    <p class="subtitle">Template dipilih saat pengambilan foto. Tambahkan judul &amp; stiker, lalu ekspor hasilnya.</p>
    <p class="template-label">
      Template: {{ store.customization.templateName || 'Custom' }}
      <span v-if="store.customization.templateCategory">• {{ store.customization.templateCategory }}</span>
    </p>

    <div class="editor__body">
      <!-- Kiri: pratinjau strip -->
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
              :style="{ borderRadius: photoRadius + 'px' }"
            >
              <img :src="photo" alt="foto" :style="{ filter: filterCss }" />
            </div>
          </div>

          <div class="strip__footer">{{ store.customization.footer || 'GiftBooth' }}</div>

          <!-- Stiker: drag untuk pindah, handle kanan-bawah untuk ukuran, handle kanan-atas untuk rotasi -->
          <div
            v-for="s in store.customization.stickers"
            :key="s.id"
            class="sticker"
            :class="{ 'sticker--selected': isSelected(s) }"
            :style="{
              left: s.x + '%',
              top: s.y + '%',
              fontSize: s.size + 'px',
              transform: `rotate(${s.rotation}deg)`,
            }"
            @pointerdown.stop="startDrag(s, $event, 'move')"
          >
            {{ s.emoji }}
            <template v-if="isSelected(s) && !rendering">
              <span
                class="sticker__handle sticker__handle--rotate"
                title="Putar stiker"
                @pointerdown.stop="startDrag(s, $event, 'rotate')"
              >↻</span>
              <span
                class="sticker__handle sticker__handle--resize"
                title="Ubah ukuran stiker"
                @pointerdown.stop="startDrag(s, $event, 'resize')"
              ></span>
            </template>
          </div>
        </div>
      </div>

      <!-- Kanan: judul, warna, dan pemilih stiker -->
      <div v-if="store.role !== 'guest'" class="editor__controls squircle-card">
        <div class="control">
          <label>Judul</label>
          <input v-model="store.customization.title" class="brutal-input" placeholder="Judul strip" />
        </div>

        <div class="control">
          <label>Warna Template</label>
          <div class="color-row">
            <label>
              <span>Latar</span>
              <input type="color" v-model="store.customization.background" />
            </label>
            <label>
              <span>Bingkai</span>
              <input type="color" v-model="store.customization.borderColor" />
            </label>
          </div>
          <div class="color-row color-row--chips">
            <button
              v-for="frame in frameColors"
              :key="frame.bg"
              type="button"
              class="color-chip"
              :style="{ backgroundColor: frame.bg, borderColor: frame.border }"
              :title="frame.name"
              @click="setFrame(frame.bg, frame.border)"
            ></button>
          </div>
        </div>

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
          <p class="hint">Klik untuk menambah. Drag stiker untuk memindah, geser handle ↻ untuk memiringkan, dan handle kotak untuk mengubah ukuran.</p>
        </div>

        <div v-if="selectedSticker" class="control">
          <label>Stiker terpilih: {{ selectedSticker.emoji }}</label>
          <p class="hint">Ukuran {{ selectedSticker.size }}px • Miring {{ selectedSticker.rotation }}°</p>
          <BrutalButton variant="danger" @click="removeSelectedSticker">Hapus Stiker</BrutalButton>
        </div>
      </div>

      <div v-else class="editor__controls squircle-card">
        <h3>Pratinjau GiftBooth</h3>
        <p class="hint">Guest melihat hasil akhir dari Host. Tombol unduh dan cetak tetap tersedia.</p>
      </div>
    </div>

    <!-- Aksi export (semua user) -->
    <div class="editor__actions" style="margin-top:12px;">
      <BrutalButton @click="downloadPng" variant="secondary">Download PNG</BrutalButton>
      <BrutalButton @click="printStrip" variant="ghost">Cetak</BrutalButton>
      <BrutalButton v-if="store.role !== 'guest'" @click="saveToSupabase" :loading="saving">Simpan &amp; Dapatkan Link</BrutalButton>
    </div>
    <p v-if="saveLink" class="save-link">
      Link: <a :href="saveLink" target="_blank">{{ saveLink }}</a>
    </p>
    <p v-if="error" class="error-text">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import BrutalButton from '../ui/BrutalButton.vue'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { toPng } from 'html-to-image'
import { saveStrip, uploadFile } from '../../services/supabase/photobooth.repository.js'
import {
  filterToCss,
  gridForLayout,
  photoRadiusForFrame,
} from '../../utils/photobooth.js'

const router = useRouter()
const store = usePhotoboothStore()

const stripRef = ref(null)
const saving = ref(false)
const saveLink = ref(null)
const error = ref(null)
const rendering = ref(false)

const stickerOptions = ['🧸', '🐰', '🐱', '🐶', '🐻', '🐼', '🦊', '🐸', '🦄', '⭐', '💖', '🌸', '🎀', '👑', '🌈']
const frameColors = [
  { name: 'Putih', bg: '#FFFFFF', border: '#1A1A1A' },
  { name: 'Hitam', bg: '#1A1A1A', border: '#FFFFFF' },
  { name: 'Kuning', bg: '#FFD93D', border: '#1A1A1A' },
  { name: 'Pink', bg: '#FF6B9D', border: '#1A1A1A' },
  { name: 'Biru', bg: '#4D96FF', border: '#FFFFFF' },
]

const selectedStickerId = ref(null)
const selectedSticker = computed(() => (
  store.customization.stickers.find((s) => s.id === selectedStickerId.value) || null
))

const gridStyle = computed(() => {
  const { cols, rows } = gridForLayout(store.layout, store.orientation)
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gridTemplateRows: `repeat(${rows}, 1fr)`,
    gap: store.customization.gap + 'px',
  }
})
const photoRadius = computed(() => photoRadiusForFrame(
  store.customization.frameStyle,
  store.customization.radius,
))

// Jika filter sudah dibakar saat capture, jangan diterapkan dua kali.
const filterCss = computed(() => {
  if (store.customization.filterBaked) return 'none'
  return filterToCss(store.customization.filter)
})

function isSelected(sticker) {
  return sticker.id === selectedStickerId.value
}

function setFrame(bg, border) {
  store.customization.background = bg
  store.customization.borderColor = border
}

function addSticker(emoji) {
  const id = 'stk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)
  store.customization.stickers.push({ id, emoji, x: 10, y: 10, size: 48, rotation: 0 })
  selectedStickerId.value = id
}

function removeSelectedSticker() {
  if (!selectedStickerId.value) return
  store.customization.stickers = store.customization.stickers.filter(
    (s) => s.id !== selectedStickerId.value,
  )
  selectedStickerId.value = null
}

// Drag, resize, dan rotasi langsung di atas frame.
let drag = null

function centerOf(sticker, rect) {
  return {
    x: rect.left + (sticker.x / 100) * rect.width,
    y: rect.top + (sticker.y / 100) * rect.height,
  }
}

function startDrag(sticker, event, mode = 'move') {
  selectedStickerId.value = sticker.id
  const strip = stripRef.value
  if (!strip) return
  const rect = strip.getBoundingClientRect()
  const center = centerOf(sticker, rect)
  const distance = Math.max(1, Math.hypot(event.clientX - center.x, event.clientY - center.y))
  drag = {
    id: sticker.id,
    mode,
    rect,
    offsetX: event.clientX - center.x,
    offsetY: event.clientY - center.y,
    startSize: sticker.size,
    startRotation: sticker.rotation,
    startDistance: distance,
    startAngle: Math.atan2(event.clientY - center.y, event.clientX - center.x) * 180 / Math.PI,
  }
  window.addEventListener('pointermove', onDrag)
  window.addEventListener('pointerup', endDrag)
}

function onDrag(event) {
  if (!drag) return
  const sticker = store.customization.stickers.find((s) => s.id === drag.id)
  if (!sticker) return

  if (drag.mode === 'move') {
    const x = ((event.clientX - drag.offsetX - drag.rect.left) / drag.rect.width) * 100
    const y = ((event.clientY - drag.offsetY - drag.rect.top) / drag.rect.height) * 100
    sticker.x = Math.max(0, Math.min(96, x))
    sticker.y = Math.max(0, Math.min(96, y))
    return
  }

  const center = centerOf(sticker, drag.rect)
  if (drag.mode === 'resize') {
    const distance = Math.max(1, Math.hypot(event.clientX - center.x, event.clientY - center.y))
    sticker.size = Math.max(20, Math.min(140, Math.round(drag.startSize * distance / drag.startDistance)))
  } else if (drag.mode === 'rotate') {
    const angle = Math.atan2(event.clientY - center.y, event.clientX - center.x) * 180 / Math.PI
    sticker.rotation = Math.round(drag.startRotation + angle - drag.startAngle)
  }
}

function endDrag() {
  drag = null
  window.removeEventListener('pointermove', onDrag)
  window.removeEventListener('pointerup', endDrag)
}

onUnmounted(endDrag)

// Render strip menjadi PNG resolusi tinggi (dipakai download, cetak, dan simpan).
async function renderStrip() {
  if (!stripRef.value) return null
  rendering.value = true
  try {
    await nextTick()
    return await toPng(stripRef.value, { cacheBust: true, pixelRatio: 3 })
  } finally {
    rendering.value = false
  }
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
.editor { display: flex; flex-direction: column; gap: var(--space-5); }
.subtitle { opacity: 0.7; font-size: 0.9rem; line-height: 1.5; margin-top: -12px; }
.template-label { font-size: 0.85rem; opacity: 0.75; }
.editor__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(240px, 320px);
  gap: var(--space-5);
  align-items: start;
}
.editor__preview { display: flex; justify-content: center; min-width: 0; }

/* Strip sengaja memakai nilai eksplisit, bukan variabel tema aplikasi,
   agar gaya photobooth tidak berubah saat Settings diubah. */
.strip {
  position: relative;
  border-style: solid;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  min-width: 0;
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
.strip__grid { display: grid; }
.strip__photo { background-color: rgba(0, 0, 0, 0.04); }
.strip__photo img {
  width: 100%;
  height: auto;
  object-fit: contain;
  display: block;
}

/* Frame style hanya mengubah ruang dan sudut; warna tetap berasal dari template. */
.frame-polaroid { padding: 16px 16px 40px; }
.frame-film { padding: 12px; }

.sticker {
  position: absolute;
  cursor: grab;
  user-select: none;
  touch-action: none;
  line-height: 1;
  transform-origin: center;
}
.sticker--selected { outline: 2px dashed rgba(26, 26, 26, 0.65); outline-offset: 3px; }
.sticker__handle {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-border);
  background-color: var(--color-yellow);
  font-size: 0.6rem;
  font-family: var(--font-display);
  line-height: 1;
  cursor: pointer;
  touch-action: none;
}
.sticker__handle--rotate { top: -14px; right: -14px; width: 18px; height: 18px; border-radius: 50%; }
.sticker__handle--resize { right: -12px; bottom: -12px; width: 16px; height: 16px; border-radius: 4px; }

.editor__controls { display: flex; flex-direction: column; gap: var(--space-4); }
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
.color-row { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
.color-row label { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; }
.color-row input[type='color'] { width: 44px; height: 32px; padding: 0; border: 2px solid var(--color-border); border-radius: 6px; background: none; cursor: pointer; }
.color-row--chips { margin-top: 4px; }
.color-chip { width: 28px; height: 28px; border: 2px solid; border-radius: 8px; cursor: pointer; }
.editor__actions { display: flex; gap: var(--space-3); flex-wrap: wrap; }
.save-link { word-break: break-all; }
.error-text { color: var(--color-pink); font-weight: 600; }

@media (max-width: 860px) {
  .editor__body { grid-template-columns: 1fr; }
  .editor__preview { order: 1; }
  .editor__controls { order: 2; }
}
</style>
