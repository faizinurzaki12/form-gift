<template>
  <form class="gift-form" @submit.prevent="onSubmit">
    <BrutalInput v-model="recipientName" label="Nama Pacar" placeholder="Si dia..." />
    <BrutalInput v-model="senderName" label="Nama Kamu" placeholder="Kamu" />
    <div class="field">
      <label class="field__label">Pesan Manis</label>
      <textarea v-model="message" class="brutal-input" rows="4" placeholder="Tulis ucapan romantis..."></textarea>
    </div>
    <div class="field">
      <label class="field__label">Foto (opsional)</label>
      <UploadDropzone :preview="imagePreview" @change="onFile" />
    </div>
    <BrutalButton type="submit" :loading="uploading" :disabled="!canSubmit" block>Kirim Hadiah</BrutalButton>
  </form>
</template>

<script setup>
import { ref, computed } from 'vue'
import BrutalInput from '../../../components/ui/BrutalInput.vue'
import BrutalButton from '../../../components/ui/BrutalButton.vue'
import UploadDropzone from '../../../components/ui/UploadDropzone.vue'
import { useImageUpload } from '../../../composables/useImageUpload.js'

const emit = defineEmits(['submit'])

const recipientName = ref('')
const senderName = ref('')
const message = ref('')
const imageFile = ref(null)
const imagePreview = ref(null)
const { uploading, upload } = useImageUpload()

const canSubmit = computed(() => recipientName.value.trim() && senderName.value.trim() && message.value.trim())

function onFile(file) {
  imageFile.value = file || null
  if (imageFile.value) imagePreview.value = URL.createObjectURL(imageFile.value)
  else imagePreview.value = null
}

async function onSubmit() {
  if (!canSubmit.value) return
  let imageUrl = null
  if (imageFile.value) imageUrl = await upload(imageFile.value)

  emit('submit', {
    type: 'lover-greeting',
    recipient_name: recipientName.value,
    sender_name: senderName.value,
    message: message.value,
    image_url: imageUrl,
    title: 'Ucapan ke Pacar',
  })
}
</script>

<style scoped>
.gift-form { display: flex; flex-direction: column; gap: var(--space-4); }
.field { display: flex; flex-direction: column; gap: var(--space-2); margin-bottom: var(--space-2); }
.field__label { font-family: var(--font-display); font-size: 0.9rem; margin-bottom: 4px; display: block; }
.image-preview {
  margin-top: var(--space-2);
  max-height: 160px;
  border-radius: var(--radius-squircle);
  border: var(--border-width) solid var(--color-border);
  box-shadow: var(--shadow-brutal-sm);
  object-fit: contain;
}
</style>