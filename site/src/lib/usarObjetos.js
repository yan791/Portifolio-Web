import { useEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Monta a cena 3D quando o navegador está ocioso, logo depois de a página carregar
// (enquanto a pessoa ainda lê a capa). Assim nada é preparado no meio da rolagem.
// O desenho só roda quando a seção aparece na tela.
export function usarObjetos(canvasRef, secaoRef, tipo, atraso = 1800) {
  useEffect(() => {
    let cena = null
    let st = null
    let vivo = true
    let id = 0

    const montar = () =>
      import('../tres/objetos.js').then(({ criarObjetos }) => {
        if (!vivo || cena) return
        cena = criarObjetos(canvasRef.current, tipo)
        st = ScrollTrigger.create({
          trigger: secaoRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (s) => cena.definirProgresso(s.progress),
        })
        canvasRef.current.classList.add('tres--pronto')
      })
    const quandoOcioso = () => {
      id = 'requestIdleCallback' in window ? requestIdleCallback(montar, { timeout: 5000 }) : setTimeout(montar, 200)
    }
    let espera = 0
    const depoisDeCarregar = () => (espera = setTimeout(quandoOcioso, atraso))
    if (document.readyState === 'complete') depoisDeCarregar()
    else addEventListener('load', depoisDeCarregar, { once: true })

    // se a pessoa rolar rápido até a seção antes disso, monta na hora
    const io = new IntersectionObserver(([e]) => e.isIntersecting && montar(), { rootMargin: '600px 0px' })
    io.observe(secaoRef.current)

    return () => {
      vivo = false
      clearTimeout(espera)
      if ('cancelIdleCallback' in window) cancelIdleCallback(id)
      else clearTimeout(id)
      removeEventListener('load', depoisDeCarregar)
      io.disconnect()
      st?.kill()
      cena?.destruir()
    }
  }, [canvasRef, secaoRef, tipo, atraso])
}
