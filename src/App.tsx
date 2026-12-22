import { useMemo } from 'react'
import { Camera } from './camera/Camera'
import { useMotionMode } from './camera/motion'
import { buildScenes } from './scenes'
import { Header } from './components/Header'
import { Slate } from './components/Slate'
import { useCompact } from './layout'

export function App() {
  const mode = useMotionMode()
  const compact = useCompact()
  const scenes = useMemo(() => buildScenes(compact), [compact])
  return (
    <Camera key={compact ? 'compact' : 'wide'} scenes={scenes} mode={mode} overlay={<><Header /><Slate /></>}>
      {scenes.map(({ id, Component }) => <Component key={id} />)}
    </Camera>
  )
}
