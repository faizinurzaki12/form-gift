<template>
  <div
    class="dropzone"
    :class="{ 'dropzone--drag': dragging, 'dropzone--has-preview': !!preview }"
    @click="open"
    @dragover.prevent="dragging = true"
    @dragleave.prevent="dragging = false"
    @drop.prevent="onDrop"
  >
    <input
      ref="inputRef"
      type="file"
      :accept="accept"
      class="dropzone__input"
      @change="onChange"
    />
    <div v-if="preview" class="dropzone__preview">
      <img :src="preview" alt="preview" />
      <span class="dropzone__replace">Klik untuk ganti foto</span>
    </div>
    <div v-else class="dropzone__content">
      <div class="dropzone__icon">📷</div>
      <p class="dropzone__title">Klik atau seret foto ke sini</p>
      <p class="dropzone__hint">Format JPG/PNG, maksimal 5MB</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  preview: { type: String, default: '' },
  accept: { type: String, default: 'image/*' },
})
const emit = defineEmits(['change'])

const inputRef = ref(null)
const dragging = ref(false)

function open() {
  inputRef.value?.click()
}

function onChange(e) {
  const file = e.target.files?.[0] || null
  emit('change', file)
  if (inputRef.value) inputRef.value.value = ''
}

function onDrop(e) {
  dragging.value = false
  const file = e.dataTransfer?.files?.[0] || null
  if (file) emit('change', file)
}
</script>

<style scoped>
.dropzone {
  position: relative;
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-squircle);
  padding: var(--space-6);
  text-align: center;
  cursor: pointer;
  background-color: #FFFFFF;
  transition: border-color var(--transition-fast), background-color var(--transition-fast), transform var(--transition-fast);
}
.dropzone:hover {
  border-color: var(--color-primary);
  background-color: #F8FAFC;
}
.dropzone--drag {
  border-color: var(--color-primary);
  background-color: #EEF2FF;
  transform: scale(1.01);
}
.dropzone__input { display: none; }
.dropzone__content { display: flex; flex-direction: column; align-items: center; gap: var(--space-2); }
.dropzone__icon { font-size: 2rem; }
.dropzone__title { font-family: var(--font-display); font-size: 0.95rem; margin: 0; }
.dropzone__hint { font-size: 0.8rem; opacity: 0.6; margin: 0; }
.dropzone__preview { position: relative; }
.dropzone__preview img {
  max-height: 180px;
  max-width: 100%;
  border-radius: var(--radius-squircle);
  object-fit: contain;
  border: 2px solid var(--color-border);
}
.dropzone__replace {
  display: block;
  margin-top: var(--space-2);
  font-size: 0.8rem;
  opacity: 0.6;
}
</style>