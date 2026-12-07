import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

// Bolha que segue o mouse e mostra um rótulo sobre elementos com data-cursor="...".
// Só no computador; no celular não existe cursor.
export function Cursor() {
  const bolha = useRef(null)
  const [rotulo, setRotulo] = useState('')

  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return
    const x = gsap.quickTo(bolha.current, 'x', { duration: 0.5, ease: 'power3' })
    const y = gsap.quickTo(bolha.current, 'y', { duration: 0.5, ease: 'power3' })
    const mover = (e) => {
      x(e.clientX)
      y(e.clientY)
      const alvo = e.target.closest?.('[data-cursor]')
      setRotulo(alvo ? alvo.dataset.cursor : '')
    }
    addEventListener('pointermove', mover, { passive: true })
    return () => removeEventListener('pointermove', mover)
  }, [])

  return (
    <div ref={bolha} className={`cursor ${rotulo ? 'cursor--ver' : ''}`} aria-hidden="true">
      {rotulo}
    </div>
  )
}
