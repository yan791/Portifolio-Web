import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { projetos } from '../dados/projetos'
import { linkWhatsApp, mensagemInicial } from '../lib/whatsapp'
import './capa.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

const BASE = import.meta.env.BASE_URL

// Os 5 projetos da faixa, na ordem escolhida pelo Yan
const DESTAQUES = ['livi', 'premier', 'arquivo', 'sola', 'matheus'].map((s) => projetos.find((p) => p.slug === s))

export function Capa({ personal }) {
  const { para } = personal
  const raiz = useRef(null)
  const titulo = useRef(null)
  const giro = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ENTRADA (elementos internos): letras sobem, a cabeça surge, o resto aparece
      SplitText.create(titulo.current, {
        type: 'chars',
        mask: 'chars',
        charsClass: 'letra',
        aria: 'none',
        autoSplit: true,
        onSplit: (self) => gsap.from(self.chars, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.035, delay: 0.1 }),
      })
      gsap.from('.capa__entrada', { y: 120, scale: 0.8, rotation: -6, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.35 })
      gsap.from('.capa__surge', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.75 })

      // ROLAGEM (elementos externos, separados da entrada para nada sumir ao voltar):
      // o título sobe mais rápido que a cabeça, que encolhe de leve e continua visível
      const st = { trigger: '.capa', start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.capa__titulo-camada', { yPercent: -60, ease: 'none', scrollTrigger: st })
      gsap.to('.capa__avatar', { yPercent: 18, scale: 0.82, ease: 'none', scrollTrigger: st })
      gsap.to('.capa__lado', { y: -90, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '55% top' } })

      gsap.from('.marcas li', {
        y: 26,
        opacity: 0,
        stagger: 0.07,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.marcas', start: 'top 92%' },
      })
    }, raiz)

    // a cabeça acompanha o mouse com inclinação 3D
    let limpar = () => {}
    if (!matchMedia('(pointer: coarse)').matches) {
      const ry = gsap.quickTo(giro.current, 'rotationY', { duration: 1.1, ease: 'power3' })
      const rx = gsap.quickTo(giro.current, 'rotationX', { duration: 1.1, ease: 'power3' })
      const x = gsap.quickTo(giro.current, 'x', { duration: 1.1, ease: 'power3' })
      const y = gsap.quickTo(giro.current, 'y', { duration: 1.1, ease: 'power3' })
      const mover = (e) => {
        const nx = e.clientX / innerWidth - 0.5
        const ny = e.clientY / innerHeight - 0.5
        ry(nx * 22)
        rx(-ny * 12)
        x(nx * 30)
        y(ny * 14)
      }
      addEventListener('pointermove', mover, { passive: true })
      limpar = () => removeEventListener('pointermove', mover)
    }
    return () => {
      limpar()
      ctx.revert()
    }
  }, [])

  const whats = linkWhatsApp(mensagemInicial(para))
  const galeria = [...DESTAQUES, ...DESTAQUES]

  return (
    <div ref={raiz}>
      <section id="inicio" className="capa">
        <div className="capa__titulo-camada">
          <h1 className="capa__titulo" ref={titulo} aria-label="Hi, I'm Yan. Yan Nunes, desenvolvedor de sites">
            <span aria-hidden="true">HI,</span> <span aria-hidden="true">I’M YAN</span>
          </h1>
        </div>

        <div className="capa__avatar">
          <div className="capa__entrada">
            <div className="capa__giro" ref={giro}>
              <div className="capa__flutua">
                <img
                  src={`${BASE}avatar/yan.webp`}
                  srcSet={`${BASE}avatar/yan-m.webp 640w, ${BASE}avatar/yan.webp 737w`}
                  sizes="(max-width: 820px) 70vw, 520px"
                  width="737"
                  height="923"
                  alt="Avatar 3D do Yan: cabeça flutuante, de óculos quadrados, sorrindo"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <div className="capa__sombra" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="capa__lado capa__lado--esq">
          <div className="capa__surge">
            {para && <p className="capa__para">Apresentação para {para}</p>}
            <p className="capa__intro">
              Desenvolvedor de sites apaixonado por criar projetos ousados e memoráveis <span aria-hidden="true">💻</span>
            </p>
          </div>
        </div>

        <div className="capa__lado capa__lado--dir">
          <div className="capa__surge">
            <a className="pilula" href={whats} target="_blank" rel="noopener">
              <span>Fale comigo</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      <section id="vitrine" className="vitrine" aria-label="Projetos para fins ilustrativos">
        <p className="vitrine__rotulo">Projetos para fins ilustrativos</p>
        <ul className="marcas">
          {DESTAQUES.map((p) => (
            <li key={p.slug}>
              <a className="marca" href={p.url} target="_blank" rel="noopener">
                {p.nome}
              </a>
            </li>
          ))}
        </ul>

        <div className="galeria" aria-label="Galeria de projetos">
          <div className="galeria__trilho">
            {galeria.map((p, i) => {
              const original = i < DESTAQUES.length
              return (
                <a
                  key={`${p.slug}-${i}`}
                  className="galeria__item"
                  href={p.url}
                  target="_blank"
                  rel="noopener"
                  tabIndex={original ? 0 : -1}
                  aria-hidden={!original}
                  style={{ '--c': p.cor }}
                >
                  <img src={`${BASE}projetos/${p.slug}/capa.webp`} alt={original ? `Site ${p.nome}` : ''} loading="lazy" decoding="async" width="960" height="600" />
                  <span className="galeria__nome">
                    {p.nome} <em>{p.tipo}</em>
                  </span>
                </a>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
