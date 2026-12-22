import { useRef } from 'react'
import { useSceneTimeline } from '../../camera/Camera'
import { Skyline } from '../../city/Skyline'
import { InstagramIcon, TikTokIcon } from '../../brand/social'
import site from '../../content/site.json'
import { cap } from '../../lib/text'
import { ContactForm } from './ContactForm'
import './contact.css'

const OUT = 1.2 // out of the building, all the way back to the skyline
export const contactLength = OUT
export const contactRests = [OUT]

const c = site.contact

/** Without an email set, the big button falls back to an Instagram message (or WhatsApp). */
function fallbackHref() {
  if (c.instagram) return `https://ig.me/m/${c.instagram}`
  if (c.whatsapp) return `https://wa.me/${c.whatsapp}`
  return '#'
}

/**
 * SCENE 05 · WORK WITH US
 * The camera pulls out of the gallery and all the way back to the city. By day, the same light
 * skyline as the first page; in night mode, the city at night with the moon over it.
 */
export function ContactScene() {
  useSceneTimeline('contact', (tl) => {
    tl.to('.work-room', { autoAlpha: 0, scale: 0.94, duration: 0.3, ease: 'power1.in' }, 0)
      .to('.scene-contact', { autoAlpha: 1, duration: 0.25 }, 0.12)
      .to('.contact-sky', { scale: 1, duration: 1, ease: 'power2.out' }, 0.12)
      .set('.scene-work', { autoAlpha: 0 }, 0.4)
      .to('.contact-copy > *, .contact-strip', { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.35, ease: 'power2.out' }, 0.62)
  })

  const formRef = useRef<HTMLDialogElement>(null)
  const title = c.title.replace('? ', '?\n')
  return (
    <section className="scene scene-contact" id="scene-contact" aria-labelledby="contact-title">
      <Skyline className="contact-sky" moon={[930, 330]} />
      <div className="contact-copy">
        <div className="contact-head">
          <p className="label">{c.label}</p>
          <h2 id="contact-title" className="t">{title}</h2>
        </div>
        <div className="contact-side">
          <p>{cap(c.body)}</p>
          <div className="contact-btns">
            {c.email
              ? <button type="button" className="btn btn-solid" onClick={() => { document.documentElement.classList.add('modal-open'); formRef.current?.showModal() }}>{cap(c.cta)} ↗</button>
              : <a className="btn btn-solid" href={fallbackHref()} target="_blank" rel="noreferrer">{cap(c.cta)} ↗</a>}
            {c.instagram && <a className="round" href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noreferrer" aria-label={`Instagram (@${c.instagram})`}><InstagramIcon /></a>}
            {c.tiktok && <a className="round" href={`https://www.tiktok.com/@${c.tiktok}`} target="_blank" rel="noreferrer" aria-label={`TikTok (@${c.tiktok})`}><TikTokIcon /></a>}
          </div>
          {c.email && <a className="contact-mail" href={`mailto:${c.email}`}>{c.email}</a>}
        </div>
      </div>
      <footer className="contact-strip">
        <span className="label">{c.signoff}</span>
        <span className="label dim">{c.place}</span>
        <span className="label dim">© {new Date().getFullYear()} Cityboys Studio®</span>
      </footer>
      {c.email && <ContactForm ref={formRef} />}
    </section>
  )
}
