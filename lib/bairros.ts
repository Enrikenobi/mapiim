import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Polygon} from 'geojson';
import {slug} from './slug';
import {faixas} from '../app/fontes';

export type Bairro={id:string;nome:string;sigla:string;faixa:number;slug:string};
type Linha=Bairro&{geom:Polygon};

let cache:{lista:Bairro[];vizinhos:Map<string,string[]>}|undefined;

/** Lê data/bairros.json no build: as páginas de bairro não dependem do banco. */
function carregar(){
 if(cache)return cache;
 const linhas:Linha[]=JSON.parse(readFileSync(join(process.cwd(),'data/bairros.json'),'utf8'))
  .map((l:Linha)=>({...l,slug:slug(l.nome)}));
 const lista=linhas.map(({geom,...b})=>b).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
 if(new Set(lista.map(b=>b.slug)).size!==lista.length)throw Error('Dois bairros com o mesmo endereço');
 cache={lista,vizinhos:vizinhanca(linhas)};
 return cache;
}

// Dois bairros são vizinhos quando ao menos cinco vértices de um ficam a menos de ~40 m do outro.
// A malha do IBGE compartilha os vértices das divisas, então isso basta e evita PostGIS no build.
function vizinhanca(linhas:Linha[]){
 const passo=.00036,celula=(x:number,y:number)=>Math.floor(x/passo)+':'+Math.floor(y/passo);
 const grade=new Map<string,Set<string>>();
 for(const l of linhas)for(const anel of l.geom.coordinates)for(const [x,y] of anel){
  const k=celula(x,y);if(!grade.has(k))grade.set(k,new Set());grade.get(k)!.add(l.id);
 }
 const toque=new Map<string,Map<string,number>>();
 for(const l of linhas){
  const toques=new Map<string,number>();
  for(const [x,y] of l.geom.coordinates[0]){
   const perto=new Set<string>();
   for(const dx of [-1,0,1])for(const dy of [-1,0,1])
    for(const id of grade.get(celula(x+dx*passo,y+dy*passo))??[])if(id!==l.id)perto.add(id);
   for(const id of perto)toques.set(id,(toques.get(id)??0)+1);
  }
  toque.set(l.id,toques);
 }
 const n=(a:string,b:string)=>toque.get(a)?.get(b)??0;
 return new Map(linhas.map(l=>[l.id,linhas.filter(o=>o.id!==l.id&&Math.max(n(l.id,o.id),n(o.id,l.id))>=5).map(o=>o.id)]));
}

export const bairros=()=>carregar().lista;
export const porSlug=(s:string)=>carregar().lista.find(b=>b.slug===s);
export function vizinhosDe(id:string){
 const {lista,vizinhos}=carregar();
 return (vizinhos.get(id)??[]).map(v=>lista.find(b=>b.id===v)!).sort((a,b)=>b.faixa-a.faixa||a.nome.localeCompare(b.nome,'pt-BR'));
}

/** "entre 644 e 1.119" */
export const intervalo=(f:number)=>'entre '+faixas[f].replace('–',' e ');
const ordinais=['primeira','segunda','terceira','quarta','quinta','sexta'];
export const posicao=(f:number)=>f===5?'a mais alta das seis faixas':f===0?'a mais baixa das seis faixas':`a ${ordinais[f]} de seis faixas, da menor para a maior`;
