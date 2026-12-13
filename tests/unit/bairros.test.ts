import {describe,expect,it} from 'vitest';
import {bairros,intervalo,porSlug,posicao,vizinhosDe} from '../../lib/bairros';
import {silhueta} from '../../lib/silhueta';
import {faixas} from '../../app/fontes';

describe('bairros',()=>{
 const lista=bairros();
 it('tem os 63 bairros oficiais, em ordem alfabética',()=>{
  expect(lista).toHaveLength(63);
  expect(lista.map(b=>b.nome)).toEqual(lista.map(b=>b.nome).toSorted((a,b)=>a.localeCompare(b,'pt-BR')));
 });
 it('dá um endereço único a cada bairro',()=>{
  expect(new Set(lista.map(b=>b.slug)).size).toBe(63);
  for(const b of lista)expect(b.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
 });
 it('encontra o bairro pelo endereço',()=>{
  const centro=porSlug('centro');
  expect(centro?.nome).toBe('Centro');
  expect(porSlug('nao-existe')).toBeUndefined();
 });
 it('segue a distribuição das faixas do Anuário 2026',()=>{
  expect([0,1,2,3,4,5].map(f=>lista.filter(b=>b.faixa===f).length)).toEqual([15,21,10,9,4,4]);
 });
});

describe('vizinhosDe',()=>{
 const lista=bairros();
 it('todo bairro tem ao menos um vizinho, e a vizinhança é mútua',()=>{
  for(const b of lista){
   const viz=vizinhosDe(b.id);
   expect(viz.length,b.nome).toBeGreaterThan(0);
   for(const v of viz)expect(vizinhosDe(v.id).map(x=>x.id),`${v.nome} ↔ ${b.nome}`).toContain(b.id);
  }
 });
 it('ordena da faixa mais alta para a mais baixa, depois pelo nome',()=>{
  for(const b of lista){
   const viz=vizinhosDe(b.id);
   for(let i=1;i<viz.length;i++){
    const [a,c]=[viz[i-1],viz[i]];
    expect(a.faixa>c.faixa||(a.faixa===c.faixa&&a.nome.localeCompare(c.nome,'pt-BR')<=0)).toBe(true);
   }
  }
 });
 it('não lista o próprio bairro',()=>{
  for(const b of lista)expect(vizinhosDe(b.id).map(v=>v.id)).not.toContain(b.id);
 });
});

describe('textos das faixas',()=>{
 it('descreve o intervalo de registros',()=>{
  expect(intervalo(5)).toBe('entre 644 e 1.119');
  expect(intervalo(0)).toBe('entre 9 e 62');
 });
 it('situa a faixa entre as seis',()=>{
  expect(posicao(0)).toBe('a mais baixa das seis faixas');
  expect(posicao(5)).toBe('a mais alta das seis faixas');
  expect(posicao(2)).toBe('a terceira de seis faixas, da menor para a maior');
 });
 it('as faixas não se sobrepõem e crescem',()=>{
  const limites=faixas.map(f=>f.split('–').map(n=>Number(n.replace('.',''))));
  for(let i=1;i<limites.length;i++)expect(limites[i][0]).toBe(limites[i-1][1]+1);
 });
});

describe('silhueta',()=>{
 const s=silhueta();
 it('desenha os 63 bairros dentro da área',()=>{
  expect(s.bairros).toHaveLength(63);
  expect(s.largura).toBe(640);
  for(const b of s.bairros){
   expect(b.d,b.nome).toMatch(/^M[\d. L]+Z/);
   const [x0,y0,x1,y1]=b.caixa;
   expect(x0).toBeGreaterThanOrEqual(0);expect(y0).toBeGreaterThanOrEqual(0);
   expect(x1).toBeLessThanOrEqual(s.largura);expect(y1).toBeLessThanOrEqual(s.altura);
  }
 });
 it('conta os bairros por faixa e lista os da maior',()=>{
  expect(s.porFaixa).toEqual([15,21,10,9,4,4]);
  expect(s.maiores).toHaveLength(4);
 });
 it('guarda o desenho já feito',()=>expect(silhueta()).toBe(s));
});
