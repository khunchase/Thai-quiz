import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/sarabun/thai-400.css'
import '@fontsource/sarabun/thai-500.css'
import '@fontsource/sarabun/thai-600.css'
import './index.css'
import App from './App.tsx'
import { followKeyboard } from './lib/keyboard'

followKeyboard()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
