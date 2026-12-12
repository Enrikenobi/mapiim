// Gera public/geo/bairros.json: a malha dos 63 bairros, simplificada, para o mapa abrir sem o banco.
// Roda antes do build e do dev. A fonte é data/bairros.json (IBGE + faixas da SSP-AM).
import {readFile,writeFile,mkdir} from 'node:fs/promises';

const ENTRADA='data/bairros.json',SAIDA='public/geo/bairros.json';
// Data em que a malha e as faixas de 2025 foram importadas. Atualize junto com data/bairros.json.
const IMPORTADO='2026-12-12';
// ~5 m: invisível até o zoom 14 (o máximo do mapa), corta a maior parte dos vértices.
const TOLERANCIA=0.00005;
const CASAS=5;

const linhas=JSON.parse(await readFile(ENTRADA,'utf8'));
const chave=([x,y])=>x.toFixed(7)+','+y.toFixed(7);
const aneis=l=>l.geom.type==='Polygon'?[l.geom.coordinates]:l.geom.coordinates;

// Grafo da malha: as divisas usam os mesmos vértices dos dois lados.
// Os nós (grau diferente de 2) ficam fixos e cada trecho entre nós é simplificado de forma idêntica
// nos dois bairros, então a simplificação não abre frestas nem sobreposições nas divisas.
const vizinhos=new Map();
for(const l of linhas)for(const p of aneis(l))for(const anel of p)for(let i=1;i<anel.length;i++){
 const a=chave(anel[i-1]),b=chave(anel[i]);if(a===b)continue;
 if(!vizinhos.has(a))vizinhos.set(a,new Set());if(!vizinhos.has(b))vizinhos.set(b,new Set());
 vizinhos.get(a).add(b);vizinhos.get(b).add(a);
}
const no=p=>vizinhos.get(chave(p))?.size!==2;

function douglas(pts){
 if(pts.length<3)return pts;
 const manter=new Uint8Array(pts.length);manter[0]=manter[pts.length-1]=1;
 const pilha=[[0,pts.length-1]];
 while(pilha.length){
  const [a,b]=pilha.pop(),[ax,ay]=pts[a],[bx,by]=pts[b];
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);let max=0,idx=-1;
  for(let i=a+1;i<b;i++){
   const d=len?Math.abs(dy*pts[i][0]-dx*pts[i][1]+bx*ay-by*ax)/len:Math.hypot(pts[i][0]-ax,pts[i][1]-ay);
   if(d>max){max=d;idx=i}
  }
  if(max>TOLERANCIA&&idx>0){manter[idx]=1;pilha.push([a,idx],[idx,b])}
 }
 return pts.filter((_,i)=>manter[i]);
}

// O resultado de Douglas-Peucker depende do sentido do trecho; normaliza para os dois lados coincidirem.
function trecho(pts){
 const inverter=chave(pts[0])>chave(pts.at(-1))||(chave(pts[0])===chave(pts.at(-1))&&chave(pts[1])>chave(pts.at(-2)));
 const s=douglas(inverter?[...pts].reverse():pts);
 return inverter?s.reverse():s;
}

function simplificarAnel(anel){
 const pts=anel.slice(0,-1);
 let inicio=pts.findIndex(no);
 const fixos=new Set();
 if(inicio<0){
  // Anel sem nós (ilha): fixa o primeiro vértice e o mais distante dele.
  inicio=0;let k=0;
  for(let i=1;i<pts.length;i++)if(Math.hypot(pts[i][0]-pts[0][0],pts[i][1]-pts[0][1])>Math.hypot(pts[k][0]-pts[0][0],pts[k][1]-pts[0][1]))k=i;
  fixos.add(0);fixos.add(k);
 }
 const giro=[...pts.slice(inicio),...pts.slice(0,inicio),pts[inicio]];
 const ehFixo=(p,i)=>i===0||i===giro.length-1||no(p)||fixos.has((i+inicio)%pts.length);
 const saida=[giro[0]];let de=0;
 for(let i=1;i<giro.length;i++)if(ehFixo(giro[i],i)){saida.push(...trecho(giro.slice(de,i+1)).slice(1));de=i}
 return saida;
}

const r=n=>Math.round(n*10**CASAS)/10**CASAS;
function limpar(anel){
 const out=[];
 for(const [x,y] of anel){const p=[r(x),r(y)];const u=out.at(-1);if(!u||u[0]!==p[0]||u[1]!==p[1])out.push(p)}
 if(out.length>1&&out[0][0]===out.at(-1)[0]&&out[0][1]===out.at(-1)[1])out.pop();
 return out.length>=3?[...out,out[0]]:null;
}

// Ponto dentro do polígono para o rótulo e o alfinete (equivale a ST_PointOnSurface):
// cruza a faixa horizontal do meio e pega o meio do trecho interno mais largo.
function pontoInterno(poligonos){
 let melhor=null,largura=-1;
 for(const p of poligonos){
  const ys=p[0].map(q=>q[1]),y=(Math.min(...ys)+Math.max(...ys))/2,xs=[];
  for(const anel of p)for(let i=1;i<anel.length;i++){
   const [x0,y0]=anel[i-1],[x1,y1]=anel[i];
   if((y0>y)!==(y1>y))xs.push(x0+(y-y0)*(x1-x0)/(y1-y0));
  }
  xs.sort((a,b)=>a-b);
  for(let i=0;i+1<xs.length;i+=2)if(xs[i+1]-xs[i]>largura){largura=xs[i+1]-xs[i];melhor=[r((xs[i]+xs[i+1])/2),r(y)]}
 }
 return melhor;
}

let antes=0,depois=0;
const bairros=linhas.map(l=>{
 const poligonos=aneis(l).map(p=>p.map(a=>{antes+=a.length;return limpar(simplificarAnel(a))}).filter(Boolean)).filter(p=>p.length);
 if(!poligonos.length)throw Error('Bairro sem contorno depois da simplificação: '+l.nome);
 for(const p of poligonos)for(const a of p)depois+=a.length;
 return {id:l.id,nome:l.nome,sigla:l.sigla,faixa:l.faixa,centro:pontoInterno(poligonos),geom:{type:'MultiPolygon',coordinates:poligonos}};
});
if(bairros.length!==63||bairros.some(b=>!b.centro))throw Error('Malha estática incompleta');

const texto=JSON.stringify({importado:IMPORTADO,bairros});
await mkdir('public/geo',{recursive:true});
await writeFile(SAIDA,texto);
console.log(`${SAIDA}: 63 bairros, ${antes} → ${depois} vértices, ${(texto.length/1024).toFixed(0)} KB`);
