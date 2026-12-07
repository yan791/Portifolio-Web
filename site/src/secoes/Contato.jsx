import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { perfil } from '../dados/perfil'
import { linkWhatsApp } from '../lib/whatsapp'
import { usarObjetos } from '../lib/usarObjetos'
import './contato.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

const telefone = (n) => `(${n.slice(2, 4)}) ${n.slice(4, 9)}-${n.slice(9)}`

export function Contato({ para }) {
  const raiz = useRef(null)
  const folha = useRef(null)
  const canvas = useRef(null)
  const [nome, setNome] = useState('')
  const [empresa, setEmpresa] = useState(para || '')
  const [mensagem, setMensagem] = useState('')
  usarObjetos(canvas, raiz, 'contato', 3200)

  const apresentacao =
    `${nome.trim() ? `Sou ${nome.trim()}` : 'Tudo bem?'}` + `${empresa.trim() ? `${nome.trim() ? ', da' : ' Sou da'} ${empresa.trim()}` : ''}`
  const texto =
    `Oi, Yan! ${apresentacao}${apresentacao.endsWith('?') ? '' : '.'}` +
    ` ${mensagem.trim() || 'Quero conversar sobre um site para a minha empresa.'}`

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        folha.current,
        { scale: 0.92, y: 60 },
        { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: raiz.current, start: 'top bottom', end: 'top 25%', scrub: true } },
      )
      SplitText.create('.contato__titulo', {
        type: 'lines,chars',
        mask: 'chars',
        charsClass: 'letra',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, {
            yPercent: 110,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.03,
            scrollTrigger: { trigger: '.contato__titulo', start: 'top 85%' },
          }),
      })
      gsap.from('.contato__form > *', {
        y: 30,
        opacity: 0,
        stagger: 0.07,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.contato__form', start: 'top 85%' },
      })
    }, raiz)
    return () => ctx.revert()
  }, [])

  const enviar = (e) => {
    e.preventDefault()
    window.open(linkWhatsApp(texto), '_blank', 'noopener')
  }

  return (
    <section id="contato" className="contato" ref={raiz}>
      <div className="contato__folha" ref={folha}>
        <div className="contato__esq">
          <div className="contato__palco" aria-hidden="true">
            <canvas ref={canvas} />
          </div>
          <p className="rotulo contato__rotulo">Contato</p>
          <h2 className="titulo-secao contato__titulo">
            Let’s get <br />
            in touch
          </h2>
          <p className="contato__apoio">Me conta sobre a sua empresa e o que você precisa. A conversa é direto comigo, pelo WhatsApp.</p>
          <ul className="contato__canais">
            <li>
              <span>WhatsApp</span>
              <a href={linkWhatsApp(texto)} target="_blank" rel="noopener">
                {telefone(perfil.whatsapp)}
              </a>
            </li>
            <li>
              <span>E-mail</span>
              <a href={`mailto:${perfil.email}`}>{perfil.email}</a>
            </li>
          </ul>
        </div>

        <form className="contato__form" onSubmit={enviar}>
          <label className="campo">
            <span>Seu nome</span>
            <input value={nome} onChange={(e) => setNome(e.target.value.slice(0, 40))} placeholder="Como posso te chamar?" autoComplete="name" />
          </label>
          <label className="campo">
            <span>Empresa</span>
            <input value={empresa} onChange={(e) => setEmpresa(e.target.value.slice(0, 42))} placeholder="Nome do seu negócio" autoComplete="organization" />
          </label>
          <label className="campo">
            <span>Mensagem</span>
            <textarea
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value.slice(0, 500))}
              placeholder="Conte um pouco do que você precisa: site novo, loja virtual, refazer o site..."
              rows={4}
            />
          </label>
          <div className="contato__previa" aria-live="polite">
            <span>Mensagem que vai para o WhatsApp</span>
            <p>{texto}</p>
          </div>
          <button type="submit" className="contato__enviar">
            Enviar pelo WhatsApp
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </section>
  )
}
