import data from './projects.json'

export type Project = (typeof data.projects)[number]
export const PROJECTS: Project[] = data.projects

/** URL of a project cover: the small WebP copy made by scripts/optimize-images.mjs, or null. */
export function coverSrc(p: Project) {
  if (!p.cover) return null
  const name = p.cover.replace(/\.[a-z]+$/i, '')
  return `${import.meta.env.BASE_URL}projects/optimized/${name}.webp`
}
