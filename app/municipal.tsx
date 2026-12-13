'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import * as maplibre from 'maplibre-gl';
import {ChartNoAxesColumn, MapPin, MessagesSquare, Plus} from 'lucide-react';
import Busca from './busca';
import {tema} from './cores';

import type { FeatureCollection, Polygon, MultiPolygon } from 'geojson';

type Areas = FeatureCollection<Polygon|MultiPolygon,{codarea:string;nome:string}>;
type Official = {id:string; municipio:string; tipo:string; inicio:string; fim:string; unidade:string; valor:number; fonte:string; url:string; referencia:string};
type Cell = {municipio:string; tipo:string; mes:string; total:number; geom:Polygon};
type Dataset = {oficial:Official[]; cells:Cell[]; comunidadeAtiva:boolean};
const empty:Dataset={oficial:[],cells:[],comunidadeAtiva:false};
const labels:Record<string,string>={roubo:'Roubo',furto:'Furto',combinado:'Roubo e furto (indicador combinado)'};
const number=new Intl.NumberFormat('pt-BR');
const month=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Manaus',year:'numeric',month:'2-digit'});
const date=(value:string)=>value.split('-').reverse().join('/');
const areasURL='/municipios.json';
const manaus='1302603';
const manausLabel: [number,number]=[-60.025,-3.10];
const overview: [number,number]=[-60.025,-2.99];

export default function Municipal({comunidade,distribuicao}:{comunidade:boolean;distribuicao:React.ReactNode}) {
  const container=useRef<HTMLDivElement>(null);
  const map=useRef<maplibre.Map|null>(null);
  const mark=useRef<maplibre.Marker|null>(null);
  const picking=useRef(false);
  const [ready,setReady]=useState(false);
  const [areas,setAreas]=useState<Areas>();
  const [data,setData]=useState(empty);
  const [tipo,setTipo]=useState('todos');
  const [inicio,setInicio]=useState('');
  const [fim,setFim]=useState('');
  const layer=comunidade?'comunidade':'oficial';
  const [city,setCity]=useState('1302603');

  const [load,setLoad]=useState('Carregando indicadores…');
  const [mapStatus,setMapStatus]=useState('Carregando mapa…');
  const [sending,setSending]=useState(false);
  const [choose,setChoose]=useState(false);
  const [point,setPoint]=useState<{lon:number;lat:number}>();
  const [msg,setMsg]=useState('');
  const [cell,setCell]=useState<{tipo:string;mes:string;total:number}>();

  useEffect(()=>{
    const ctrl=new AbortController();
    fetch(areasURL,{signal:ctrl.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(setAreas)
      .catch(()=>{if(!ctrl.signal.aborted)setMapStatus('Limites municipais indisponíveis.');});
    return ()=>ctrl.abort();
  },[]);

  useEffect(()=>{
    const ctrl=new AbortController();
    const params=new URLSearchParams({tipo});
    if(inicio) params.set('inicio',inicio);
    if(fim) params.set('fim',fim);
    setLoad('Carregando indicadores…'); setData(empty); setCell(undefined);
    fetch('/api/mapa?'+params,{signal:ctrl.signal}).then(async r=>{
      const result=await r.json();
      if(!r.ok)throw Error(result.erro);
      setData(result);setLoad('');
    }).catch(error=>{if(!ctrl.signal.aborted)setLoad(error.message || 'Dados indisponíveis.');});
    return ()=>ctrl.abort();
  },[tipo,inicio,fim]);

  useEffect(()=>{
    let instance:maplibre.Map|undefined;
    try {
      maplibre.setWorkerUrl('/maplibre-worker.mjs');
      instance=new maplibre.Map({container:container.current!,style:'https://tiles.openfreemap.org/styles/liberty',
        center:overview,zoom:9.1,cooperativeGestures:true, attributionControl:{compact:true}});
      map.current=instance;
      instance.addControl(new maplibre.NavigationControl({showCompass:false}));
      instance.on('error',()=>setMapStatus('Parte do mapa-base não pôde ser carregada.'));
      instance.on('load',()=>{
        const blank:FeatureCollection={type:'FeatureCollection',features:[]};
        instance!.addSource('areas',{type:'geojson',data:blank});
        instance!.addSource('cells',{type:'geojson',data:blank});
        instance!.addLayer({id:'areas',type:'fill',source:'areas',paint:{
          'fill-color':['case',['boolean',['get','covered'],false],tema.teal,'#657473'],
          'fill-opacity':['case',['boolean',['get','covered'],false],0.33,0.015]}});
        instance!.addLayer({id:'limits',type:'line',source:'areas',paint:{'line-color':'#8da5a1','line-width':1}});
        instance!.addLayer({id:'official-border',type:'line',source:'areas',
          filter:['==',['get','covered'],true],
          paint:{'line-color':tema.teal,'line-width':4,'line-dasharray':[1,1.25]}});
        instance!.addLayer({id:'cells',type:'fill',source:'cells',paint:{
          'fill-color':['interpolate',['linear'],['get','total'],5,'#d28426',20,'#9f4915',50,'#672325'],
          'fill-outline-color':'#612d18','fill-opacity':0.62}});
        setMapStatus('');setReady(true);
      });
      instance.on('click',e=>{
        if(picking.current){
          const lon=Number(e.lngLat.lng.toFixed(3)),lat=Number(e.lngLat.lat.toFixed(3));
          mark.current?.remove();
          mark.current=new maplibre.Marker({color:'#a45517'}).setLngLat([lon,lat]).addTo(instance!);
          setPoint({lon,lat});picking.current=false;setChoose(false);setMsg('Local aproximado marcado. Confira os campos e envie o relato.');document.getElementById('relatar')?.scrollIntoView({block:'center'});
          return;
        }
        if(!instance!.getLayer('areas'))return;
        const feature=instance!.queryRenderedFeatures(e.point,{layers:['areas','cells']})[0];
        if(feature?.layer.id==='cells'){
          const p=feature.properties;
          setCity(p.municipio);setCell({tipo:p.tipo,mes:p.mes,total:p.total});
        } else if(feature){setCity(feature.properties.codarea);setCell(undefined);}
      });
    } catch { setMapStatus('Mapa indisponível neste navegador. Use a busca por município e consulte os indicadores.'); }
    return ()=>{instance?.remove();map.current=null;setReady(false);};
  },[]);

  useEffect(()=>{
    const m=map.current;
    if(!ready || !areas || !m)return;
    const official=new Set(layer==='oficial'?data.oficial.map(row=>row.municipio):[]);
    (m.getSource('areas') as maplibre.GeoJSONSource).setData({...areas,features:areas.features.map(f=>
      ({...f,properties:{...f.properties,covered:official.has(f.properties.codarea)}}))});
    (m.getSource('cells') as maplibre.GeoJSONSource).setData({type:'FeatureCollection',
      features:layer==='comunidade'?data.cells.map(({geom,...properties})=>({type:'Feature',geometry:geom,properties})):[]});
  },[areas,data,layer,ready]);

  useEffect(()=>{
    if(!ready || !map.current || layer!=='oficial')return;
    const indicator=data.oficial
      .filter(row=>row.municipio===manaus)
      .sort((a,b)=>b.fim.localeCompare(a.fim))[0];
    if(!indicator)return;
    const label=document.createElement('div');
    label.className='municipal-label';
    label.setAttribute('role','group');
    label.setAttribute('aria-label','Indicador municipal de Manaus');
    const title=document.createElement('b');
    title.textContent='Manaus · total municipal';
    const value=document.createElement('span');
    value.textContent=indicator.unidade==='taxa'
      ? number.format(indicator.valor)+' por 100 mil hab.'
      : number.format(indicator.valor)+' · '+labels[indicator.tipo].toLowerCase();
    const period=document.createElement('small');
    period.textContent=date(indicator.inicio)+' a '+date(indicator.fim);
    label.append(title,value,period);
    const marker=new maplibre.Marker({element:label,anchor:'center'}).setLngLat(manausLabel).addTo(map.current);
    return ()=>{marker.remove();};
  },[data,layer,ready]);

  function locate(id:string){
    const feature=areas?.features.find(f=>f.properties.codarea===id);
    if(!feature)return;
    setCity(id);setCell(undefined);
    if(id==='1302603'){map.current?.flyTo({center:[-60.025,-3.10],zoom:11});return;}
    const bounds=new maplibre.LngLatBounds();
    const polygons=feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates;
    for(const polygon of polygons)for(const [lon,lat] of polygon[0])bounds.extend([lon,lat]);
    map.current?.fitBounds(bounds,{padding:32,maxZoom:13});
  }
  function togglePicking(){
    picking.current=!picking.current;setChoose(picking.current);setMsg('');
    if(picking.current) container.current?.scrollIntoView({block:'center'});
  }
  async function report(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget;
    const fields=new FormData(form);
    if(sending||choose)return;
    if(!point){setMsg('Marque uma região aproximada no mapa.');return;}
    setSending(true);setMsg('');
    try{
      const r=await fetch('/api/relatos',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({tipo:fields.get('tipo'),mes:fields.get('mes'),...point})});
      const result=await r.json();
      if(!r.ok)throw Error(result.erro);
      setMsg('Relato recebido para moderação.'); mark.current?.remove();setPoint(undefined);form.reset();
    }catch(error){setMsg(error instanceof Error?error.message:'Envio temporariamente indisponível.');}
    finally{setSending(false);}
  }
  const place=areas?.features.find(f=>f.properties.codarea===city)?.properties.nome ?? 'Manaus';
  const rows=data.oficial.filter(row=>row.municipio===city);
  const counts=rows.filter(row=>row.unidade==='ocorrencias').sort((a,b)=>a.inicio.localeCompare(b.inicio));
  const rates=rows.filter(row=>row.unidade==='taxa');
  const maximum=Math.max(1,...counts.map(row=>row.valor));
  const community=data.cells.filter(row=>row.municipio===city);
  const matches=areas?.features??[];
  const relatos=community.reduce((sum,row)=>sum+row.total,0);
  return <main className="dados">
    <header className="paginaTopo">
      <div className="eyebrow">{comunidade?<><MessagesSquare size={15} aria-hidden/>Participação local</>:<><ChartNoAxesColumn size={15} aria-hidden/>Grande Manaus, AM</>}</div>
      <h1>{comunidade?'Relatos da comunidade':'Dados oficiais'}</h1>
      <p className="lead">{comunidade?'Roubos e furtos de celulares contados por quem passou por eles. Os relatos ficam separados dos registros oficiais.':'Quantos bairros de Manaus estão em cada faixa de roubos a pedestres e os indicadores oficiais de celulares de cada município.'}</p>
      {comunidade&&<a className="botao" href="#relatar"><Plus size={18} aria-hidden/>Enviar relato</a>}
    </header>
    {distribuicao}
    <section className="consulta" aria-labelledby="consulta-titulo">
      <div className="secaoTopo">
        <h2 id="consulta-titulo">{comunidade?'Relatos publicados':'Celulares por município'}</h2>
        <p className="hint">{comunidade?'Só aparecem áreas com pelo menos cinco relatos aprovados no mesmo mês e tipo.':'Totais divulgados pela SSP-AM e pelo Fórum Brasileiro de Segurança Pública. A fonte não informa onde cada ocorrência aconteceu.'}</p>
      </div>
      <div className="consultaCorpo">
        <aside className="consultaPainel">
          <div className="filtros">
            <label className="largo">Município<select value={matches.some(f=>f.properties.codarea===city)?city:''} onChange={e=>locate(e.target.value)}>
              <option value="" disabled>{matches.length?'Selecione':'Nenhum resultado'}</option>
              {matches.map(f=><option key={f.properties.codarea} value={f.properties.codarea}>{f.properties.nome}</option>)}</select></label>
            <label className="largo">Tipo<select value={tipo} onChange={e=>setTipo(e.target.value)}><option value="todos">Todos</option>
              {Object.entries(labels).filter(([k])=>!comunidade||k!=='combinado').map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
            <label>De<input type="date" value={inicio} onChange={e=>setInicio(e.target.value)}/></label>
            <label>Até<input type="date" value={fim} onChange={e=>setFim(e.target.value)}/></label>
          </div>
          <Busca locate={(lon,lat)=>map.current?.flyTo({center:[lon,lat],zoom:16})}/>
          <div className="resultado" aria-live="polite">
            <div className="between"><h3>{place}</h3><span className="chip">{comunidade?'Relatos':'Oficial'}</span></div>
            {load?<p className="hint" role="status">{load}</p>:layer==='oficial'?
              (rows.length?<>
                {rates.map(row=><div key={row.id} className="metric">
                  <small>Taxa oficial · {row.inicio.slice(0,4)}</small>
                  <strong>{number.format(row.valor)}</strong>
                  aparelhos subtraídos por 100 mil habitantes
                  <p className="hint">{labels[row.tipo]} · <a href={row.url}>{row.fonte}</a></p>
                </div>)}
                {!!counts.length&&<section aria-label="Ocorrências registradas">
                  <h4>Ocorrências registradas</h4>
                  <ul className="ocorrencias">{counts.map(row=><li key={row.id}>
                    <div className="between"><b>{labels[row.tipo]}</b><strong>{number.format(row.valor)}</strong></div>
                    <span className="trilho" aria-hidden="true"><i style={{width:(100*row.valor/maximum)+'%'}}/></span>
                    <small>{date(row.inicio)} a {date(row.fim)} · <a href={row.url}>{row.fonte}</a></small>
                  </li>)}</ul>
                </section>}
              </>:<p className="hint">Sem dado oficial disponível neste recorte.</p>):
              (cell?<div className="metric comunitario"><small>{labels[cell.tipo]} · {cell.mes.slice(0,7)}</small><strong>{number.format(cell.total)}</strong>relatos na área selecionada</div>:
              community.length?<div className="metric comunitario"><small>No recorte selecionado</small><strong>{number.format(relatos)}</strong>relatos publicados</div>:
                <p className="hint">Ainda não há áreas com relatos publicados neste recorte.</p>)}
            <p className="hint">São considerados os períodos completos dentro das datas escolhidas.</p>
          </div>
          <p className="sources">Limites municipais · IBGE<br/>Mapa-base · OpenFreeMap e OpenStreetMap</p>
        </aside>
        <section className="consultaMapa" aria-label="Mapa interativo">
          <div ref={container} className={'map'+(choose?' picking':'')} />
          {(mapStatus||choose)&&<p className="aviso" role="status">{choose?'Toque no mapa para marcar um local aproximado.':mapStatus}</p>}
          <div className="legenda">{layer==='oficial'
            ?<><i className="cobertura"/>Municípios com dado oficial. O rótulo resume o último período disponível.</>
            :<><i className="celulas"/>Áreas com relatos publicados. Tons mais escuros indicam mais relatos.</>}</div>
        </section>
      </div>
    </section>
    {comunidade&&<section id="relatar" className="cartao relato" aria-labelledby="relatar-titulo">
      <div className="relatoTexto">
        <h2 id="relatar-titulo">Relatar uma ocorrência</h2>
        <p className="hint">Sem nome, telefone, IMEI ou endereço. O local é arredondado para uma área aproximada e a equipe revisa cada relato antes de publicar.</p>
        <p className="hint">O relato não substitui o boletim de ocorrência. Para registrar na polícia, procure a Polícia Civil.</p>
      </div>
      {data.comunidadeAtiva?<form onSubmit={report}>
        <label><span><b>1</b>Tipo</span><select name="tipo"><option value="roubo">Roubo</option><option value="furto">Furto</option></select></label>
        <label><span><b>2</b>Mês da ocorrência</span><input name="mes" type="month" required max={month.format(new Date())}/></label>
        <div className="passo"><span><b>3</b>Local aproximado</span>
          <button type="button" className={'botao '+(choose?'ativo':point?'suave':'secundario')} onClick={togglePicking} disabled={!ready||sending}><MapPin size={18} aria-hidden/>{choose?'Cancelar seleção':point?'Alterar local marcado':'Marcar no mapa'}</button></div>
        <button className="botao enviar" disabled={sending||choose||!point}>{sending?'Enviando…':'Enviar relato'}</button>
        <p role="status" className="hint">{msg}</p>
      </form>:<p className="hint">Envio de relatos indisponível no momento.</p>}
    </section>}
    </main>;
}
