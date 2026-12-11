import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './editorial.css'
import './pink-cohesion.css'
import App from './AppCrochety.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
