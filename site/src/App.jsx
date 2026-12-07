import { useEffect, useMemo } from 'react'
import { lerPersonalizacao } from './lib/personalizacao'
import { iniciarRolagem } from './lib/rolagem'
import { Navegacao } from './componentes/Navegacao'
import { Capa } from './secoes/Capa'

// Construção por etapas: primeiro a capa. As próximas seções (sobre, serviços, projetos,
// depoimentos, contato e rodapé) entram uma por vez, seguindo o vídeo de referência.
export default function App() {
  const personal = useMemo(() => lerPersonalizacao(), [])

  useEffect(() => {
    iniciarRolagem()
    if (personal.para) document.title = `Para ${personal.para} · Yan Nunes`
  }, [personal.para])

  return (
    <>
      <a className="pular" href="#principal">
        Pular para o conteúdo
      </a>
      <Navegacao para={personal.para} />
      <main id="principal" tabIndex={-1}>
        <Capa personal={personal} />
      </main>
    </>
  )
}
