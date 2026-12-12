import {beforeAll,describe,expect,it,vi} from 'vitest';
import oficial from '../../data/oficial.json';

// Sem DATABASE_URL, as rotas funcionam como quando o Neon está fora do ar.
vi.stubEnv('DATABASE_URL','');
let mapa:typeof import('../../app/api/mapa/route');
let relatos:typeof import('../../app/api/relatos/route');
let moderacao:typeof import('../../app/api/moderacao/route');
beforeAll(async()=>{
 mapa=await import('../../app/api/mapa/route');
 relatos=await import('../../app/api/relatos/route');
 moderacao=await import('../../app/api/moderacao/route');
});
const get=(q='')=>mapa.GET(new Request('http://localhost/api/mapa'+q));

describe('/api/mapa sem banco',()=>{
 it('serve os indicadores oficiais do repositório e pausa a comunidade',async()=>{
  const r=await get();
  expect(r.status).toBe(200);
  const d=await r.json();
  expect(d.oficial).toHaveLength(oficial.length);
  expect(d.cells).toEqual([]);
  expect(d.comunidadeAtiva).toBe(false);
 });
 it('filtra por tipo e período',async()=>{
  const d=await (await get('?tipo=roubo&inicio=2026-01-01&fim=2026-12-31')).json();
  expect(d.oficial.length).toBeGreaterThan(0);
  for(const o of d.oficial){
   expect(o.tipo).toBe('roubo');
   expect(o.inicio>='2026-01-01'&&o.fim<='2026-12-31').toBe(true);
  }
 });
 it('recusa filtros inválidos',async()=>{
  expect((await get('?tipo=assalto')).status).toBe(400);
  expect((await get('?inicio=2026-13-01')).status).toBe(400);
  expect((await get('?inicio=2026-05-01&fim=2026-01-01')).status).toBe(400);
 });
});

describe('rotas que dependem do banco',()=>{
 it('o envio de relatos pausa com 503',async()=>{
  const r=await relatos.POST(new Request('http://localhost/api/relatos',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({tipo:'roubo',mes:'2026-01',lon:-60,lat:-3.1})}));
  expect(r.status).toBe(503);
 });
 it('a moderação fica fechada com 503',async()=>{
  expect((await moderacao.GET(new Request('http://localhost/api/moderacao'))).status).toBe(503);
 });
});
