import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

// Rolagem suave sempre ligada (decisão do Yan: animações rodam mesmo com "efeitos de animação"
// desligados no Windows, então respectReducedMotion fica false).
export function iniciarRolagem() {
  if (lenis) return lenis
  lenis = new Lenis({ lerp: 0.1, respectReducedMotion: false })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function rolarPara(alvo, opcoes = {}) {
  if (lenis) lenis.scrollTo(alvo, { duration: 1.3, ...opcoes })
  else document.querySelector(alvo)?.scrollIntoView({ behavior: 'smooth' })
}
