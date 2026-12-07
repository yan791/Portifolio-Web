// Rola até o fim da capa e volta ao topo: a cabeça e os textos têm que voltar ao lugar.
import { abrir, esperar, rodar } from './navegador.mjs'
const largura = Number(process.argv[2] || 1440)
const altura = Number(process.argv[3] || 900)
const { browser, page, erros } = await abrir({ largura, altura })
await page.goto('http://127.0.0.1:5370/', { waitUntil: 'networkidle2' })
await esperar(3500)
const medir = () =>
  page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect()
    const o = (s) => getComputedStyle(document.querySelector(s)).opacity
    return { cabecaTopo: Math.round(r('.capa__avatar img').top), cabecaAlt: Math.round(r('.capa__avatar img').height), ladoEsq: o('.capa__lado--esq'), ladoDir: o('.capa__lado--dir'), y: scrollY }
  })
const antes = await medir()
await page.screenshot({ path: `ferramentas/shots/volta-${largura}-antes.jpg`, type: 'jpeg', quality: 80 })
await page.mouse.move(largura / 2, altura / 2)
await rodar(page, 1400, 30, 50)
await esperar(1500)
const meio = await medir()
await rodar(page, -1600, 30, 50)
await esperar(2000)
const depois = await medir()
await page.screenshot({ path: `ferramentas/shots/volta-${largura}-depois.jpg`, type: 'jpeg', quality: 80 })
console.log(JSON.stringify({ antes, meio, depois }))
console.log(erros.join('\n') || 'sem erros no console')
await browser.close()
