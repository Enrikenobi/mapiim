import {db} from '../../../lib/db';
export const dynamic='force-dynamic';
export async function GET(){
  try {
    if(!db) throw Error();
    const {rows}=await db.query(`SELECT b.id,nome,sigla,faixa,ano,fonte,importado,
      ST_AsGeoJSON(ST_PointOnSurface(geom),6)::json->'coordinates' AS centro,
      ST_AsGeoJSON(geom,7)::json AS geom FROM celular.bairros b JOIN celular.transeunte t ON b.id=t.bairro
      WHERE ano=2025 ORDER BY b.id`);
    if(rows.length!==63) throw Error();
    return Response.json({bairros:rows,leitura:'preliminar',tipo:'roubo a transeunte',faixas:[[9,62],[63,140],[141,271],[272,445],[446,643],[644,1119]]},
      {headers:{'Cache-Control':'public, max-age=300, s-maxage=3600, stale-while-revalidate=3600'}});
  } catch {return Response.json({erro:'Dados de bairros temporariamente indisponíveis.'},{status:503});}
}
