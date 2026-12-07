import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './extra.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './theme.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
