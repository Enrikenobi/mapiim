import { z } from 'zod';
import { limite } from '../../../lib/limites';
import { db } from '../../../lib/db';

const schema = z.object({
  tipo: z.enum(['roubo','furto']), mes: z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/),
  lon: z.number().min(-65).max(-55), lat: z.number().min(-7).max(1)
}).strict();

export async function POST(request: Request) {
  if (!db) return Response.json({ erro: 'Envio indisponível.' }, {status:503});
  const bloqueio=await limite(request,'relatos');
  if(bloqueio)return bloqueio;
  if (request.headers.get('content-type') !== 'application/json' ||
      Number(request.headers.get('content-length') ?? 0) > 1024) return new Response(null,{status:415});
  const data = schema.safeParse(await request.json().catch(()=>null));
  const now = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Manaus',year:'numeric',month:'2-digit'}).format(new Date());
  if (!data.success || data.data.mes > now) return Response.json({ erro:'Revise o mês e a localização.' },{status:400});
  const { tipo, mes, lon, lat } = data.data;
  try {
    const result = await db.query(`
      WITH p AS (SELECT ST_SetSRID(ST_MakePoint($3,$4),4326) AS geom),
      q AS (SELECT p.geom, ST_Transform(p.geom,3857) AS xy FROM p)
      INSERT INTO celular.relatos(municipio,tipo,mes,gx,gy)
      SELECT m.id,$1,$2,floor(ST_X(q.xy)/1000),floor(ST_Y(q.xy)/1000)
      FROM q JOIN celular.municipios m ON ST_Covers(m.geom,q.geom) ORDER BY m.id LIMIT 1`,
      [tipo,mes+'-01',lon,lat]);
    return result.rowCount ? Response.json({ recebido:true },{status:201}) :
      Response.json({ erro:'Escolha um local na Grande Manaus.' },{status:422});
  } catch { return Response.json({ erro:'Envio temporariamente indisponível.' },{status:503}); }
}
