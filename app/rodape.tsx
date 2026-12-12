import Link from 'next/link';
import {repositorio} from './fontes';

export default function Rodape(){
 return <footer className="rodape">
  <div>
   <Link href="/" className="marca"><img src="/icon.svg" width="32" height="32" alt=""/>Mapiim</Link>
   <p>Projeto cívico, aberto e sem fins lucrativos. O nome junta mapa e japiim, o pássaro que inspira o símbolo.</p>
  </div>
  <nav aria-label="Rodapé">
   <Link href="/mapa">Mapa</Link><Link href="/bairros">Bairros</Link><Link href="/dados">Dados</Link><Link href="/comunidade">Comunidade</Link><Link href="/sobre">Sobre os dados</Link>
   <a href={repositorio}>Código no GitHub</a><a href={repositorio+'/issues/new'}>Corrigir um dado</a><Link href="/moderacao">Moderação</Link>
  </nav>
 </footer>;
}
