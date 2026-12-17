// Grava os sites no ar quadro a quadro, sem engasgos.
// Um relógio virtual toma o lugar do tempo da página (requestAnimationFrame, timers, performance.now,
// Date, animações CSS e vídeos): o site só anda 1/30 s depois que cada quadro foi fotografado,
// então nenhum quadro se perde, por mais pesada que seja a cena 3D.
// Uso: node ferramentas/gravar-suave.mjs [computador|celular] [slug ...]
// Endereços: ../material/gravacoes/sites.json (fora do git)
// Saída: ../material/gravacoes/<slug>/<tipo>-suave.mp4
import { mkdirSync, readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { abrir } from './navegador.mjs'

const FPS = 30
const DT = 1000 / FPS
const [tipo = 'computador', ...pedidos] = process.argv.slice(2)
const raiz = new URL('../../material/gravacoes/', import.meta.url)
const sites = JSON.parse(readFileSync(new URL('sites.json', raiz), 'utf8'))
const movel = tipo === 'celular'
const L = movel ? 393 : 1440
const A = movel ? 852 : 900
const UA_CELULAR =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

// ---------- relógio virtual (roda dentro da página, antes de qualquer script do site) ----------
function relogio() {
  const N = {
    now: performance.now.bind(performance),
    dnow: Date.now,
    raf: window.requestAnimationFrame.bind(window),
    st: window.setTimeout.bind(window),
    ct: window.clearTimeout.bind(window),
    ci: window.clearInterval.bind(window),
  }
  const D = Date
  let agora = N.now() + 100
  const base = N.dnow() - agora
  let rafs = new Map()
  let idR = 1e8
  const timers = new Map()
  let idT = 1e9

  performance.now = () => agora
  function DataV(...a) {
    if (!new.target) return new D(base + agora).toString()
    return a.length ? new D(...a) : new D(base + agora)
  }
  DataV.prototype = D.prototype
  DataV.now = () => base + agora
  DataV.parse = D.parse
  DataV.UTC = D.UTC
  window.Date = DataV

  window.requestAnimationFrame = (cb) => {
    const id = idR++
    rafs.set(id, cb)
    return id
  }
  window.cancelAnimationFrame = (id) => rafs.delete(id)
  const agendar = (fn, ms, args, repete) => {
    const id = idT++
    const d = Math.max(0, +ms || 0)
    timers.set(id, { fn, args, quando: agora + d, repete: repete ? Math.max(1, d) : 0 })
    return id
  }
  window.setTimeout = (fn, ms, ...args) => agendar(fn, ms, args, false)
  window.setInterval = (fn, ms, ...args) => agendar(fn, ms, args, true)
  window.clearTimeout = window.clearInterval = (id) => {
    if (id >= 1e9) timers.delete(id)
    else if (id) {
      N.ct(id)
      N.ci(id)
    }
  }

  // vídeos: o site pede play, mas quem avança o vídeo é o relógio
  const pausar = HTMLMediaElement.prototype.pause
  HTMLMediaElement.prototype.play = function () {
    this.__quer = true
    return Promise.resolve()
  }
  HTMLMediaElement.prototype.pause = function () {
    this.__quer = false
    return pausar.call(this)
  }

  // animações CSS e Web Animations: pausadas e posicionadas pelo relógio
  const marcadas = new WeakMap()
  function sincronizarAnimacoes() {
    for (const a of document.getAnimations()) {
      // animações presas à rolagem (scroll-timeline) seguem a rolagem, não o relógio
      if (a.timeline && a.timeline !== document.timeline) continue
      let r = marcadas.get(a)
      if (!r) {
        r = { t0: agora, c0: a.currentTime || 0, feita: false }
        marcadas.set(a, r)
        a.pause()
      }
      if (r.feita) continue
      if (a.playState === 'running') a.pause()
      const t = r.c0 + (agora - r.t0) * (a.playbackRate || 1)
      const fim = a.effect?.getComputedTiming?.().endTime
      if (fim != null && isFinite(fim) && t >= fim) {
        r.feita = true
        a.finish()
      } else a.currentTime = t
    }
  }

  function sincronizarVideos() {
    const esperas = []
    for (const v of document.querySelectorAll('video')) {
      if (!v.paused) {
        v.__quer = true
        pausar.call(v)
      }
      if (!v.__quer || !(v.duration > 0)) continue
      if (v.__t0 == null) {
        v.__t0 = agora
        v.__c0 = v.currentTime
      }
      let t = v.__c0 + (agora - v.__t0) / 1000
      t = v.loop ? t % v.duration : Math.min(t, v.duration)
      if (Math.abs(v.currentTime - t) > 0.001) {
        esperas.push(
          new Promise((ok) => {
            v.addEventListener('seeked', ok, { once: true })
            N.st(ok, 400)
          }),
        )
        v.currentTime = t
      }
    }
    return Promise.all(esperas)
  }

  window.__relogio = {
    // espera um quadro de verdade do navegador (eventos de rolagem, observers, pintura)
    quadroReal: () => new Promise((ok) => (N.raf(() => ok()), N.st(ok, 120))),
    async avancar(dt) {
      sincronizarAnimacoes()
      const fim = agora + dt
      for (let n = 0; n < 5000; n++) {
        let prox = null
        let pid = 0
        for (const [id, t] of timers) if (t.quando <= fim && (!prox || t.quando < prox.quando)) (prox = t), (pid = id)
        if (!prox) break
        agora = Math.max(agora, prox.quando)
        if (prox.repete) prox.quando += prox.repete
        else timers.delete(pid)
        try {
          typeof prox.fn === 'function' ? prox.fn(...prox.args) : (0, eval)(prox.fn)
        } catch (e) {
          console.error(e)
        }
      }
      agora = fim
      sincronizarAnimacoes()
      const lista = rafs
      rafs = new Map()
      for (const cb of lista.values()) {
        try {
          cb(agora)
        } catch (e) {
          console.error(e)
        }
      }
      sincronizarAnimacoes()
      await sincronizarVideos()
    },
  }
}

// ---------- gravação ----------
const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))

async function gravar(slug) {
  const s = sites[slug]
  const roteiro = roteiros[tipo][slug] || roteiros[tipo].padrao
  const pasta = new URL(`${slug}/`, raiz)
  mkdirSync(pasta, { recursive: true })
  const saida = fileURLToPath(new URL(`${tipo}-suave.mp4`, pasta))

  const { browser, page, erros } = await abrir({ largura: L, altura: A, movel, escala: movel ? 2 : 1, extras: ['--disable-smooth-scrolling'] })
  if (movel) await page.setUserAgent(UA_CELULAR)
  await page.evaluateOnNewDocument(relogio)
  const cdp = await page.createCDPSession()

  let ff = null
  let quadros = 0
  let mx = L / 2
  let my = A / 2

  async function quadro({ y, mouse, roda } = {}) {
    if (mouse) {
      ;[mx, my] = mouse
      await page.mouse.move(mx, my)
    }
    if (roda) await page.mouse.wheel({ deltaY: roda })
    const rolagem = await page.evaluate(
      async (y, dt) => {
        if (y != null) window.scrollTo({ top: y, behavior: 'instant' })
        await window.__relogio.quadroReal()
        await window.__relogio.avancar(dt)
        // mais um quadro de verdade: garante que a foto sai com tudo já pintado
        await window.__relogio.quadroReal()
        return scrollY
      },
      y ?? null,
      DT,
    )
    if (process.env.DEPURAR && ff) process.stdout.write(`${quadros}:${Math.round(rolagem * 10) / 10} `)
    if (ff) {
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true })
      if (!ff.stdin.write(Buffer.from(data, 'base64'))) await once(ff.stdin, 'drain')
      quadros++
    }
  }

  // ações do roteiro, todas medidas em tempo do vídeo
  const g = {
    L,
    A,
    page,
    esperar: async (ms) => {
      for (let i = 0, n = Math.round(ms / DT); i < n; i++) await quadro()
    },
    // rola dy pixels em ms, com aceleração e freio.
    // No computador, pela rodinha do mouse (os sites com Lenis só acompanham a rolagem assim);
    // no celular, rolagem nativa, como o dedo.
    rolar: async (dy, ms) => {
      const n = Math.max(1, Math.round(ms / DT))
      if (!movel) {
        for (let i = 1; i <= n; i++) await quadro({ roda: dy * (suave(i / n) - suave((i - 1) / n)) })
        return
      }
      const y0 = await page.evaluate(() => scrollY)
      for (let i = 1; i <= n; i++) await quadro({ y: y0 + dy * suave(i / n) })
    },
    mover: async (x, y, ms) => {
      const x0 = mx
      const y0 = my
      const n = Math.max(1, Math.round(ms / DT))
      for (let i = 1; i <= n; i++) {
        const k = suave(i / n)
        await quadro({ mouse: [x0 + (x - x0) * k, y0 + (y - y0) * k] })
      }
    },
    posicionar: async (x, y) => {
      ;[mx, my] = [x, y]
      await page.mouse.move(x, y)
    },
    clicar: async () => {
      await page.mouse.click(mx, my)
      await quadro()
    },
    tocar: async (x, y) => {
      await page.touchscreen.tap(x, y)
      await quadro()
    },
  }

  try {
    await page.goto(s.url, { waitUntil: 'load', timeout: 90000 })
    // a página monta com o relógio andando sem gravar, e tempo real para baixar imagens e modelos
    let pronto = !s.pronto
    for (let i = 0; i < 600 && !pronto; i++) {
      await quadro()
      await pausa(20)
      if (i % 10 === 0) pronto = await page.evaluate((sel) => !!document.querySelector(sel), s.pronto)
    }
    for (let t = 0; t < (s.antes || 3000); t += DT) {
      await quadro()
      await pausa(15)
    }
    if (roteiro.preparar) await roteiro.preparar(g)

    ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', `${FPS}`, '-i', '-', ...(movel ? ['-vf', 'scale=396:-2:flags=lanczos'] : []), '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', saida], {
      stdio: ['pipe', 'inherit', 'inherit'],
    })
    const t0 = Date.now()
    await roteiro.gravar(g)
    ff.stdin.end()
    await once(ff, 'close')
    console.log(`${slug} ${tipo}: ${quadros} quadros (${(quadros / FPS).toFixed(1)} s de vídeo em ${((Date.now() - t0) / 1000).toFixed(0)} s)`)
  } catch (e) {
    console.log(`${slug} ${tipo}: ERRO ${e.message}`)
    ff?.stdin.end()
  }
  if (erros.length) console.log(`${slug}: ${erros.length} avisos no console`, erros.slice(0, 3))
  await browser.close()
}

// posição na tela de um tênis da vitrine SOLA e de uma camisa da arquivo®
const tenis = (page, i, sobe = 0.4) =>
  page.evaluate(
    (i, sobe) => {
      const v = window.__vitrine
      const s = v.slots[i]
      const p = s.tenis.getWorldPosition(s.tenis.position.clone())
      p.y += s.aspecto * sobe
      p.project(v.camera)
      return { x: ((p.x + 1) / 2) * v.w, y: ((1 - p.y) / 2) * v.h }
    },
    i,
    sobe,
  )
const camisa = (page, i) =>
  page.evaluate((i) => {
    const s = window.__sala
    const a = s.araras[s.secao]
    const c = a.camisas[i]
    const v = c.grupo.position.clone()
    v.x = a.grupo.position.x + c.x
    v.y = 1.4
    v.project(s.camera)
    return { x: ((v.x + 1) / 2) * s.w, y: ((1 - v.y) / 2) * s.h }
  }, i)
const entrarNaArara = (page) =>
  page.evaluate(() => {
    const r = document.querySelector('.palco')
    window.scrollTo({ top: (r.offsetHeight - innerHeight) * 0.93, behavior: 'instant' })
  })

const roteiros = {
  computador: {
    padrao: {
      async gravar(g) {
        await g.esperar(1200)
        await g.rolar(900, 2400)
        await g.esperar(1500)
        await g.rolar(900, 2400)
        await g.esperar(1500)
      },
    },
    livi: {
      preparar: (g) => g.posicionar(g.L * 0.6, g.A * 0.5),
      async gravar(g) {
        // a saída da capa acontece toda na primeira rolagem: vai devagar para ela aparecer
        await g.esperar(900)
        await g.rolar(900, 3800)
        await g.esperar(500)
        await g.rolar(900, 2600)
        await g.esperar(1800)
        await g.rolar(700, 2200)
        await g.esperar(1500)
      },
    },
    premier: {
      preparar: (g) => g.posicionar(g.L * 0.35, g.A * 0.45),
      async gravar(g) {
        await g.esperar(500)
        await g.mover(g.L * 0.7, g.A * 0.38, 1800)
        await g.mover(g.L * 0.5, g.A * 0.62, 1600)
        await g.esperar(500)
        await g.rolar(1000, 2800)
        await g.esperar(1400)
        await g.rolar(900, 2400)
        await g.esperar(1600)
      },
    },
    sola: {
      preparar: (g) => g.posicionar(g.L * 0.12, g.A * 0.55),
      async gravar(g) {
        await g.esperar(900)
        let p = await tenis(g.page, 0)
        await g.mover(p.x, p.y, 800)
        await g.esperar(900)
        p = await tenis(g.page, 1)
        await g.mover(p.x, p.y, 800)
        await g.esperar(1000)
        await g.clicar()
        await g.esperar(3600)
        await g.mover(g.L * 0.3, g.A * 0.55, 900)
        await g.esperar(1200)
      },
    },
    arquivo: {
      async preparar(g) {
        await entrarNaArara(g.page)
        await g.esperar(3800)
        await g.posicionar(g.L * 0.5, g.A * 0.85)
      },
      async gravar(g) {
        await g.esperar(500)
        for (const i of [1, 3, 5]) {
          const p = await camisa(g.page, i)
          await g.mover(p.x, p.y, 700)
          await g.esperar(1300)
        }
        const p = await camisa(g.page, 8)
        await g.mover(p.x, p.y, 800)
        await g.esperar(1000)
        await g.clicar()
        await g.esperar(3200)
      },
    },
    matheus: {
      preparar: (g) => g.posicionar(g.L * 0.62, g.A * 0.55),
      gravar: (g) => historiaMatheus(g),
    },
  },
  celular: {
    // rolagem de quem está lendo: três passos com pausa
    padrao: {
      async gravar(g) {
        await g.esperar(1400)
        for (let i = 0; i < 3; i++) {
          await g.rolar(g.A * 0.9, 1300)
          await g.esperar(1500)
        }
      },
    },
    sola: {
      async gravar(g) {
        await g.esperar(1500)
        const p = await tenis(g.page, 1, 0)
        await g.tocar(p.x, p.y)
        await g.esperar(4200)
      },
    },
    arquivo: {
      async preparar(g) {
        await entrarNaArara(g.page)
      },
      async gravar(g) {
        await g.esperar(4200)
        const p = await camisa(g.page, 2)
        await g.tocar(p.x, p.y)
        await g.esperar(3500)
      },
    },
    matheus: { gravar: (g) => historiaMatheus(g) },
  },
}

// Dr. Matheus: a capa é uma história presa à rolagem (seção .story, progresso de 0 a 1).
// Até 8% a capa fica parada; depois as fotos voam, vem a frase e o close do resultado.
// O roteiro passa rápido pela parte parada e desacelera em cada transição.
async function historiaMatheus(g) {
  const faixa = await g.page.evaluate(() => {
    const s = document.querySelector('.story')
    return s ? s.offsetHeight - innerHeight : 13500
  })
  let feito = 0
  const ate = (p, ms) => {
    const dy = p * faixa - feito
    feito = p * faixa
    return g.rolar(dy, ms)
  }
  await g.esperar(1200)
  await ate(0.062, 1100)
  await ate(0.13, 3000)
  await g.esperar(800)
  await ate(0.215, 3200)
  await g.esperar(1200)
  await ate(0.34, 3400)
  await g.esperar(1400)
}

for (const slug of pedidos.length ? pedidos : ['livi', 'premier', 'arquivo', 'sola', 'matheus']) await gravar(slug)
