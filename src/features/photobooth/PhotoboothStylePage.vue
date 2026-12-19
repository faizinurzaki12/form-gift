<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="$router.push('/photobooth')" style="margin-bottom:12px;">
      ← Kembali
    </BrutalButton>

    <div class="style-header">
      <h1>Pilih Style Photobooth 📸</h1>
      <p class="subtitle">
        Langkah 2 dari 2: klik template untuk melihat pratinjau, lalu tekan
        <strong>Gunakan Template Ini</strong> untuk langsung masuk ke kamera{{ mode === 'duo' ? ' dan membuat sesi berdua' : '' }}.
      </p>
    </div>

    <div class="squircle-card">
      <TemplateStudioPanel @apply="applyTemplate" />
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import TemplateStudioPanel from '../../components/photobooth/TemplateStudioPanel.vue'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { applyTemplatePreset, getTemplatePreset } from '../../data/photoboothTemplates.js'

const route = useRoute()
const router = useRouter()
const store = usePhotoboothStore()

const mode = computed(() => (route.query.mode === 'duo' ? 'duo' : 'solo'))
const existingSessionId = computed(() => String(route.query.sessionId || ''))

onMounted(() => {
  if (!store.customization.templateId) {
    applyTemplatePreset(store, getTemplatePreset('klasik-sepia'))
  }
})

function applyTemplate(preset) {
  applyTemplatePreset(store, preset)

  if (mode.value === 'duo') {
    const wasStarted = store.sessionStarted
    const hostName = store.displayName || 'Host'
    const sessionId = existingSessionId.value || store.sessionId || newSessionId()
    store.setSession(sessionId, 'host', hostName)
    store.sessionStarted = wasStarted
    router.push(`/booth/duo/${sessionId}`)
    return
  }

  store.sessionId = null
  store.roomCode = null
  store.role = null
  store.sessionStarted = false
  store.photos = []
  store.setMode('single')
  router.push('/photobooth/solo')
}

function newSessionId() {
  const random = globalThis.crypto?.randomUUID?.()
  return random || 'sesi-' + Date.now().toString(36)
}
</script>

<style scoped>
.style-header { margin-bottom: var(--space-5); }
.style-header h1 { font-family: var(--font-display); margin-bottom: var(--space-2); }
.subtitle { opacity: 0.7; font-size: 0.9rem; line-height: 1.5; }
</style>
