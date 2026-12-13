<p align="center">
  <a href="https://mapiim.vercel.app/"><img src="app/icon.svg" width="76" alt="Símbolo do Mapiim"></a>
</p>

<h1 align="center">Mapiim</h1>

<p align="center">
  Mapa colaborativo de ocorrências na Grande Manaus<br>
  <strong><a href="https://mapiim.vercel.app/mapa">Abrir o mapa</a></strong> ·
  <a href="docs/operacao.md">Guia de operação</a> ·
  <a href="https://github.com/Enrikenobi/mapiim/issues">Sugerir uma melhoria</a>
</p>

<p align="center">
  <a href="https://github.com/Enrikenobi/mapiim/actions/workflows/validar.yml"><img src="https://github.com/Enrikenobi/mapiim/actions/workflows/validar.yml/badge.svg?branch=main" alt="Validação da versão principal"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-00695d" alt="Licença MIT"></a>
</p>

O **Mapiim** é um projeto cívico, aberto e sem fins lucrativos. Você pode comparar os registros de roubo a transeunte nos **63 bairros de Manaus**, consultar indicadores municipais sobre celulares e enviar relatos para moderação. O nome combina *mapa* e *japiim*, o pássaro que inspira o símbolo do projeto.

<p align="center">
  <a href="docs/mapa-desktop.png"><img src="docs/mapa-desktop.png" width="74%" alt="Mapa no computador com busca, painel lateral e seis faixas de ocorrências"></a>
  <a href="docs/mapa-celular.png"><img src="docs/mapa-celular.png" width="22%" alt="Mapa no celular com legenda e navegação inferior"></a>
</p>

## Como consultar

A [página inicial](https://mapiim.vercel.app/) explica o projeto e as fontes. A metodologia completa fica em [Sobre os dados](https://mapiim.vercel.app/sobre). O mapa aceita links diretos: `/mapa?bairro=1302603001` abre um bairro, `/mapa?faixa=5` filtra uma faixa e `/mapa?busca=centro` preenche a busca.

| Página | O que você pode fazer |
| --- | --- |
| **[Mapa](https://mapiim.vercel.app/mapa)** | Busque um bairro pelo nome ou toque na área colorida. Selecione uma faixa na legenda para ver os bairros com volumes semelhantes. |
| **[Dados](https://mapiim.vercel.app/dados)** | Compare quantos bairros aparecem em cada faixa. Consulte também roubos e furtos de celulares por município, tipo e período, quando houver dados. |
| **[Comunidade](https://mapiim.vercel.app/comunidade)** | Consulte relatos agrupados ou informe o tipo de ocorrência, o mês e uma localização aproximada. Os relatos ficam separados das estatísticas oficiais. |

> [!IMPORTANT]
> **A cor representa o bairro inteiro.** A busca de uma rua ajuda a localizá-la no mapa. Os dados disponíveis não permitem contar assaltos naquela rua nem estimar o risco de passar por ela. A ausência de dados também não significa que houve zero ocorrências.

## Como ler as cores

O [mapa 4 do Anuário de Segurança Pública 2026 da SSP-AM, página 60](https://www.ssp.am.gov.br/wp-content/uploads/2026/03/Anuario_do_Amazonas_de_Seguranca_Publica_2026-1.pdf#page=60) agrupa os **roubos a transeuntes registrados em 2025**. O Mapiim associa as cores e siglas do documento aos [limites dos bairros do IBGE, Censo 2022](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_de_setores_censitarios__divisoes_intramunicipais/censo_2022/bairros/shp/UF/AM_bairros_CD2022.zip). Essa transcrição é **preliminar**.

| Registros em cada bairro | 9–62 | 63–140 | 141–271 | 272–445 | 446–643 | 644–1.119 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Quantidade de bairros | 15 | 21 | 10 | 9 | 4 | 4 |

Por exemplo, **Centro, Cidade Nova, Jorge Teixeira e Novo Aleixo** aparecem na faixa de 644 a 1.119 registros cada. A fonte não informa a contagem exata de cada um, por isso não é possível ordená-los dentro dessa faixa.

### Indicadores de celulares

A malha cobre [13 municípios da Grande Manaus](public/municipios.json). Os três indicadores disponíveis no [catálogo municipal](data/oficial.json) são de **Manaus**.

| Período | Indicador | Fonte |
| --- | --- | --- |
| Abril de 2026 | 856 roubos de celular | [SSP-AM](https://www.ssp.am.gov.br/recuperafone-governo-do-amazonas-recupera-mais-de-8-mil-celulares-no-estado/) |
| Junho de 2026 | 698 roubos de celular | [SSP-AM / Ciesp](https://www.ssp.am.gov.br/forcas-de-seguranca-registram-em-junho-menor-numero-de-roubos-de-celulares-dos-ultimos-seis-anos/) |
| Ano de 2025 | 1.107,1 aparelhos roubados ou furtados por 100 mil habitantes | [Fórum Brasileiro de Segurança Pública, p. 113](https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf#page=113) |

A taxa anual combina roubo e furto. As contagens mensais abrangem apenas roubos. A atualização depende de novas divulgações e da revisão das fontes.

## Relatos e privacidade

O formulário dispensa nome, telefone, IMEI, endereço e texto livre. O navegador arredonda a localização e o banco armazena a célula geográfica. A equipe revisa cada envio em uma fila privada.

Após o encerramento do mês, a [rotina de publicação](db/publish.sql) divulga apenas grupos com **pelo menos cinco relatos aprovados** na mesma célula, município, mês e tipo de ocorrência. O primeiro total publicado fica congelado. Os relatos não substituem o boletim de ocorrência.

## Para quem desenvolve

O site usa **Next.js e TypeScript**. O **MapLibre GL JS** exibe a cartografia do [OpenFreeMap](https://openfreemap.org/) com dados do [OpenStreetMap](https://www.openstreetmap.org/copyright). O navegador consulta o Photon quando a pessoa busca uma rua ou lugar. A API usa **PostgreSQL e PostGIS** no Neon. A Vercel publica a versão da branch `main`.

### Executar em uma cópia nova

Com Git, Node.js 22 atualizado e npm, clone o repositório e valide os arquivos públicos.

```sh
git clone https://github.com/Enrikenobi/mapiim.git
cd mapiim
npm ci
npm run check
```

Para ver todas as camadas, configure **seu próprio banco** seguindo o [guia de operação](docs/operacao.md). Ele cobre Neon e a opção local com PGlite, sem Docker. Depois de inicializar o banco, execute os comandos abaixo e abra [o site local](http://127.0.0.1:3031/).

```sh
npm run db:verify
npm run build
npm start -- --hostname 127.0.0.1 --port 3031
```

### Lint e testes

```bash
npm run lint        # oxlint: React, Next.js, acessibilidade e imports
npm run typecheck   # TypeScript
npm test            # Vitest: bairros, vizinhanças, faixas, filtros da URL e rotas da API sem banco
npm run build && npm run test:e2e   # Playwright em tela de celular, contra o build e sem banco
```

O CI roda tudo isso em cada push e pull request. Na primeira vez, instale o navegador com `npx playwright install chromium`.

Use `npm run dev` durante o desenvolvimento. Mantenha as credenciais fora do Git. A aplicação usa uma conta restrita e as migrações usam uma conexão administrativa separada.

### Consultar a API pública

| Exemplo | Retorno |
| --- | --- |
| [Bairros e faixas de 2025](https://mapiim.vercel.app/api/bairros) | Geometrias, intervalos, siglas, fonte e data de importação. O campo `faixa` é o índice em `faixas`, começando em zero. |
| [Roubos de celular em junho de 2026](https://mapiim.vercel.app/api/mapa?tipo=roubo&inicio=2026-06-01&fim=2026-06-30) | Indicadores em `oficial` e grupos comunitários publicados em `cells`. O filtro inclui apenas períodos completos. |

O [guia técnico](docs/operacao.md) detalha as rotas, a [extração das faixas](scripts/bairros.py), as migrações, a moderação e a implantação na Vercel.

## Como contribuir

- Para corrigir um dado, [abra uma issue](https://github.com/Enrikenobi/mapiim/issues/new) com o bairro ou município, o período, a página e o link da fonte pública. Não envie dados pessoais nem locais exatos de vítimas.
- Para mudar o código, crie uma branch no seu fork, execute `npm run lint`, `npm test`, `npm run check` e `npm run build` e envie um pull request. Em mudanças visuais, inclua capturas de computador e celular.
- O [GitHub Actions](.github/workflows/validar.yml) valida os arquivos e a compilação. A importação de dados e a publicação de relatos são operações separadas.

## Licença

O código usa a [licença MIT](LICENSE). A fonte DM Sans segue a [SIL Open Font License](public/dm-sans-OFL.txt). Ao reutilizar dados e cartografia, preserve as atribuições e consulte as condições de cada fonte.
