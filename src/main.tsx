import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme/theme'
import './styles/tokens.css'
import './styles/base.css'
import './camera/camera.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
