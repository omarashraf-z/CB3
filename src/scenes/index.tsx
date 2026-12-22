import type { SceneDef } from '../camera/types'
import { CityScene } from './01-city/CityScene'
import { StudioScene, studioLength, studioRests } from './02-studio/StudioScene'
import { BoysScene, boysLength, boysRests } from './03-boys/BoysScene'
import { WorkScene, workFree, workLength, workRests } from './04-work/WorkScene'
import { ContactScene, contactLength, contactRests } from './05-contact/ContactScene'
import { SCENE_TITLES } from './ids'

/**
 * The scroll journey, in order. Each scene lives in its own folder.
 * length: how much scrolling it takes (in screens); its moves INTO the scene happen in that time.
 * rests: where the camera stops. Phones get one extra stop in the studio (the wall slides up).
 */
export function buildScenes(compact: boolean): SceneDef[] {
  const Studio = () => <StudioScene compact={compact} />
  return [
    { id: 'city', title: SCENE_TITLES.city, length: 0, rests: [0], Component: CityScene },
    { id: 'studio', title: SCENE_TITLES.studio, length: studioLength(compact), rests: studioRests(compact), Component: Studio },
    { id: 'boys', title: SCENE_TITLES.boys, length: boysLength, rests: boysRests, Component: BoysScene },
    { id: 'work', title: SCENE_TITLES.work, length: workLength, rests: workRests, free: workFree, Component: WorkScene },
    { id: 'contact', title: SCENE_TITLES.contact, length: contactLength, rests: contactRests, Component: ContactScene },
  ]
}
