// Captura cada seção em sequência, rolando como uma pessoa (Lenis + ScrollTrigger ativos).
import { abrir, esperar, rolarAte } from './navegador.mjs'
const celular = process.argv.includes('--celular')
const url = process.argv.find((a) => a.startsWith('http')) || 'http://127.0.0.1:5370/'
const { browser, page, erros } = await abrir(celular ? { largura: 393, altura: 852, movel: true, escala: 2 } : { largura: 1440, altura: 900 })
await page.goto(url, { waitUntil: 'networkidle2' })
await esperar(3000)
const pos = await page.evaluate(() => {
  const y = (s, d = 0) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY + d)
  return {
    projetos: y('#projetos'),
    pilha1: y('.cartao'),
    pilha3: y('.cartao:nth-child(3)', -200),
    servicos: y('#servicos'),
    servicos2: y('.servicos__lista', -160),
    sobre: y('#sobre', 120),
    sobre2: y('.sobre__fatos', -420),
    contato: y('#contato'),
    rodape: document.documentElement.scrollHeight - innerHeight,
  }
})
let atual = 0
for (const [nome, y] of Object.entries(pos)) {
  const passos = Math.max(1, Math.ceil(Math.abs(y - atual) / 700))
  for (let i = 1; i <= passos; i++) {
    await rolarAte(page, atual + ((y - atual) * i) / passos, 500)
    await esperar(150)
  }
  atual = y
  if (nome === 'servicos2' && !celular) {
    const r = await page.evaluate(() => { const e = document.querySelectorAll('.servico')[1].getBoundingClientRect(); return { x: e.left + e.width * 0.45, y: e.top + e.height / 2 } })
    await page.mouse.move(r.x, r.y, { steps: 8 })
  }
  await esperar(2200)
  await page.screenshot({ path: `ferramentas/shots/s-${celular ? 'cel-' : ''}${nome}.jpg`, type: 'jpeg', quality: 78 })
}
console.log(JSON.stringify(pos))
console.log(erros.length ? erros.join('\n') : 'sem erros no console')
await browser.close()
