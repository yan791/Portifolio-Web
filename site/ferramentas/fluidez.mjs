// Mede o tempo de cada quadro enquanto a roda do mouse desce e sobe a página.
import { abrir, esperar, rodar } from './navegador.mjs'
const url = process.argv[2] || 'http://127.0.0.1:5370/'
const css = process.argv[3] || ''
const { browser, page } = await abrir({ largura: 1440, altura: 900 })
await page.goto(url, { waitUntil: 'networkidle2' })
await esperar(4000)
if (css) await page.addStyleTag({ content: css })
await esperar(300)
await page.mouse.move(700, 450)
await page.evaluate(() => { window.__q = []; let u = performance.now(); const f = (t) => { window.__q.push(t - u); u = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
await rodar(page, 900, 30, 40)
await rodar(page, -900, 30, 40)
await esperar(600)
const q = await page.evaluate(() => window.__q.slice(2))
q.sort((a, b) => a - b)
const med = q.reduce((s, v) => s + v, 0) / q.length
console.log(`quadros ${q.length} · média ${med.toFixed(1)} ms · p95 ${q[Math.floor(q.length * 0.95)].toFixed(1)} ms · pior ${q[q.length - 1].toFixed(1)} ms · acima de 25 ms: ${q.filter((v) => v > 25).length}`)
await browser.close()
