/** The scenes in order. (Kept apart from the scene list so the header can import it without a cycle.) */
export const SCENE_IDS = ['city', 'studio', 'boys', 'work', 'contact'] as const
export type SceneId = (typeof SCENE_IDS)[number]
export const SCENE_TITLES: Record<SceneId, string> = {
  city: 'The city',
  studio: 'Who we are',
  boys: 'The boys',
  work: 'The work',
  contact: 'Work with us',
}
