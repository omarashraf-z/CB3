// Day / night. Day is the default; the visitor's choice is remembered on their device.
// The theme lives on <html data-theme="day|night">: colours switch through CSS variables
// (src/styles/tokens.css), and the moon rises by CSS transition (src/city/skyline.css).
import { useSyncExternalStore } from 'react'

export type Theme = 'day' | 'night'
const KEY = 'cityboys-theme'
const listeners = new Set<() => void>()

function stored(): Theme {
  try { return localStorage.getItem(KEY) === 'night' ? 'night' : 'day' } catch { return 'day' }
}
let theme: Theme = stored()
document.documentElement.dataset.theme = theme

export function setTheme(next: Theme) {
  if (next === theme) return
  theme = next
  document.documentElement.dataset.theme = next
  try { localStorage.setItem(KEY, next) } catch { /* private mode: just don't remember */ }
  listeners.forEach((l) => l())
}
export const toggleTheme = () => setTheme(theme === 'night' ? 'day' : 'night')

export function useTheme() {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => theme,
    () => 'day' as Theme,
  )
}
