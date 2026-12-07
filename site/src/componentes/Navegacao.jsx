import { useEffect, useRef, useState } from 'react'
import { animate, spring } from 'animejs'
import { perfil } from '../dados/perfil'
import { linkWhatsApp, mensagemInicial } from '../lib/whatsapp'
import { rolarPara } from '../lib/rolagem'
import './navegacao.css'

const BASE = import.meta.env.BASE_URL

// Ilha flutuante (base: Watermelon UI navigation-5) com a "luz" que segue o link
// (padrão tubelight do 21st.dev). O deslize da luz usa mola do anime.js.
// Sobre e Serviços levam à faixa de projetos até essas seções existirem.
const LINKS = [
  { rotulo: 'Sobre', alvo: '#vitrine' },
  { rotulo: 'Serviços', alvo: '#vitrine' },
  { rotulo: 'Projetos', alvo: '#vitrine' },
]

export function Navegacao({ para }) {
  const lista = useRef(null)
  const luz = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [rolou, setRolou] = useState(false)
  const whats = linkWhatsApp(mensagemInicial(para))

  useEffect(() => {
    const f = () => setRolou(scrollY > 30)
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])

  const mover = (e) => {
    const alvo = e.currentTarget
    const base = lista.current.getBoundingClientRect()
    const r = alvo.getBoundingClientRect()
    const visivel = luz.current.style.opacity === '1'
    const mola = spring({ bounce: 0.28, duration: 420 })
    if (!visivel) {
      // primeira entrada: a luz nasce já no lugar, só acende
      animate(luz.current, { x: r.left - base.left, width: r.width, duration: 0 })
      animate(luz.current, { opacity: [0, 1], scale: [0.8, 1], duration: 260, ease: 'outQuad' })
    } else {
      animate(luz.current, { x: r.left - base.left, width: r.width, ease: mola })
    }
    luz.current.style.opacity = '1'
  }
  const sair = () => {
    animate(luz.current, { opacity: 0, duration: 220, ease: 'outQuad' })
    luz.current.style.opacity = '0'
  }

  const ir = (alvo) => (e) => {
    e.preventDefault()
    setAberto(false)
    rolarPara(alvo, { offset: -90 })
  }

  return (
    <header className={`nav ${rolou ? 'nav--rolou' : ''} ${aberto ? 'nav--aberto' : ''}`}>
      <div className="nav__ilha">
        <a
          href="#inicio"
          className="nav__marca"
          onClick={(e) => {
            e.preventDefault()
            setAberto(false)
            rolarPara(0)
          }}
          aria-label="Yan Nunes, voltar ao início"
        >
          <span className="nav__rosto">
            <img src={`${BASE}avatar/yan-m.webp`} alt="" width="32" height="40" />
          </span>
          <span className="nav__nome">{perfil.nome}</span>
        </a>

        <nav className="nav__links" aria-label="Seções" onPointerLeave={sair} ref={lista}>
          <span className="nav__luz" ref={luz} aria-hidden="true" style={{ opacity: 0 }}>
            <span className="nav__lampada" />
          </span>
          <ul>
            {LINKS.map((l) => (
              <li key={l.rotulo}>
                <a href={l.alvo} onPointerEnter={mover} onFocus={mover} onBlur={sair} onClick={ir(l.alvo)}>
                  {l.rotulo}
                </a>
              </li>
            ))}
            <li>
              <a href={whats} target="_blank" rel="noopener" onPointerEnter={mover} onFocus={mover} onBlur={sair}>
                Contato
              </a>
            </li>
          </ul>
        </nav>

        <div className="nav__acoes">
          <a className="nav__cta" href={whats} target="_blank" rel="noopener">
            Pedir orçamento
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <button type="button" className="nav__menu" aria-expanded={aberto} aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto((v) => !v)}>
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="nav__painel" aria-hidden={!aberto}>
        {LINKS.map((l, i) => (
          <a key={l.rotulo} href={l.alvo} onClick={ir(l.alvo)} tabIndex={aberto ? 0 : -1} style={{ '--i': i }}>
            {l.rotulo}
          </a>
        ))}
        <a href={whats} target="_blank" rel="noopener" tabIndex={aberto ? 0 : -1} style={{ '--i': LINKS.length }}>
          Contato
        </a>
      </div>
    </header>
  )
}
