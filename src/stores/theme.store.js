// ============================================================
// Pinia store untuk tema/style aplikasi (Update 8)
// ============================================================
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'birthday-theme'

export const DESIGN_STYLES = [
  { id: 'minimalist', name: 'Minimalist' },
  { id: 'neobrutalism', name: 'Neobrutalism' },
  { id: 'claymorphism', name: 'Claymorphism' },
  { id: 'neomorphism', name: 'Neomorphism' },
  { id: 'glassmorphism', name: 'Glassmorphism' },
  { id: 'skeuomorphism', name: 'Skeuomorphism' },
  { id: 'maximalism', name: 'Maximalism' },
]

export const COLOR_PALETTE = [
  '#F8FAFC', '#FFFFFF', '#1A1A1A', '#FF6B9D', '#4D96FF', '#FFD93D',
  '#6BCB77', '#B388FF', '#FF9F43', '#FFF7EC', '#F3EEFF', '#EAF6FF',
]

const DEFAULTS = {
  style: 'neobrutalism',
  colors: {
    bg: '#F8FAFC',
    card: '#FFFFFF',
    navbar: '#FFD93D',
    text: '#1A1A1A',
    button: '#FF6B9D',
  },
  textSize: 'normal',
  cardRadius: 20,
  buttonRadius: 16,
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return JSON.parse(JSON.stringify(DEFAULTS))
    const parsed = JSON.parse(raw)
    return {
      style: parsed.style || DEFAULTS.style,
      colors: { ...DEFAULTS.colors, ...(parsed.colors || {}) },
      textSize: parsed.textSize || DEFAULTS.textSize,
      cardRadius: typeof parsed.cardRadius === 'number' ? parsed.cardRadius : DEFAULTS.cardRadius,
      buttonRadius: typeof parsed.buttonRadius === 'number' ? parsed.buttonRadius : DEFAULTS.buttonRadius,
    }
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULTS))
  }
}

export const useThemeStore = defineStore('theme', () => {
  const initial = load()
  const style = ref(initial.style)
  const colors = ref(initial.colors)
  const textSize = ref(initial.textSize)
  const cardRadius = ref(initial.cardRadius)
  const buttonRadius = ref(initial.buttonRadius)

  function setStyle(s) { style.value = s }
  function setColor(key, value) { colors.value[key] = value }
  function setTextSize(s) { textSize.value = s }
  function setCardRadius(v) { cardRadius.value = v }
  function setButtonRadius(v) { buttonRadius.value = v }
  function reset() {
    style.value = DEFAULTS.style
    colors.value = { ...DEFAULTS.colors }
    textSize.value = DEFAULTS.textSize
    cardRadius.value = DEFAULTS.cardRadius
    buttonRadius.value = DEFAULTS.buttonRadius
  }

  watch([style, colors, textSize, cardRadius, buttonRadius], () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        style: style.value,
        colors: colors.value,
        textSize: textSize.value,
        cardRadius: cardRadius.value,
        buttonRadius: buttonRadius.value,
      }))
    } catch (e) { /* ignore */ }
  }, { deep: true })

  return {
    style, colors, textSize, cardRadius, buttonRadius,
    setStyle, setColor, setTextSize, setCardRadius, setButtonRadius, reset,
    DESIGN_STYLES, COLOR_PALETTE, DEFAULTS,
  }
})