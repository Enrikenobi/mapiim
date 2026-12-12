'use client';
import {useEffect,useRef,useState} from 'react';
import {Map as MapIcon, ChartNoAxesColumn, MessagesSquare, CircleHelp, X, ChevronRight, MapPin, ArrowLeft, List, Info, Search, Maximize, Plus} from 'lucide-react';
import Municipal from './municipal';
import Mapa from './mapa';
import type {MultiPolygon} from 'geojson';

export type Bairro={id:string;nome:string;sigla:string;faixa:number;geom:MultiPolygon;centro:[number,number];fonte:string;importado:string};
import {colors} from './cores';
const ranges=['9–62','63–140','141–271','272–445','446–643','644–1.119'];
const ibge='https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_de_setores_censitarios__divisoes_intramunicipais/censo_2022/bairros/shp/UF/';
const norm=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const tabs=['Mapa','Indicadores','Comunidade'];
const icons=[MapIcon,ChartNoAxesColumn,MessagesSquare];

export default function Home(){
 const [tab,setTab]=useState(0),[rows,setRows]=useState<Bairro[]>([]),[error,setError]=useState(false);
 const [selected,select]=useState<Bairro>(),[group,filter]=useState(-1),[list,setList]=useState(false);
 const [query,search]=useState(''),[reset,center]=useState(0),[show,setShow]=useState(false);
 const about=useRef<HTMLDialogElement>(null);
 const panel=useRef<HTMLElement>(null);
 const choose=(b:Bairro)=>{select(b);filter(-1);setList(false);search('');setShow(false);panel.current?.scrollTo(0,0);window.scrollTo(0,0)};
 function clear(k=-1){filter(k);select(undefined);setList(false);search('');setShow(false);center(x=>x+1);panel.current?.scrollTo(0,0)}
 function go(i:number,k=-1,report=false){
   clear(k);setTab(i);window.scrollTo(0,0);
   if(report)requestAnimationFrame(()=>document.getElementById('relatar')?.scrollIntoView({block:'center'}));
 }
 useEffect(()=>{
   const c=new AbortController();
   fetch('/api/bairros',{signal:c.signal}).then(async r=>{
    if(!r.ok)throw Error();
    const d=await r.json();if(d.bairros.length!==63)throw Error();
    setRows(d.bairros.sort((a:Bairro,b:Bairro)=>a.nome.localeCompare(b.nome,'pt-BR')));
   }).catch(()=>{if(!c.signal.aborted)setError(true)});
   return ()=>c.abort();
 },[]);
 const k=selected?.faixa??(group<0?5:group);
 const same=rows.filter(b=>b.faixa===k&&b.id!==selected?.id);
 const found=rows.filter(b=>norm(b.nome).includes(norm(query)));
 const loading=error?<p role="alert">Não foi possível carregar os bairros. <button onClick={()=>location.reload()}>Tentar novamente</button></p>:<p role="status">Carregando bairros…</p>;
 const item=(b:Bairro)=><button className="item" key={b.id} onClick={()=>choose(b)}>
  <i style={{background:colors[b.faixa]}}/>{b.nome}<ChevronRight size={17}/></button>;
 const info=<div className="sources">
  <a href={rows[0]?.fonte} target="_blank" rel="noreferrer">Fonte · SSP-AM · Anuário 2026, mapa 4</a><br/>
  <a href={ibge} target="_blank" rel="noreferrer">Limites · IBGE, Censo 2022</a> · Leitura preliminar
  <button className="link" onClick={()=>about.current?.showModal()}><Info size={16}/>Como interpretar os dados</button></div>;
 const chart=<section className="card chart"><div className="between"><h2>Roubo a transeunte em Manaus</h2><span className="chip">2025</span></div>
  <p>Quantos bairros estão em cada faixa de ocorrências?</p>
  {rows.length?ranges.map((label,i)=>{
    const n=rows.filter(b=>b.faixa===i).length;
    return <button key={i} className="rangeBar" onClick={()=>go(0,i)}><span>{label}</span><span><i style={{background:colors[i],width:n/21*100+'%'}}/></span><b>{n}</b></button>
  }):loading}
  <p className="hint">Toque em uma barra para abrir os bairros no mapa.</p>{info}</section>;
 return <>
 <header className="topo">
   <a href="/" className="marca" onClick={e=>{e.preventDefault();go(0)}}><img src="/icon.svg" width="40" height="40" alt=""/>Mapiim</a>
   <nav>{tabs.map((name,i)=>{const Icon=icons[i];return <button key={name} aria-current={i===tab?'page':undefined} onClick={()=>go(i)}><Icon size={19}/>{name}</button>})}</nav>
   <button className="help" aria-label="Sobre os dados" onClick={()=>about.current?.showModal()}><CircleHelp size={19}/><span>Sobre os dados</span></button>
   <button className="send" onClick={()=>go(2,-1,true)}><Plus size={18}/>Enviar relato</button>
 </header>
 {tab===0?<main className="explorer">
  <aside className="panel" ref={panel}>
   {selected&&<button className="link back" onClick={()=>clear()}><ArrowLeft size={17}/>Todos os bairros</button>}
   <div className="eyebrow"><MapPin size={15}/> Manaus, AM</div>
   <h1>{selected?.nome||'Assaltos por bairro'}</h1>
   {selected?<><div className="metric" style={{borderColor:colors[k]}}><small>Roubo a transeunte · 2025</small>
    <strong>{ranges[k]}</strong>registros no bairro</div>
    <p className="hint">A SSP-AM publicou um intervalo para o bairro inteiro. Uma rua dentro dele pode ter outra realidade.</p>
    <button className="link" onClick={()=>clear(k)}>Comparar bairros na mesma faixa <ChevronRight size={15}/></button></>:
    <div className="criteria"><label>Ocorrência<select aria-label="Ocorrência" value="transeunte" onChange={e=>go(Number(e.target.value))}><option value="transeunte">Roubo a transeunte</option><option value="1">Celulares · municípios</option><option value="2">Relatos de celulares</option></select></label>
    <label>Período<span>2025</span></label></div>}
   {!rows.length?loading:<>
    {!selected&&<div className="callout"><Info size={18}/><div><b>{same.length} bairros {group<0?'na maior faixa':'na faixa selecionada'}</b>
      <p>Cada bairro em destaque teve de {ranges[k].replace('–',' a ')} registros no ano.</p></div></div>}
    <div className="between"><h2>{selected?'Na mesma faixa':list?'Todos os bairros':group<0?'Bairros em destaque':'Bairros na faixa'}</h2>{!list&&<span className="chip">{ranges[k]}</span>}</div>
    <div className="names">{(list?rows:same).map(item)}</div>
    {group>=0||list||selected?<button className="outline" onClick={()=>clear()}>Voltar à visão geral</button>:<button className="outline" onClick={()=>{setList(true);panel.current?.scrollTo({top:225,behavior:'smooth'})}}><List size={18}/>Ver os 63 bairros</button>}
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
 </main>:<Municipal key={tab} comunidade={tab===2} distribuicao={tab===1?chart:null}/>}
 <dialog ref={about} aria-label="Sobre os dados">
  <div className="between"><h2>Sobre os dados</h2><button aria-label="Fechar" onClick={()=>about.current?.close()}><X/></button></div>
  <h3>Os números são intervalos</h3><p>O mapa 4 do Anuário 2026 da SSP-AM mostra seis faixas anuais de roubo a transeunte em 2025. A equipe associou as cores e siglas do mapa aos 63 bairros do IBGE. Essa leitura é preliminar e pode receber correções.</p>
  <p>A cor representa o total registrado no bairro. Ela não mede o risco individual, a circulação de pessoas ou o número de roubos em uma rua.</p>
  <h3>Outras camadas</h3><p>Indicadores traz dados municipais de celulares. Comunidade reúne relatos voluntários em áreas aproximadas, após moderação. Ausência de dados não significa ausência de ocorrências.</p>
  {rows[0]&&<p><a href={rows[0].fonte} target="_blank" rel="noreferrer">Consultar o mapa original da SSP-AM</a> · <a href={ibge}>Malha do IBGE</a></p>}
  {rows[0]&&<p>Importação da malha e faixas em {new Date(rows[0].importado).toLocaleDateString('pt-BR',{timeZone:'America/Manaus'})}.</p>}
  <a href="https://github.com/Enrikenobi/mapiim">Código e metodologia no GitHub</a>
 </dialog>
 </>;
}
