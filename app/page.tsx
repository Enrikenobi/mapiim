import type {Metadata} from 'next';
import Link from 'next/link';
import {Map as MapIcon, ChartNoAxesColumn, MessagesSquare, Search} from 'lucide-react';
import Topo from './topo';
import Rodape from './rodape';
import {colors} from './cores';
import {faixas,fontes} from './fontes';
import {silhueta} from '../lib/silhueta';
import {slug} from '../lib/slug';

export const metadata:Metadata={
 title:'Mapiim · Assaltos em Manaus, bairro por bairro',
 description:'Veja em que faixa de roubos a transeunte cada um dos 63 bairros de Manaus ficou em 2025, com dados da SSP-AM, limites do IBGE e relatos moderados da comunidade.'
};

// Links antigos para /#relatar abriam o formulário de relatos na mesma página do mapa.
const legado=`if(location.hash==='#relatar')location.replace('/comunidade#relatar')`;

export default function Inicio(){
 const s=silhueta();
 const lista=new Intl.ListFormat('pt-BR',{type:'conjunction'}).format(s.maiores);
 const maior=Math.max(...s.porFaixa);
 return <>
 <script dangerouslySetInnerHTML={{__html:legado}}/>
 <Topo inicio/>
 <main className="inicio">
  <section className="hero">
   <div className="heroTexto">
    <h1>Assaltos em Manaus, bairro por bairro</h1>
    <p className="lead">O Mapiim mostra em que faixa de roubos a pedestres cada um dos 63 bairros ficou em 2025, segundo a Secretaria de Segurança Pública do Amazonas. As fontes são públicas e a metodologia é aberta.</p>
    <form className="procura" action="/mapa" role="search">
     <Search size={20} aria-hidden/>
     <input name="busca" aria-label="Nome do bairro" placeholder="Nome do seu bairro" autoComplete="off"/>
     <button className="botao">Ver no mapa</button>
    </form>
    <p className="atalhos"><Link href="/mapa">Abrir o mapa completo</Link><Link href="/bairros">Ver os 63 bairros</Link><Link href="/sobre">Como lemos os dados</Link></p>
   </div>
   <figure className="heroMapa">
    <svg viewBox={`0 0 ${s.largura} ${s.altura}`} role="img" aria-labelledby="mapa-legenda">
     {s.bairros.map(b=><a key={b.id} href={'/bairros/'+slug(b.nome)} tabIndex={-1} className={'f'+b.faixa}>
      <path d={b.d} fill={colors[b.faixa]}><title>{`${b.nome}: ${faixas[b.faixa].replace('–',' a ')} registros`}</title></path></a>)}
    </svg>
    <figcaption id="mapa-legenda">
     <span>Roubos a transeunte registrados em 2025, por bairro</span>
     <ol className="escala">{faixas.map((f,i)=><li key={f}><i style={{background:colors[i]}}/>{f}</li>)}</ol>
    </figcaption>
   </figure>
  </section>

  <section className="faixas" aria-labelledby="faixas-titulo">
   <div className="faixasTexto">
    <h2 id="faixas-titulo">{s.porFaixa[5]} bairros estão na faixa mais alta</h2>
    <p>{lista} tiveram entre 644 e 1.119 registros cada. A fonte publica intervalos, não contagens exatas, por isso não dá para ordenar os bairros dentro de uma mesma faixa.</p>
   </div>
   <ul className="barras">{s.porFaixa.map((n,i)=><li key={i}>
    <Link href={'/mapa?faixa='+i}>
     <span className="rotulo">{faixas[i]}</span>
     <span className="trilho"><i style={{background:colors[i],width:n/maior*100+'%'}}/></span>
     <span className="total">{n} {n===1?'bairro':'bairros'}</span>
    </Link></li>).reverse()}</ul>
  </section>

  <section className="caminhos" aria-label="O que dá para fazer no Mapiim">
   <article>
    <MapIcon size={26} aria-hidden/>
    <h2>Procure o seu bairro</h2>
    <p>Busque pelo nome ou toque na área colorida. Você vê a faixa do bairro e quais outros tiveram um volume parecido.</p>
    <Link href="/mapa">Abrir o mapa</Link>
   </article>
   <article>
    <ChartNoAxesColumn size={26} aria-hidden/>
    <h2>Compare os números</h2>
    <p>Veja quantos bairros há em cada faixa e os indicadores oficiais de roubo de celular nos municípios da Grande Manaus.</p>
    <Link href="/dados">Ver os dados</Link>
   </article>
   <article>
    <MessagesSquare size={26} aria-hidden/>
    <h2>Conte o que aconteceu</h2>
    <p>Informe um roubo ou furto de celular sem dar nome, telefone ou endereço. A equipe revisa cada relato antes de publicar.</p>
    <Link href="/comunidade#relatar">Enviar relato</Link>
   </article>
  </section>

  <section className="confianca" aria-labelledby="fontes-titulo">
   <div>
    <h2 id="fontes-titulo">De onde vêm os números</h2>
    <dl className="fontes">{fontes.map(f=><div key={f.tema}><dt>{f.tema}</dt><dd><a href={f.url}>{f.nome}</a>{f.nota&&<span>{f.nota}</span>}</dd></div>)}</dl>
   </div>
   <aside className="ressalva">
    <h3>O que a cor não diz</h3>
    <p>A cor representa o total registrado no bairro inteiro. Ela não mede o risco de passar por uma rua nem considera quantas pessoas circulam ali.</p>
    <p>Ausência de dados não significa ausência de ocorrências. Os relatos da comunidade ficam separados das estatísticas oficiais e só aparecem quando há pelo menos cinco aprovados na mesma área e mês.</p>
    <Link href="/sobre">Ler a metodologia</Link>
   </aside>
  </section>
 </main>
 <Rodape/>
 </>;
}
