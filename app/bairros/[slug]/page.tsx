import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Map as MapIcon, ChevronRight, MessagesSquare, MapPin} from 'lucide-react';
import Topo from '../../topo';
import Rodape from '../../rodape';
import Vista,{enquadrar} from '../vista';
import {colors} from '../../cores';
import {anuario,faixas,ibge,repositorio} from '../../fontes';
import {bairros,porSlug,vizinhosDe,intervalo,posicao,type Bairro} from '../../../lib/bairros';
import {site} from '../../../lib/site';

type Props={params:Promise<{slug:string}>};

export const dynamicParams=false;
export const generateStaticParams=()=>bairros().map(b=>({slug:b.slug}));

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const b=porSlug((await params).slug);
 if(!b)return {};
 const title=`Assaltos no bairro ${b.nome}, Manaus (2025)`;
 const description=`${b.nome} teve ${intervalo(b.faixa)} roubos a transeunte registrados em 2025, segundo a SSP-AM. Veja a faixa do bairro, os vizinhos e como ler o dado.`;
 return {title:title+' · Mapiim',description,alternates:{canonical:'/bairros/'+b.slug},
  openGraph:{title,description,type:'article',locale:'pt_BR',siteName:'Mapiim',url:'/bairros/'+b.slug},
  twitter:{card:'summary_large_image',title,description}};
}

const Item=({b}:{b:Bairro})=><li><Link href={'/bairros/'+b.slug}>
 <i style={{background:colors[b.faixa]}}/><span>{b.nome}</span><small>{faixas[b.faixa]}</small><ChevronRight size={16} aria-hidden/></Link></li>;

export default async function PaginaBairro({params}:Props){
 const b=porSlug((await params).slug);
 if(!b)notFound();
 const todos=bairros(),vizinhos=vizinhosDe(b.id);
 const mesma=todos.filter(o=>o.faixa===b.faixa&&o.id!==b.id);
 const acima=todos.filter(o=>o.faixa>b.faixa).length,abaixo=todos.filter(o=>o.faixa<b.faixa).length;
 const quadro=enquadrar(b.id,vizinhos.map(v=>v.id));
 const endereco=`${site}/bairros/${b.slug}`;
 const whatsapp='https://wa.me/?text='+encodeURIComponent(`Assaltos no bairro ${b.nome}, em Manaus: ${intervalo(b.faixa)} roubos a transeunte registrados em 2025, segundo a SSP-AM. ${endereco}`);
 const comparacao=[acima&&`${acima} ${acima===1?'bairro ficou':'bairros ficaram'} em faixas mais altas`,abaixo&&`${abaixo} em faixas mais baixas`].filter(Boolean).join(' e ');
 const trilha={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
  {'@type':'ListItem',position:1,name:'Mapiim',item:site},
  {'@type':'ListItem',position:2,name:'Bairros de Manaus',item:site+'/bairros'},
  {'@type':'ListItem',position:3,name:b.nome,item:endereco}]};
 return <>
 <Topo/>
 <main className="bairro">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(trilha)}}/>
  <nav className="trilha" aria-label="Você está em"><Link href="/bairros">Bairros de Manaus</Link><ChevronRight size={14} aria-hidden/><span aria-current="page">{b.nome}</span></nav>
  <section className="bairroTopo">
   <div className="bairroTexto">
    <p className="eyebrow"><MapPin size={15} aria-hidden/>Manaus, AM · Roubo a transeunte</p>
    <h1><small>Assaltos no bairro</small> {b.nome}</h1>
    <div className="placar" style={{'--cor':colors[b.faixa]} as React.CSSProperties}>
     <small>Registros em 2025, no bairro inteiro</small>
     <strong>{faixas[b.faixa]}</strong>
     <ol className="degraus" aria-label={`Faixa ${b.faixa+1} de 6`}>{faixas.map((f,i)=><li key={f} aria-current={i===b.faixa?'true':undefined} style={{background:colors[i]}}><span className="sr-only">{f}</span></li>)}</ol>
     <p>Faixa {b.faixa+1} de 6 <span>·</span> {mesma.length+1} bairros nela</p>
    </div>
    <p className="lead">{b.nome} ficou na faixa {posicao(b.faixa)}: {intervalo(b.faixa)} roubos a pedestres registrados ao longo de 2025, segundo a Secretaria de Segurança Pública do Amazonas.{comparacao&&` Dos outros 62 bairros, ${comparacao}.`}</p>
    <div className="acoes">
     <Link className="botao" href={'/mapa?bairro='+b.id}><MapIcon size={18} aria-hidden/>Ver no mapa</Link>
     <a className="botao secundario whats" href={whatsapp} target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>Compartilhar no WhatsApp</a>
    </div>
   </div>
   <Vista quadro={quadro} nome={b.nome}/>
  </section>

  <section className="vizinhanca">
   {vizinhos.length>0&&<div>
    <h2>Bairros vizinhos</h2>
    <p>Bairros que fazem divisa com {b.nome}, da faixa mais alta para a mais baixa.</p>
    <ul className="listaBairros">{vizinhos.map(v=><Item key={v.id} b={v}/>)}</ul>
   </div>}
   <div>
    <h2>Na mesma faixa</h2>
    <p>{mesma.length?`Outros ${mesma.length} bairros também tiveram ${intervalo(b.faixa)} registros. A fonte não permite ordenar os bairros dentro da faixa.`:'Nenhum outro bairro ficou nesta faixa.'}</p>
    {mesma.length>0&&<ul className="listaBairros">{mesma.map(v=><Item key={v.id} b={v}/>)}</ul>}
   </div>
  </section>

  <section className="leitura">
   <aside className="ressalva">
    <h2>O que esse número não diz</h2>
    <p>A faixa soma os roubos a transeunte registrados no bairro inteiro durante 2025. Ela não mede o risco de passar por uma rua específica, nem leva em conta quantas pessoas moram ou circulam em {b.nome}. Bairros grandes e com comércio tendem a concentrar mais registros.</p>
    <p>Só entram as ocorrências que viraram boletim. Ausência de registro não significa ausência de roubo.</p>
    <Link href="/sobre">Ler a metodologia</Link>
   </aside>
   <div className="origem">
    <h2>De onde vem o dado</h2>
    <dl className="fontes">
     <div><dt>Faixa</dt><dd><a href={anuario}>Anuário de Segurança Pública 2026, SSP-AM</a><span>Mapa 4, página 60. A leitura da cor do bairro é preliminar.</span></dd></div>
     <div><dt>Limites</dt><dd><a href={ibge}>Malha de bairros do IBGE, Censo 2022</a><span>Código do bairro {b.id}.</span></dd></div>
    </dl>
    <p className="corrigir">Viu algo errado? <a href={repositorio+'/issues/new?title='+encodeURIComponent('Correção: '+b.nome)}>Sugira uma correção</a>.</p>
    <Link className="botao suave longo" href="/comunidade#relatar"><MessagesSquare size={18} aria-hidden/>Teve o celular roubado? Conte o que aconteceu</Link>
   </div>
  </section>
  <p className="todos"><Link href="/bairros">Ver os 63 bairros de Manaus</Link></p>
 </main>
 <Rodape/>
 </>;
}
