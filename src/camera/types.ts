import type { ComponentType } from 'react'

/**
 * One scene of the scroll journey.
 * Lengths are in "screens": 1 = one full screen of scrolling.
 */
export type SceneDef = {
  id: string
  /** shown in the viewfinder slate, e.g. "the city" */
  title: string
  /** how much scrolling this scene takes, in screens */
  length: number
  /**
   * Resting points inside the scene, in screens from its start.
   * When the user stops scrolling, the camera glides to the nearest one.
   */
  rests: number[]
  /**
   * Optional stretch of the scene (in screens from its start) where scrolling is free, like a
   * normal page: it moves by however much you scroll and stops wherever you stop. Leaving it, at
   * either end, takes a new scroll. Outside it: one scroll = one stop.
   */
  free?: [number, number]
  Component: ComponentType
}

/** A scene adds its camera moves to its own timeline. Time is measured in screens. */
export type SceneBuilder = (tl: gsap.core.Timeline) => void
