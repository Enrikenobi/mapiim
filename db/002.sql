CREATE TABLE IF NOT EXISTS celular.bairros (
  id text PRIMARY KEY CHECK(id ~ '^1302603[0-9]{3}$'),
  nome text NOT NULL, sigla text UNIQUE NOT NULL,
  geom geometry(MultiPolygon,4326) NOT NULL CHECK(ST_IsValid(geom) AND NOT ST_IsEmpty(geom))
);
CREATE INDEX IF NOT EXISTS bairros_geom ON celular.bairros USING gist(geom);
CREATE TABLE IF NOT EXISTS celular.transeunte (
  bairro text REFERENCES celular.bairros, ano smallint NOT NULL,
  faixa smallint NOT NULL CHECK(faixa BETWEEN 0 AND 5),
  fonte text NOT NULL, importado timestamptz DEFAULT now() NOT NULL,
  PRIMARY KEY(bairro,ano)
);
CREATE TABLE IF NOT EXISTS celular.limites (
  chave text PRIMARY KEY, fim timestamptz NOT NULL, usos integer NOT NULL
);
CREATE INDEX IF NOT EXISTS limites_fim ON celular.limites(fim);
DO $$ BEGIN
  IF EXISTS(SELECT FROM pg_roles WHERE rolname='celular_app') THEN
    GRANT SELECT ON celular.bairros,celular.transeunte TO celular_app;
    GRANT SELECT,INSERT,UPDATE,DELETE ON celular.limites TO celular_app;
  END IF;
END $$;
