import {describe,expect,it} from 'vitest';
import {slug} from '../../lib/slug';

describe('slug',()=>{
 it('tira acentos, caixa e pontuação',()=>{
  expect(slug('Parque 10 de Novembro')).toBe('parque-10-de-novembro');
  expect(slug('São Jorge')).toBe('sao-jorge');
  expect(slug('Nossa Senhora Aparecida')).toBe('nossa-senhora-aparecida');
  expect(slug('  Dom Pedro I  ')).toBe('dom-pedro-i');
 });
 it('não deixa hífens nas pontas nem repetidos',()=>{
  expect(slug('—Centro—')).toBe('centro');
  expect(slug('Vila  da   Prata')).toBe('vila-da-prata');
 });
});
