import type {Metadata} from 'next';
import Link from 'next/link';
import {ChevronRight} from 'lucide-react';
import Topo from '../topo';
import Rodape from '../rodape';
import {colors} from '../cores';
import {faixas} from '../fontes';
import {bairros} from '../../lib/bairros';
import {silhueta} from '../../lib/silhueta';
import {slug} from '../../lib/slug';

export const metadata:Metadata={
 title:'Os 63 bairros de Manaus e os assaltos em 2025 · Mapiim',
 description:'Lista dos 63 bairros de Manaus agrupados pela faixa de roubos a transeunte registrados em 2025, segundo a SSP-AM. Abra a página de cada bairro.',
 alternates:{canonical:'/bairros'}
};

export default function Bairros(){
 const todos=bairros(),s=silhueta();
 return <>
 <Topo/>
 <main className="indiceBairros">
  <header>
   <h1>Os 63 bairros de Manaus</h1>
   <p className="lead">Cada bairro tem uma página com a faixa de roubos a transeunte registrada em 2025, os bairros vizinhos e como ler o dado. Eles estão agrupados da faixa mais alta para a mais baixa.</p>
  </header>
  <div className="indiceCorpo">
   <div className="grupos">{[5,4,3,2,1,0].map(f=>{
    const lista=todos.filter(b=>b.faixa===f);
    return <section key={f} aria-labelledby={'faixa-'+f}>
     <h2 id={'faixa-'+f}><i style={{background:colors[f]}}/>{faixas[f]} registros<small>{lista.length} bairros</small></h2>
     <ul>{lista.map(b=><li key={b.id}><Link href={'/bairros/'+b.slug}>{b.nome}<ChevronRight size={15} aria-hidden/></Link></li>)}</ul>
    </section>;
   })}</div>
   <figure className="heroMapa indiceMapa">
    <svg viewBox={`0 0 ${s.largura} ${s.altura}`} role="img" aria-labelledby="indice-legenda">
     {s.bairros.map(b=><a key={b.id} href={'/bairros/'+slug(b.nome)}>
      <path d={b.d} fill={colors[b.faixa]}><title>{b.nome}</title></path></a>)}
    </svg>
    <figcaption id="indice-legenda"><span>Toque em um bairro para abrir a página dele</span>
     <ol className="escala">{faixas.map((f,i)=><li key={f}><i style={{background:colors[i]}}/>{f}</li>)}</ol></figcaption>
   </figure>
  </div>
 </main>
 <Rodape/>
 </>;
}
