import { describe, it, expect } from 'vitest'
import { filterToCss, photoCountForLayout, gridForLayout } from '../photobooth.js'

describe('helper photobooth', () => {
  it('mengubah filter menjadi CSS filter', () => {
    expect(filterToCss('bw')).toContain('grayscale')
    expect(filterToCss('vintage')).toContain('sepia')
    expect(filterToCss('unknown')).toBe('none')
  })

  it('menentukan jumlah foto tiap layout', () => {
    expect(photoCountForLayout('polaroid-single')).toBe(1)
    expect(photoCountForLayout('strip-1x3')).toBe(3)
    expect(photoCountForLayout('grid-3x3')).toBe(9)
  })

  it('menentukan grid sesuai orientasi', () => {
    expect(gridForLayout('strip-1x4', 'vertical')).toEqual({ cols: 1, rows: 4 })
    expect(gridForLayout('strip-1x4', 'horizontal')).toEqual({ cols: 4, rows: 1 })
    expect(gridForLayout('polaroid-single')).toEqual({ cols: 1, rows: 1 })
  })
})
