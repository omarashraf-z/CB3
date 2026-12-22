import type { SVGProps } from 'react'
import type { Mark as MarkData } from './marks'

/** Draws a brand mark in the current text colour. Works inside HTML and inside other SVGs. */
export function Mark({ mark, title, ...rest }: { mark: MarkData; title?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={mark.viewBox} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} {...rest}>
      {mark.paths.map((p, i) => (
        <path key={i} d={p.d} fill="currentColor" fillRule={p.evenodd ? 'evenodd' : undefined} />
      ))}
    </svg>
  )
}
