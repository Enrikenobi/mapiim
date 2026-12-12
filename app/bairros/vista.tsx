import {colors} from '../cores';
import {silhueta,type Contorno} from '../../lib/silhueta';
import {slug} from '../../lib/slug';

const LARGURA=1600,PROPORCAO=1.25;

/** Recorte do mapa em volta de um bairro, na mesma projeção da página inicial. */
export function enquadrar(id:string,vizinhos:string[]){
 const s=silhueta(LARGURA,.5),alvo=s.bairros.find(b=>b.id===id)!;
 const [x0,y0,x1,y1]=alvo.caixa,cx=(x0+x1)/2,cy=(y0+y1)/2;
 const w=Math.max((x1-x0)*1.9,(y1-y0)*1.9*PROPORCAO,170),h=w/PROPORCAO;
 const caixa=[cx-w/2,cy-h/2,w,h] as const;
 const dentro=(b:Contorno)=>b.caixa[2]>caixa[0]&&b.caixa[0]<caixa[0]+w&&b.caixa[3]>caixa[1]&&b.caixa[1]<caixa[1]+h;
 const visiveis=s.bairros.filter(dentro).map(b=>({...b,atual:b.id===id,vizinho:vizinhos.includes(b.id)}));
 return {caixa,visiveis,alvo,escala:w/LARGURA};
}

export type Quadro=ReturnType<typeof enquadrar>;

/** Mapa estático do bairro e dos vizinhos, com um localizador da cidade inteira. */
export default function Vista({quadro,nome}:{quadro:Quadro;nome:string}){
 const {caixa,visiveis,alvo}=quadro,[vx,vy,vw,vh]=caixa,fonte=vw/52;
 const cidade=silhueta(),k=cidade.largura/LARGURA;
 const rotulos=visiveis.filter(b=>b.vizinho||b.atual).filter(b=>b.centro[0]>vx+fonte*3&&b.centro[0]<vx+vw-fonte*3&&b.centro[1]>vy+fonte&&b.centro[1]<vy+vh-fonte);
 return <figure className="vista" style={{'--f':fonte+'px','--cor':colors[alvo.faixa]} as React.CSSProperties}>
  <svg viewBox={caixa.join(' ')} role="img" aria-label={`Mapa do bairro ${nome} e dos bairros vizinhos, coloridos pela faixa de registros de 2025`}>
   {visiveis.filter(b=>!b.atual).map(b=><a key={b.id} href={'/bairros/'+slug(b.nome)} tabIndex={-1}>
    <path d={b.d} fill={colors[b.faixa]} className={b.vizinho?'viz':'longe'}><title>{b.nome}</title></path></a>)}
   <path d={alvo.d} fill={colors[alvo.faixa]} className="atual"/>
   {rotulos.map(b=><text key={b.id} x={b.centro[0]} y={b.centro[1]} className={b.atual?'atual':undefined}>{b.nome}</text>)}
  </svg>
  <svg className="localizador" viewBox={`0 0 ${cidade.largura} ${cidade.altura}`} aria-hidden>
   {cidade.bairros.map(b=><path key={b.id} d={b.d} className={b.id===alvo.id?'aqui':undefined}/>)}
   <rect x={vx*k} y={vy*k} width={vw*k} height={vh*k}/>
  </svg>
 </figure>;
}

/** O mesmo recorte como SVG solto, para a imagem de compartilhamento. */
export function vistaSvg(quadro:Quadro,largura:number,altura:number){
 const {caixa:[vx,vy,vw,vh],visiveis,alvo}=quadro;
 // Ajusta o recorte à proporção da imagem, mantendo o bairro no centro.
 const r=largura/altura,w=Math.max(vw,vh*r),h=w/r,x=vx+vw/2-w/2,y=vy+vh/2-h/2;
 const espessura=w/largura;
 const caminhos=visiveis.filter(b=>!b.atual).map(b=>`<path d="${b.d}" fill="${colors[b.faixa]}" fill-opacity="${b.vizinho?.92:.5}" stroke="#fff" stroke-width="${2*espessura}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="${x} ${y} ${w} ${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e5ece8"/>${caminhos}<path d="${alvo.d}" fill="${colors[alvo.faixa]}" stroke="#102f32" stroke-width="${6*espessura}" stroke-linejoin="round"/></svg>`;
}
