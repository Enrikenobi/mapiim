import {describe,expect,it} from 'vitest';
import {filtroDaUrl,normalizar} from '../../lib/filtro';

const bairros=[
 {id:'1302603001',nome:'Centro'},
 {id:'1302603002',nome:'São Jorge'},
 {id:'1302603003',nome:'São Geraldo'},
];

describe('normalizar',()=>{
 it('ignora acento, caixa e espaços nas pontas',()=>expect(normalizar('  SÃO Jorge ')).toBe('sao jorge'));
});

describe('filtroDaUrl',()=>{
 it('abre o bairro pelo id',()=>expect(filtroDaUrl('?bairro=1302603002',bairros)).toEqual({bairro:bairros[1]}));
 it('abre o bairro quando a busca tem um só resultado',()=>expect(filtroDaUrl('?busca=jorge',bairros)).toEqual({bairro:bairros[1]}));
 it('mostra a lista quando a busca tem vários resultados',()=>expect(filtroDaUrl('?busca=s%C3%A3o',bairros)).toEqual({busca:'são'}));
 it('mantém a busca sem resultado, para avisar quem procurou',()=>expect(filtroDaUrl('?busca=xyz',bairros)).toEqual({busca:'xyz'}));
 it('o id vence a busca',()=>expect(filtroDaUrl('?bairro=1302603001&busca=jorge',bairros)).toEqual({bairro:bairros[0]}));
 it('aceita faixas de 0 a 5',()=>{
  expect(filtroDaUrl('?faixa=0',bairros)).toEqual({faixa:0});
  expect(filtroDaUrl('?faixa=5',bairros)).toEqual({faixa:5});
 });
 it('ignora faixa inválida ou ausente',()=>{
  for(const s of ['','?faixa=6','?faixa=-1','?faixa=abc','?bairro=999'])expect(filtroDaUrl(s,bairros)).toEqual({faixa:-1});
 });
});
