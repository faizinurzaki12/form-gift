// ============================================================
// Composable useTheme — terapkan style & warna ke dokumen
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

    // Terapkan warna kustom sebagai CSS variables
    const c = store.colors
    root.style.setProperty('--color-bg', c.bg)
    root.style.setProperty('--color-text', c.text)
    root.style.setProperty('--color-border', c.border)
    root.style.setProperty('--color-primary', c.primary)
    root.style.setProperty('--color-secondary', c.secondary)
    root.style.setProperty('--color-accent', c.accent)
    root.style.setProperty('--color-yellow', c.accent)
    root.style.setProperty('--color-pink', c.primary)
    root.style.setProperty('--color-blue', c.secondary)
  }

  onMounted(() => {
    apply()
  })

  watch(() => [store.style, store.colors], () => apply(), { deep: true })

  return { store, apply }
}
