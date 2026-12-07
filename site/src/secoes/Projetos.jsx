import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { projetos } from '../dados/projetos'
import { linkWhatsApp, mensagemDoProjeto } from '../lib/whatsapp'
import './projetos.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

const BASE = import.meta.env.BASE_URL
const midia = (slug, arq) => `${BASE}projetos/${slug}/${arq}`
const LISTA = ['livi', 'premier', 'arquivo', 'sola', 'matheus'].map((s) => projetos.find((p) => p.slug === s))

// texto escuro sobre as cores claras das marcas (amarelo do arquivo, rosa do Matheus)
function textoSobre(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const l = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * l(r) + 0.7152 * l(g) + 0.0722 * l(b) > 0.28 ? '#0b0b0d' : '#f5f5f7'
}

// Vídeo que só toca quando aparece na tela (economiza bateria e dados no celular)
function Video({ src, poster, rotulo }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src
          v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src])
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-label={rotulo} />
}

export function Projetos({ para }) {
  const raiz = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      SplitText.create('.projetos__titulo', {
        type: 'chars',
        mask: 'chars',
        charsClass: 'letra',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, {
            yPercent: 110,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.04,
            scrollTrigger: { trigger: '.projetos__titulo', start: 'top 85%' },
          }),
      })
      gsap.from('.projetos__apoio > *', {
        y: 24,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.projetos__apoio', start: 'top 88%' },
      })

      // cartões empilhados: quando o próximo cobre, o de baixo recua e escurece (profundidade)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 821px)', () => {
        const cartoes = gsap.utils.toArray('.cartao')
        cartoes.forEach((c, i) => {
          const prox = cartoes[i + 1]
          if (!prox) return
          const st = { trigger: prox, start: 'top bottom', end: 'top 30%', scrub: true }
          gsap.to(c, { scale: 0.94, ease: 'none', scrollTrigger: st })
          gsap.to(c.querySelector('.cartao__sombra'), { opacity: 0.6, ease: 'none', scrollTrigger: st })
        })
      })
      // os blocos de cada cartão entram em cascata
      gsap.utils.toArray('.cartao').forEach((c) => {
        gsap.from(c.querySelectorAll('.bloco'), {
          y: 50,
          opacity: 0,
          stagger: 0.08,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: c, start: 'top 80%' },
        })
      })
    }, raiz)
    return () => ctx.revert()
  }, [])

  return (
    <section id="projetos" className="projetos" ref={raiz}>
      <header className="projetos__cabeca">
        <p className="rotulo">Portfólio</p>
        <h2 className="projetos__titulo titulo-secao titulo-cromo">Projects</h2>
        <div className="projetos__apoio">
          <p>Cada site começa pela identidade da empresa: as cores, as fotos e o jeito de atender.</p>
          <p className="projetos__aviso">Projetos para fins ilustrativos</p>
        </div>
      </header>

      <div className="pilha">
        {LISTA.map((p, i) => (
          <article className="cartao" key={p.slug} style={{ '--i': i, '--c': p.cor, '--ct': textoSobre(p.cor) }}>
            <header className="cartao__topo">
              <span className="cartao__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="cartao__cliente">
                <small>Projeto</small>
                {p.nome}
              </span>
              <span className="cartao__tipo">
                {p.tipo} · {p.onde}
              </span>
              <a className="cartao__ver" href={p.url} target="_blank" rel="noopener">
                Ver site
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </header>

            <div className="cartao__bento">
              <a className="bloco bloco--tela" href={p.url} target="_blank" rel="noopener" data-cursor="Ver site">
                <Video src={midia(p.slug, 'computador.mp4')} poster={midia(p.slug, 'capa.webp')} rotulo={`Gravação do site ${p.nome} no computador`} />
                <span className="bloco__etiqueta">Computador</span>
              </a>
              <div className="bloco bloco--celular">
                <Video src={midia(p.slug, 'celular.mp4')} poster={midia(p.slug, 'capa-celular.webp')} rotulo={`Gravação do site ${p.nome} no celular`} />
                <span className="bloco__etiqueta">Celular</span>
              </div>
              <div className="bloco bloco--texto">
                <p className="bloco__status">
                  <i aria-hidden="true" />
                  {p.status}
                </p>
                <p className="bloco__frase">{p.frase}</p>
                <ul>
                  {p.feitos.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <a className="bloco bloco--marca" href={linkWhatsApp(mensagemDoProjeto(p.nome, para))} target="_blank" rel="noopener" data-cursor="Quero um assim">
                <span className="bloco__nome">{p.nome}</span>
                <span className="bloco__quero">
                  Quero um site assim
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
            </div>
            <div className="cartao__sombra" aria-hidden="true" />
          </article>
        ))}
      </div>
    </section>
  )
}
