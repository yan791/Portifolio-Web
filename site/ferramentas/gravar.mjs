// Grava os sites no ar para a vitrine de projetos.
// Uso: node ferramentas/gravar.mjs [celular|computador] [slug ...]
// Saída bruta (fora do git): ../material/gravacoes/<slug>/<tipo>.webm
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { abrir, esperar, rolarAte, rodar } from './navegador.mjs'

const [tipo = 'celular', ...pedidos] = process.argv.slice(2)
const raiz = new URL('../../material/gravacoes/', import.meta.url)
const movel = tipo === 'celular'
const L = movel ? 393 : 1440
const A = movel ? 852 : 900

const UA_CELULAR =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

// rolagem genérica no celular: três passos com pausa, como alguém lendo
async function descerCelular(page, telas = [0.9, 0.9, 0.9]) {
  await esperar(1400)
  let y = 0
  for (const t of telas) {
    y += A * t
    await rolarAte(page, y, 1300)
    await esperar(1500)
  }
}

const sites = {
  livi: { url: 'https://livibylm.com.br/', antes: 4200 },
  premier: { url: 'https://yan791.github.io/loja_premiere/', antes: 3800 },
  sola: { url: 'https://yan791.github.io/modelo_loja_tenis/?teste', antes: 5200, pronto: '.fase-pronto' },
  arquivo: { url: 'https://yan791.github.io/loja-modelo-arquivo/?teste', antes: 6000, pronto: '.fase-pronto' },
  'dr-notebook': { url: 'https://yan791.github.io/dr-notebook/', antes: 4000 },
  ioma: { url: 'https://yan791.github.io/site_ioma/', antes: 3000 },
  volts: { url: 'https://yan791.github.io/site_volts/?animacoes', antes: 3000 },
  jv: { url: 'https://yan791.github.io/site_jvimports/', antes: 3500 },
  matheus: { url: 'https://yan791.github.io/site_matheusjansen/', antes: 3500 },
  cm3: { url: 'https://yan791.github.io/site_CM3/', antes: 3000 },
}

// roteiros especiais
const roteiros = {
  celular: {
    async sola(page) {
      await esperar(1500)
      const p = await page.evaluate(() => {
        const v = window.__vitrine
        if (!v) return null
        const s = v.slots[1]
        const q = s.tenis.getWorldPosition(s.tenis.position.clone())
        q.project(v.camera)
        return { x: ((q.x + 1) / 2) * v.w, y: ((1 - q.y) / 2) * v.h }
      })
      if (p) await page.touchscreen.tap(p.x, p.y)
      await esperar(4200)
    },
    async arquivo(page) {
      await page.evaluate(() => {
        const r = document.querySelector('.palco')
        if (r) window.scrollTo({ top: (r.offsetHeight - innerHeight) * 0.93, behavior: 'instant' })
      })
      await esperar(4200)
      const p = await page.evaluate(() => {
        const s = window.__sala
        if (!s) return null
        const a = s.araras[s.secao]
        const c = a.camisas[2]
        const v = c.grupo.position.clone()
        v.x = a.grupo.position.x + c.x
        v.y = 1.4
        v.project(s.camera)
        return { x: ((v.x + 1) / 2) * s.w, y: ((1 - v.y) / 2) * s.h }
      })
      if (p) await page.touchscreen.tap(p.x, p.y)
      await esperar(3500)
    },
    async matheus(page) {
      await descerCelular(page, [1.6, 1.6, 1.6, 1.6])
    },
  },
  computador: {
    async premier(page) {
      await page.mouse.move(L * 0.35, A * 0.45)
      await page.mouse.move(L * 0.7, A * 0.4, { steps: 40 })
      await esperar(600)
      await rodar(page, 1000, 34, 70)
      await esperar(1400)
      await rodar(page, 900, 30, 70)
      await esperar(1800)
    },
    async matheus(page) {
      await page.mouse.move(L * 0.5, A * 0.5)
      await esperar(1200)
      await rodar(page, 1800, 60, 70)
      await esperar(1200)
      await rodar(page, 1600, 54, 70)
      await esperar(1500)
    },
  },
}

for (const slug of pedidos.length ? pedidos : Object.keys(movel ? sites : roteiros.computador)) {
  const s = sites[slug]
  const pasta = new URL(`${slug}/`, raiz)
  mkdirSync(pasta, { recursive: true })
  const { browser, page, erros } = await abrir({ largura: L, altura: A, movel, escala: movel ? 2 : 1 })
  if (movel) await page.setUserAgent(UA_CELULAR)
  try {
    await page.goto(s.url, { waitUntil: 'networkidle2', timeout: 60000 })
    if (s.pronto) await page.waitForSelector(s.pronto, { timeout: 30000 }).catch(() => {})
    await esperar(s.antes)
    const gravador = await page.screencast({ path: fileURLToPath(new URL(`${tipo}.webm`, pasta)) })
    const roteiro = roteiros[tipo][slug] || ((p) => descerCelular(p))
    await roteiro(page)
    await gravador.stop()
    await page.screenshot({ path: fileURLToPath(new URL(`${tipo}-fim.jpg`, pasta)), type: 'jpeg', quality: 85 })
    console.log(`${slug} ${tipo}: gravado`)
  } catch (e) {
    console.log(`${slug} ${tipo}: ERRO ${e.message}`)
  }
  if (erros.length) console.log(`${slug}: ${erros.length} avisos no console`)
  await browser.close()
}
