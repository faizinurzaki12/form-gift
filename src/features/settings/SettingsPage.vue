<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="$router.push('/')" style="margin-bottom:12px;">← Kembali</BrutalButton>
    <SquircleCard>
      <h1>Pengaturan Tampilan</h1>
      <p class="subtitle">Pilih gaya (style) dan warna tema aplikasi.</p>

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

      <div class="color-grid">
        <div class="control" v-for="(label, key) in colorLabels" :key="key">
          <label>{{ label }}</label>
          <input type="color" v-model="theme.colors[key]" />
          <span class="color-hex">{{ theme.colors[key] }}</span>
        </div>
      </div>

      <div class="actions">
        <BrutalButton @click="reset">Reset Default</BrutalButton>
      </div>
    </SquircleCard>
  </section>
</template>

<script setup>
import SquircleCard from '../../components/ui/SquircleCard.vue'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import { useThemeStore } from '../../stores/theme.store.js'

const theme = useThemeStore()

const colorLabels = {
  bg: 'Background',
  text: 'Teks',
  border: 'Border',
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
}

function reset() { theme.reset() }
</script>

<style scoped>
.subtitle { opacity: 0.7; margin-bottom: var(--space-4); }
.control { display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-3); }
.control label { font-family: var(--font-display); font-size: 0.9rem; }
.color-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); margin-top: var(--space-4); }
.color-grid .control { margin-top: 0; }
.color-hex { font-size: 0.8rem; opacity: 0.7; }
.actions { margin-top: var(--space-6); }
@media (max-width: 720px) { .color-grid { grid-template-columns: 1fr 1fr; } }
</style>