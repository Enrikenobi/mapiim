CREATE EXTENSION IF NOT EXISTS postgis;
CREATE SCHEMA IF NOT EXISTS celular;
REVOKE ALL ON SCHEMA celular FROM PUBLIC;
CREATE TABLE IF NOT EXISTS celular.municipios (
  id text PRIMARY KEY, nome text NOT NULL, geom geometry(MultiPolygon,4326) NOT NULL
);
CREATE INDEX IF NOT EXISTS municipios_geom ON celular.municipios USING gist(geom);
CREATE TABLE IF NOT EXISTS celular.oficial (
  id text PRIMARY KEY, municipio text NOT NULL REFERENCES celular.municipios,
  tipo text NOT NULL CHECK(tipo IN ('roubo','furto','combinado')),
  inicio date NOT NULL, fim date NOT NULL CHECK(fim >= inicio),
  unidade text NOT NULL CHECK(unidade IN ('ocorrencias','taxa')),
  valor numeric NOT NULL CHECK(valor >= 0),
  fonte text NOT NULL, url text NOT NULL, referencia text NOT NULL,
  importado timestamptz NOT NULL DEFAULT now(),
  UNIQUE(municipio,tipo,inicio,fim,unidade)
);
CREATE TABLE IF NOT EXISTS celular.relatos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  municipio text NOT NULL REFERENCES celular.municipios,
  tipo text NOT NULL CHECK(tipo IN ('roubo','furto')),
  mes date NOT NULL CHECK(extract(day FROM mes) = 1),
  gx integer NOT NULL, gy integer NOT NULL,
  criado timestamptz NOT NULL DEFAULT now(),
  estado text NOT NULL DEFAULT 'pendente' CHECK(estado IN ('pendente','aprovado','rejeitado')),
  decidido timestamptz
);
CREATE INDEX IF NOT EXISTS relatos_estado ON celular.relatos(estado,mes);
CREATE TABLE IF NOT EXISTS celular.publicado (
  municipio text NOT NULL REFERENCES celular.municipios,
  tipo text NOT NULL CHECK(tipo IN ('roubo','furto')),
  mes date NOT NULL CHECK(extract(day FROM mes) = 1),
  gx integer NOT NULL, gy integer NOT NULL,
  total integer NOT NULL CHECK(total >= 5),
  PRIMARY KEY(municipio,tipo,mes,gx,gy)
);
