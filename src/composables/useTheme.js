// ============================================================
// Composable useTheme — terapkan style & warna ke dokumen (Update 8)
// ============================================================
import { watch, onMounted } from 'vue'
import { useThemeStore } from '../stores/theme.store.js'

export function useTheme() {
  const store = useThemeStore()

  function apply() {
    const root = document.documentElement
    // Hapus kelas theme-* lama
    Array.from(root.classList).forEach((cls) => {
      if (cls.startsWith('theme-')) root.classList.remove(cls)
    })
    root.classList.add(`theme-${store.style}`)

    const c = store.colors
    root.style.setProperty('--color-bg', c.bg)
    root.style.setProperty('--color-card', c.card)
    root.style.setProperty('--color-navbar', c.navbar)
    root.style.setProperty('--color-text', c.text)
    root.style.setProperty('--color-button', c.button)
    // Kompatibilitas variabel lama
    root.style.setProperty('--color-cream', c.bg)
    root.style.setProperty('--color-ink', c.text)
    root.style.setProperty('--color-border', c.text)
    root.style.setProperty('--color-primary', c.button)
    root.style.setProperty('--color-secondary', c.button)
    root.style.setProperty('--color-yellow', c.navbar)
    root.style.setProperty('--color-pink', c.button)
    root.style.setProperty('--color-blue', c.button)
    root.style.setProperty('--radius-card', store.cardRadius + 'px')
    root.style.setProperty('--radius-button', store.buttonRadius + 'px')
    root.style.setProperty('--radius-squircle', store.cardRadius + 'px')
    root.style.setProperty('--radius-squircle-lg', (store.cardRadius + 8) + 'px')

    const sizeMap = { small: '14px', normal: '16px', large: '18px' }
    root.style.fontSize = sizeMap[store.textSize] || '16px'
  }

  onMounted(() => apply())
  watch(() => [store.style, store.colors, store.textSize, store.cardRadius, store.buttonRadius], () => apply(), { deep: true })

  return { store, apply }
}
