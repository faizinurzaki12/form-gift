<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="$router.push('/')" style="margin-bottom:12px;">← Kembali</BrutalButton>
    <SquircleCard>
      <h1>Pengaturan Tampilan</h1>
      <p class="subtitle">Pilih gaya, warna navbar/halaman, dan bingkai card.</p>

      <div class="control">
        <label>Gaya (Style)</label>
        <select v-model="theme.style" class="brutal-input">
          <option value="newbrutalism">New Brutalism</option>
          <option value="claymorphism">Claymorphism</option>
          <option value="neomorphism">Neomorphism</option>
          <option value="glassmorphism">Glassmorphism</option>
          <option value="skeuomorphism">Skeuomorphism</option>
          <option value="minimalism">Minimalism</option>
          <option value="maximalism">Maximalism</option>
        </select>
      </div>

      <div class="control">
        <label>Warna Navbar & Halaman</label>
        <div class="preset-grid">
          <button
            v-for="p in theme.NAVBAR_PRESETS"
            :key="p.id"
            type="button"
            class="preset-chip"
            :class="{ 'preset-chip--active': theme.navbarPreset === p.id }"
            @click="theme.setNavbarPreset(p.id)"
          >
            <span class="color-dot" :style="{ backgroundColor: p.colors.bg, borderColor: p.colors.border }"></span>
            <span class="color-dot" :style="{ backgroundColor: p.colors.primary }"></span>
            <span class="color-dot" :style="{ backgroundColor: p.colors.secondary }"></span>
            <span class="preset-name">{{ p.name }}</span>
          </button>
        </div>
      </div>

      <div class="control">
        <label>Bentuk Card Layout</label>
        <div class="preset-grid">
          <button
            v-for="c in theme.CARD_PRESETS"
            :key="c.id"
            type="button"
            class="preset-chip"
            :class="{ 'preset-chip--active': theme.cardPreset === c.id }"
            @click="theme.setCardPreset(c.id)"
          >
            <span class="preset-name">{{ c.name }}</span>
          </button>
        </div>
      </div>

      <div class="actions">
        <BrutalButton @click="theme.reset()">Reset Default</BrutalButton>
      </div>
    </SquircleCard>
  </section>
</template>

<script setup>
import SquircleCard from '../../components/ui/SquircleCard.vue'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import { useThemeStore } from '../../stores/theme.store.js'

const theme = useThemeStore()
</script>

<style scoped>
.subtitle { opacity: 0.7; margin-bottom: var(--space-4); }
.control { display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-4); }
.control label { font-family: var(--font-display); font-size: 0.9rem; }
.preset-grid { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-2); }
.preset-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 12px; border: 2px solid var(--color-border); border-radius: var(--radius-squircle);
  background-color: #FFFFFF; cursor: pointer; font-family: var(--font-display); font-size: 0.85rem;
}
.preset-chip--active { background-color: var(--color-yellow); }
.color-dot { width: 16px; height: 16px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.2); display: inline-block; }
.preset-name { margin-left: 4px; }
.actions { margin-top: var(--space-6); }
</style>