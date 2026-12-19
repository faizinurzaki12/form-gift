import { describe, it, expect } from 'vitest'
import {
  PHOTOBOOTH_TEMPLATE_CATEGORIES,
  ALL_TEMPLATE_PRESETS,
} from '../photoboothTemplates.js'

describe('data template photobooth', () => {
  it('memiliki tepat 6 kategori sesuai Diskusi 6', () => {
    expect(PHOTOBOOTH_TEMPLATE_CATEGORIES.map((category) => category.id)).toEqual([
      'klasik',
      'polaroid',
      'film',
      'fourcut',
      'bw',
      'birthday',
    ])
  })

  it('memiliki minimal 6 preset di setiap kategori', () => {
    expect(ALL_TEMPLATE_PRESETS).toHaveLength(36)
    PHOTOBOOTH_TEMPLATE_CATEGORIES.forEach((category) => {
      expect(category.presets.length).toBeGreaterThanOrEqual(6)
    })
  })

  it('memakai footer GiftBooth untuk semua preset', () => {
    ALL_TEMPLATE_PRESETS.forEach((preset) => {
      expect(preset.footer).toBe('GiftBooth')
    })
  })

  it('memiliki id preset yang unik', () => {
    const ids = ALL_TEMPLATE_PRESETS.map((preset) => preset.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
