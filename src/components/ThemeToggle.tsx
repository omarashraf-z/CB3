import { toggleTheme, useTheme } from '../theme/theme'

const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
  </svg>
)
const Moon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z" /></svg>
)

/** The night-mode switch: a sun by day, a moon by night. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const night = useTheme() === 'night'
  return (
    <button type="button" role="switch" aria-checked={night} aria-label="Night mode" title={night ? 'Switch to day' : 'Switch to night'}
      className={`theme-toggle ${className}`} onClick={toggleTheme}>
      <span className="track"><span className="knob">{night ? <Moon /> : <Sun />}</span></span>
    </button>
  )
}
