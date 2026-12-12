import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Polygon,MultiPolygon} from 'geojson';

type Linha={id:string;nome:string;sigla:string;faixa:number;geom:Polygon|MultiPolygon};
export type Contorno={id:string;nome:string;faixa:number;d:string;caixa:[number,number,number,number];centro:[number,number]};
export type Silhueta={largura:number;altura:number;bairros:Contorno[];porFaixa:number[];maiores:string[]};
type P=[number,number];

// Simplificação de Douglas-Peucker em coordenadas de tela.
function simplificar(pts:P[],tol:number):P[]{
 if(pts.length<4)return pts;
 const manter=new Uint8Array(pts.length);manter[0]=manter[pts.length-1]=1;
 const pilha:[number,number][]=[[0,pts.length-1]];
 while(pilha.length){
  const [a,b]=pilha.pop()!;const [ax,ay]=pts[a],[bx,by]=pts[b];
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;let max=0,idx=-1;
  for(let i=a+1;i<b;i++){const d=Math.abs(dy*pts[i][0]-dx*pts[i][1]+bx*ay-by*ax)/len;if(d>max){max=d;idx=i}}
  if(max>tol&&idx>0){manter[idx]=1;pilha.push([a,idx],[idx,b])}
 }
 return pts.filter((_,i)=>manter[i]);
}

// Centroide de área do anel externo, para posicionar rótulos.
function centroide(t:P[]):[number,number]{
 let a=0,cx=0,cy=0;
 for(let i=0;i<t.length-1;i++){const [x0,y0]=t[i],[x1,y1]=t[i+1],c=x0*y1-x1*y0;a+=c;cx+=(x0+x1)*c;cy+=(y0+y1)*c}
 return a?[cx/(3*a),cy/(3*a)]:t[0];
}

const memo=new Map<string,Silhueta>();

/** Desenha os 63 bairros a partir de data/bairros.json, durante o build, sem depender do banco.
 * Larguras maiores guardam mais detalhe, para as vistas aproximadas das páginas de bairro. */
export function silhueta(largura=640,tolerancia=.45):Silhueta{
 const chave=largura+'/'+tolerancia;
 if(!memo.has(chave))memo.set(chave,desenhar(largura,tolerancia));
 return memo.get(chave)!;
}

function desenhar(largura:number,tolerancia:number):Silhueta{
 const linhas:Linha[]=JSON.parse(readFileSync(join(process.cwd(),'data/bairros.json'),'utf8'));
 const poligonos=(g:Linha['geom'])=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(const l of linhas)for(const p of poligonos(l.geom))for(const [x,y] of p[0]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const kx=Math.cos((y0+y1)/2*Math.PI/180),margem=8;
 const escala=(largura-2*margem)/((x1-x0)*kx);
 const altura=Math.round((y1-y0)*escala+2*margem);
 const tela=([x,y]:number[]):P=>[(x-x0)*kx*escala+margem,(y1-y)*escala+margem];
 const fmt=(n:number)=>Math.round(n*10)/10;
 const bairros=linhas.map(l=>{
  const externo=poligonos(l.geom)[0][0].map(tela),xs=externo.map(p=>p[0]),ys=externo.map(p=>p[1]);
  const caixa:[number,number,number,number]=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  return {id:l.id,nome:l.nome,faixa:l.faixa,caixa,centro:centroide(externo),d:poligonos(l.geom).flatMap(p=>p.map(anel=>{
   const t=anel.map(tela);
   // Anéis fechados começam e terminam no mesmo ponto: divide no vértice mais distante.
   let k=1;for(let i=1;i<t.length;i++)if(Math.hypot(t[i][0]-t[0][0],t[i][1]-t[0][1])>Math.hypot(t[k][0]-t[0][0],t[k][1]-t[0][1]))k=i;
   const pts=[...simplificar(t.slice(0,k+1),tolerancia),...simplificar(t.slice(k),tolerancia).slice(1)];
   return pts.length<3?'':'M'+pts.map(([x,y])=>fmt(x)+' '+fmt(y)).join('L')+'Z';
 })).join('')};
 });
 const porFaixa=[0,1,2,3,4,5].map(f=>linhas.filter(l=>l.faixa===f).length);
 const maiores=linhas.filter(l=>l.faixa===5).map(l=>l.nome).sort((a,b)=>a.localeCompare(b,'pt-BR'));
 return {largura,altura,bairros,porFaixa,maiores};
}
