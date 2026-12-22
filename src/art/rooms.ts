// What's in each boy's room: flat, clean shapes in the greys of the city. Drawn in a 300 × 480 room
// (fy = where the floor starts). Add a room: add a key here and use it in characters.json → room.
const G2 = '#c5c2bd', G3 = '#a5a29d', G4 = '#6f6c68', G5 = '#2b2a29', P = '#f4f3f0'
export const ROOM_W = 300
export const ROOM_H = 480
export const FLOOR = ROOM_H * 0.8

type Props = (w: number, h: number, fy: number) => string

export const ROOMS: Record<string, Props> = {
  // a paper backdrop and a ring light
  model: (w, h, fy) => `<rect x="${w * 0.12}" y="${h * 0.06}" width="${w * 0.76}" height="${fy - h * 0.06}" fill="${G2}"/><rect x="${w * 0.1}" y="${h * 0.04}" width="${w * 0.8}" height="${h * 0.03}" fill="${G4}"/>
    <path d="M${w * 0.12} ${fy} h${w * 0.76} v${h * 0.08} h-${w * 0.76} Z" fill="${G2}"/>
    <circle cx="${w * 0.5}" cy="${h * 0.3}" r="${w * 0.26}" fill="none" stroke="${P}" stroke-width="${w * 0.04}"/>`,
  // a clapper on the wall, a spotlight, the director's chair
  director: (w, h, fy) => `<g transform="translate(${w * 0.06} ${h * 0.1})"><rect width="${w * 0.3}" height="${w * 0.22}" fill="${G5}"/><path d="M0 0 h${w * 0.3} v-${w * 0.06} h-${w * 0.3} Z" fill="${G4}"/>${[0, 1, 2, 3].map((i) => `<path d="M${i * w * 0.08 + w * 0.02} -${w * 0.06} l${w * 0.04} 0 l-${w * 0.03} ${w * 0.06} l-${w * 0.04} 0 Z" fill="${P}"/>`).join('')}</g>
    <path d="M${w * 0.78} ${h * 0.04} l${w * 0.14} ${h * 0.12} h-${w * 0.2} Z" fill="${G4}"/><rect x="${w * 0.84}" y="${h * 0.16}" width="2" height="${fy - h * 0.16}" fill="${G4}"/>
    <g transform="translate(${w * 0.68} ${fy - h * 0.2})"><rect width="${w * 0.26}" height="${h * 0.05}" fill="${G5}"/><rect y="${h * 0.08}" width="${w * 0.26}" height="${h * 0.03}" fill="${G5}"/><path d="M0 ${h * 0.11} L${w * 0.26} ${h * 0.2} M${w * 0.26} ${h * 0.11} L0 ${h * 0.2}" stroke="${G5}" stroke-width="3"/></g>`,
  // a mood board, a desk and a screen
  designer: (w, h, fy) => `${[[0.06, 0.08, 0.2, 0.14], [0.3, 0.06, 0.16, 0.2], [0.5, 0.1, 0.22, 0.12], [0.76, 0.07, 0.16, 0.18], [0.1, 0.26, 0.16, 0.1]].map(([a, b, c, d], i) => `<rect x="${w * a}" y="${h * b}" width="${w * c}" height="${h * d}" fill="${[G3, G2, P, G4, G2][i]}"/>`).join('')}
    <rect x="${w * 0.02}" y="${fy - h * 0.1}" width="${w * 0.96}" height="${h * 0.025}" fill="${G5}"/><rect x="${w * 0.06}" y="${fy - h * 0.08}" width="4" height="${h * 0.08}" fill="${G5}"/><rect x="${w * 0.92}" y="${fy - h * 0.08}" width="4" height="${h * 0.08}" fill="${G5}"/>
    <rect x="${w * 0.66}" y="${fy - h * 0.25}" width="${w * 0.3}" height="${h * 0.13}" fill="${G5}"/><rect x="${w * 0.68}" y="${fy - h * 0.24}" width="${w * 0.26}" height="${h * 0.1}" fill="${P}"/><rect x="${w * 0.8}" y="${fy - h * 0.12}" width="4" height="${h * 0.02}" fill="${G5}"/>`,
  // a backdrop, a softbox and a camera on a tripod
  photographer: (w, h, fy) => `<rect x="${w * 0.2}" y="${h * 0.05}" width="${w * 0.6}" height="${fy - h * 0.05}" fill="${G2}"/><rect x="${w * 0.18}" y="${h * 0.035}" width="${w * 0.64}" height="${h * 0.03}" fill="${G4}"/>
    <path d="M${w * 0.2} ${fy} h${w * 0.6} v${h * 0.08} h-${w * 0.6} Z" fill="${G2}"/>
    <path d="M0 ${h * 0.12} h${w * 0.22} l-${w * 0.04} ${h * 0.12} h-${w * 0.14} Z" fill="${P}" stroke="${G4}" stroke-width="2"/><rect x="${w * 0.1}" y="${h * 0.24}" width="2" height="${fy - h * 0.24}" fill="${G4}"/><path d="M${w * 0.11} ${fy} l-${w * 0.06} ${h * 0.05} M${w * 0.11} ${fy} l${w * 0.06} ${h * 0.05}" stroke="${G4}" stroke-width="2"/>
    <g transform="translate(${w * 0.86} ${fy - h * 0.3})"><rect x="-${w * 0.07}" width="${w * 0.14}" height="${h * 0.07}" fill="${G5}"/><circle cx="-${w * 0.07}" cy="${h * 0.035}" r="${h * 0.025}" fill="${G4}"/><path d="M0 ${h * 0.07} V${h * 0.36} M0 ${h * 0.2} L-${w * 0.08} ${h * 0.36} M0 ${h * 0.2} L${w * 0.08} ${h * 0.36}" stroke="${G5}" stroke-width="2.5"/></g>`,
  // a clothing rack and a mirror
  stylist: (w, h, fy) => `<rect x="${w * 0.04}" y="${h * 0.12}" width="${w * 0.92}" height="4" fill="${G5}"/><rect x="${w * 0.04}" y="${h * 0.12}" width="4" height="${fy - h * 0.12}" fill="${G5}"/><rect x="${w * 0.96 - 4}" y="${h * 0.12}" width="4" height="${fy - h * 0.12}" fill="${G5}"/>
    ${[0.08, 0.2, 0.32, 0.6, 0.72, 0.84].map((a, i) => `<path d="M${w * a + w * 0.05} ${h * 0.125} l-${w * 0.006} ${h * 0.02} h-${w * 0.05} l-${w * 0.01} ${h * 0.26} h${w * 0.13} l-${w * 0.01} -${h * 0.26} h-${w * 0.05} Z" fill="${[G3, G4, G2, P, G3, G4][i]}"/>`).join('')}
    <rect x="${w * 0.74}" y="${fy - h * 0.42}" width="${w * 0.18}" height="${h * 0.42}" rx="${w * 0.09}" fill="${P}" stroke="${G4}" stroke-width="3"/>`,
}

/** The room's wall, props and floor (the boy stands in front of them). */
export function roomSvg(room: string) {
  const w = ROOM_W, h = ROOM_H, fy = FLOOR
  const props = (ROOMS[room] ?? (() => ''))(w, h, fy)
  return `<rect width="${w}" height="${h}" fill="#dcdad6"/>${props}<rect y="${fy}" width="${w}" height="${h - fy}" fill="${G2}" opacity=".85"/><rect y="${fy}" width="${w}" height="2" fill="${G3}"/><ellipse cx="${w / 2}" cy="${h * 0.95}" rx="${w * 0.2}" ry="${h * 0.018}" fill="${G4}" opacity=".35"/>`
}
