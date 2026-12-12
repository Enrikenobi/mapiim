import {createHmac} from 'node:crypto';
import {db} from './db';

// Na Vercel, use o endereço definido pela borda. A chave troca a cada janela.
export async function limite(req: Request,rota:'relatos'|'moderacao'){
  if(!db || !process.env.VERCEL)return;
  const secret=process.env.MODERATOR_PASSWORD;
  if(!secret)return Response.json({erro:'Serviço indisponível.'},{status:503});
  const ip=req.headers.get('x-real-ip')||'indefinido';
  const janela=Math.floor(Date.now()/600000);
  const chave=createHmac('sha256',secret).update([janela,rota,ip].join('|')).digest('hex');
  try {
    const r=await db.query(`WITH limpeza AS (DELETE FROM celular.limites WHERE fim<now())
      INSERT INTO celular.limites AS l VALUES ($1,now()+interval '10 min',1)
      ON CONFLICT(chave) DO UPDATE SET usos=l.usos+1 WHERE l.usos<$2 RETURNING usos`,
      [chave,rota==='relatos'?8:20]);
    if(!r.rowCount)return Response.json({erro:'Muitas tentativas. Tente em dez minutos.'},
     {status:429,headers:{'Retry-After':'600'}});
  }catch{return Response.json({erro:'Serviço temporariamente indisponível.'},{status:503});}
}
