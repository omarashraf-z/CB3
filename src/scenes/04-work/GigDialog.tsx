import { forwardRef } from 'react'
import { createPortal } from 'react-dom'
import { creditParts, photoSrc, type Project } from '../../content/projects'
import { cap } from '../../lib/text'

/**
 * One campaign, opened: every photo, and the full credits (each @handle links to Instagram).
 * Rendered into <body>, outside the scenes. The page behind it blurs while it's open.
 */
export const GigDialog = forwardRef<HTMLDialogElement, { p: Project | null }>(function GigDialog({ p }, ref) {
  const close = () => (ref as React.RefObject<HTMLDialogElement>).current?.close()
  return createPortal(
    <dialog ref={ref} className="gig" aria-labelledby="gig-title"
      onClose={() => document.documentElement.classList.remove('modal-open')}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      {p && (
        <div className="gig-inner">
          <button type="button" className="gig-close" onClick={close} aria-label="Close">×</button>
          <div className="gig-photos">
            {p.photos.map((f, i) => (
              <img key={f} src={photoSrc(f)} alt={`${p.title}, ${p.line.toLowerCase()}: photo ${i + 1}`} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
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
    </dialog>,
    document.body,
  )
})
