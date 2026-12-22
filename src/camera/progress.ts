import { useSyncExternalStore } from 'react'
// Tiny event channel: the camera reports where it is, overlays (viewfinder etc.) listen.
// Updates skip React on purpose: they fire on every scroll frame.

export type CameraState = { progress: number; scene: number }
type Listener = (s: CameraState) => void

const listeners = new Set<Listener>()
let state: CameraState = { progress: 0, scene: 0 }

export function emit(next: CameraState) {
  if (next.progress === state.progress && next.scene === state.scene) return
  state = next
  listeners.forEach((l) => l(state))
}

export function onCamera(l: Listener) {
  listeners.add(l)
  l(state)
  return () => { listeners.delete(l) }
}

/** True once the camera has reached scene `index` (and stays true): use it to load images in time. */
export function useReached(index: number) {
  return useSyncExternalStore(
    (cb) => onCamera(cb),
    () => state.scene >= index || reachedMax >= index,
    () => false,
  )
}
let reachedMax = 0
onCamera((s) => { reachedMax = Math.max(reachedMax, s.scene) })
