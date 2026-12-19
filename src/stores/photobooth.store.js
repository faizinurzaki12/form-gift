// ============================================================
// Pinia store untuk state photobooth (room, role, name, photos)
// ============================================================
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePhotoboothStore = defineStore('photobooth', () => {
  const sessionId = ref(null)    // id sesi duo (/booth/duo/:sessionId)
  const roomCode = ref(null)     // kompatibilitas lama
  const role = ref(null)          // 'host' | 'guest'
  const sessionStarted = ref(false) // sesi duo sudah dimulai Host
  const mode = ref('single')      // 'single' | 'two' | 'duo'
  const displayName = ref('')
  const photos = ref([])         // dataURL foto yang diambil (gabungan host+guest)
  const layout = ref('strip-1x4') // 'strip-1x3' | 'strip-1x4' | 'grid-2x2' | 'grid-3x3' | 'grid-4x4'
  const orientation = ref('vertical') // 'vertical' | 'horizontal'
  const timerSeconds = ref(3)     // default 3 detik
  // Posisi kamera saat capture berdua: together | host | guest | alternate
  const cameraMode = ref('together')
  const customization = ref({
    background: '#FFFFFF',
    pattern: 'none',
    borderColor: '#1A1A1A',
    textColor: '#1A1A1A',
    font: "'Space Grotesk', sans-serif",
    borderWidth: 3,
    radius: 16,
    gap: 8,
    stickerSize: 48,
    stickers: [], // {id, emoji, x, y, size, rotation}
    title: '',
    footer: 'GiftBooth',
    filter: 'natural', // natural | vintage | grainy | bw | soft
    filterBaked: false, // true jika filter sudah diterapkan saat capture
    frameStyle: 'rounded', // sharp | rounded | polaroid | film | minimalist
    templateId: '',
    templateName: '',
    templateCategory: '',
  })

  const isHost = computed(() => role.value === 'host')

  function setSession(id, roleValue, name) {
    sessionId.value = id
    roomCode.value = id
    role.value = roleValue
    sessionStarted.value = false
    displayName.value = name || displayName.value || ''
    mode.value = 'duo'
  }

  function setRoom(code, roleValue, name) {
    roomCode.value = code
    sessionId.value = code
    role.value = roleValue
    sessionStarted.value = false
    displayName.value = name || displayName.value || ''
    mode.value = 'two'
  }

  function addPhoto(dataUrl) {
    if (dataUrl && !photos.value.includes(dataUrl)) photos.value.push(dataUrl)
  }

  function removeLastPhoto() {
    if (photos.value.length) photos.value.pop()
  }

  function reset() {
    sessionId.value = null
    roomCode.value = null
    role.value = null
    sessionStarted.value = false
    mode.value = 'single'
    displayName.value = ''
    photos.value = []
    layout.value = 'strip-1x4'
    orientation.value = 'vertical'
    timerSeconds.value = 3
    cameraMode.value = 'together'
    customization.value = {
      background: '#FFFFFF',
      pattern: 'none',
      borderColor: '#1A1A1A',
      textColor: '#1A1A1A',
      font: "'Space Grotesk', sans-serif",
      borderWidth: 3,
      radius: 16,
      gap: 8,
      stickerSize: 48,
      stickers: [],
      title: '',
      footer: 'GiftBooth',
      filter: 'natural',
      filterBaked: false,
      frameStyle: 'rounded',
      templateId: '',
      templateName: '',
      templateCategory: '',
    }
  }

  function setMode(m) { mode.value = m }

  return { sessionId, roomCode, role, sessionStarted, mode, displayName, photos, layout, orientation, timerSeconds, cameraMode, customization, isHost, setSession, setRoom, setMode, addPhoto, removeLastPhoto, reset }
})