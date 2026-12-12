export default function Marca({moderacao=false}:{moderacao?:boolean}) {
  return <header className="topo">
    <a href="/" className="marca" aria-label="Mapiim · Página inicial">
      <img src="/icon.svg" width="46" height="46" alt="" />Mapiim
    </a>
    <p>{moderacao?'Moderação da comunidade':'Roubos e furtos de celulares na Grande Manaus'}</p>
    <a className="atalho" href={moderacao?'/mapa':'/comunidade#relatar'}>{moderacao?'Voltar ao mapa':'Enviar relato'}</a>
  </header>;
}
