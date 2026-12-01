// ============================================================
// Pinia store untuk tema/style aplikasi (custom colors & style)
// ============================================================
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'birthday-theme'

const DEFAULTS = {
  style: 'newbrutalism',
  colors: {
    bg: '#FFF7EC',
    text: '#1A1A1A',
    border: '#1A1A1A',
    primary: '#FF6B9D',
    secondary: '#4D96FF',
    accent: '#FFD93D',
  },
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULTS, colors: { ...DEFAULTS.colors } }
    const parsed = JSON.parse(raw)
    return {
      style: parsed.style || DEFAULTS.style,
      colors: { ...DEFAULTS.colors, ...(parsed.colors || {}) },
    }
  } catch (e) {
    return { ...DEFAULTS, colors: { ...DEFAULTS.colors } }
  }
}

export const useThemeStore = defineStore('theme', () => {
  const initial = load()
  const style = ref(initial.style)
  const colors = ref(initial.colors)

  function setStyle(s) { style.value = s }
  function setColor(key, value) { colors.value[key] = value }
  function reset() {
    style.value = DEFAULTS.style
    colors.value = { ...DEFAULTS.colors }
  }

  watch([style, colors], () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ style: style.value, colors: colors.value }))
    } catch (e) { /* ignore */ }
  }, { deep: true })

  return { style, colors, setStyle, setColor, reset, DEFAULTS }
})