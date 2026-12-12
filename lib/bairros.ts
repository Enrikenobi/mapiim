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

// Dois bairros são vizinhos quando compartilham ao menos um trecho de divisa.
// A malha do IBGE usa os mesmos vértices dos dois lados da divisa, então basta comparar os segmentos.
function vizinhanca(linhas:Linha[]){
 const ponto=([x,y]:number[])=>x.toFixed(6)+','+y.toFixed(6);
 const donos=new Map<string,Set<string>>();
 for(const l of linhas){
  const anel=l.geom.coordinates[0];
  for(let i=1;i<anel.length;i++){
   const k=[ponto(anel[i-1]),ponto(anel[i])].sort().join('|');
   if(!donos.has(k))donos.set(k,new Set());donos.get(k)!.add(l.id);
  }
 }
 const vizinhos=new Map<string,Set<string>>(linhas.map(l=>[l.id,new Set()]));
 for(const ids of donos.values())if(ids.size>1)for(const a of ids)for(const b of ids)if(a!==b)vizinhos.get(a)!.add(b);
 return new Map([...vizinhos].map(([id,v])=>[id,[...v]]));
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
