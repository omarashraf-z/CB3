import { useEffect, useState } from 'react'
import { useCamera } from '../camera/Camera'
import { onCamera } from '../camera/progress'
import { Mark } from '../brand/Mark'
import { monogram, wordmark } from '../brand/marks'
import { InstagramIcon, TikTokIcon } from '../brand/social'
import site from '../content/site.json'
import { SCENE_IDS } from '../scenes/ids'
import { ThemeToggle } from './ThemeToggle'
import './header.css'

/** In the order the camera visits them. (Contact: the "Hit up the boys" button.) */
const NAV = [
  { id: 'studio', label: 'Studio' },
  { id: 'boys', label: 'The boys' },
  { id: 'work', label: 'Work' },
]

/** Cairo's time, live: the studio's clock. */
function useCairoTime() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setT(fmt()), 15000); return () => clearInterval(id) }, [])
  return t
}

/**
 * The ruled header: logo · Cairo time · nav · Instagram, TikTok · night mode · Hit up the boys.
 * A social button only shows once its handle is set in src/content/site.json.
 */
export function Header() {
  const { goTo } = useCamera()
  const time = useCairoTime()
  const [scene, setScene] = useState(0)
  useEffect(() => onCamera((s) => setScene(s.scene)), [])
  const current = SCENE_IDS[scene]
  const c = site.contact

  return (
    <header className="hd">
      <a className="hd-cell hd-logo" href="#scene-city" aria-label="Cityboys, back to the city"
        onClick={(e) => { e.preventDefault(); goTo('city') }}>
        <Mark mark={wordmark} className="hd-wm" />
        <Mark mark={monogram} className="hd-cb" />
      </a>
      <p className="hd-cell hd-clock label"><span className="dot" /> Cairo · <time>{time}</time> · 30.04° N</p>
      <span className="hd-fill" />
      <nav className="hd-nav" aria-label="Sections">
        {NAV.map((n) => (
          <a key={n.id} href={`#scene-${n.id}`} className="hd-cell label" aria-current={current === n.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(n.id) }}>{n.label}</a>
        ))}
      </nav>
      <div className="hd-cell hd-social">
        {c.instagram && (
          <a href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noreferrer" aria-label={`Cityboys on Instagram (@${c.instagram})`}><InstagramIcon /></a>
        )}
        {c.tiktok && (
          <a href={`https://www.tiktok.com/@${c.tiktok}`} target="_blank" rel="noreferrer" aria-label={`Cityboys on TikTok (@${c.tiktok})`}><TikTokIcon /></a>
        )}
      </div>
      <ThemeToggle className="hd-cell" />
      <a className="hd-cell hd-cta" href="#scene-contact" onClick={(e) => { e.preventDefault(); goTo('contact') }}>
        Hit up the boys <span aria-hidden="true">↗</span>
      </a>
    </header>
  )
}
