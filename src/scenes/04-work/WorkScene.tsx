import gsap from 'gsap'
import { useRef, useState } from 'react'
import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { useReached } from '../../camera/progress'
import { PROJECTS, coverSrc, type Project } from '../../content/projects'
import { coverSvg } from '../../art/covers'
import { GigDialog } from './GigDialog'
import site from '../../content/site.json'
import { cap, two } from '../../lib/text'
import './work.css'

/** Timings, in screens of scrolling. */
const TILT = 0.9 // the camera tilts on up the wall, as from the studio to the boys
const STEP = 0.6 // from one project to the next
const IN = TILT
const N = PROJECTS.length

export const workLength = IN + (N - 1) * STEP
export const workRests = PROJECTS.map((_, i) => IN + i * STEP)
/** From the first project to the last, the strip scrolls like a normal page (and snaps to a project). */
export const workFree: [number, number] = [IN, IN + (N - 1) * STEP]

/** Distance between two cards of the strip, in px. */
function pitch() {
  const cards = document.querySelectorAll<HTMLElement>('.card')
  return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0
}
/** The project the strip is on now. */
const currentProject = () => Math.round(-Number(gsap.getProperty('.strip', 'x')) / (pitch() || 1))

function Cover({ p, i, load }: { p: Project; i: number; load: boolean }) {
  const src = coverSrc(p)
  if (src) return load ? <img src={src} alt="" loading="lazy" decoding="async" style={{ objectPosition: p.focus || undefined }} /> : null
  return <svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: coverSvg(i) }} />
}

/** A campaign in the strip. Clicking it opens the campaign: all its photos and the credits. */
function Card({ p, i, load, open }: { p: Project; i: number; load: boolean; open: (i: number) => void }) {
  return (
    <li className="card" data-i={i}>
      <button type="button" className="card-open" onClick={() => open(i)} aria-label={`${p.title}, ${p.line}: see the photos and credits`}>
        <span className="card-img">
          <Cover p={p} i={i} load={load} />
          <span className="card-more label">{p.photos.length} photos · credits ↗</span>
        </span>
      </button>
      <p className="card-title"><span className="t">{p.title}</span><span className="label">{p.year}</span></p>
      <p className="card-client">{p.line}</p>
      <ul className="card-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
    </li>
  )
}

/**
 * SCENE 04 · THE WORK
 * From the boys' five windows, the camera tilts on up the building (the same move as from the studio
 * to the boys): the windows slide up out of view and the gallery comes up from below. The campaigns line up in a strip;
 * scrolling moves along it like a normal page, and it settles on one campaign at a time.
 */
export function WorkScene() {
  const { mode, goTo } = useCamera()
  const load = useReached(2) || mode === 'reduced'

  useSceneTimeline('work', (tl) => {
    const D = TILT
    // tilt on up: the boys' windows (and the wall) slide up out of view, the gallery comes up from below
    tl.to('.boys-content', { y: () => -innerHeight, duration: TILT, ease: 'power2.inOut' }, 0)
      .to('.studio-wall', { y: () => -2 * innerHeight, duration: TILT, ease: 'power2.inOut' }, 0)
      // switched on just after the boys' stop, never on it: a visible scene catches clicks
      .to('.scene-work', { autoAlpha: 1, duration: 0.02 }, 0.02)
      .to('.scene-work', { y: 0, duration: TILT, ease: 'power2.inOut' }, 0)
      .set('.scene-boys, .scene-studio', { autoAlpha: 0 }, D)
      // the gallery rises with everything already in it, as the boys' floor does
      .set('.work-side > *, .work-infos, .work-count, .strip-wrap, .work-info[data-i="0"]', { autoAlpha: 1, x: 0, y: 0 }, 0.02)
      .set('.card[data-i="0"]', { opacity: 1 }, 0.02)

    // project to project: the strip follows the scroll exactly
    PROJECTS.slice(1).forEach((_, j) => {
      const k = j + 1
      const t = IN + j * STEP
      tl.to('.strip', { x: () => -k * pitch(), duration: STEP, ease: 'none' }, t)
        .to('.count-col', { yPercent: (-100 * k) / N, duration: STEP, ease: 'none' }, t)
        .to('.work-progress', { scaleX: (k + 1) / N, duration: STEP, ease: 'none' }, t)
        .to(`.card[data-i="${k - 1}"]`, { opacity: 0.42, duration: STEP * 0.5 }, t)
        .to(`.card[data-i="${k}"]`, { opacity: 1, duration: STEP * 0.5 }, t + STEP * 0.5)
        .to(`.work-info[data-i="${k - 1}"]`, { autoAlpha: 0, y: -12, duration: STEP * 0.15, ease: 'power1.in' }, t + STEP * 0.3)
        .to(`.work-info[data-i="${k}"]`, { autoAlpha: 1, y: 0, duration: STEP * 0.15, ease: 'power1.out' }, t + STEP * 0.55)
    })
  })

  // the campaign that's open (all its photos and the credits)
  const gigRef = useRef<HTMLDialogElement>(null)
  const [gig, setGig] = useState<number | null>(null)
  const open = (i: number) => {
    setGig(i)
    document.documentElement.classList.add('modal-open')
    gigRef.current?.showModal()
  }
  const dialog = <GigDialog ref={gigRef} p={gig === null ? null : PROJECTS[gig]} />

  const move = (d: number) => goTo('work', Math.min(N - 1, Math.max(0, currentProject() + d)))
  const w = site.work

  if (mode === 'reduced') {
    return (
      <section className="scene scene-work" id="scene-work" aria-labelledby="work-title">
        <div className="work-list">
          <p className="label">{w.label}</p>
          <h2 id="work-title" className="t">{w.title}</h2>
          <ol>{PROJECTS.map((p, i) => <Card key={p.id} p={p} i={i} load open={open} />)}</ol>
        </div>
        {dialog}
      </section>
    )
  }

  return (
    <section className="scene scene-work" id="scene-work" aria-labelledby="work-title" data-layer>
      <div className="work-room" data-layer>
        <header className="work-side">
          <p className="label">{w.label}</p>
          <h2 id="work-title" className="t">{w.title}</h2>
        </header>
        <div className="work-infos">
          {PROJECTS.map((p, i) => (
            <div key={p.id} className="work-info" data-i={i}>
              <p>{cap(p.blurb)}</p>
              <button type="button" className="btn btn-solid" onClick={() => open(i)}>See the campaign ↗</button>
            </div>
          ))}
        </div>
        <div className="work-count">
          <p className="count">
            <span className="count-roll t"><span className="count-col">{PROJECTS.map((_, i) => <span key={i}>{two(i + 1)}</span>)}</span></span>
            <span className="count-of t">/{two(N)}</span>
          </p>
          <p className="count-btns">
            <button type="button" className="round" aria-label="Previous campaign" onClick={() => move(-1)}>←</button>
            <button type="button" className="round solid" aria-label="Next campaign" onClick={() => move(1)}>→</button>
          </p>
          <span className="work-track"><span className="work-progress" style={{ transform: `scaleX(${1 / N})` }} /></span>
        </div>
        <div className="strip-wrap">
          <ol className="strip" data-layer>{PROJECTS.map((p, i) => <Card key={p.id} p={p} i={i} load={load} open={open} />)}</ol>
        </div>
      </div>
      {dialog}
    </section>
  )
}
