// Objetos 3D flutuantes (como a gota cromada do vídeo de referência).
// Material "matcap": o reflexo é uma imagem pintada em canvas, então não há mapa de ambiente
// para calcular nem sombreador pesado. Prepara em milissegundos e roda leve.
import * as THREE from 'three'

function matcap({ base, claro, escuro, borda, cromo = false }) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  g.save()
  g.beginPath()
  g.arc(128, 128, 128, 0, Math.PI * 2)
  g.clip()
  if (cromo) {
    // estúdio refletido: céu claro, horizonte escuro, chão médio
    const lin = g.createLinearGradient(0, 0, 0, 256)
    lin.addColorStop(0, '#ffffff')
    lin.addColorStop(0.18, '#c9cbd8')
    lin.addColorStop(0.36, '#7d7f90')
    lin.addColorStop(0.47, '#14141a')
    lin.addColorStop(0.53, '#8c8ea0')
    lin.addColorStop(0.62, '#3a3a46')
    lin.addColorStop(0.85, '#121217')
    lin.addColorStop(1, '#050507')
    g.fillStyle = lin
  } else {
    const rad = g.createRadialGradient(96, 86, 8, 128, 128, 136)
    rad.addColorStop(0, claro)
    rad.addColorStop(0.42, base)
    rad.addColorStop(1, escuro)
    g.fillStyle = rad
  }
  g.fillRect(0, 0, 256, 256)
  const rim = g.createRadialGradient(150, 150, 92, 128, 128, 130)
  rim.addColorStop(0, 'rgba(255,255,255,0)')
  rim.addColorStop(1, borda)
  g.fillStyle = rim
  g.fillRect(0, 0, 256, 256)
  const brilho = g.createRadialGradient(86, 70, 0, 86, 70, 40)
  brilho.addColorStop(0, 'rgba(255,255,255,0.95)')
  brilho.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  brilho.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = brilho
  g.fillRect(0, 0, 256, 256)
  g.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const MATERIAIS = {
  cromo: () => matcap({ cromo: true, borda: 'rgba(200,190,255,0.85)' }),
  laranja: () => matcap({ claro: '#ffe6c4', base: '#ff9f43', escuro: '#5a1f00', borda: 'rgba(255,79,216,0.9)' }),
  degrade: () => matcap({ claro: '#ffd0f4', base: '#b84dff', escuro: '#1f0844', borda: 'rgba(255,159,67,0.95)' }),
  roxo: () => matcap({ claro: '#e6dcff', base: '#7c4dff', escuro: '#160a3d', borda: 'rgba(255,79,216,0.9)' }),
}

// estrela de quatro pontas (o brilho ✦ usado como símbolo de IA), "estufada" como um emoji 3D:
// uma esfera esticada no contorno da estrela, mais gorda no meio e afinando nas pontas
function brilho() {
  const p = 0.56 // quanto menor, mais finas as pontas
  const raio = (t) => (Math.abs(Math.cos(t)) ** p + Math.abs(Math.sin(t)) ** p) ** (-1 / p)
  const minimo = raio(Math.PI / 4)
  const g = new THREE.IcosahedronGeometry(1, 40)
  const pos = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize()
    const r = raio(Math.atan2(v.y, v.x))
    pos.setXYZ(i, v.x * r, v.y * r, v.z * 0.46 * (minimo / r) ** 0.45)
  }
  g.computeVertexNormals()
  return g
}

// gota "respingo" cromada: esfera com saliências arredondadas
function respingo() {
  const g = new THREE.IcosahedronGeometry(1, 28)
  const dirs = Array.from({ length: 7 }, (_, i) => {
    const t = (i / 7) * Math.PI * 2
    return new THREE.Vector3(Math.cos(t), Math.sin(t * 1.7) * 0.45, Math.sin(t)).normalize()
  })
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    let r = 0.72
    for (const d of dirs) r += 0.42 * Math.exp(-(1 - v.dot(d)) * 9)
    v.multiplyScalar(r)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

const PECAS = {
  sobre: [
    { geo: respingo, mat: 'cromo', pos: [-0.86, 0.58], posCel: [-0.98, 0.84], escala: 0.8, prof: 1.2, giro: [0.2, 0.35] },
    { geo: brilho, mat: 'laranja', pos: [-0.88, -0.6], posCel: [-0.92, -0.9], escala: 0.62, prof: 0.8, giro: [0.35, -0.3], inclina: 0.15 },
    { geo: () => new THREE.TorusKnotGeometry(0.62, 0.22, 220, 32), mat: 'degrade', pos: [0.95, 0.1], posCel: [1.0, 0.62], escala: 0.78, prof: 1.5, giro: [0.3, 0.25] },
  ],
  contato: [
    { geo: () => new THREE.CapsuleGeometry(0.5, 1.05, 16, 40), mat: 'roxo', pos: [0.0, 0.0], escala: 1.25, prof: 1, giro: [0.5, 0.3], inclina: 0.9 },
    { geo: () => new THREE.SphereGeometry(0.26, 48, 32), mat: 'degrade', pos: [0.7, 0.68], escala: 1, prof: 1.6, giro: [0.2, 0.2] },
  ],
}

export function criarObjetos(canvas, tipo = 'sobre') {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
  camera.position.set(0, 0, 8)

  const cache = {}
  const objetos = PECAS[tipo].map((def, i) => {
    const mat = (cache[def.mat] ||= new THREE.MeshMatcapMaterial({ matcap: MATERIAIS[def.mat]() }))
    const m = new THREE.Mesh(def.geo(), mat)
    m.rotation.set(def.inclina || 0.3, i, 0)
    scene.add(m)
    return { m, def, fase: i * 1.7 }
  })

  let w = 1
  let h = 1
  let meiaL = 1
  let meiaA = 1
  function medir() {
    const r = canvas.parentElement.getBoundingClientRect()
    w = Math.max(1, r.width)
    h = Math.max(1, r.height)
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    meiaA = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    meiaL = meiaA * camera.aspect
    // no celular as peças ficam menores e mais para dentro
    const k = innerWidth < 700 ? 0.5 : 1
    for (const o of objetos) o.m.scale.setScalar(o.def.escala * k * Math.min(1.25, Math.max(0.75, meiaA / 2.3)))
  }
  medir()
  // prepara sombreadores e envia geometrias à placa de vídeo agora, não no primeiro quadro visível
  renderer.compile(scene, camera)
  renderer.render(scene, camera)
  const ro = new ResizeObserver(medir)
  ro.observe(canvas.parentElement)

  const ponteiro = { x: 0, y: 0, sx: 0, sy: 0 }
  const aoMover = (e) => {
    ponteiro.x = e.clientX / innerWidth - 0.5
    ponteiro.y = e.clientY / innerHeight - 0.5
  }
  addEventListener('pointermove', aoMover, { passive: true })

  let progresso = 0
  let rodando = false
  let visivel = false
  let id = 0
  let ultimo = performance.now()
  let tempo = 0
  const io = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting
    ligar()
  })
  io.observe(canvas)
  const aoVis = () => ligar()
  document.addEventListener('visibilitychange', aoVis)
  function ligar() {
    const deve = visivel && !document.hidden
    if (deve && !rodando) {
      rodando = true
      ultimo = performance.now()
      id = requestAnimationFrame(quadro)
    } else if (!deve && rodando) {
      rodando = false
      cancelAnimationFrame(id)
    }
  }

  function quadro(agora) {
    if (!rodando) return
    const dt = Math.min(0.05, (agora - ultimo) / 1000)
    ultimo = agora
    tempo += dt
    const k = 1 - Math.exp(-dt * 3)
    ponteiro.sx += (ponteiro.x - ponteiro.sx) * k
    ponteiro.sy += (ponteiro.y - ponteiro.sy) * k
    const estreito = innerWidth < 700
    for (const o of objetos) {
      const { m, def, fase } = o
      // no celular as peças vão para as bordas, longe do texto
      const pos = estreito && def.posCel ? def.posCel : def.pos
      const bx = pos[0] * meiaL
      const by = pos[1] * meiaA
      m.position.x = bx + ponteiro.sx * def.prof * 0.6
      m.position.y = by - ponteiro.sy * def.prof * 0.5 + Math.sin(tempo * 0.9 + fase) * 0.12 + (progresso - 0.5) * def.prof * 0.8
      m.rotation.y += dt * def.giro[0]
      m.rotation.x = (def.inclina || 0.3) + Math.sin(tempo * 0.6 + fase) * 0.25 + ponteiro.sy * 0.4
      m.rotation.z = Math.sin(tempo * 0.4 + fase) * def.giro[1]
    }
    renderer.render(scene, camera)
    id = requestAnimationFrame(quadro)
  }

  return {
    definirProgresso(p) {
      progresso = p
    },
    destruir() {
      rodando = false
      cancelAnimationFrame(id)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', aoVis)
      removeEventListener('pointermove', aoMover)
      renderer.dispose()
    },
  }
}
