import { useEffect, useState } from 'react'
import { onCamera } from '../camera/progress'
import { SCENE_IDS, SCENE_TITLES } from '../scenes/ids'
import './slate.css'

/** Bottom corners: where you are, and how to go on. */
export function Slate() {
  const [scene, setScene] = useState(0)
  useEffect(() => onCamera((s) => setScene(s.scene)), [])
  const id = SCENE_IDS[scene]
  return (
    <div className="slate label" data-scene={id} aria-hidden="true">
      <span>{SCENE_TITLES[id]}</span>
      <span>{id === 'work' ? 'Scroll to browse ↓' : 'Scroll ↓'}</span>
    </div>
  )
}
