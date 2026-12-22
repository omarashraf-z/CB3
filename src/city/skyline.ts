// The Cairo skyline, drawn once as an SVG image: five layers of buildings from far (pale, tall and
// thin) to near (dark, wide, low), downtown blocks with water tanks, dishes and antennas, mosques
// with domes and minarets, Cairo Tower and the Citadel. Every layer has its own random pattern, so
// no layer echoes the one behind it. Change the look here; the same seed always draws the same city.

/** A small, well-mixed random generator: the same seed gives the same city every time. */
export function rng(seed: number) {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0
  a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type R = () => number
const n = (v: number) => Math.round(v * 10) / 10

export type Palette = {
  speck: string
  bird: string
  tower: string
  citadel: string
  /** [building colour, window colour] from the far layer to the near one */
  layers: [string, string][]
  /** share of lit windows per layer */
  lit: number[]
}

export const DAY: Palette = {
  speck: '#666', bird: '#555', tower: '#dcdad6', citadel: '#d6d4d0',
  layers: [['#dcdad6', '#f2f1ee'], ['#c5c2bd', '#ecebe7'], ['#a5a29d', '#e6e4e0'], ['#2b2a29', '#f1efe9'], ['#1c1b1a', '#f1efe9']],
  lit: [0.04, 0.1, 0.14, 0.32, 0.38],
}
export const NIGHT: Palette = {
  speck: '#d8d4cc', bird: 'none', tower: '#1d1d1c', citadel: '#1b1b1a',
  layers: [['#1b1b1a', '#57534d'], ['#222120', '#7c776f'], ['#2a2928', '#b3ab9d'], ['#141413', '#f0e2c2'], ['#0b0b0a', '#f5e9cc']],
  lit: [0.08, 0.14, 0.2, 0.34, 0.42],
}

function windows(r: R, x: number, top: number, w: number, base: number, color: string, p: number) {
  let s = ''
  for (let y = top + 9; y < base - 6; y += 6)
    for (let wx = x + 5; wx < x + w - 6; wx += 6)
      if (r() < p) s += `<rect x="${n(wx)}" y="${n(y)}" width="3" height="3" fill="${color}" opacity="${n(0.5 + r() * 0.5)}"/>`
  return s
}
function rooftop(r: R, x: number, top: number, w: number, fill: string) {
  let s = ''
  if (r() > 0.45) { // water tank on legs
    const tx = x + 5 + r() * (w - 22)
    s += `<rect x="${n(tx)}" y="${n(top - 13)}" width="13" height="9" rx="1.5" fill="${fill}"/><rect x="${n(tx + 1.5)}" y="${n(top - 5)}" width="1.6" height="5" fill="${fill}"/><rect x="${n(tx + 9.9)}" y="${n(top - 5)}" width="1.6" height="5" fill="${fill}"/>`
  }
  if (r() > 0.55) { const dx = x + 6 + r() * (w - 12); s += `<ellipse cx="${n(dx)}" cy="${n(top - 4)}" rx="4.5" ry="3.2" transform="rotate(-30 ${n(dx)} ${n(top - 4)})" fill="${fill}"/>` }
  if (r() > 0.6) { const ax = x + 4 + r() * (w - 8), ah = 12 + r() * 16; s += `<rect x="${n(ax)}" y="${n(top - ah)}" width="1.3" height="${n(ah)}" fill="${fill}"/><rect x="${n(ax - 4)}" y="${n(top - ah * 0.7)}" width="9.3" height="1.2" fill="${fill}"/>` }
  if (r() > 0.75) s += `<rect x="${n(x + w * 0.6)}" y="${n(top - 8)}" width="${n(w * 0.22)}" height="8" fill="${fill}"/>` // stair head
  return s
}
function minaret(x: number, base: number, h: number, fill: string, pencil: boolean) {
  let s = `<rect x="${n(x - 3)}" y="${n(base - h)}" width="6" height="${n(h)}" fill="${fill}"/>`
  s += `<rect x="${n(x - 5)}" y="${n(base - h * 0.62)}" width="10" height="2.5" fill="${fill}"/><rect x="${n(x - 4.5)}" y="${n(base - h * 0.86)}" width="9" height="2.2" fill="${fill}"/>`
  s += pencil
    ? `<path d="M${n(x - 3)} ${n(base - h)} L${n(x)} ${n(base - h - 20)} L${n(x + 3)} ${n(base - h)} Z" fill="${fill}"/>`
    : `<circle cx="${n(x)}" cy="${n(base - h - 5)}" r="5" fill="${fill}"/><rect x="${n(x - 0.6)}" y="${n(base - h - 18)}" width="1.2" height="9" fill="${fill}"/>`
  return s
}
function mosque(r: R, x: number, base: number, w: number, fill: string, win: string, p: number) {
  const h = 40 + r() * 26, top = base - h, dr = w * (0.2 + r() * 0.08)
  let s = `<rect x="${n(x)}" y="${n(top)}" width="${n(w)}" height="${n(h + 2)}" fill="${fill}"/>`
  s += `<rect x="${n(x + w / 2 - dr)}" y="${n(top - 8)}" width="${n(dr * 2)}" height="9" fill="${fill}"/>`
  s += `<path d="M${n(x + w / 2 - dr)} ${n(top - 8)} A${n(dr)} ${n(dr * 1.05)} 0 0 1 ${n(x + w / 2 + dr)} ${n(top - 8)} Z" fill="${fill}"/>`
  s += `<rect x="${n(x + w / 2 - 0.6)}" y="${n(top - 8 - dr * 1.05 - 10)}" width="1.2" height="10" fill="${fill}"/>`
  const pencil = r() > 0.5
  s += minaret(x + 6, base, h + 60 + r() * 50, fill, pencil)
  if (r() > 0.5) s += minaret(x + w - 6, base, h + 60 + r() * 40, fill, pencil)
  return s + windows(r, x, top, w, base, win, p * 0.5)
}
function cairoTower(x: number, base: number, h: number, fill: string) {
  const deck = base - h
  return `<path d="M${n(x - 3)} ${n(deck + 14)} L${n(x + 3)} ${n(deck + 14)} L${n(x + 7)} ${base} L${n(x - 7)} ${base} Z" fill="${fill}"/>
    <path d="M${n(x - 12)} ${n(deck)} h24 l-4 12 h-16 Z" fill="${fill}"/><rect x="${n(x - 9)}" y="${n(deck - 7)}" width="18" height="7" fill="${fill}"/>
    <rect x="${n(x - 0.8)}" y="${n(deck - 40)}" width="1.6" height="33" fill="${fill}"/>`
}
function citadel(x: number, base: number, fill: string) {
  return `<rect x="${x}" y="${base - 46}" width="104" height="48" fill="${fill}"/>
    <path d="M${x + 10} ${base - 46} a16 13 0 0 1 32 0 Z M${x + 62} ${base - 46} a16 13 0 0 1 32 0 Z" fill="${fill}"/>
    <path d="M${x + 24} ${base - 46} C${x + 24} ${base - 84} ${x + 80} ${base - 84} ${x + 80} ${base - 46} Z" fill="${fill}"/>
    ${minaret(x - 4, base, 128, fill, true)}${minaret(x + 108, base, 128, fill, true)}`
}

type RowOpts = { base: number; hMin: number; hMax: number; wMin: number; wMax: number; fill: string; win: string; lit: number; mosques: number; towers: number; gap?: [number, number] }
/** One layer: mostly mid-rise blocks, some mosques, a few taller towers. */
function cairoRow(seed: number, o: RowOpts) {
  const r = rng(seed)
  let x = -20 - r() * 90, out = ''
  const skip = (a: number, b: number) => o.gap && b > o.gap[0] && a < o.gap[1]
  while (x < 1460) {
    const kind = r()
    if (kind < o.mosques) {
      const w = 80 + r() * 50
      if (!skip(x, x + w)) out += mosque(r, x, o.base, w, o.fill, o.win, o.lit)
      x += w + 4
      continue
    }
    const tall = kind > 1 - o.towers
    const w = tall ? 26 + r() * 30 : o.wMin + r() * (o.wMax - o.wMin)
    const h = tall ? o.hMax * (1.1 + r() * 0.5) : o.hMin + r() * (o.hMax - o.hMin)
    const top = o.base - h
    if (!skip(x, x + w)) {
      out += `<rect x="${n(x)}" y="${n(top)}" width="${n(w - 2)}" height="${n(h + 2)}" fill="${o.fill}"/>`
      if (!tall) out += `<rect x="${n(x - 1)}" y="${n(top)}" width="${n(w)}" height="2.5" fill="${o.fill}"/>` // cornice
      out += tall ? `<rect x="${n(x + w / 2 - 1)}" y="${n(top - 18)}" width="2" height="18" fill="${o.fill}"/>` : rooftop(r, x, top, w - 2, o.fill)
      out += windows(r, x, top, w - 2, o.base, o.win, o.lit)
    }
    x += w
  }
  return out
}
function specks(seed: number, color: string) {
  const r = rng(seed)
  let s = ''
  for (let i = 0; i < 30; i++) s += `<rect x="${n(r() * 1440)}" y="${n(90 + r() * 300)}" width="${n(1 + r() * 1.6)}" height="${n(1 + r() * 1.6)}" fill="${color}" opacity="${n(0.3 + r() * 0.4)}"/>`
  return s
}
/**
 * Three birds (x, y, size). Drawn apart from the skyline image and placed on the screen
 * (src/city/skyline.css → .sky-birds), so they sit at the same spot, in the open sky between the
 * wordmark and the text, on every screen; they hide on phones and at night.
 */
export const BIRDS: [number, number, number][] = [[8, 16, 1], [32, 4, 0.8], [52, 22, 0.9]]
export const BIRDS_BOX = '0 -2 60 32'
export const birdPath = ([x, y, k]: [number, number, number]) => `M${x - 6 * k} ${y + 2 * k} q${6 * k} -6 ${6 * k} 0 q0 -6 ${6 * k} 0`

/** The drawing space every skyline layer shares: 1440 × 900, anchored to the bottom of the screen. */
export const VIEWBOX = '0 0 1440 900'
export const ASPECT = 'xMidYMax slice'

/** The skyline as a complete SVG document (transparent sky: the page colour shows through). */
export function skylineSvg(P: Palette, seed = 60) {
  const L = P.layers
  const body = `${specks(seed, P.speck)}
  ${cairoTower(260, 700, 330, P.tower)}${citadel(1150, 690, P.citadel)}
  ${cairoRow(seed * 101 + 17, { base: 700, hMin: 80, hMax: 190, wMin: 26, wMax: 64, fill: L[0][0], win: L[0][1], lit: P.lit[0], mosques: 0.08, towers: 0.16, gap: [1130, 1280] })}
  ${cairoRow(seed * 211 + 53, { base: 760, hMin: 60, hMax: 200, wMin: 34, wMax: 82, fill: L[1][0], win: L[1][1], lit: P.lit[1], mosques: 0.16, towers: 0.1 })}
  ${cairoRow(seed * 307 + 89, { base: 820, hMin: 50, hMax: 160, wMin: 44, wMax: 104, fill: L[2][0], win: L[2][1], lit: P.lit[2], mosques: 0.1, towers: 0.07 })}
  ${cairoRow(seed * 401 + 131, { base: 870, hMin: 40, hMax: 150, wMin: 52, wMax: 118, fill: L[3][0], win: L[3][1], lit: P.lit[3], mosques: 0.12, towers: 0.04 })}
  ${cairoRow(seed * 503 + 173, { base: 900, hMin: 22, hMax: 86, wMin: 60, wMax: 140, fill: L[4][0], win: L[4][1], lit: P.lit[4], mosques: 0.05, towers: 0 })}`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" preserveAspectRatio="${ASPECT}">${body}</svg>`
}

const urls = new Map<Palette, string>()
/** The skyline as an image URL. Drawn once per palette; the browser keeps it as a single image. */
export function skylineUrl(P: Palette) {
  let u = urls.get(P)
  if (!u) {
    u = URL.createObjectURL(new Blob([skylineSvg(P)], { type: 'image/svg+xml' }))
    urls.set(P, u)
  }
  return u
}
