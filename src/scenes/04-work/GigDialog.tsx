import { forwardRef, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { creditParts, photoSrc, type Project } from '../../content/projects'
import { cap } from '../../lib/text'

/** How far past its own pixels a photo may be enlarged before it looks soft. */
const MAX_STRETCH = 1.2

/** One photo on its own, as big as the screen allows: arrows, swipe or keys for the next one. */
function Viewer({ p, at, go, close }: { p: Project; at: number; go: (d: number) => void; close: () => void }) {
  const n = p.photos.length
  const shut = useRef<HTMLButtonElement>(null)
  useEffect(() => { shut.current?.focus() }, [])
  const x0 = useRef<number | null>(null)
  return (
    <div className="viewer" role="dialog" aria-label={`Photo ${at + 1} of ${n}`}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { if (x0.current === null) return; const dx = e.changedTouches[0].clientX - x0.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); x0.current = null }}>
      {/* As big as the screen allows, but never stretched far past the photo's own pixels on this
          screen (it would go soft): a small photo on a Retina screen shows a little smaller instead. */}
      <img key={at} src={photoSrc(p.photos[at])} alt={`${p.title}, ${p.line.toLowerCase()}: photo ${at + 1} of ${n}`}
        onLoad={(e) => {
          const im = e.currentTarget, s = MAX_STRETCH / devicePixelRatio
          im.style.setProperty('--cap-w', `${Math.round(im.naturalWidth * s)}px`)
          im.style.setProperty('--cap-h', `${Math.round(im.naturalHeight * s)}px`)
        }} />
      <p className="viewer-count label">{at + 1} / {n}</p>
      <button ref={shut} type="button" className="viewer-close" onClick={close} aria-label="Back to all the photos">×</button>
      {n > 1 && <>
        <button type="button" className="viewer-prev" onClick={() => go(-1)} aria-label="Previous photo">←</button>
        <button type="button" className="viewer-next" onClick={() => go(1)} aria-label="Next photo">→</button>
      </>}
    </div>
  )
}

/**
 * One campaign, opened: the photos, and the full credits (each @handle links to Instagram).
 * Click a photo to see it on its own. Rendered into <body>, outside the scenes. The page behind
 * it blurs while it's open.
 */
export const GigDialog = forwardRef<HTMLDialogElement, { p: Project | null }>(function GigDialog({ p }, ref) {
  const close = () => (ref as React.RefObject<HTMLDialogElement>).current?.close()
  // the photo seen on its own, if any
  const [view, setView] = useState<number | null>(null)
  useEffect(() => setView(null), [p])
  const n = p?.photos.length ?? 0
  // landscape photos take the whole width (found once each photo has loaded)
  const [wide, setWide] = useState<Record<string, boolean>>({})
  const go = (d: number) => setView((v) => (v === null ? v : (v + d + n) % n))
  return createPortal(
    <dialog ref={ref} className="gig" aria-labelledby="gig-title"
      onClose={() => { setView(null); document.documentElement.classList.remove('modal-open') }}
      // Esc closes the single photo first, then the campaign
      onCancel={(e) => { if (view !== null) { e.preventDefault(); setView(null) } }}
      onKeyDown={(e) => {
        if (view === null) return
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
      }}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      {p && (
        <div className="gig-inner">
          <button type="button" className="gig-close" onClick={close} aria-label="Close">×</button>
          <div className="gig-photos">
            {p.photos.map((f, i) => (
              <button key={f} type="button" className={`gig-thumb${wide[f] ? ' wide' : ''}`} onClick={() => setView(i)} aria-label={`Photo ${i + 1} of ${n}: see it on its own`}>
                <img src={photoSrc(f)} alt={`${p.title}, ${p.line.toLowerCase()}: photo ${i + 1}`} loading={i < 4 ? 'eager' : 'lazy'} decoding="async"
                  onLoad={(e) => { const im = e.currentTarget; if (im.naturalWidth > im.naturalHeight && !wide[f]) setWide((w) => ({ ...w, [f]: true })) }} />
              </button>
            ))}
          </div>
          <aside className="gig-side">
            <p className="gig-top"><span className="label">The work</span></p>
            <h3 id="gig-title" className="t">{p.title}</h3>
            <p className="gig-line">{p.line}{p.year ? ` · ${p.year}` : ''}</p>
            <p className="gig-blurb">{cap(p.blurb)}</p>
            <ul className="card-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="label gig-credits-title">Credits</p>
            <ul className="gig-credits">
              {p.credits.map((line, i) => (
                <li key={i}>{creditParts(line).map((part, k) => 'handle' in part
                  ? <a key={k} href={`https://instagram.com/${part.handle}`} target="_blank" rel="noreferrer">@{part.handle}</a>
                  : <span key={k}>{part.text}</span>)}</li>
              ))}
            </ul>
            {p.link && <a className="btn btn-solid gig-link" href={p.link} target="_blank" rel="noreferrer">See it live ↗</a>}
          </aside>
        </div>
      )}
      {p && view !== null && <Viewer p={p} at={view} go={go} close={() => setView(null)} />}
    </dialog>,
    document.body,
  )
})
