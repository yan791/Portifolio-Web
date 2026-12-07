import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { linkWhatsApp, mensagemInicial } from '../lib/whatsapp'
import { usarObjetos } from '../lib/usarObjetos'
import { Pilula } from '../componentes/Pilula'
import './sobre.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

const FATOS = [
  { forte: 'Recife, PE', fraco: 'atendimento online para todo o Brasil' },
  { forte: 'CESAR School', fraco: 'Ciência da Computação' },
  { forte: '10 sites', fraco: 'publicados para segmentos diferentes' },
]

export function Sobre({ para }) {
  const raiz = useRef(null)
  const canvas = useRef(null)
  usarObjetos(canvas, raiz, 'sobre')

  useEffect(() => {
    const ctx = gsap.context(() => {
      SplitText.create('.sobre__titulo', {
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
            scrollTrigger: { trigger: '.sobre__titulo', start: 'top 85%' },
          }),
      })
      // o texto "acende" palavra por palavra conforme a rolagem
      SplitText.create('.sobre__texto', {
        type: 'words',
        wordsClass: 'palavra',
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: { trigger: '.sobre__texto', start: 'top 78%', end: 'bottom 52%', scrub: true },
            },
          ),
      })
      gsap.from('.sobre__fatos li, .sobre__acao', {
        y: 30,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.sobre__fatos', start: 'top 88%' },
      })
    }, raiz)
    return () => ctx.revert()
  }, [])

  return (
    <section id="sobre" className="sobre" ref={raiz}>
      <div className="sobre__palco" aria-hidden="true">
        <canvas ref={canvas} />
      </div>

      <div className="sobre__conteudo">
        <p className="rotulo">Quem desenvolve</p>
        <h2 className="titulo-secao sobre__titulo">About me</h2>
        <p className="sobre__texto">
          Sou <em>Yan Nunes</em>, desenvolvedor de <em>soluções digitais</em>. Estudo Ciência da Computação na CESAR School e desenvolvo{' '}
          <em>aplicações</em>, <em>sistemas</em>, <em>agentes de IA</em>, <em>sites</em> e <em>experiências interativas</em> para transformar
          ideias e necessidades de negócio em soluções reais. Acredito que um bom projeto começa antes da primeira linha de código. Por isso, procuro
          entender o negócio, sua identidade, seu público e, principalmente, o problema que precisa ser resolvido. Assim, cada solução é pensada para
          ter propósito, funcionalidade e gerar valor. Do primeiro contato à entrega, você fala <em>diretamente comigo</em>!
        </p>
        <ul className="sobre__fatos">
          {FATOS.map((f) => (
            <li key={f.forte}>
              <strong>{f.forte}</strong>
              <span>{f.fraco}</span>
            </li>
          ))}
        </ul>
        <div className="sobre__acao">
          <Pilula href={linkWhatsApp(mensagemInicial(para))} target="_blank" rel="noopener">
            Fale comigo
          </Pilula>
        </div>
      </div>
    </section>
  )
}
