// ============================================================
// Pinia store untuk state photobooth (room, role, name, photos)
// ============================================================
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePhotoboothStore = defineStore('photobooth', () => {
  const sessionId = ref(null)    // id sesi duo (/booth/duo/:sessionId)
  const roomCode = ref(null)     // kompatibilitas lama
  const role = ref(null)          // 'host' | 'guest'
  const mode = ref('single')      // 'single' | 'two' | 'duo'
  const displayName = ref('')
  const photos = ref([])         // dataURL foto yang diambil (gabungan host+guest)
  const layout = ref('strip-1x4') // 'strip-1x3' | 'strip-1x4' | 'grid-2x2' | 'grid-3x3' | 'grid-4x4'
  const orientation = ref('vertical') // 'vertical' | 'horizontal'
  const timerSeconds = ref(3)     // default 3 detik
  const customization = ref({
    background: '#FFFFFF',
    borderColor: '#1A1A1A',
    borderWidth: 3,
    radius: 16,
    gap: 8,
    stickerSize: 48,
    stickers: [], // {id, emoji, x, y, size, rotation}
    title: '',
    footer: '',
    filter: 'natural', // natural | vintage | grainy | bw | soft
    frameStyle: 'rounded', // sharp | rounded | polaroid | film | minimalist
  })

  const isHost = computed(() => role.value === 'host')

  function setSession(id, roleValue, name) {
    sessionId.value = id
    roomCode.value = id
    role.value = roleValue
    displayName.value = name || displayName.value || ''
    mode.value = 'duo'
  }

  function setRoom(code, roleValue, name) {
    roomCode.value = code
    sessionId.value = code
    role.value = roleValue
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
    mode.value = 'single'
    displayName.value = ''
    photos.value = []
    layout.value = 'strip-1x4'
    orientation.value = 'vertical'
    timerSeconds.value = 3
    customization.value = {
      background: '#FFFFFF',
      borderColor: '#1A1A1A',
      borderWidth: 3,
      radius: 16,
      gap: 8,
      stickerSize: 48,
      stickers: [],
      title: '',
      footer: '',
      filter: 'natural',
      frameStyle: 'rounded',
    }
  }

  function setMode(m) { mode.value = m }

  return { sessionId, roomCode, role, mode, displayName, photos, layout, orientation, timerSeconds, customization, isHost, setSession, setRoom, setMode, addPhoto, removeLastPhoto, reset }
})