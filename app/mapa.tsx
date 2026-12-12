'use client';
import {useEffect,useRef,useState} from 'react';
import * as ml from 'maplibre-gl';
import type {Bairro} from './explorer';
import {colors} from './cores';

type Props={rows:Bairro[];active?:Bairro;pick:(b:Bairro)=>void;group:number;reset:number};
function bounds(rows:Bairro[]){
 const bb=new ml.LngLatBounds();
 for(const row of rows)for(const poly of row.geom.coordinates)for(const [lon,lat] of poly[0])bb.extend([lon,lat]);
 return bb;
}
export default function Mapa({rows,active,pick,group,reset}:Props){
 const el=useRef<HTMLDivElement>(null),map=useRef<ml.Map|null>(null);
 const latest=useRef({rows,pick});latest.current={rows,pick};
 const [ready,setReady]=useState(false),[error,fail]=useState('');
 useEffect(()=>{
  let m:ml.Map|undefined;
  const abort=new AbortController();
  async function mount(){
   let style:ml.StyleSpecification;
   try{
    const res=await fetch('https://tiles.openfreemap.org/styles/positron',{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(6500)])});
    if(!res.ok)throw Error();
    style=await res.json();
    style.layers=style.layers.filter(l=>!l.id.includes('boundary'));
    for(const l of style.layers){
      if(l.type==='fill'&&l.id==='water')l.paint={...l.paint,'fill-color':'#a3d6e9'};
      if(l.type==='symbol'&&l.layout)l.minzoom=Math.max(l.minzoom||0,12.6);
    }
   }catch{
    if(abort.signal.aborted)return;
    style={version:8,sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':'#e3ece6'}}]};
    fail('Base de ruas indisponível. Os limites dos bairros continuam disponíveis.');
   }
   if(abort.signal.aborted||!el.current)return;
   ml.setWorkerUrl('/maplibre-worker.mjs');
   m=new ml.Map({container:el.current,style,center:[-59.99,-3.055],zoom:10,attributionControl:{compact:true},dragRotate:false});
   map.current=m;
   m.addControl(new ml.NavigationControl({showCompass:false}));
   m.on('style.load',()=>{
    if(!m||m.getSource('bairros'))return;
    m.addSource('bairros',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
    const before=style.layers.find(l=>l.type==='symbol')?.id;
    m.addLayer({id:'faixas',type:'fill',source:'bairros',paint:{'fill-color':['get','cor'],
     'fill-opacity':['interpolate',['linear'],['zoom'],11,['get','op'],15,['*',0.32,['get','op']]]}},before);
    m.addLayer({id:'contorno',type:'line',source:'bairros',paint:{'line-color':'#ffffff','line-width':1.3}},before);
    m.addLayer({id:'destaque',type:'line',source:'bairros',filter:['==',['get','ativo'],true],paint:{'line-color':'#143739','line-width':3}});
    if(style.glyphs){
     m.addSource('nomes',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
     m.addLayer({id:'nomes',source:'nomes',type:'symbol',minzoom:10.55,maxzoom:13.25,
       layout:{'text-field':['get','nome'],'text-font':['Noto Sans Regular'],'text-size':11,
        'text-max-width':11,'text-padding':10},
       paint:{'text-color':'#293d42','text-halo-color':'#ffffff','text-halo-width':1.3}});
    }
    m.on('click','faixas',e=>{const row=latest.current.rows.find(b=>b.id===e.features?.[0].properties.id);if(row)latest.current.pick(row)});
    m.on('mouseenter','faixas',()=>{if(m)m.getCanvas().style.cursor='pointer'});
    m.on('mouseleave','faixas',()=>{if(m)m.getCanvas().style.cursor=''});
    setReady(true);
   });
  }
  mount().catch(()=>fail('Mapa indisponível neste navegador. Consulte a lista de bairros.'));
  return()=>{abort.abort();m?.remove();map.current=null;setReady(false)};
 },[]);
 useEffect(()=>{
  const m=map.current;if(!m||!ready||!rows.length)return;
  const source=m.getSource('bairros') as ml.GeoJSONSource;
  source.setData({type:'FeatureCollection',features:rows.map(b=>({type:'Feature',geometry:b.geom,properties:{
    id:b.id,ativo:active?.id===b.id,cor:colors[b.faixa],op:active?(active.id===b.id ? .85 : .26):(group<0||group===b.faixa ? .79 : .12)
  }}))});
  (m.getSource('nomes') as ml.GeoJSONSource|undefined)?.setData({type:'FeatureCollection',
    features:rows.filter(b=>!active&&group<0&&b.faixa!==5).map(b=>({
      type:'Feature',geometry:{type:'Point',coordinates:b.centro},properties:{nome:b.nome}
    }))});
  const mobile=m.getContainer().clientWidth<650;
  m.fitBounds(bounds(active?[active]:rows),{padding:{top:mobile?62:78,bottom:mobile?90:112,left:mobile?15:38,right:mobile?24:50},maxZoom:14,duration:active?480:0});
  const markers=rows.filter(b=>active?active.id===b.id:b.faixa===(group<0?5:group)).map(b=>{
    const button=document.createElement('button');button.className='pin';button.textContent=b.nome;
    button.style.setProperty('--cor',colors[b.faixa]);
    button.addEventListener('click',e=>{e.stopPropagation();latest.current.pick(b)});
    return new ml.Marker({element:button}).setLngLat(b.centro).addTo(m);
  });
  function layout(){
   const shown:DOMRect[]=[];
   for(const pin of markers){
    const node=pin.getElement(),r=node.getBoundingClientRect();
    const hide=shown.some(a=>a.x<r.right+3&&a.right>r.x-3&&a.y<r.bottom+3&&a.bottom>r.y-3);
    node.style.visibility=hide?'hidden':'visible';if(!hide)shown.push(r);
   }
  }
  m.on('render',layout);
  return()=>{m.off('render',layout);markers.forEach(marker=>marker.remove())};
 },[rows,active,group,reset,ready]);
 return <><div ref={el} className="districtMap"/>{error&&<p className="mapFailure">{error}</p>}</>
}
