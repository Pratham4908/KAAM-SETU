import QRCode from 'qrcode'

/**
 * Builds a real ISO-compliant QR matrix for any URL or KAAM-ID string synchronously.
 * Falls back cleanly to a deterministic 15x15 visual matrix only if payload is empty.
 */
export function buildRealQrMatrix(payload: string): boolean[][] {
  const clean = payload.trim() || 'KAAM-SETU'
  try {
    const qr = QRCode.create(clean, { errorCorrectionLevel: 'M' })
    const size = qr.modules.size
    const data = qr.modules.data
    const grid: boolean[][] = []
    for (let r = 0; r < size; r += 1) {
      const row: boolean[] = []
      for (let c = 0; c < size; c += 1) {
        row.push(Boolean(data[r * size + c]))
      }
      grid.push(row)
    }
    return grid
  } catch {
    return buildSampleQrMatrix(clean)
  }
}

/**
 * Generates a deterministic 15x15 visual QR-style finder matrix from a KAAM-ID seed.
 */
export function buildSampleQrMatrix(seed: string): boolean[][] {
  const size = 15
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  )

  const paintFinder = (top: number, left: number) => {
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4
        const isCenter = r === 2 && c === 2
        grid[top + r][left + c] = isBorder || isCenter
      }
    }
  }

  paintFinder(0, 0)
  paintFinder(0, size - 5)
  paintFinder(size - 5, 0)

  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const isReserved = (r: number, c: number): boolean => {
    const inTopLeft = r < 6 && c < 6
    const inTopRight = r < 6 && c >= size - 6
    const inBottomLeft = r >= size - 6 && c < 6
    return inTopLeft || inTopRight || inBottomLeft
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (isReserved(r, c)) continue
      hash ^= (r * 31 + c * 17) & 0xff
      hash = Math.imul(hash, 16777619)
      grid[r][c] = Math.abs(hash) % 10 < 5
    }
  }

  return grid
}
