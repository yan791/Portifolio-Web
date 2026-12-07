// Link de prospecção: ?para=Nome da empresa&seg=saude&cor=1E6FD9
// Nesta versão estática os dados vêm do endereço. Na versão final virão de um link curto (/p/slug)
// servido por um Worker, que também troca o título e a prévia do WhatsApp.

const APELIDOS = {
  saude: 'saude', odonto: 'saude', odontologia: 'saude', clinica: 'saude', dentista: 'saude', estetica: 'saude',
  fitness: 'fitness', academia: 'fitness', estudio: 'fitness', crossfit: 'fitness', pilates: 'fitness',
  varejo: 'varejo', loja: 'varejo', moda: 'varejo', boutique: 'varejo', roupas: 'varejo', tenis: 'varejo',
  tecnologia: 'tecnologia', assistencia: 'tecnologia', eletronicos: 'tecnologia', celulares: 'tecnologia', servicos: 'tecnologia',
}

const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

function lerCor(valor) {
  if (!valor) return null
  const hex = valor.replace(/[^0-9a-f]/gi, '')
  if (hex.length === 3) return '#' + [...hex].map((c) => c + c).join('').toUpperCase()
  if (hex.length === 6) return '#' + hex.toUpperCase()
  return null
}

// Cor da marca do visitante escurecida até ter contraste de leitura sobre a porcelana (4.5:1).
export function corLegivel(hex) {
  const lum = (r, g, b) => {
    const f = (c) => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  let [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const fundo = lum(0xf4, 0xf3, 0xf8)
  for (let i = 0; i < 20 && (fundo + 0.05) / (lum(r, g, b) + 0.05) < 4.5; i++) {
    r *= 0.88
    g *= 0.88
    b *= 0.88
  }
  return '#' + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')
}

export function lerPersonalizacao(busca = typeof location !== 'undefined' ? location.search : '') {
  const q = new URLSearchParams(busca)
  const para = (q.get('para') || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 42)
  const seg = APELIDOS[semAcento(q.get('seg') || '')] || null
  const cor = lerCor(q.get('cor'))
  return { para: para || null, seg, cor }
}
