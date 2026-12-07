import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter-tight/wght.css'
import '@fontsource-variable/inter/wght.css'
import './estilos/tokens.css'
import './estilos/base.css'
import './estilos/secoes.css'
import App from './App'

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
