'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {X, ChevronRight, MapPin, ArrowLeft, List, Info, Search, Maximize} from 'lucide-react';
import Topo from './topo';
import Rodape from './rodape';
import Municipal from './municipal';
import Mapa from './mapa';
import type {MultiPolygon} from 'geojson';

export type Bairro={id:string;nome:string;sigla:string;faixa:number;geom:MultiPolygon;centro:[number,number]};
import {colors} from './cores';
import {slug} from '../lib/slug';
import {faixas as ranges,ibge,anuario} from './fontes';
const norm=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const paths=['/mapa','/dados','/comunidade'];

/** Mapa, dados e comunidade compartilham o estado: os bairros carregam uma vez só. */
export default function Explorer(){
 const pathname=usePathname(),router=useRouter();
 const tab=Math.max(0,paths.indexOf(pathname)),[rows,setRows]=useState<Bairro[]>([]),[error,setError]=useState(false),[importado,setImportado]=useState('');
 const [selected,select]=useState<Bairro>(),[group,filter]=useState(-1),[list,setList]=useState(false);
 const [query,search]=useState(''),[reset,center]=useState(0),[show,setShow]=useState(false);
 const about=useRef<HTMLDialogElement>(null);
 const panel=useRef<HTMLElement>(null);
 const choose=(b:Bairro)=>{select(b);filter(-1);setList(false);search('');setShow(false);panel.current?.scrollTo(0,0);window.scrollTo(0,0)};
 function clear(k=-1){filter(k);select(undefined);setList(false);search('');setShow(false);center(x=>x+1);panel.current?.scrollTo(0,0)}
 function go(i:number,k=-1){
   clear(k);
   if(i!==tab)router.push(k<0?paths[i]:paths[i]+'?faixa='+k);
 }
 const applied=useRef(''),[history,moved]=useState(0);
 useEffect(()=>{const f=()=>moved(n=>n+1);addEventListener('popstate',f);return()=>removeEventListener('popstate',f)},[]);
 useEffect(()=>{
   // /mapa?bairro=1302603001, /mapa?faixa=5 e /mapa?busca=centro abrem o mapa já filtrado.
   // Reaplica sempre que a URL do mapa muda, inclusive ao voltar no histórico.
   if(!rows.length||tab!==0||location.search===applied.current)return;
   applied.current=location.search;
   const q=new URLSearchParams(location.search),b=rows.find(r=>r.id===q.get('bairro')),f=Number(q.get('faixa'));
   const termo=q.get('busca')?.trim()||'',achados=termo?rows.filter(r=>norm(r.nome).includes(norm(termo))):[];
   if(b)choose(b);else if(achados.length===1)choose(achados[0]);
   else if(termo){clear();search(termo);setShow(true)}
   else clear(q.has('faixa')&&f>=0&&f<6?f:-1);
 },[rows,tab,history]);
 useEffect(()=>{
   const c=new AbortController();
   // Arquivo estático gerado no build (scripts/mapa-estatico.mjs): o mapa abre mesmo com o banco fora do ar.
   fetch('/geo/bairros.json',{signal:c.signal}).then(async r=>{
    if(!r.ok)throw Error();
    const d=await r.json();if(d.bairros.length!==63)throw Error();
    setRows(d.bairros.sort((a:Bairro,b:Bairro)=>a.nome.localeCompare(b.nome,'pt-BR')));setImportado(d.importado);
   }).catch(()=>{if(!c.signal.aborted)setError(true)});
   return ()=>c.abort();
 },[]);
 const k=selected?.faixa??(group<0?5:group);
 const same=rows.filter(b=>b.faixa===k&&b.id!==selected?.id);
 const found=rows.filter(b=>norm(b.nome).includes(norm(query)));
 const loading=error?<p role="alert">Não foi possível carregar os bairros. <button className="botao pequeno secundario" onClick={()=>location.reload()}>Tentar novamente</button></p>:<p role="status">Carregando bairros…</p>;
 const item=(b:Bairro)=><button className="item" key={b.id} onClick={()=>choose(b)}>
  <i style={{background:colors[b.faixa]}}/>{b.nome}<ChevronRight size={17}/></button>;
 const info=<div className="sources">
  <a href={anuario} target="_blank" rel="noreferrer">Fonte · SSP-AM · Anuário 2026, mapa 4</a><br/>
  <a href={ibge} target="_blank" rel="noreferrer">Limites · IBGE, Censo 2022</a> · Leitura preliminar
  <button className="link" onClick={()=>about.current?.showModal()}><Info size={16}/>Como interpretar os dados</button></div>;
 const maior=Math.max(1,...ranges.map((_,i)=>rows.filter(b=>b.faixa===i).length));
 const chart=<section className="cartao distribuicao" aria-labelledby="faixas-titulo">
  <div className="between"><h2 id="faixas-titulo">Roubo a transeunte em Manaus</h2><span className="chip">2025 · SSP-AM</span></div>
  <p className="hint">Quantos bairros ficaram em cada faixa de registros. Toque em uma barra para ver esses bairros no mapa.</p>
  {rows.length?<ul className="barras">{ranges.map((label,i)=>{
    const n=rows.filter(b=>b.faixa===i).length;
    return <li key={i}><button onClick={()=>go(0,i)}><span className="rotulo">{label}</span><span className="trilho"><i style={{background:colors[i],width:n/maior*100+'%'}}/></span><span className="total">{n} {n===1?'bairro':'bairros'}</span></button></li>
  }).reverse()}</ul>:loading}
  {info}</section>;
 return <>
 <Topo/>
 {tab===0?<main className="explorer">
  <aside className="panel" ref={panel}>
   {selected&&<button className="link back" onClick={()=>clear()}><ArrowLeft size={17}/>Todos os bairros</button>}
   <div className="eyebrow"><MapPin size={15}/> Manaus, AM</div>
   <h1>{selected?.nome||'Assaltos por bairro'}</h1>
   {selected?<><div className="metric" style={{borderColor:colors[k]}}><small>Roubo a transeunte · 2025</small>
    <strong>{ranges[k]}</strong>registros no bairro</div>
    <p className="hint">A SSP-AM publicou um intervalo para o bairro inteiro. Uma rua dentro dele pode ter outra realidade.</p>
    <button className="link" onClick={()=>clear(k)}>Comparar bairros na mesma faixa <ChevronRight size={15}/></button>
    <a className="link" href={'/bairros/'+slug(selected.nome)}>Abrir a página do bairro <ChevronRight size={15}/></a></>:
    <div className="criteria"><label>Ocorrência<select aria-label="Ocorrência" value="transeunte" onChange={e=>go(Number(e.target.value))}><option value="transeunte">Roubo a transeunte</option><option value="1">Celulares · municípios</option><option value="2">Relatos de celulares</option></select></label>
    <label>Período<span>2025</span></label></div>}
   {!rows.length?loading:<>
    {!selected&&<div className="callout"><Info size={18}/><div><b>{same.length} bairros {group<0?'na maior faixa':'na faixa selecionada'}</b>
      <p>Cada bairro em destaque teve de {ranges[k].replace('–',' a ')} registros no ano.</p></div></div>}
    <div className="between"><h2>{selected?'Na mesma faixa':list?'Todos os bairros':group<0?'Bairros em destaque':'Bairros na faixa'}</h2>{!list&&<span className="chip">{ranges[k]}</span>}</div>
    <div className="names">{(list?rows:same).map(item)}</div>
    {group>=0||list||selected?<button className="botao secundario" onClick={()=>clear()}>Voltar à visão geral</button>:<button className="botao secundario" onClick={()=>{setList(true);panel.current?.scrollTo({top:225,behavior:'smooth'})}}><List size={18}/>Ver os 63 bairros</button>}
   </>}
   {info}
  </aside>
  <section className="stage" aria-label="Mapa de bairros">
   <Mapa rows={rows} active={selected} pick={choose} group={group} reset={reset}/>
   <div className="finder"><form onSubmit={e=>{e.preventDefault();if(found.length&&query.trim())choose(found[0])}}><Search size={20}/>
    <input aria-label="Buscar bairro em Manaus" placeholder="Buscar bairro em Manaus" value={query} onChange={e=>{search(e.target.value);setShow(true)}} onFocus={()=>setShow(true)} onKeyDown={e=>{if(e.key==='Escape')setShow(false)}}/>
    {query&&<button type="button" aria-label="Limpar busca" onClick={()=>{search('');setShow(false)}}><X size={17}/></button>}</form>
    {show&&query.trim()&&<div className="suggestions">{found.length?found.map(item):<p>Nenhum bairro encontrado.</p>}</div>}
   </div>
   <button className="fit" aria-label="Ver Manaus inteira" onClick={()=>clear()}><Maximize size={19}/></button>
   <div className="key"><div className="between"><b>Registros por bairro</b><span>2025 · SSP-AM</span></div>
    <div className="ramp">{ranges.map((r,i)=><button key={r} aria-label={'Faixa '+r} aria-pressed={group===i} onClick={()=>clear(i===group?-1:i)}><i style={{background:colors[i]}}/>{r}</button>)}</div></div>
  </section>
 </main>:<><Municipal key={tab} comunidade={tab===2} distribuicao={tab===1?chart:null}/><Rodape/></>}
 <dialog ref={about} aria-label="Sobre os dados">
  <div className="between"><h2>Sobre os dados</h2><button aria-label="Fechar" onClick={()=>about.current?.close()}><X/></button></div>
  <h3>Os números são intervalos</h3><p>O mapa 4 do Anuário 2026 da SSP-AM mostra seis faixas anuais de roubo a transeunte em 2025. A equipe associou as cores e siglas do mapa aos 63 bairros do IBGE. Essa leitura é preliminar e pode receber correções.</p>
  <p>A cor representa o total registrado no bairro. Ela não mede o risco individual, a circulação de pessoas ou o número de roubos em uma rua.</p>
  <h3>Outras camadas</h3><p>Dados traz indicadores municipais de celulares. Comunidade reúne relatos voluntários em áreas aproximadas, após moderação. Ausência de dados não significa ausência de ocorrências.</p>
  <p><a href={anuario} target="_blank" rel="noreferrer">Consultar o mapa original da SSP-AM</a> · <a href={ibge}>Malha do IBGE</a></p>
  {importado&&<p>Importação da malha e faixas em {new Date(importado+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'America/Manaus'})}.</p>}
  <a href="/sobre">Metodologia completa</a> · <a href="https://github.com/Enrikenobi/mapiim">Código no GitHub</a>
 </dialog>
 </>;
}
