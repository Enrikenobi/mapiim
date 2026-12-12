import pg from 'pg';
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw Error('Configure DATABASE_URL para testar a conexão da aplicação.');
const url = new URL(connectionString);
const neon = url.hostname.endsWith('.neon.tech');
if (neon && url.searchParams.get('sslmode') !== 'verify-full') throw Error('Use sslmode=verify-full.');
const db = new pg.Client({connectionString, connectionTimeoutMillis: 20000, enableChannelBinding:true});
try {
  await db.connect();
  const {rows:[row]} = await db.query(`
    SELECT current_setting('server_version') AS postgres, postgis_lib_version() AS postgis,
      current_user = 'celular_app' AS papel_aplicacao,
      (SELECT count(*) FROM celular.municipios) AS municipios,
      (SELECT count(*) FROM celular.bairros b JOIN celular.transeunte t ON t.bairro=b.id
        WHERE ano=2025 AND ST_IsValid(geom)) AS bairros_2025,
      (SELECT count(*) FROM celular.oficial) AS indicadores,
      (SELECT count(*) FROM celular.relatos) AS relatos,
      (SELECT count(*) FROM celular.publicado) AS agregados,
      has_column_privilege('celular.relatos','tipo','INSERT') AND
      has_column_privilege('celular.relatos','estado','UPDATE') AS pode_moderar,
      has_table_privilege('celular.oficial','INSERT,UPDATE,DELETE,TRUNCATE') OR
      has_table_privilege('celular.publicado','INSERT,UPDATE,DELETE,TRUNCATE') AS pode_alterar_indicadores`);
  const tls = db.connection.stream.authorized === true;
  console.log({neon, tls, ...row});
  if (neon && (!tls || !row.papel_aplicacao || !row.pode_moderar || row.pode_alterar_indicadores))
    throw Error('permissions');
} catch (err) {
  console.error('Falha na verificação do banco. Revise conexão, TLS e permissões.', err.code || '');
  process.exitCode = 1;
} finally {
  await db.end();
}
