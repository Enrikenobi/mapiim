import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { z } from 'zod';

const mode = process.argv[2];
const read = async path => (await readFile(path, 'utf8')).replace(/^\uFEFF/, '');
const json = async path => JSON.parse(await read(path));
const { features } = await json('public/municipios.json');
const records = z.array(z.object({
  id: z.string().min(1), municipio: z.string().regex(/^\d{7}$/),
  tipo: z.enum(['roubo','furto','combinado']), inicio: z.iso.date(), fim: z.iso.date(),
  unidade: z.enum(['ocorrencias','taxa']), valor: z.number().nonnegative(),
  fonte: z.string().min(1), url: z.url({protocol:/^https$/}), referencia: z.string().min(1)
}).strict()).parse(await json(process.argv[3] ?? 'data/oficial.json'));
if (mode === 'check') {
  const keys = new Set();
  const ids = new Set();
  for (const r of records) {
    const key = [r.municipio,r.tipo,r.inicio,r.fim,r.unidade].join('/');
    if (keys.has(key) || ids.has(r.id) || !features.some(f=>f.properties.codarea===r.municipio) ||
        r.inicio > r.fim || (r.unidade==='ocorrencias' && !Number.isInteger(r.valor))) throw Error(r.id);
    keys.add(key);
    ids.add(r.id);
  }
  console.log(features.length + ' municípios, ' + records.length + ' registros validados');
  process.exit(0);
}
const connectionString = process.env.DATABASE_URL_ADMIN || process.env.DATABASE_URL;
if (!connectionString) throw Error('Configure DATABASE_URL_ADMIN ou DATABASE_URL');
const db = new pg.Client({ connectionString, connectionTimeoutMillis: 20000, enableChannelBinding: true });
await db.connect();
try {
  await db.query('BEGIN');
  await db.query("SELECT pg_advisory_xact_lock(41302603)");
  if (mode === 'publish') {
    const result = await db.query(await read('db/publish.sql'));
    console.log(result.rowCount + ' agregados publicados');
  } else if (mode === 'import' || mode === 'init') {
    if (mode === 'init') await db.query(await read('db/001.sql'));
    for (const f of features) await db.query(
      `INSERT INTO celular.municipios VALUES($1,$2,ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_GeomFromGeoJSON($3)),3)))
       ON CONFLICT(id) DO UPDATE SET nome=excluded.nome,geom=excluded.geom`,
      [f.properties.codarea,f.properties.nome,JSON.stringify(f.geometry)]);
    for (const r of records) await db.query(
      `INSERT INTO celular.oficial(id,municipio,tipo,inicio,fim,unidade,valor,fonte,url,referencia)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT(id) DO UPDATE SET municipio=excluded.municipio,tipo=excluded.tipo,inicio=excluded.inicio,
       fim=excluded.fim,unidade=excluded.unidade,valor=excluded.valor,fonte=excluded.fonte,url=excluded.url,
       referencia=excluded.referencia,importado=now()
       WHERE ROW(celular.oficial.municipio,celular.oficial.tipo,celular.oficial.inicio,celular.oficial.fim,
       celular.oficial.unidade,celular.oficial.valor,celular.oficial.fonte,celular.oficial.url,celular.oficial.referencia)
       IS DISTINCT FROM ROW(excluded.municipio,excluded.tipo,excluded.inicio,excluded.fim,excluded.unidade,
       excluded.valor,excluded.fonte,excluded.url,excluded.referencia)`,
      [r.id,r.municipio,r.tipo,r.inicio,r.fim,r.unidade,r.valor,r.fonte,r.url,r.referencia]);
    console.log(records.length + ' registros processados');
  } else throw Error('Comando inválido');
  await db.query('COMMIT');
} catch(error) {
  await db.query('ROLLBACK');
  throw error;
} finally { await db.end(); }
