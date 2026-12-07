import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { servicos } from '../dados/servicos'
import { linkWhatsApp, mensagemInicial } from '../lib/whatsapp'
import { Pilula } from '../componentes/Pilula'
import './servicos.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

const BASE = import.meta.env.BASE_URL

// prévia de "sistemas": um painel desenhado em código (pedidos, estoque, gráfico)
function MiniPainel() {
  return (
    <div className="mini-painel" aria-hidden="true">
      <div className="mini-painel__topo">
        <span />
        <span />
        <span />
        <b>Painel</b>
      </div>
      <div className="mini-painel__numeros">
        <div>
          <small>Pedidos hoje</small>
          <strong>12</strong>
        </div>
        <div>
          <small>Em estoque</small>
          <strong>248</strong>
        </div>
      </div>
      <div className="mini-painel__barras">
        {[38, 62, 45, 80, 56, 92, 70].map((h, i) => (
          <i key={i} style={{ height: `${h}%`, '--d': `${i * 60}ms` }} />
        ))}
      </div>
    </div>
  )
}

export function Servicos({ para }) {
  const raiz = useRef(null)
  const folha = useRef(null)
  const previa = useRef(null)
  const [ativo, setAtivo] = useState(-1)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // a folha branca sobe por cima do preto e abre até a largura toda
      gsap.fromTo(
        folha.current,
        { scale: 0.92, y: 60 },
        { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: raiz.current, start: 'top bottom', end: 'top 20%', scrub: true } },
      )
      SplitText.create('.servicos__titulo', {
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
            scrollTrigger: { trigger: '.servicos__titulo', start: 'top 85%' },
          }),
      })
      gsap.from('.servico', {
        y: 40,
        opacity: 0,
        stagger: 0.09,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.servicos__lista', start: 'top 85%' },
      })
    }, raiz)

    // a prévia segue o cursor e inclina conforme a velocidade
    let limpar = () => {}
    if (!matchMedia('(pointer: coarse)').matches) {
      const x = gsap.quickTo(previa.current, 'x', { duration: 0.6, ease: 'power3' })
      const y = gsap.quickTo(previa.current, 'y', { duration: 0.6, ease: 'power3' })
      const rot = gsap.quickTo(previa.current, 'rotation', { duration: 0.8, ease: 'power3' })
      let ultimo = 0
      const mover = (e) => {
        x(e.clientX)
        y(e.clientY)
        rot(gsap.utils.clamp(-10, 10, (e.clientX - ultimo) * 0.4))
        ultimo = e.clientX
      }
      addEventListener('pointermove', mover, { passive: true })
      limpar = () => removeEventListener('pointermove', mover)
    }
    return () => {
      limpar()
      ctx.revert()
    }
  }, [])

  return (
    <section id="servicos" className="servicos" ref={raiz}>
      <div className="servicos__folha" ref={folha}>
        <header className="servicos__cabeca">
          <div>
            <p className="rotulo servicos__rotulo">O que eu faço</p>
            <h2 className="titulo-secao servicos__titulo">Services</h2>
          </div>
          <p className="servicos__apoio">
            Do primeiro rascunho ao site no ar, cuido de cada etapa: design, desenvolvimento, publicação e os ajustes depois da entrega.
          </p>
        </header>

        <ol className="servicos__lista" onPointerLeave={() => setAtivo(-1)}>
          {servicos.map((s, i) => (
            <li key={s.nome} className={`servico ${ativo === i ? 'servico--ativo' : ''}`} onPointerEnter={() => setAtivo(i)}>
              <span className="servico__n">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="servico__nome">{s.nome}</h3>
              <p className="servico__desc">{s.desc}</p>
              <ul className="servico__tags">
                {s.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <span className="servico__seta" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </li>
          ))}
        </ol>

        <div className="servicos__fim">
          <p>Não achou o que precisa? Me conta a ideia que a gente encontra o formato certo.</p>
          <Pilula href={linkWhatsApp(mensagemInicial(para))} target="_blank" rel="noopener">
            Pedir orçamento
          </Pilula>
        </div>
      </div>

      <div className={`servicos__previa ${ativo >= 0 ? 'servicos__previa--ver' : ''}`} ref={previa} aria-hidden="true">
        {servicos.map((s, i) => (
          <div key={s.nome} className={`servicos__quadro ${ativo === i ? 'servicos__quadro--ativo' : ''}`}>
            {s.previa === 'painel' ? <MiniPainel /> : <img src={`${BASE}projetos/${s.previa}/capa.webp`} alt="" loading="lazy" decoding="async" />}
          </div>
        ))}
      </div>
    </section>
  )
}
