import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { limite } from '../../../lib/limites';
import { db } from '../../../lib/db';

const headers = {'Cache-Control':'no-store'};
async function guard(request: Request) {
  const password = process.env.MODERATOR_PASSWORD;
  if (!db || !password || password.length < 24) return new Response(null,{status:503,headers});
  const credentials = (process.env.MODERATOR_USERNAME || 'moderador') + ':' + password;
  const expected = 'Basic ' + Buffer.from(credentials).toString('base64');
  const hash = (value: string) => createHash('sha256').update(value).digest();
  if (!timingSafeEqual(hash(request.headers.get('authorization') ?? ''),hash(expected))) {
    const bloqueio=await limite(request,'moderacao');
    if(bloqueio)return bloqueio;
    return new Response(null,{status:401,headers});
  }
}
export async function GET(request: Request) {
  const denied = await guard(request);
  if (denied) return denied;
  const after = z.string().regex(/^\d{1,18}$/).safeParse(new URL(request.url).searchParams.get('apos') ?? '0');
  if (!after.success) return new Response(null,{status:400,headers});
  const {rows} = await db!.query(`SELECT r.id,m.nome,r.tipo,r.mes::text,r.gx,r.gy,r.criado
    FROM celular.relatos r JOIN celular.municipios m ON m.id=r.municipio
    WHERE r.estado='pendente' AND r.id > $1 ORDER BY r.id LIMIT 100`, [after.data]);
  return Response.json(rows,{headers});
}
export async function PATCH(request: Request) {
  const denied = await guard(request);
  if (denied) return denied;
  if (request.headers.get('content-type') !== 'application/json') return new Response(null,{status:415,headers});
  const decision = z.object({ id:z.string().regex(/^\d{1,18}$/), estado:z.enum(['aprovado','rejeitado']) })
    .safeParse(await request.json().catch(()=>null));
  if (!decision.success) return new Response(null,{status:400,headers});
  const {id,estado} = decision.data;
  const result = await db!.query(`UPDATE celular.relatos SET estado=$2,decidido=now()
    WHERE id=$1 AND estado='pendente'`,[id,estado]);
  return new Response(null,{status:result.rowCount ? 204 : 409,headers});
}
