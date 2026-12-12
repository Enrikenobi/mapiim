-- Execute com o proprietário do esquema após criar o papel de login celular_app.
GRANT USAGE ON SCHEMA celular TO celular_app;
GRANT SELECT ON celular.municipios, celular.oficial, celular.publicado TO celular_app;
GRANT SELECT ON celular.relatos TO celular_app;
GRANT INSERT (municipio,tipo,mes,gx,gy), UPDATE (estado,decidido) ON celular.relatos TO celular_app;
GRANT USAGE ON SEQUENCE celular.relatos_id_seq TO celular_app;
GRANT SELECT ON celular.bairros,celular.transeunte TO celular_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON celular.limites TO celular_app;
