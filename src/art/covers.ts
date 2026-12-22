// Placeholder covers for the work, until real images go into public/projects/ (projects.json → cover).
// Flat grey compositions, one per project, in the colours of the city.
const G1 = '#dcdad6', G2 = '#c5c2bd', G3 = '#a5a29d', G4 = '#6f6c68', G5 = '#2b2a29', P = '#f4f3f0', BG = '#ecebe8'

const designs: ((w: number, h: number) => string)[] = [
  // four people, one pair
  (w, h) => `<rect width="${w}" height="${h}" fill="${G5}"/>${[0, 1, 2, 3].map((k) => `<rect x="${w * (0.12 + k * 0.2)}" y="${h * (0.26 + (k % 2) * 0.08)}" width="${w * 0.14}" height="${h * 0.62}" rx="${w * 0.07}" fill="${[G3, G1, G4, G2][k]}"/>`).join('')}`,
  // a lit arch
  (w, h) => `<rect width="${w}" height="${h}" fill="${G2}"/><path d="M${w * 0.22} ${h} V${h * 0.42} A${w * 0.28} ${w * 0.28} 0 0 1 ${w * 0.78} ${h * 0.42} V${h} Z" fill="${G5}"/>${Array.from({ length: 40 }, (_, k) => `<circle cx="${w * (0.28 + ((k * 37) % 44) / 100)}" cy="${h * (0.36 + ((k * 53) % 58) / 100)}" r="2.2" fill="${P}" opacity=".85"/>`).join('')}`,
  // a lens
  (w, h) => `<rect width="${w}" height="${h}" fill="${G1}"/>${[0.36, 0.28, 0.2, 0.12, 0.05].map((r, k) => `<circle cx="${w / 2}" cy="${h * 0.48}" r="${w * r}" fill="${[G5, G4, G3, G5, P][k]}"/>`).join('')}`,
  // stripes, like a wall of graffiti
  (w, h) => `<rect width="${w}" height="${h}" fill="${G3}"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${-w * 0.5 + k * w * 0.22} ${h} L${k * w * 0.22 + w * 0.1} 0 h${w * 0.1} L${-w * 0.4 + k * w * 0.22} ${h} Z" fill="${k % 2 ? G5 : G1}"/>`).join('')}`,
  // a huge place name over the rooftops
  (w, h) => `<rect width="${w}" height="${h}" fill="${BG}"/><text x="${w * 0.05}" y="${h * 0.55}" font-family="ZT Nature, Arial, sans-serif" font-weight="900" font-size="${w * 0.36}" letter-spacing="-8" fill="${G5}">CAIRO</text>${Array.from({ length: 14 }, (_, k) => `<rect x="${k * w * 0.075}" y="${h * (0.7 + ((k * 29) % 13) / 100)}" width="${w * 0.07}" height="${h}" fill="${[G3, G4, G2][k % 3]}"/>`).join('')}`,
  // dunes and a sun
  (w, h) => `<rect width="${w}" height="${h}" fill="${G1}"/><circle cx="${w * 0.66}" cy="${h * 0.36}" r="${w * 0.14}" fill="${P}"/><path d="M0 ${h * 0.6} Q${w * 0.3} ${h * 0.5} ${w * 0.6} ${h * 0.62} T${w} ${h * 0.58} V${h} H0 Z" fill="${G3}"/><path d="M0 ${h * 0.76} Q${w * 0.4} ${h * 0.66} ${w} ${h * 0.8} V${h} H0 Z" fill="${G4}"/>`,
]
/** Covers whose code label should be light (dark artwork). */
export const darkCover = (i: number) => i % designs.length === 0

export function coverSvg(i: number, w = 400, h = 480) {
  return designs[i % designs.length](w, h)
}
