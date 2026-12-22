import data from './projects.json'

export type Project = (typeof data.projects)[number]
export const PROJECTS: Project[] = data.projects

/** URL of a project photo: the WebP copy made by scripts/optimize-images.mjs. */
export function photoSrc(file: string) {
  return `${import.meta.env.BASE_URL}projects/optimized/${file.replace(/\.[a-z]+$/i, '')}.webp`
}
/** URL of a project's cover photo, or null for a drawn placeholder. */
export function coverSrc(p: Project) {
  return p.cover ? photoSrc(p.cover) : null
}

/** "Stylist @amrhesham" → the words, with each @handle as a link to its Instagram. */
export function creditParts(line: string) {
  return line.split(/(@[A-Za-z0-9._]+)/).filter(Boolean).map((t) =>
    t.startsWith('@') ? { handle: t.slice(1).replace(/\.$/, '') } : { text: t })
}
