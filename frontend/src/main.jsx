import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import logoImage from './assets/lexai-logo.png'
import './index.css'
import App from './App.jsx'

const favicon = document.querySelector('link[rel="icon"]') || document.createElement('link')
favicon.rel = 'icon'
favicon.type = 'image/png'
favicon.href = logoImage
document.head.append(favicon)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
