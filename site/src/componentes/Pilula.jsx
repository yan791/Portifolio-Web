import './pilula.css'
// Botão em pílula com borda em degradê que gira (rosa, roxo, laranja), igual ao da capa.
// O giro é uma camada girando dentro de um anel mascarado: roda na placa de vídeo,
// sem redesenhar a página a cada quadro.
export function Pilula({ children, className = '', escuro = true, ...resto }) {
  return (
    <a className={`pilula ${escuro ? '' : 'pilula--clara'} ${className}`} {...resto}>
      <span className="pilula__anel" aria-hidden="true">
        <span className="pilula__giro" />
      </span>
      <span className="pilula__texto">{children}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
