<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="$router.push('/')" style="margin-bottom:12px;">← Kembali</BrutalButton>
    <h1>Photobooth 📸</h1>
    <p class="subtitle">Pilih mode photobooth.</p>

    <div class="grid grid-3">
      <SquircleCard>
        <h2>Sendiri</h2>
        <p>Satu perangkat, satu kamera. Foto berurutan + custom frame.</p>
        <router-link to="/photobooth/solo" class="brutal-btn" style="margin-top:12px; display:inline-flex;">Mulai Solo</router-link>
      </SquircleCard>

      <SquircleCard>
        <h2>Photobooth Berdua</h2>
        <p>Buat sesi otomatis dan bagikan link undangan. Tanpa kode manual.</p>
        <BrutalInput v-model="hostName" label="Nama Kamu (host)" placeholder="Nama kamu" style="margin-top:8px;" />
        <BrutalButton @click="createDuo" :loading="creating" block style="margin-top:12px;">Buat Sesi Berdua</BrutalButton>
      </SquircleCard>

      <SquircleCard>
        <h2>Pengaturan</h2>
        <p>Ubah gaya tampilan (style) dan warna tema aplikasi.</p>
        <router-link to="/settings" class="brutal-btn" style="margin-top:12px; display:inline-flex;">Buka Pengaturan</router-link>
      </SquircleCard>
    </div>
  </section>
</template>

<script setup>
import SquircleCard from '../../components/ui/SquircleCard.vue'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import BrutalInput from '../../components/ui/BrutalInput.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePhotoboothStore } from '../../stores/photobooth.store.js'
import { deleteExpiredPhotos } from '../../services/supabase/photobooth.repository.js'

const router = useRouter()
const store = usePhotoboothStore()
const hostName = ref('')
const creating = ref(false)

async function createDuo() {
  creating.value = true
  try {
    const name = hostName.value.trim() || 'Host'
    const sessionId = (crypto && crypto.randomUUID) ? crypto.randomUUID() : 'sesi-' + Date.now().toString(36)
    store.reset()
    store.setSession(sessionId, 'host', name)
    router.push(`/booth/duo/${sessionId}`)
  } finally {
    creating.value = false
  }
}

deleteExpiredPhotos().catch(() => {})
</script>

<style scoped>
.subtitle { opacity: 0.7; margin-bottom: var(--space-6); }
</style>