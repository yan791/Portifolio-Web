// Desce a página inteira com a roda do mouse e mede o tempo de cada quadro, por trecho.
import { abrir, esperar, rodar } from './navegador.mjs'
const url = process.argv[2] || 'http://127.0.0.1:5371/'
const { browser, page, erros } = await abrir({ largura: 1440, altura: 900 })
await page.goto(url, { waitUntil: 'networkidle2' })
await esperar(3500)
await page.mouse.move(700, 450)
await page.evaluate(() => { window.__q = []; let u = performance.now(); const f = (t) => { window.__q.push([t - u, scrollY]); u = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
for (let feito = 0; feito < total; feito += 600) { await rodar(page, 600, 12, 45); await esperar(250) }
await esperar(800)
const q = (await page.evaluate(() => window.__q)).slice(3)
const tempos = q.map((x) => x[0]).sort((a, b) => a - b)
const media = tempos.reduce((s, v) => s + v, 0) / tempos.length
const ruins = q.filter((x) => x[0] > 25)
console.log(`quadros ${q.length} · média ${media.toFixed(1)} ms · p95 ${tempos[Math.floor(tempos.length * 0.95)].toFixed(1)} ms · pior ${tempos[tempos.length - 1].toFixed(1)} ms · acima de 25 ms: ${ruins.length}`)
console.log('onde:', ruins.map((x) => `${Math.round(x[0])}ms@${Math.round(x[1])}`).join(' '))
console.log(erros.join('\n') || 'sem erros no console')
await browser.close()
