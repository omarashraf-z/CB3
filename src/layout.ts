// Phones held upright (and other tall, narrow screens) get the compact layouts.
import { useSyncExternalStore } from 'react'

export const COMPACT = '(max-width: 760px), (max-aspect-ratio: 9/10)'
export const isCompact = () => window.matchMedia(COMPACT).matches

export function useCompact() {
  return useSyncExternalStore(
    (cb) => { const mq = window.matchMedia(COMPACT); mq.addEventListener('change', cb); return () => mq.removeEventListener('change', cb) },
    isCompact,
    () => false,
  )
}
