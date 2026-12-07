import { useEffect, useRef } from 'react'
import { animate, spring, stagger } from 'animejs'
import { perfil } from '../dados/perfil'
import { linkWhatsApp, mensagemInicial } from '../lib/whatsapp'
import { rolarPara } from '../lib/rolagem'
import './rodape.css'

// cores das letras 3D do nome (as do degradê da capa e mais duas de apoio)
const CORES = ['#ff4fd8', '#8b5cf6', '#ff9f43', '#2fd3ff', '#c6ff3d', '#ff4fd8', '#8b5cf6', '#ff9f43', '#2fd3ff']
const NOME = 'YAN NUNES'

export function Rodape({ para }) {
  const nome = useRef(null)

  useEffect(() => {
    const letras = nome.current.querySelectorAll('.rodape__letra')
    // entrada: as letras caem e quicam quando o rodapé aparece (mola do anime.js)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        animate(letras, {
          y: ['-120%', '0%'],
          rotate: [() => (Math.random() - 0.5) * 40, 0],
          opacity: [0, 1],
          delay: stagger(60),
          ease: spring({ bounce: 0.45, duration: 900 }),
        })
      },
      { threshold: 0.3 },
    )
    io.observe(nome.current)
    return () => io.disconnect()
  }, [])

  // cada letra pula ao passar o mouse
  const pular = (e) => {
    const el = e.currentTarget
    if (el.dataset.pulando) return
    el.dataset.pulando = '1'
    animate(el, {
      y: [{ to: '-22%', duration: 220, ease: 'outQuad' }, { to: '0%', ease: spring({ bounce: 0.55, duration: 700 }) }],
      rotate: [{ to: (Math.random() - 0.5) * 18, duration: 220 }, { to: 0, ease: spring({ bounce: 0.5, duration: 700 }) }],
      onComplete: () => delete el.dataset.pulando,
    })
  }

  const redes = [
    { rotulo: 'WhatsApp', href: linkWhatsApp(mensagemInicial(para)), externo: true },
    { rotulo: 'E-mail', href: `mailto:${perfil.email}` },
    { rotulo: 'LinkedIn', href: 'https://www.linkedin.com/in/yan-ribeiro-nunes', externo: true },
    { rotulo: 'GitHub', href: perfil.github, externo: true },
  ]

  return (
    <footer className="rodape">
      <div className="rodape__topo">
        <p className="rodape__frase">
          Vamos tirar o site da sua empresa <span>do papel?</span>
        </p>
        <nav className="rodape__redes" aria-label="Redes e contato">
          {redes.map((r) => (
            <a key={r.rotulo} href={r.href} {...(r.externo ? { target: '_blank', rel: 'noopener' } : {})}>
              {r.rotulo}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          ))}
        </nav>
      </div>

      <p className="rodape__nome" ref={nome} aria-label="Yan Nunes">
        {[...NOME].map((c, i) =>
          c === ' ' ? (
            <span key={i} className="rodape__espaco" aria-hidden="true" />
          ) : (
            <span key={i} className="rodape__letra" style={{ '--cor': CORES[i] }} onPointerEnter={pular} aria-hidden="true">
              {c}
            </span>
          ),
        )}
      </p>

      <div className="rodape__base">
        <span>© 2026 Yan Nunes · Recife, PE</span>
        <span>Projetos exibidos para fins ilustrativos</span>
        <button type="button" onClick={() => rolarPara(0)}>
          Voltar ao topo ↑
        </button>
      </div>
    </footer>
  )
}
