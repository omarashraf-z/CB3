import data from './characters.json'

export type Character = (typeof data.characters)[number]
export const CHARACTERS: Character[] = data.characters

/** URL of a character image: the small WebP copy made by scripts/optimize-images.mjs. */
export function characterSrc(c: Character) {
  const name = c.image.replace(/\.[a-z]+$/i, '')
  return `${import.meta.env.BASE_URL}characters/optimized/${name}.webp`
}
