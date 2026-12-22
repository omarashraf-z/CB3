import { useId } from 'react'
import { ASPECT, BIRDS, DAY, NIGHT, VIEWBOX, birdPath, skylineUrl } from './skyline'
import './skyline.css'

/**
 * The Cairo skyline with its day and night versions stacked: the theme cross-fades them, and at
 * night the moon rises from behind the buildings. `moon` is where it ends up (skyline units).
 */
export function Skyline({ moon = [930, 318], className = '' }: { moon?: [number, number]; className?: string }) {
  const halo = useId()
  const [mx, my] = moon
  return (
    <div className={`skyline ${className}`} aria-hidden="true" data-layer>
      <svg className="sky-moon" viewBox={VIEWBOX} preserveAspectRatio={ASPECT}>
        <defs>
          <radialGradient id={halo}>
            <stop offset="0" stopColor="#ece8df" stopOpacity=".22" />
            <stop offset="1" stopColor="#ece8df" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="moon">
          <circle cx={mx} cy={my} r="110" fill={`url(#${halo})`} />
          <circle cx={mx} cy={my} r="27" fill="#ece8df" />
          <circle cx={mx - 8} cy={my - 6} r="5" fill="#d9d4c9" />
          <circle cx={mx + 9} cy={my + 7} r="3.5" fill="#d9d4c9" />
        </g>
      </svg>
      <img className="sky-night" src={skylineUrl(NIGHT)} alt="" draggable={false} />
      <img className="sky-day" src={skylineUrl(DAY)} alt="" draggable={false} />
      <svg className="sky-birds" viewBox={VIEWBOX} preserveAspectRatio={ASPECT}>
        {BIRDS.map((b, i) => <path key={i} d={birdPath(b)} fill="none" stroke={DAY.bird} strokeWidth="1.2" />)}
      </svg>
    </div>
  )
}
