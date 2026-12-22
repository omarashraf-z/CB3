import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'

function subscribe(cb: () => void) {
  const mq = window.matchMedia(query)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** 'full' = the zooming camera. 'reduced' = stacked scenes, no big moves. */
export type MotionMode = 'full' | 'reduced'

export function useMotionMode(): MotionMode {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(query).matches ? 'reduced' : 'full'),
    () => 'full',
  )
}
