INSERT INTO celular.publicado(municipio,tipo,mes,gx,gy,total)
SELECT municipio,tipo,mes,gx,gy,count(*) FROM celular.relatos
WHERE estado='aprovado' AND mes + interval '1 month' <= date_trunc('month', now() AT TIME ZONE 'America/Manaus')
GROUP BY municipio,tipo,mes,gx,gy HAVING count(*)>=5
ON CONFLICT DO NOTHING;
