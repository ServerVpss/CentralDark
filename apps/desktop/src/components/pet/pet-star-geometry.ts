// Segredo: irregular anchors derived from the reference, in the occupied art bounds.
const ANCHORS = [
  [0.41, -0.05], [0.58, 0.02], [0.04, 0.12], [0.76, 0.10], [0.78, 0.25],
  [0.00, 0.30], [0.10, 0.43], [0.64, 0.38], [0.66, 0.69], [0.16, 0.79]
] as const

export interface PetStarPoint { x: number; y: number }

function distances(mask: Uint8Array, w: number, h: number) {
  const d = new Float32Array(mask.length)
  const diag = Math.SQRT2
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? 0 : w + h
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      let v = d[i]
      if (x > 0) v = Math.min(v, d[i - 1] + 1)
      if (y > 0) {
        v = Math.min(v, d[i - w] + 1)
        if (x > 0) v = Math.min(v, d[i - w - 1] + diag)
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + diag)
      }
      d[i] = v
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x
      let v = d[i]
      if (x < w - 1) v = Math.min(v, d[i + 1] + 1)
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + 1)
        if (x > 0) v = Math.min(v, d[i + w - 1] + diag)
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + diag)
      }
      d[i] = v
    }
  }
  return d
}

/** Geometry in native cell pixels, independent of display scaling.
 * Separate detached baked sparkles from the artwork; all visible ink
 * remains a clearance obstacle. No fixed transparent-cell positions.
 */
export function petContourStarPositions(rgba: Uint8ClampedArray, w: number, h: number): PetStarPoint[] {
  if (w < 1 || h < 1 || rgba.length !== w * h * 4) return []
  const unit = Math.min(w / 192, h / 208)
  const ink = new Uint8Array(w * h)
  const art = new Uint8Array(ink.length)
  const visited = new Uint8Array(ink.length)
  const queue = new Int32Array(ink.length)
  for (let i = 0; i < ink.length; i++) ink[i] = rgba[i * 4 + 3] >= 32 ? 1 : 0
  let left = w, right = -1, top = h, bottom = -1
  for (let seed = 0; seed < ink.length; seed++) {
    if (!ink[seed] || visited[seed]) continue
    let head = 0, tail = 1
    let x0 = w, x1 = -1, y0 = h, y1 = -1
    queue[0] = seed
    visited[seed] = 1
    while (head < tail) {
      const i = queue[head++], x = i % w, y = Math.floor(i / w)
      x0 = Math.min(x0, x); x1 = Math.max(x1, x)
      y0 = Math.min(y0, y); y1 = Math.max(y1, y)
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue
          const n = ny * w + nx
          if (ink[n] && !visited[n]) {
            visited[n] = 1
            queue[tail++] = n
          }
        }
      }
    }
    if (tail < Math.max(8, 24 * unit * unit) &&
        (tail < Math.max(4, 8 * unit * unit) || Math.max(x1 - x0, y1 - y0) < 15 * unit)) continue
    for (let j = 0; j < tail; j++) art[queue[j]] = 1
    left = Math.min(left, x0); right = Math.max(right, x1)
    top = Math.min(top, y0); bottom = Math.max(bottom, y1)
  }
  if (right <= left || bottom <= top) return []
  const toArt = distances(art, w, h)
  const toInk = distances(ink, w, h)
  // Flood outside the outline; avoid enclosed holes in the drawing.
  const exterior = new Uint8Array(ink.length)
  let head = 0, tail = 0
  const add = (i: number) => {
    if (!exterior[i] && toArt[i] >= 3 * unit) {
      exterior[i] = 1
      queue[tail++] = i
    }
  }
  for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x) }
  for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1) }
  while (head < tail) {
    const i = queue[head++], x = i % w, y = Math.floor(i / w)
    if (x > 0) add(i - 1)
    if (x < w - 1) add(i + 1)
    if (y > 0) add(i - w)
    if (y < h - 1) add(i + w)
  }
  const candidates: (PetStarPoint & { gap: number })[] = []
  const edge = Math.max(2, Math.ceil(4 * unit))
  for (let y = edge; y < h - edge; y++) {
    for (let x = edge; x < w - edge; x++) {
      const i = y * w + x
      if (exterior[i] && toArt[i] >= 6 * unit && toArt[i] <= 12 * unit && toInk[i] >= 6 * unit) {
        candidates.push({ x, y, gap: toArt[i] })
      }
    }
  }
  const out: PetStarPoint[] = []
  for (const [fx, fy] of ANCHORS) {
    const tx = left + (right - left) * fx
    const ty = top + (bottom - top) * fy
    let best: PetStarPoint | undefined
    let score = Infinity
    for (const p of candidates) {
      if (out.some(q => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < (13 * unit) ** 2)) continue
      const s = (p.x - tx) ** 2 + (p.y - ty) ** 2 + 2 * (p.gap - 8 * unit) ** 2
      if (s < score) {
        best = { x: p.x, y: p.y }
        score = s
      }
    }
    if (!best) return []
    out.push(best)
  }
  return out
}
