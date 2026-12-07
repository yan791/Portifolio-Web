import { useEffect, useMemo } from 'react'
import { lerPersonalizacao } from './lib/personalizacao'
import { iniciarRolagem } from './lib/rolagem'
import { Navegacao } from './componentes/Navegacao'
import { Cursor } from './componentes/Cursor'
import { Capa } from './secoes/Capa'
import { Projetos } from './secoes/Projetos'
import { Servicos } from './secoes/Servicos'
import { Sobre } from './secoes/Sobre'
import { Contato } from './secoes/Contato'
import { Rodape } from './secoes/Rodape'

// A capa (Capa.jsx) está aprovada e congelada: as seções seguintes partem dela.
export default function App() {
  const personal = useMemo(() => lerPersonalizacao(), [])
  const { para } = personal

  useEffect(() => {
    iniciarRolagem()
    if (para) document.title = `Para ${para} · Yan Nunes`
  }, [para])

  return (
    <>
      <a className="pular" href="#principal">
        Pular para o conteúdo
      </a>
      <Navegacao para={para} />
      <main id="principal" tabIndex={-1}>
        <Capa personal={personal} />
        <Projetos para={para} />
        <Servicos para={para} />
        <Sobre para={para} />
        <Contato para={para} />
      </main>
      <Rodape para={para} />
      <Cursor />
    </>
  )
}
