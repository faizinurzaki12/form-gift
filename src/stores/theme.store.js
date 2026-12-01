// ============================================================
// Pinia store untuk tema/style aplikasi (preset visual)
// ============================================================
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'birthday-theme'

export const NAVBAR_PRESETS = [
  { id: 'clean-white', name: 'Putih Bersih', colors: { bg: '#FFFFFF', text: '#1A1A1A', border: '#E0E0E0', primary: '#FF6B9D', secondary: '#4D96FF', accent: '#FFD93D' } },
  { id: 'elegant-black', name: 'Hitam Elegan', colors: { bg: '#1A1A1A', text: '#FFFFFF', border: '#333333', primary: '#FFD93D', secondary: '#FF6B9D', accent: '#4D96FF' } },
  { id: 'pastel-pink', name: 'Pink Pastel', colors: { bg: '#FFF0F5', text: '#5A2D3A', border: '#F7C6D9', primary: '#FF6B9D', secondary: '#B388FF', accent: '#FFD93D' } },
  { id: 'sky-blue', name: 'Biru Langit', colors: { bg: '#EAF6FF', text: '#1A3A5A', border: '#B6D9F2', primary: '#4D96FF', secondary: '#6BCB77', accent: '#FFD93D' } },
  { id: 'vintage-cream', name: 'Cream Vintage', colors: { bg: '#FFF7EC', text: '#3B2F2F', border: '#D9C7A8', primary: '#FF9F43', secondary: '#6BCB77', accent: '#FFD93D' } },
  { id: 'lilac', name: 'Lilac', colors: { bg: '#F3EEFF', text: '#3D2C5A', border: '#D8CCF0', primary: '#B388FF', secondary: '#FF6B9D', accent: '#FFD93D' } },
]

export const CARD_PRESETS = [
  { id: 'sharp', name: 'Sudut Tegas / Kotak' },
  { id: 'rounded', name: 'Sudut Melengkung / Rounded' },
  { id: 'polaroid', name: 'Bingkai Polaroid Klasik' },
  { id: 'film', name: 'Strip Film Bioskop' },
  { id: 'minimalist', name: 'Bingkai Aesthetic Minimalis' },
]

const DEFAULTS = {
  style: 'newbrutalism',
  navbarPreset: 'clean-white',
  cardPreset: 'rounded',
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw)
    return {
      style: parsed.style || DEFAULTS.style,
      navbarPreset: parsed.navbarPreset || DEFAULTS.navbarPreset,
      cardPreset: parsed.cardPreset || DEFAULTS.cardPreset,
    }
  } catch (e) {
    return { ...DEFAULTS }
  }
}

export const useThemeStore = defineStore('theme', () => {
  const initial = load()
  const style = ref(initial.style)
  const navbarPreset = ref(initial.navbarPreset)
  const cardPreset = ref(initial.cardPreset)

  const colors = ref((NAVBAR_PRESETS.find((p) => p.id === initial.navbarPreset) || NAVBAR_PRESETS[0]).colors)

  function setStyle(s) { style.value = s }
  function setNavbarPreset(id) {
    navbarPreset.value = id
    const preset = NAVBAR_PRESETS.find((p) => p.id === id)
    if (preset) colors.value = { ...preset.colors }
  }
  function setCardPreset(id) { cardPreset.value = id }
  function reset() {
    style.value = DEFAULTS.style
    navbarPreset.value = DEFAULTS.navbarPreset
    setNavbarPreset(DEFAULTS.navbarPreset)
    cardPreset.value = DEFAULTS.cardPreset
  }

  watch([style, navbarPreset, cardPreset, colors], () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ style: style.value, navbarPreset: navbarPreset.value, cardPreset: cardPreset.value }))
    } catch (e) { /* ignore */ }
  }, { deep: true })

  return { style, navbarPreset, cardPreset, colors, setStyle, setNavbarPreset, setCardPreset, reset, DEFAULTS, NAVBAR_PRESETS, CARD_PRESETS }
})