# Mapiim

<img src="app/icon.svg" width="80" alt="Símbolo do Mapiim">

Mapa de roubos a transeuntes em Manaus e indicadores de roubos e furtos de celulares na Grande Manaus. O nome combina **mapa** e **japiim**. O símbolo reúne o pássaro e um marcador de localização. A fonte DM Sans é distribuída sob a [SIL Open Font License](public/dm-sans-OFL.txt).

Projeto cívico sem fins lucrativos em português brasileiro. O mapa usa MapLibre e OpenFreeMap com dados OpenStreetMap. A busca de ruas consulta Photon ao enviar a pesquisa. Os dados oficiais e comunitários ficam em camadas distintas.

## Site local com banco Neon

Use Node.js 22.9 ou superior. Na instalação já configurada, inicie apenas o site. A pasta de trabalho precisa conter `.env.local` com a conexão de aplicação e as credenciais de moderação. Os segredos não acompanham o ZIP.

```powershell
npm run db:verify
npm start -- --hostname 127.0.0.1 --port 3031
```

Abra http://127.0.0.1:3031. O servidor consulta o PostgreSQL do Neon pela internet. O primeiro acesso após a suspensão automática pode levar alguns segundos. O plano Launch cobra por uso. Verifique consumo e cobranças no painel do provedor.

### Configurar uma nova instalação

1. Rode `npm ci`. No [Neon](https://console.neon.tech/), crie um projeto exclusivo. Para reproduzir a configuração testada, escolha São Paulo, PostgreSQL 17 e suspensão automática. Confirme o projeto e a ramificação antes de obter as conexões.
2. Crie `.env.admin` com `DATABASE_URL_ADMIN` igual à URL direta do proprietário com `sslmode=verify-full`. Use esse arquivo apenas na máquina que executa migrações, importações e publicações. Rode `npm run db:init` para habilitar PostGIS e importar as fontes públicas. A inicialização não copia relatos de outra instalação.
3. No editor SQL do mesmo banco, crie o papel `celular_app` com LOGIN e uma senha aleatória exclusiva, sem privilégios administrativos. Execute `db/permissoes.sql`. Configure a URL com pool do Neon para esse papel em `DATABASE_URL` dentro de `.env.local`, com senha codificada para URL e `sslmode=verify-full`. Defina `MODERATOR_USERNAME` e `MODERATOR_PASSWORD` (pelo menos 24 caracteres aleatórios). Guarde os arquivos de ambiente em local privado.
4. Rode `npm run db:verify`, `npm run check` e `npm run build`. Use os comandos de inicialização acima. A verificação lê apenas versões, permissões e totais. Em caso de erro de conexão, a API do mapa retorna 503. Não há troca automática para outra base.

### Desenvolvimento opcional sem nuvem

Use uma pasta separada, sem `.env.admin` nem `DATABASE_URL_ADMIN` no ambiente. O banco portátil usa PGlite (PostgreSQL em WebAssembly) com PostGIS. Ele escuta em 127.0.0.1:55432 e grava dados em `.banco-local/`. O socket não autentica conexões e fica restrito ao loopback.

Em um terminal PowerShell:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run db:local
```

Em outro terminal, no mesmo diretório:

```powershell
npm run db:init
npm run build
npm start -- --hostname 127.0.0.1 --port 3031
```

Abra http://127.0.0.1:3031. Edite `.env.local` para definir uma senha aleatória de pelo menos 24 caracteres para `MODERATOR_PASSWORD`. Se alterou o arquivo com o servidor rodando, reinicie o servidor. Entre em `/moderacao` com o usuário e a senha configurados. Sem `DATABASE_URL`, a API exibe apenas os dados oficiais do arquivo de referência e o formulário fica indisponível.

## Mapa por bairro

O [Anuário de Segurança Pública 2026 da SSP-AM, mapa 4, página 60](https://www.ssp.am.gov.br/wp-content/uploads/2026/03/Anuario_do_Amazonas_de_Seguranca_Publica_2026-1.pdf#page=60) agrupa roubos a transeuntes de 2025 em seis faixas. A aplicação mostra uma transcrição preliminar dessa classificação nos 63 bairros da [malha do IBGE, Censo 2022](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_de_setores_censitarios__divisoes_intramunicipais/censo_2022/bairros/shp/UF/AM_bairros_CD2022.zip).

O ponto usado para posicionar o nome do bairro é calculado pelo PostGIS dentro do polígono. Ele não localiza um crime. Sem fluxo de pedestres, horários e dados por logradouro, as faixas não permitem estimar o risco individual. As estatísticas municipais de celulares ficam em Indicadores, separadas de roubos a transeuntes e relatos.

Para reproduzir a transcrição, salve o PDF como `anual.pdf` e o ZIP do IBGE como `am.zip` fora do repositório. Em Python 3.11 ou superior com PyMuPDF 1.27, execute `python scripts/bairros.py caminho/anual.pdf caminho/am.zip`. O script confere os hashes SHA-256, associa a posição das siglas aos polígonos coloridos e aplica uma correspondência manual entre siglas e códigos do IBGE. Uma nova edição exige revisar a página, os intervalos, o dicionário e a associação espacial. Revise o diff de `data/bairros.json` antes de importar. A distribuição esperada em ordem crescente é de 15, 21, 10, 9, 4 e 4 bairros.

No banco existente, rode `npm run db:bairros` para aplicar a segunda migração e importar o arquivo em uma transação. Esse passo já faz parte de `npm run db:init` em bancos novos. Rode `npm run db:verify` para conferir as geometrias válidas, os totais e as permissões.

## Fontes e atualização

- [SSP-AM, junho de 2026](https://www.ssp.am.gov.br/forcas-de-seguranca-registram-em-junho-menor-numero-de-roubos-de-celulares-dos-ultimos-seis-anos/) — 698 ocorrências de roubo em Manaus.
- [SSP-AM, abril de 2026](https://www.ssp.am.gov.br/recuperafone-governo-do-amazonas-recupera-mais-de-8-mil-celulares-no-estado/) — 856 roubos em Manaus.
- [Anuário Brasileiro de Segurança Pública 2026](https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf#page=113) — 1.107,1 aparelhos subtraídos por 100 mil habitantes, indicador combinado municipal de 2025.
- [Malhas simplificadas do IBGE](https://servicodados.ibge.gov.br/api/v3/malhas/estados/13?formato=application/vnd.geo+json&qualidade=intermediaria&intrarregiao=municipio) — recorte dos 13 municípios em `public/municipios.json`. O script `node scripts/geo.cjs` filtra o GeoJSON estadual colocado nesse caminho e acrescenta os nomes. Preserve a atribuição ao reutilizar a malha.
- [Portal de estatísticas da SSP-AM](https://www.ssp.am.gov.br/ssp-dados/) — referência para buscar novas divulgações. O catálogo inicial cobre os recortes listados acima.

Cada entrada em `data/oficial.json` tem identificador estável, município IBGE, tipo, período, unidade, valor, fonte, URL e referência. Revise o documento publicado antes de acrescentar ou corrigir registros. Use `npm run check` e `npm run db:import`. Para um manifesto externo, acrescente seu caminho após `--` em ambos os comandos. O importador é transacional, preserva a data de importação de registros inalterados e rejeita colisões de recorte na base. A importação é incremental. Para corrigir um registro existente, preserve o identificador. O trabalho pode rodar via cron ou agendador do provedor com as variáveis do banco e um manifesto revisado. A atualização acompanha a disponibilidade das fontes. O esquema inicial suporta valores oficiais municipais. Os períodos precisam caber integralmente no filtro. Taxas, contagens e indicadores com períodos diferentes são exibidos individualmente.

## Relatos e publicação

O formulário recebe mês, tipo e uma coordenada arredondada no navegador. O PostGIS valida o município e grava apenas a célula de 1.000 unidades em Web Mercator. A dimensão em metros no terreno varia com a latitude. O banco guarda o mês da ocorrência e o timestamp de recebimento para a fila privada. O formulário dispensa texto, nome, e-mail, IMEI e endereço. Configure o proxy para omitir corpo e credenciais dos logs.

A moderação registra uma decisão por envio. Use a fila para descartar testes ou duplicatas aparentes. Os relatos são autodeclarados. Rode `npm run db:publish` em agendamento após o fechamento de cada mês em Manaus. O comando considera meses encerrados e grava apenas células com pelo menos cinco aprovações no mesmo município, mês e tipo. O primeiro total publicado de cada grupo fica congelado, inclusive após novas aprovações, para limitar inferências por diferença temporal. Uma correção de publicação exige revisão manual e avaliação do efeito sobre versões anteriores. A API pública lê somente os agregados congelados da comunidade.

## Implantar e adaptar

1. Use o banco Neon configurado acima ou outro PostgreSQL com PostGIS, TLS e certificado válido. Mantenha o esquema `celular` fora de APIs públicas de acesso direto aos dados.
2. Configure `DATABASE_URL`, `MODERATOR_USERNAME` e `MODERATOR_PASSWORD` como segredos. Rode `npm run db:init` com credenciais de migração e execute `npm run build` e `npm start` num host Node com HTTPS. Em produção, separe o usuário que roda migrações e os agendamentos do usuário da aplicação. Veja `db/permissoes.sql`.
3. Configure limite de corpo e de frequência no proxy para as rotas de relatos e moderação, especialmente tentativas com credenciais inválidas. O acesso inicial da equipe usa senha compartilhada. Defina responsáveis pela revisão, retenção de registros privados e tratamento de abusos. A busca de ruas consulta Photon diretamente no navegador. Use `NEXT_PUBLIC_PHOTON_URL` no build para configurar uma instância própria com CORS para o domínio do site.
4. Após confirmar os fluxos no novo domínio, divulgue o endereço. Para outra região, substitua a malha, a tabela de nomes do script, as coordenadas iniciais, limites de busca e validação espacial e o manifesto de fontes.

## GitHub e Vercel

O repositório [Enrikenobi/mapiim](https://github.com/Enrikenobi/mapiim) usa a branch `main` para produção. A validação do GitHub Actions executa instalação, conferência do manifesto e build, sem credenciais de banco. Para implantar uma cópia, importe seu repositório como projeto Next.js na Vercel. Configure somente `DATABASE_URL` do papel restrito, `MODERATOR_USERNAME` e `MODERATOR_PASSWORD` como segredos de produção. Reserve a conexão administrativa para migrações fora do site. O arquivo `vercel.json` seleciona São Paulo. Use um banco isolado para previews.

Na Vercel, o sistema limita envios a oito por janela de dez minutos e falhas de autenticação a vinte. A chave é um HMAC temporário por rota e endereço fornecido pela infraestrutura. A tabela de limites não grava IP em claro e remove entradas vencidas na próxima verificação. Em outros provedores configure limites no proxy.

## API

- `GET /api/bairros` retorna as geometrias dos bairros, pontos para rótulos, ano, sigla, índice de faixa, limites das faixas, fonte e data de importação.

- `GET /api/mapa?tipo=roubo&inicio=2026-06-01&fim=2026-06-30` retorna `oficial`, `cells` e `comunidadeAtiva`. Os tipos aceitos são `todos`, `roubo`, `furto` e `combinado`.
- `POST /api/relatos` recebe JSON com `tipo`, `mes` (AAAA-MM), `lon` e `lat`. A resposta confirma apenas recebimento.
- `GET /api/moderacao` lista pendências e aceita o parâmetro `apos` para paginação. `PATCH /api/moderacao` recebe id como texto e estado `aprovado` ou `rejeitado`. Ambas exigem credenciais HTTP Basic e devem ser usadas por HTTPS fora do ambiente local.

Código sob licença MIT. Dados e cartografia conservam as atribuições de origem.
