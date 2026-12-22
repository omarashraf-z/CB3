import { useEffect } from 'react'
import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { useReached } from '../../camera/progress'
import { CHARACTERS, characterSrc, type Character } from '../../content/characters'
import { FLOOR, ROOM_H, ROOM_W, roomSvg } from '../../art/rooms'
import site from '../../content/site.json'
import { cap, two } from '../../lib/text'
import './boys.css'

/** Timings, in screens of scrolling. */
const TILT = 0.9 // the camera tilts up the wall to the boys' floor
export const boysLength = TILT
export const boysRests = [TILT]

type Shot = { x: number; y: number; scale: number }

/**
 * The camera right up against window `i`, so close that the window fills the whole screen (the
 * way into the work): the row of windows is scaled and moved to get there.
 */
export function windowShot(i: number): Shot {
  const row = document.querySelector<HTMLElement>('.boys-row')
  const win = document.querySelector<HTMLElement>(`.bw[data-i="${i}"] .bw-glass`)
  if (!row || !win) return { x: 0, y: 0, scale: 1 }
  const vw = innerWidth, vh = innerHeight
  // the window's place in the row (the row is its offset parent)
  const wx = win.offsetLeft + win.offsetWidth / 2
  const wy = win.offsetTop + win.offsetHeight / 2
  const s = Math.max(vw / win.offsetWidth, vh / win.offsetHeight) * 1.25
  const cx = vw / 2, cy = vh / 2
  // the row scales from its top-left corner; offsets ignore transforms, so this stays stable
  return { scale: s, x: cx - (row.offsetLeft + s * wx), y: cy - (row.offsetTop + s * wy) }
}
export const shot = (f: () => Shot) => ({ scale: () => f().scale, x: () => f().x, y: () => f().y })

function Room({ c, load }: { c: Character; load: boolean }) {
  const ch = ROOM_H * 0.64
  return (
    <svg className="room" viewBox={`0 0 ${ROOM_W} ${ROOM_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g dangerouslySetInnerHTML={{ __html: roomSvg(c.room) }} />
      {load && <image href={characterSrc(c)} x={ROOM_W * 0.1} y={FLOOR + ROOM_H * 0.16 - ch} width={ROOM_W * 0.8} height={ch} preserveAspectRatio="xMidYMax meet" />}
    </svg>
  )
}

/**
 * SCENE 03 · THE BOYS
 * The camera tilts up the wall to five lit windows: one boy in each, in a room that shows the job.
 * The next scroll goes straight on into the work (scene 04), through the middle window.
 */
export function BoysScene() {
  const { mode } = useCamera()
  // the boys load once the camera reaches the studio, so they're there on arrival
  const load = useReached(1) || mode === 'reduced'
  // fetch and decode them ahead of time, off the main thread, so their first frame on screen never stalls
  useEffect(() => {
    if (!load) return
    CHARACTERS.forEach((c) => { const im = new Image(); im.decoding = 'async'; im.src = characterSrc(c); im.decode?.().catch(() => {}) })
  }, [load])

  useSceneTimeline('boys', (tl) => {
    // tilt up: the studio's windows slide down out of view, the boys' floor comes up
    tl.to('.studio-content', { yPercent: -100, duration: TILT, ease: 'power2.inOut' }, 0)
      .to('.studio-wall', { y: () => -innerHeight, duration: TILT, ease: 'power2.inOut' }, 0)
      // switched on just after the studio stop, never on it: a visible scene catches clicks
      .to('.scene-boys', { autoAlpha: 1, duration: 0.02 }, 0.02)
      .to('.boys-content', { y: 0, duration: TILT, ease: 'power2.inOut' }, 0)
      .set('.studio-content', { autoAlpha: 0 }, TILT)
  })

  return (
    <section className="scene scene-boys" id="scene-boys" aria-labelledby="boys-title">
      <div className="boys-content" data-layer>
        <header className="boys-head">
          <div>
            <p className="label">The boys</p>
            <h2 id="boys-title" className="t">{site.boys.title}</h2>
          </div>
          <p className="boys-intro">{site.boys.intro}</p>
        </header>
        <div className="boys-row">
          {CHARACTERS.map((c, i) => (
            <div key={c.id} className="bw" data-i={i}>
              <div className="bw-glass"><Room c={c} load={load} /></div>
              <p className="bw-label label">{two(i + 1)} {cap(c.job)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
