import gsap from 'gsap'
import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { useReached } from '../../camera/progress'
import { PROJECTS, coverSrc, type Project } from '../../content/projects'
import { coverSvg, darkCover } from '../../art/covers'
import { CHARACTERS } from '../../content/characters'
import site from '../../content/site.json'
import { cap, two } from '../../lib/text'
import { shot, windowShot } from '../03-boys/BoysScene'
import './work.css'

/** Timings, in screens of scrolling. */
const APPROACH = 0.6 // from the last boy to the middle window
const DIVE = 0.6 // through it
const ARRIVE = 0.25 // the work comes in
const STEP = 0.6 // from one project to the next
const IN = APPROACH + DIVE + ARRIVE
const N = PROJECTS.length
const MIDDLE = Math.floor(CHARACTERS.length / 2)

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
  if (src) return load ? <img src={src} alt="" loading="lazy" decoding="async" /> : null
  return <svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: coverSvg(i) }} />
}

function Card({ p, i, load }: { p: Project; i: number; load: boolean }) {
  const img = (
    <div className="card-img">
      <Cover p={p} i={i} load={load} />
      <span className={`label card-code${darkCover(i) && !p.cover ? ' light' : ''}`}>{p.code}</span>
    </div>
  )
  return (
    <li className="card" data-i={i}>
      {p.link ? <a href={p.link} target="_blank" rel="noreferrer" aria-label={`${p.title}: see the work`}>{img}</a> : img}
      <p className="card-title"><span className="t">{p.title}</span><span className="label">{p.year}</span></p>
      <p className="card-client">{p.client}</p>
      <ul className="card-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
    </li>
  )
}

/**
 * SCENE 04 · THE WORK
 * The camera flies through the middle window into a gallery. The campaigns line up in a strip;
 * scrolling moves along it like a normal page, and it settles on one campaign at a time.
 */
export function WorkScene() {
  const { mode, goTo } = useCamera()
  const load = useReached(2) || mode === 'reduced'

  useSceneTimeline('work', (tl) => {
    const last = CHARACTERS.length - 1
    const D = APPROACH + DIVE
    // to the middle window…
    tl.to(`.boy-info[data-i="${last}"]`, { autoAlpha: 0, y: -14, duration: 0.15 }, 0)
      .to('.boys-row', { ...shot(() => windowShot(MIDDLE)), duration: APPROACH, ease: 'power2.inOut' }, 0)
      .to(`.bw[data-i="${last}"]`, { opacity: 0.07, duration: APPROACH * 0.5 }, 0)
      .to(`.bw[data-i="${MIDDLE}"]`, { opacity: 1, duration: APPROACH * 0.5 }, APPROACH * 0.3)
      // …and through it
      .to('.boys-row', { ...shot(() => windowShot(MIDDLE, true)), duration: DIVE, ease: 'power2.in' }, APPROACH)
      .to('.scene-work', { autoAlpha: 1, duration: DIVE * 0.45 }, APPROACH + DIVE * 0.55)
      .set('.scene-boys, .scene-studio', { autoAlpha: 0 }, D)
      .to('.work-side > *, .work-infos, .work-count', { autoAlpha: 1, y: 0, stagger: 0.04, duration: ARRIVE, ease: 'power2.out' }, D)
      .to('.strip-wrap', { autoAlpha: 1, x: 0, duration: ARRIVE, ease: 'power2.out' }, D)
      .to('.card[data-i="0"]', { opacity: 1, duration: ARRIVE * 0.6 }, D + ARRIVE * 0.4)
      .to('.work-info[data-i="0"]', { autoAlpha: 1, y: 0, duration: ARRIVE * 0.6 }, D + ARRIVE * 0.4)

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

  const move = (d: number) => goTo('work', Math.min(N - 1, Math.max(0, currentProject() + d)))
  const w = site.work

  if (mode === 'reduced') {
    return (
      <section className="scene scene-work" id="scene-work" aria-labelledby="work-title">
        <div className="work-list">
          <p className="label">{w.label}</p>
          <h2 id="work-title" className="t">{w.title}</h2>
          <ol>{PROJECTS.map((p, i) => <Card key={p.id} p={p} i={i} load />)}</ol>
        </div>
      </section>
    )
  }

  return (
    <section className="scene scene-work" id="scene-work" aria-labelledby="work-title">
      <div className="work-room" data-layer>
        <header className="work-side">
          <p className="label">{w.label}</p>
          <h2 id="work-title" className="t">{w.title}</h2>
        </header>
        <div className="work-infos">
          {PROJECTS.map((p, i) => (
            <div key={p.id} className="work-info" data-i={i}>
              <p>{cap(p.blurb)}</p>
              {p.link && <a className="btn btn-solid" href={p.link} target="_blank" rel="noreferrer">See the work ↗</a>}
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
          <ol className="strip" data-layer>{PROJECTS.map((p, i) => <Card key={p.id} p={p} i={i} load={load} />)}</ol>
        </div>
      </div>
    </section>
  )
}
