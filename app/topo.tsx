'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Map as MapIcon, ChartNoAxesColumn, MessagesSquare, CircleHelp, Plus} from 'lucide-react';

export const rotas=[
 {href:'/mapa',nome:'Mapa',Icon:MapIcon},
 {href:'/dados',nome:'Dados',Icon:ChartNoAxesColumn},
 {href:'/comunidade',nome:'Comunidade',Icon:MessagesSquare},
];

/** Cabeçalho único de todas as páginas públicas. */
export default function Topo({inicio=false}:{inicio?:boolean}){
 const atual=usePathname();
 return <header className={inicio?'topo topoInicio':'topo'}>
  <Link href="/" className="marca" aria-label="Mapiim, página inicial"><img src="/icon.svg" width="40" height="40" alt=""/>Mapiim</Link>
  <nav aria-label="Seções">{rotas.map(({href,nome,Icon})=>
   <Link key={href} href={href} aria-current={atual===href?'page':undefined}><Icon size={19}/>{nome}</Link>)}</nav>
  <Link className="help" href="/sobre" aria-current={atual==='/sobre'?'page':undefined}><CircleHelp size={19}/><span>Sobre os dados</span></Link>
  {inicio
   ?<Link className="botao" href="/mapa"><MapIcon size={18}/>Abrir o mapa</Link>
   :<Link className="botao" href="/comunidade#relatar"><Plus size={18}/>Enviar relato</Link>}
 </header>;
}
