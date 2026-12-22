import { Fragment } from 'react'
import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { Mark } from '../../brand/Mark'
import { studio } from '../../brand/marks'
import { coverSvg } from '../../art/covers'
import { PROJECTS, coverSrc } from '../../content/projects'
import site from '../../content/site.json'
import { cap } from '../../lib/text'
import './studio.css'

/** Timings, in screens of scrolling. */
const ZOOM = 1.2 // from the city into the face of the building
const PAN = 0.5 // phones: down the wall to the rest of the windows
export const studioLength = (compact: boolean) => ZOOM + (compact ? PAN : 0)
export const studioRests = (compact: boolean) => (compact ? [ZOOM, ZOOM + PAN] : [ZOOM])

/** Phones: how far the wall slides up to show the windows below the first one. */
function pan() {
  const grid = document.querySelector<HTMLElement>('.studio-grid')
  const box = document.querySelector<HTMLElement>('.studio-content')
  if (!grid || !box) return 0
  return Math.max(0, grid.offsetTop + grid.offsetHeight + 28 - box.clientHeight)
}

const { about: A, who: W } = site

/**
 * SCENE 02 · WHO WE ARE
 * The camera dives from the skyline into one building. Up close, its windows hold the studio:
 * about in the big one, who we are and the crew on the left, the work and the boys on the right.
 */
export function StudioScene({ compact }: { compact: boolean }) {
  const { goTo } = useCamera()

  useSceneTimeline('studio', (tl) => {
    tl.to('.city-copy', { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power1.in' }, 0)
      .to('.city-sky', { scale: 4.2, duration: 1, ease: 'power2.in' }, 0)
      .to('.scene-studio', { autoAlpha: 1, duration: 0.35 }, 0.55)
      .to('.st-win', { autoAlpha: 1, scale: 1, stagger: 0.05, duration: 0.3, ease: 'power2.out' }, 0.7) // the last window lands right on the stop
      .set('.scene-city', { autoAlpha: 0 }, ZOOM)
    if (compact) tl.to('.studio-grid', { y: () => -pan(), duration: PAN, ease: 'power2.inOut' }, ZOOM)
  })

  const work = PROJECTS[0]
  return (
    <section className="scene scene-studio" id="scene-studio" aria-labelledby="about-title">
      <div className="studio-wall wall" data-layer />
      <div className="studio-content" data-layer>
        <div className="studio-grid">
          <div className="st-win st-who">
            <div className="pane">
              <p className="label">{W.label}</p>
              <h2 className="t">{W.title}</h2>
            </div>
          </div>

          <div className="st-win st-crew">
            <div className="pane">
              <p className="crew-top"><span className="label">The crew</span><span className="label on-set"><span className="dot" /> On set</span></p>
              <p className="crew-roles">
                {W.roles.map((r, i) => (
                  <Fragment key={r}>
                    <span className="role">
                      <span className={i % 2 ? 'outline' : undefined}>{cap(r)}</span>
                      {i < W.roles.length - 1 && <span className="slash" aria-hidden="true">/</span>}
                    </span>{' '}
                  </Fragment>
                ))}
              </p>
            </div>
          </div>

          <article className="st-win st-about">
            <div className="pane">
              <p className="about-bar"><span className="label">{A.label}</span><span className="label">Cityboys Studio®</span></p>
              <div className="about-body">
                <h2 id="about-title" className="t">{A.title}</h2>
                <p>{cap(A.body)}</p>
              </div>
              <p className="about-foot"><span className="label">{cap(A.note)}</span><Mark mark={studio} className="about-wm" /></p>
            </div>
          </article>

          <button type="button" className="st-win st-work" onClick={() => goTo('work')} aria-label={`${W.work.title}: the work`}>
            <span className="pane">
              {work && coverSrc(work)
                ? <img className="work-cover" src={coverSrc(work)!} alt="" loading="lazy" decoding="async" style={{ objectPosition: work.focus || undefined }} />
                : <svg className="work-cover" viewBox="0 0 300 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: coverSvg(0, 300, 250) }} />}
              {work && <span className="label work-code">{work.title}</span>}
              <span className="work-bar">
                <span><span className="label">{W.work.label}</span><span className="t">{W.work.title}</span></span>
                <span className="arrow" aria-hidden="true">↗</span>
              </span>
            </span>
          </button>

          <div className="st-win st-boys">
            <div className="pane">
              <p>{cap(W.body)}</p>
              <button type="button" className="btn btn-dark" onClick={() => goTo('boys')}>{cap(W.note)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
