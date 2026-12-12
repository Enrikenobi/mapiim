import {ImageResponse} from 'next/og';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {enquadrar,vistaSvg} from '../vista';
import {colors,tema} from '../../cores';
import {faixas} from '../../fontes';
import {bairros,porSlug,vizinhosDe} from '../../../lib/bairros';

export const size={width:1200,height:630};
export const contentType='image/png';
export const alt='Faixa de roubos a transeunte do bairro em 2025, com o mapa do bairro e dos vizinhos';
export const dynamicParams=false;
export const generateStaticParams=()=>bairros().map(b=>({slug:b.slug}));

const fonte=(peso:number)=>readFileSync(join(process.cwd(),`lib/og/dm-sans-latin-${peso}-normal.woff`));
const {ink,muted}=tema;

/** Imagem que aparece ao colar o link no WhatsApp e nas redes. */
export default async function Imagem({params}:{params:Promise<{slug:string}>}){
 const b=porSlug((await params).slug)!;
 const quadro=enquadrar(b.id,vizinhosDe(b.id).map(v=>v.id));
 const mapa='data:image/svg+xml;base64,'+Buffer.from(vistaSvg(quadro,520,630)).toString('base64');
 const icone='data:image/svg+xml;base64,'+readFileSync(join(process.cwd(),'app/icon.svg')).toString('base64');
 const tamanho=b.nome.length>20?58:b.nome.length>13?70:84;
 return new ImageResponse(
  <div style={{display:'flex',width:'100%',height:'100%',background:tema.page,fontFamily:'DM Sans',color:ink}}>
   <div style={{display:'flex',flexDirection:'column',width:680,padding:'52px 56px 44px'}}>
    <div style={{display:'flex',alignItems:'center',gap:14,fontSize:34,fontWeight:800,letterSpacing:-1.6}}>
     <img src={icone} width={46} height={46} alt=""/>Mapiim
    </div>
    <div style={{display:'flex',flexDirection:'column',marginTop:'auto'}}>
     <div style={{fontSize:30,fontWeight:500,color:muted}}>Assaltos no bairro</div>
     <div style={{fontSize:tamanho,fontWeight:800,letterSpacing:-tamanho*.05,lineHeight:1.02,marginTop:4}}>{b.nome}</div>
    </div>
    <div style={{display:'flex',flexDirection:'column',marginTop:34,background:'#fff',borderRadius:22,borderLeft:`10px solid ${colors[b.faixa]}`,padding:'22px 28px'}}>
     <div style={{fontSize:24,fontWeight:500,color:muted}}>Roubos a transeunte registrados em 2025</div>
     <div style={{display:'flex',alignItems:'baseline',gap:16}}>
      <div style={{fontSize:72,fontWeight:800,letterSpacing:-3.5}}>{faixas[b.faixa]}</div>
      <div style={{fontSize:26,fontWeight:500,color:muted}}>{`faixa ${b.faixa+1} de 6`}</div>
     </div>
     <div style={{display:'flex',gap:6,marginTop:8}}>{colors.map((c,i)=><div key={c} style={{flex:1,height:i===b.faixa?18:10,marginTop:i===b.faixa?0:4,borderRadius:4,background:c,border:i===b.faixa?`3px solid ${ink}`:'none'}}/>)}</div>
    </div>
    <div style={{fontSize:21,fontWeight:500,color:muted,marginTop:26}}>Fonte: SSP-AM, Anuário 2026 · Limites: IBGE</div>
   </div>
   <img src={mapa} width={520} height={630} alt=""/>
  </div>,
  {...size,fonts:[{name:'DM Sans',data:fonte(500),weight:500,style:'normal'},{name:'DM Sans',data:fonte(800),weight:800,style:'normal'}]}
 );
}
