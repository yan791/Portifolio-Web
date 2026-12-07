// Capturas do site em Chrome sem janela (o painel do app pausa animações quando está escondido).
// Uso: node ferramentas/shot.mjs [url] [--celular] [--nome=prefixo] [--rolar=0,900,...]
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { abrir, esperar, rolarAte } from './navegador.mjs'

const args = process.argv.slice(2)
const url = args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:5370/'
const celular = args.includes('--celular')
const nome = (args.find((a) => a.startsWith('--nome=')) || '--nome=shot').slice(7)
const rolagens = (args.find((a) => a.startsWith('--rolar=')) || '--rolar=0').slice(8).split(',').map(Number)
const espera = Number((args.find((a) => a.startsWith('--espera=')) || '--espera=4500').slice(9))
const pasta = new URL('./shots/', import.meta.url)
mkdirSync(pasta, { recursive: true })

const { browser, page, erros } = await abrir(celular ? { largura: 393, altura: 852, movel: true, escala: 2 } : { largura: 1440, altura: 900 })
await page.goto(url, { waitUntil: 'networkidle2' })
await esperar(espera)
for (const y of rolagens) {
  if (y) {
    await rolarAte(page, y, 900)
    await esperar(1800)
  }
  const arq = fileURLToPath(new URL(`${nome}-${y}.jpg`, pasta))
  await page.screenshot({ path: arq, type: 'jpeg', quality: 82 })
  console.log(arq)
}
console.log(erros.length ? erros.join('\n') : 'sem erros no console')
await browser.close()
