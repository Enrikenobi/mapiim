'use client';
import { FormEvent, useState } from 'react';
import {MapPin, Search} from 'lucide-react';

interface Place { title:string; lon:number; lat:number }
export default function Busca({ locate }: { locate:(lon:number,lat:number)=>void }) {
  const [results,setResults]=useState<Place[]>([]);
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  async function search(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q=String(new FormData(event.currentTarget).get('local') ?? '').trim();
    if(q.length<3)return;
    setBusy(true);setResults([]);setStatus('Buscando…');
    try {
      const url=new URL(process.env.NEXT_PUBLIC_PHOTON_URL || 'https://photon.komoot.io/api/');
      url.search=new URLSearchParams({q,limit:'6',lat:'-3.10',lon:'-60.025',bbox:'-62.3,-4.8,-57.3,-1.3'}).toString();
      const response=await fetch(url,{signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw Error();
      const {features}=await response.json() as {features:{geometry:{type:string;coordinates:number[]};properties:Record<string,string>}[]};
      const found=features.flatMap(({geometry,properties})=>{
        const [lon,lat]=geometry.coordinates;
        const title=[...new Set([properties.name||properties.street,properties.district,properties.city,properties.state].filter(Boolean))].join(', ');
        return geometry.type==='Point' && title && Number.isFinite(lon) && Number.isFinite(lat)?[{title,lon,lat}]:[];
      });
      setResults(found);setStatus(found.length?'':'Nenhum local encontrado.');
    } catch {setStatus('Busca por rua indisponível. A busca por município continua disponível.');}
    finally {setBusy(false);}
  }
  return <details className="busca"><summary><Search size={16} aria-hidden/>Buscar rua ou lugar</summary>
    <form onSubmit={search}>
      <label className="sr-only" htmlFor="busca-local">Rua ou lugar</label>
      <input id="busca-local" type="search" name="local" placeholder="Ex. Avenida Eduardo Ribeiro" minLength={3} maxLength={120} required/>
      <button className="botao pequeno" disabled={busy}>Buscar</button>
    </form>
    <p className="hint" role="status">{status}</p>
    {!!results.length && <ul>{results.map(({title,lon,lat},i)=><li key={i}><button className="item" onClick={()=>locate(lon,lat)}><MapPin size={15} aria-hidden/>{title}</button></li>)}</ul>}
  </details>;
}
