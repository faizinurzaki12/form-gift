<template>
  <section class="page-container">
    <BrutalButton variant="ghost" @click="$router.push('/')" style="margin-bottom:12px;">← Kembali</BrutalButton>
    <div class="settings-grid">
      <!-- Live Preview di atas -->
      <SquircleCard class="preview-card">
        <h2>Live Preview</h2>
        <div class="live-preview">
          <header class="live-preview__navbar">Navbar</header>
          <div class="live-preview__body">
            <div class="live-preview__card">
              <h3>Card Title</h3>
              <p>Teks utama dengan kontras yang nyaman.</p>
              <input class="live-preview__input" type="text" placeholder="Input field contoh" />
              <button class="live-preview__btn">Tombol Aksen</button>
            </div>
          </div>
        </div>
      </SquircleCard>

      <!-- Panel pengaturan di bawah -->
      <SquircleCard class="settings-card">
        <h1>Pengaturan Tampilan</h1>
        <p class="subtitle">Pilih gaya desain dan kustomisasi warna.</p>

        <div class="controls-grid">
        <!-- Design styles as visual cards -->
        <div class="control">
          <label>Gaya Desain</label>
          <div class="style-grid">
            <button
              v-for="s in theme.DESIGN_STYLES"
              :key="s.id"
              type="button"
              class="style-card"
              :class="{ 'style-card--active': theme.style === s.id }"
              @click="theme.setStyle(s.id)"
            >
              <span class="style-card__preview" :class="`style-preview--${s.id}`"></span>
              <span class="style-card__name">{{ s.name }}</span>
            </button>
          </div>
        </div>

        <!-- Color controls -->
        <div class="control">
          <label>Warna</label>
          <div class="color-controls">
            <div v-for="(label, key) in colorLabels" :key="key" class="color-control">
              <span class="color-control__label">{{ label }}</span>
              <div class="color-control__inputs">
                <input type="color" v-model="theme.colors[key]" />
                <div class="palette">
                  <button
                    v-for="c in theme.COLOR_PALETTE"
                    :key="c"
                    type="button"
                    class="palette-dot"
                    :style="{ backgroundColor: c }"
                    @click="theme.setColor(key, c)"
                  ></button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Text size -->
        <div class="control">
          <label>Ukuran Teks</label>
          <div class="segmented">
            <button
              v-for="opt in ['small','normal','large']"
              :key="opt"
              type="button"
              class="segmented__btn"
              :class="{ 'segmented__btn--active': theme.textSize === opt }"
              @click="theme.setTextSize(opt)"
            >
              {{ opt === 'small' ? 'Kecil' : opt === 'normal' ? 'Normal' : 'Besar' }}
            </button>
          </div>
        </div>

        <!-- Radius sliders -->
        <div class="control">
          <label>Border Radius Card: {{ theme.cardRadius }}px</label>
          <input type="range" min="0" max="40" v-model.number="theme.cardRadius" @input="theme.setCardRadius(theme.cardRadius)" />
        </div>
        <div class="control">
          <label>Border Radius Tombol: {{ theme.buttonRadius }}px</label>
          <input type="range" min="0" max="40" v-model.number="theme.buttonRadius" @input="theme.setButtonRadius(theme.buttonRadius)" />
        </div>

        </div>

        <div class="actions">
          <BrutalButton @click="theme.reset()">Reset Default</BrutalButton>
        </div>
      </SquircleCard>

    </div>
  </section>
</template>

<script setup>
import SquircleCard from '../../components/ui/SquircleCard.vue'
import BrutalButton from '../../components/ui/BrutalButton.vue'
import { useThemeStore } from '../../stores/theme.store.js'

const theme = useThemeStore()

const colorLabels = {
  bg: 'Background Halaman',
  card: 'Warna Card',
  navbar: 'Warna Navbar',
  text: 'Warna Teks Utama',
  button: 'Warna Tombol/Aksen',
}
</script>

<style scoped>
.settings-grid { display: grid; grid-template-columns: 1fr; gap: var(--space-6); }
.controls-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); margin-top: var(--space-4); }
@media (max-width: 900px) { .controls-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .controls-grid { grid-template-columns: 1fr; } }
.subtitle { opacity: 0.7; margin-bottom: var(--space-4); }
.control { display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-4); }
.control label { font-family: var(--font-display); font-size: 0.9rem; }
.style-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-2); margin-top: var(--space-2); }
@media (max-width: 720px) { .style-grid { grid-template-columns: repeat(2, 1fr); } }
.style-card {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 8px; border: 2px solid var(--color-border); border-radius: var(--radius-squircle);
  background-color: var(--color-card); cursor: pointer;
}
.style-card--active { outline: 3px solid var(--color-button); }
.style-card__preview { width: 100%; height: 40px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.1); }
.style-card__name { font-size: 0.75rem; font-family: var(--font-display); text-align: center; }

/* Style previews (simple visual hints) */
.style-preview--minimalist { background: linear-gradient(135deg, #f8fafc, #e2e8f0); }
.style-preview--neobrutalism { background: #FFD93D; box-shadow: 3px 3px 0 #1A1A1A; }
.style-preview--claymorphism { background: linear-gradient(145deg, #ffffff, #e6e6e6); }
.style-preview--neomorphism { background: #F8FAFC; box-shadow: inset 2px 2px 5px rgba(0,0,0,0.1); }
.style-preview--glassmorphism { background: rgba(255,255,255,0.3); backdrop-filter: blur(6px); }
.style-preview--skeuomorphism { background: linear-gradient(180deg, #f7f7f7, #e0e0e0); }
.style-preview--maximalism { background: linear-gradient(135deg, #fff7ec, #ffe0f0); }

.color-controls { display: flex; flex-direction: column; gap: var(--space-4); margin-top: var(--space-2); }
.color-control { display: flex; flex-direction: column; gap: 6px; }
.color-control__label { font-size: 0.85rem; font-family: var(--font-display); }
.color-control__inputs { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
.palette { display: flex; flex-wrap: wrap; gap: 4px; }
.palette-dot { width: 20px; height: 20px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.2); cursor: pointer; }
.segmented { display: flex; gap: var(--space-2); }
.segmented__btn {
  padding: 8px 12px; border: 2px solid var(--color-border); border-radius: var(--radius-button);
  background-color: var(--color-card); cursor: pointer; font-family: var(--font-display); font-size: 0.85rem;
}
.segmented__btn--active { background-color: var(--color-button); color: #FFFFFF; }
.actions { margin-top: var(--space-6); }
@media (max-width: 600px) {
  .page-container { padding: var(--space-4); }
  .palette-dot { width: 24px; height: 24px; }
  .segmented__btn { min-height: 40px; }
}

.live-preview { border: 2px solid var(--color-border); border-radius: var(--radius-card); overflow: hidden; margin-top: var(--space-3); max-height: 260px; }
.live-preview__input {
  width: 100%; margin-top: 8px; padding: 8px 10px;
  border: 2px solid var(--color-border); border-radius: var(--radius-button);
  background-color: var(--color-card); color: var(--color-text);
}
.live-preview__navbar { background-color: var(--color-navbar); color: var(--color-text); padding: 10px 12px; font-family: var(--font-display); }
.live-preview__body { background-color: var(--color-bg); padding: var(--space-4); }
.live-preview__card {
  background-color: var(--color-card); border: 2px solid var(--color-border);
  border-radius: var(--radius-card); padding: var(--space-4); color: var(--color-text);
  box-shadow: var(--shadow-brutal-sm);
}
.live-preview__card h3 { margin-bottom: 6px; }
.live-preview__btn {
  margin-top: 8px; padding: 8px 12px; border: 2px solid var(--color-border);
  border-radius: var(--radius-button); background-color: var(--color-button); color: #FFFFFF;
  font-family: var(--font-display); cursor: pointer;
}
</style>