// ============================================================
// Helper photobooth bersama (filter, layout, jumlah foto)
// ============================================================
// Dipakai oleh kamera, editor, dan halaman photobooth supaya
// aturan filter/grid tidak diduplikasi di banyak tempat.

// Ubah nama filter menjadi CSS filter.
export function filterToCss(filter) {
  switch (filter) {
    case 'natural': return 'brightness(1.02) saturate(1.05)'
    case 'vintage': return 'sepia(0.4) contrast(1.1) brightness(0.9)'
    case 'grainy': return 'contrast(1.05) brightness(0.95) saturate(0.9)'
    case 'bw': return 'grayscale(1) contrast(1.05)'
    case 'soft': return 'brightness(1.08) contrast(0.9) saturate(0.9)'
    default: return 'none'
  }
}

// Jumlah foto yang dibutuhkan untuk setiap layout.
export function photoCountForLayout(layout) {
  switch (layout) {
    case 'polaroid-single': return 1
    case '2-horizontal': return 2
    case 'strip-1x3': return 3
    case 'strip-1x4': return 4
    case 'grid-2x2': return 4
    case 'grid-3x3': return 9
    case 'grid-4x4': return 16
    default: return 4
  }
}

// Radius sudut foto mengikuti frame style yang dipilih, bukan tema web.
export function photoRadiusForFrame(frameStyle, radius = 0) {
  const value = Math.max(0, Number(radius) || 0)
  switch (frameStyle) {
    case 'sharp': return 0
    case 'polaroid': return Math.min(value, 4)
    case 'film': return Math.min(value, 2)
    case 'minimalist': return Math.min(value, 8)
    default: return value
  }
}

// Konfigurasi grid CSS untuk editor berdasarkan layout + orientasi.
export function gridForLayout(layout, orientation = 'vertical') {
  const horizontal = orientation === 'horizontal'
  switch (layout) {
    case 'polaroid-single':
    case 'single-1':
      return { cols: 1, rows: 1 }
    case '2-horizontal':
      return { cols: 2, rows: 1 }
    case 'strip-1x3':
      return horizontal ? { cols: 3, rows: 1 } : { cols: 1, rows: 3 }
    case 'strip-1x4':
      return horizontal ? { cols: 4, rows: 1 } : { cols: 1, rows: 4 }
    case 'grid-2x2':
      return { cols: 2, rows: 2 }
    case 'grid-3x3':
      return { cols: 3, rows: 3 }
    case 'grid-4x4':
      return { cols: 4, rows: 4 }
    default:
      return { cols: 2, rows: 2 }
  }
}
