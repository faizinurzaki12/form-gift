<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="$router.push('/')" style="margin-bottom:12px;">← Kembali</BrutalButton>

    <div class="lobby-header">
      <h1>Photobooth GiftBooth 📸</h1>
      <p class="subtitle">Langkah 1 dari 2: pilih mode dulu. Template dipilih di halaman berikutnya.</p>
    </div>

    <div class="mode-grid">
      <SquircleCard>
        <h2>Sendiri</h2>
        <p class="subtitle">Satu perangkat, satu kamera. Pilih template favoritmu, lalu jepret foto sesukanya.</p>
        <BrutalButton @click="goStyle('solo')" block style="margin-top:16px;">Lanjut Pilih Style</BrutalButton>
      </SquircleCard>

      <SquircleCard>
        <h2>Berdua</h2>
        <p class="subtitle">Host memilih style, lalu membagikan link. Partner langsung masuk ke kamera.</p>
        <BrutalInput
          v-model="hostName"
          label="Nama Kamu (Host)"
          placeholder="Nama kamu"
          style="margin-top:12px;"
        />
        <BrutalButton @click="goStyle('duo')" block style="margin-top:12px;">Lanjut Pilih Style</BrutalButton>
      </SquircleCard>
    </div>

    <p class="settings-link">
      Ingin mengubah tema aplikasi? <router-link to="/settings">Buka Pengaturan</router-link>
    </p>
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

function goStyle(mode) {
  store.reset()
  if (mode === 'duo') store.displayName = hostName.value.trim() || 'Host'
  router.push({ path: '/photobooth/style', query: { mode } })
}

deleteExpiredPhotos().catch(() => {})
</script>

<style scoped>
.lobby-header { margin-bottom: var(--space-6); }
.mode-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-5);
}
.mode-grid h2 { font-family: var(--font-display); margin-bottom: var(--space-2); }
.settings-link { margin-top: var(--space-6); font-size: 0.85rem; opacity: 0.75; }
.settings-link a { font-weight: 700; }
@media (max-width: 720px) {
  .mode-grid { grid-template-columns: 1fr; }
}
</style>
