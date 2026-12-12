import { z } from 'zod';
import { db } from '../../../lib/db';
import seed from '../../../data/oficial.json';

const filters = z.object({
  tipo: z.enum(['todos','roubo','furto','combinado']).default('todos'),
  inicio: z.iso.date().default('2000-01-01'), fim: z.iso.date().default('2099-12-31')
});
export async function GET(request: Request) {
  const parsed = filters.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success || parsed.data.inicio > parsed.data.fim) {
    return Response.json({ erro: 'Filtros inválidos.' }, { status: 400 });
  }
  const { tipo, inicio, fim } = parsed.data;
  const semBanco = () => seed.filter(r => (tipo==='todos' || r.tipo===tipo) && r.inicio>=inicio && r.fim<=fim);
  try {
    const oficial = db ? (await db.query(`
      SELECT id, municipio,tipo,inicio::text,fim::text,unidade,valor::float,fonte,url,referencia,importado
      FROM celular.oficial WHERE ($1='todos' OR tipo=$1) AND inicio >= $2 AND fim <= $3
      ORDER BY inicio DESC,id`, [tipo,inicio,fim])).rows : semBanco();
    const cells = db ? (await db.query(`
      SELECT municipio,tipo,mes::text,total,
        ST_AsGeoJSON(ST_Transform(ST_MakeEnvelope(gx*1000,gy*1000,(gx+1)*1000,(gy+1)*1000,3857),4326))::json AS geom
      FROM celular.publicado WHERE ($1='todos' OR tipo=$1) AND mes >= $2
      AND (mes + interval '1 month - 1 day')::date <= $3`, [tipo,inicio,fim])).rows : [];
    return Response.json({ oficial, cells, comunidadeAtiva: Boolean(db) });
  } catch {
    // Banco fora do ar: os indicadores oficiais seguem no ar pelo arquivo do repositório; relatos ficam pausados.
    return Response.json({ oficial: semBanco(), cells: [], comunidadeAtiva: false });
  }
}
