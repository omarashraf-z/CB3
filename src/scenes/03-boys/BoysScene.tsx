import { useEffect } from 'react'
import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { useReached } from '../../camera/progress'
import { CHARACTERS, characterSrc, type Character } from '../../content/characters'
import { FLOOR, ROOM_H, ROOM_W, roomSvg } from '../../art/rooms'
import site from '../../content/site.json'
import { isCompact } from '../../layout'
import { cap, two } from '../../lib/text'
import './boys.css'

/** Timings, in screens of scrolling. */
const TILT = 0.9 // the camera tilts up the wall to the boys' floor
const STEP = 0.7 // from one boy's window to the next
export const boysLength = TILT + CHARACTERS.length * STEP
export const boysRests = [TILT, ...CHARACTERS.map((_, i) => TILT + (i + 1) * STEP)]

type Shot = { x: number; y: number; scale: number }

/**
 * The camera on window `i`: the row of windows is scaled and moved so that window fills the left of
 * the screen (the top, on phones), leaving room for the boy's details beside it. `cover`: so close
 * that the window fills the whole screen (the way into the work).
 */
export function windowShot(i: number, cover = false): Shot {
  const row = document.querySelector<HTMLElement>('.boys-row')
  const win = document.querySelector<HTMLElement>(`.bw[data-i="${i}"] .bw-glass`)
  if (!row || !win) return { x: 0, y: 0, scale: 1 }
  const vw = innerWidth, vh = innerHeight
  const head = document.querySelector<HTMLElement>('.hd')?.offsetHeight ?? 60
  // the window's place in the row (the row is its offset parent)
  const wx = win.offsetLeft + win.offsetWidth / 2
  const wy = win.offsetTop + win.offsetHeight / 2
  let s: number, cx: number, cy: number
  if (cover) {
    s = Math.max(vw / win.offsetWidth, vh / win.offsetHeight) * 1.25
    cx = vw / 2; cy = vh / 2
  } else {
    const compact = isCompact()
    const area = compact
      ? { l: vw * 0.08, r: vw * 0.92, t: head + vh * 0.03, b: vh * 0.56 }
      : { l: vw * 0.06, r: vw * 0.5, t: head + vh * 0.05, b: vh * 0.95 }
    s = Math.min((area.r - area.l) / win.offsetWidth, (area.b - area.t) / win.offsetHeight)
    cx = (area.l + area.r) / 2; cy = (area.t + area.b) / 2
  }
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

function Info({ c, i, goTo }: { c: Character; i: number; goTo: (id: string, rest?: number) => void }) {
  const prev = CHARACTERS[i - 1], next = CHARACTERS[i + 1]
  return (
    <article className="boy-info" data-i={i}>
      <p className="label">The boys · {two(i + 1)} / {two(CHARACTERS.length)}</p>
      <h3 className="t">{cap(c.job)}.</h3>
      {c.name && <p className="boy-name">{c.name}</p>}
      <p className="boy-line">“{cap(c.line)}”</p>
      <ol className="boy-list">
        {CHARACTERS.map((o, k) => (
          <li key={o.id} className={k === i ? 'on' : undefined}>
            <button type="button" onClick={() => goTo('boys', k + 1)}><span>{two(k + 1)}&nbsp;&nbsp;{cap(o.job)}</span>{k === i && <span className="dot" />}</button>
          </li>
        ))}
      </ol>
      <p className="boy-nav">
        {prev && <button type="button" className="btn btn-ghost" onClick={() => goTo('boys', i)}>← {cap(prev.job)}</button>}
        {next
          ? <button type="button" className="btn btn-light" onClick={() => goTo('boys', i + 2)}>{cap(next.job)} →</button>
          : <button type="button" className="btn btn-light" onClick={() => goTo('work')}>The work →</button>}
      </p>
    </article>
  )
}

/**
 * SCENE 03 · THE BOYS
 * The camera tilts up the wall to five lit windows: one boy in each, in a room that shows the job.
 * Then it steps into each window in turn, with the boy's details beside it.
 */
export function BoysScene() {
  const { mode, goTo } = useCamera()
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

    CHARACTERS.forEach((_, i) => {
      const t = TILT + i * STEP
      tl.to('.boys-row', { ...shot(() => windowShot(i)), duration: STEP, ease: 'power2.inOut' }, t)
      if (i === 0) tl.to('.boys-head, .bw-label', { autoAlpha: 0, duration: 0.2 }, t)
      CHARACTERS.forEach((__, k) => {
        if (k === i) tl.to(`.bw[data-i="${k}"]`, { opacity: 1, duration: STEP * 0.5 }, t + STEP * 0.3)
        else if (i === 0 || k === i - 1) tl.to(`.bw[data-i="${k}"]`, { opacity: 0.07, duration: STEP * 0.5 }, t)
      })
      if (i > 0) tl.to(`.boy-info[data-i="${i - 1}"]`, { autoAlpha: 0, y: -14, duration: STEP * 0.2 }, t)
      tl.to(`.boy-info[data-i="${i}"]`, { autoAlpha: 1, y: 0, duration: STEP * 0.3, ease: 'power2.out' }, t + STEP * 0.6)
    })
    tl.set('.studio-content', { autoAlpha: 0 }, TILT)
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
        <div className="boys-row" data-layer>
          {CHARACTERS.map((c, i) => (
            <div key={c.id} className="bw" data-i={i}>
              <div className="bw-glass"><Room c={c} load={load} /></div>
              <p className="bw-label label">{two(i + 1)} {cap(c.job)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="boy-infos">
        {CHARACTERS.map((c, i) => <Info key={c.id} c={c} i={i} goTo={goTo} />)}
      </div>
    </section>
  )
}
