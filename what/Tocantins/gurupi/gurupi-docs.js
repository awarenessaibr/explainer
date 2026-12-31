/* Painel de documentos de Gurupi (opens from the right), adapted from law-society-docs.js.
   Carregue na página de Gurupi:  <script src="gurupi-docs.js"><\/script>
   PDFs are used where they already are (los_bronces_dossier/...). Reading copies live in docs/md
   (each .md has a .md.js twin so the text view also works when the page is opened as a file).
   Paths are relative to the page. To change the root:  window.LB_DOCS_BASE = '/path/'  before this script.
   Adds: a live cue on the alça Documentos when the current part of the story cites a document, and a
   "Document trail" in the empty space under the text column. Data: DOCS, REFS (beat.scene) and QA_REFS. */
(() => {
  if (window.EXPLAINER_CONFIG && window.EXPLAINER_CONFIG.panels && window.EXPLAINER_CONFIG.panels.docs === false) return;
  if (document.getElementById('lbd-tab')) return;

  // s: official = government, regulator or Diario Oficial; court; press; ngo = claimant groups; study
  const DOCS = [
 {
  "id": "investigacao",
  "t": "Investigação cidadã: administração de Gurupi, 2020–2026",
  "short": "Investigação cidadã",
  "g": "Pesquisa",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Leandro Disconzi, pesquisa cidadã",
  "d": "Documento principal: cinco fases, o vídeo de 2027, as inconsistências e o pedido LAI.",
  "md": "docs/md/investigacao-cidada.md"
 },
 {
  "id": "pedido-lai",
  "t": "Pedido LAI à Prefeitura e à Câmara de Gurupi",
  "short": "Pedido LAI",
  "g": "Pedido LAI",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Modelo da pesquisa cidadã",
  "d": "O que se pede, com prazo de 20 dias prorrogável por mais 10.",
  "md": "docs/md/pedido-lai.md"
 },
 {
  "id": "analise-trevo",
  "t": "Análise das 133 menções ao Trevo da Praia",
  "short": "Análise do Trevo",
  "g": "Pesquisa",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Pesquisa cidadã",
  "d": "Cada menção lida dentro do ato. Nenhuma é doação de lote a pessoa física.",
  "md": "docs/md/analise-trevo-da-praia.md"
 },
 {
  "id": "comparativo",
  "t": "Comparativo dos números das entregas de títulos",
  "short": "Comparativo de números",
  "g": "Pesquisa",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Pesquisa cidadã",
  "d": "Citações literais das 17 matérias e as divergências.",
  "md": "docs/md/comparativo-numeros.md"
 },
 {
  "id": "revisao-site",
  "t": "Revisão dos 50 documentos do site da Prefeitura",
  "short": "Revisão do site",
  "g": "Pesquisa",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Pesquisa cidadã",
  "d": "Nenhum dos 50 arquivos trouxe a lista de beneficiários do Trevo da Praia.",
  "md": "docs/md/revisao-site-prefeitura.md"
 },
 {
  "id": "transcricao",
  "t": "Transcrição do vídeo da prefeita sobre 2027",
  "short": "Transcrição do vídeo",
  "g": "Vídeo",
  "s": "official",
  "date": "fim de 2026",
  "dl": "fim de 2026",
  "issuer": "Prefeita Josi Nunes",
  "d": "Transcrição com marcas de tempo. Facebook: https://www.facebook.com/share/v/19g3H34WXN/",
  "md": "docs/md/video-prefeita-2027.md"
 },
 {
  "id": "tabela-casos",
  "t": "Tabela inicial dos 17 casos",
  "short": "17 casos",
  "g": "Pesquisa",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Pesquisa cidadã",
  "d": "Os 17 casos da Fase 1 e a referência oficial de cada um.",
  "md": "docs/md/tabela-casos.md"
 },
 {
  "id": "matches",
  "t": "Cruzamento dos 17 casos com o Diário Oficial",
  "short": "Cruzamento do Diário",
  "g": "Pesquisa",
  "s": "study",
  "date": "31 dez 2026",
  "dl": "31 dez 2026",
  "issuer": "Pesquisa cidadã",
  "d": "91 ocorrências em 86 edições, para 7 dos 17 casos. Os PDFs seguem diario-oficial/<ano>/<arquivo>.",
  "md": "docs/md/matches-diario.md"
 },
 {
  "id": "n-2024-12-10_prefeitura-gurupi-secom_famil",
  "t": "Famílias do Distrito Trevo da Praia recebem títulos de regularização fundiária nesta quinta-feira, 12",
  "short": "2024-12-10_prefeitura-gurupi-secom_familia",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2024-12-10",
  "dl": "2024-12-10",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gurupi.to.gov.br/2024/12/familias-do-distrito-trevo-da-praia-recebem-titulos-de-regularizacao-fundiaria-nesta-quinta-feira-12/",
  "md": "docs/md/2024-12-10_prefeitura-gurupi-secom_familias-distrito-trevo-da-praia-recebem-titulos.md"
 },
 {
  "id": "n-2024-12-10_surgiu_familias-distrito-trev",
  "t": "Famílias do Distrito Trevo da Praia recebem títulos de regularização fundiária",
  "short": "2024-12-10_surgiu_familias-distrito-trevo-",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2024-12-10",
  "dl": "2024-12-10",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://surgiu.com.br/2024/12/10/familias-do-distrito-trevo-da-praia-recebem-titulos-de-regularizacao-fundiaria/",
  "md": "docs/md/2024-12-10_surgiu_familias-distrito-trevo-da-praia-recebem-titulos.md"
 },
 {
  "id": "n-2024-12-12_prefeitura-gurupi-secom_apos-",
  "t": "Após quase 50 anos de espera, moradores do Trevo da Praia comemoram a entrega de escrituras de imóveis",
  "short": "2024-12-12_prefeitura-gurupi-secom_apos-qu",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2024-12-12",
  "dl": "2024-12-12",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gurupi.to.gov.br/2024/12/apos-quase-50-anos-de-espera-moradores-do-trevo-da-praia-comemoram-a-entrega-de-escrituras-de-imoveis/",
  "md": "docs/md/2024-12-12_prefeitura-gurupi-secom_apos-quase-50-anos-entrega-escrituras.md"
 },
 {
  "id": "n-2024-12-13_gazeta-do-cerrado_apos-quase-",
  "t": "Gurupi: Após quase 50 anos de espera, moradores do Trevo da Praia comemoram a entrega das escrituras de imóveis",
  "short": "2024-12-13_gazeta-do-cerrado_apos-quase-50",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2024-12-13",
  "dl": "2024-12-13",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gazetadocerrado.com.br/politica/gurupi-apos-quase-50-anos-de-espera-moradores-do-trevo-da-praia-comemoram-a-entrega-das-escrituras-de-imoveis/",
  "md": "docs/md/2024-12-13_gazeta-do-cerrado_apos-quase-50-anos-entrega-escrituras.md"
 },
 {
  "id": "n-2024-12-13_surgiu_apos-quase-50-anos-ent",
  "t": "Após quase 50 anos de espera, moradores do Trevo da Praia comemoram a entrega de escrituras de imóveis",
  "short": "2024-12-13_surgiu_apos-quase-50-anos-entre",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2024-12-13",
  "dl": "2024-12-13",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://surgiu.com.br/2024/12/13/apos-quase-50-anos-de-espera-moradores-do-trevo-da-praia-comemoram-a-entrega-de-escrituras-de-imoveis/",
  "md": "docs/md/2024-12-13_surgiu_apos-quase-50-anos-entrega-escrituras.md"
 },
 {
  "id": "n-2024-12-13_tjto_regularizacao-fundiaria-",
  "t": "Regularização Fundiária leva cidadania a moradores de Gurupi, São Valério e Ponte Alta com a entrega de 391 títulos de propriedade",
  "short": "2024-12-13_tjto_regularizacao-fundiaria-39",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2024-12-13",
  "dl": "2024-12-13",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://www.tjto.jus.br/comunicacao/noticias/regularizacao-fundiaria-leva-cidadania-a-moradores-de-gurupi-sao-valerio-e-ponte-alta-com-a-entrega-de-391-titulos-de-propriedade",
  "md": "docs/md/2024-12-13_tjto_regularizacao-fundiaria-391-titulos-gurupi-sao-valerio-ponte-alta.md"
 },
 {
  "id": "n-2025-07-14_prefeitura-gurupi-secom_ultim",
  "t": "Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial",
  "short": "2025-07-14_prefeitura-gurupi-secom_ultima-",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-07-14",
  "dl": "2025-07-14",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gurupi.to.gov.br/2025/07/gurupi-avanca-na-regularizacao-fundiaria-com-ultima-etapa-para-a-entrega-de-mais-87-titulos-no-trevo-da-praia-e-inicio-do-processo-no-cidade-industrial/",
  "md": "docs/md/2025-07-14_prefeitura-gurupi-secom_ultima-etapa-mais-87-titulos-trevo-da-praia.md"
 },
 {
  "id": "n-2025-07-14_surgiu_ultima-etapa-mais-87-t",
  "t": "Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial",
  "short": "2025-07-14_surgiu_ultima-etapa-mais-87-tit",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-07-14",
  "dl": "2025-07-14",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://surgiu.com.br/2025/07/14/gurupi-avanca-na-regularizacao-fundiaria-com-ultima-etapa-para-a-entrega-de-mais-87-titulos-no-trevo-da-praia-e-inicio-do-processo-no-cidade-industrial/",
  "md": "docs/md/2025-07-14_surgiu_ultima-etapa-mais-87-titulos-trevo-da-praia.md"
 },
 {
  "id": "n-2025-07-15_cleber-toledo_mais-87-imoveis",
  "t": "Gurupi avança na regularização fundiária com mais 87 imóveis do Povoado Trevo da Praia e dá início ao processo do loteamento Cidade Industrial",
  "short": "2025-07-15_cleber-toledo_mais-87-imoveis-t",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-07-15",
  "dl": "2025-07-15",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://clebertoledo.com.br/tocantins/gurupi-avanca-na-regularizacao-fundiaria-com-mais-87-imoveis-do-povoado-trevo-da-praia-e-da-inicio-ao-processo-do-loteamento-cidade-industrial/",
  "md": "docs/md/2025-07-15_cleber-toledo_mais-87-imoveis-trevo-da-praia.md"
 },
 {
  "id": "n-2025-08-26_conexao-tocantins_mais-91-fam",
  "t": "Mais 91 famílias do Trevo da Praia recebem escrituras em Gurupi",
  "short": "2025-08-26_conexao-tocantins_mais-91-famil",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-08-26",
  "dl": "2025-08-26",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://www.conexaoto.com.br/2025/08/26/mais-91-familias-do-trevo-da-praia-recebem-escrituras-em-gurupi",
  "md": "docs/md/2025-08-26_conexao-tocantins_mais-91-familias-trevo-da-praia.md"
 },
 {
  "id": "n-2025-08-26_portal-lj_mais-91-familias-tr",
  "t": "Regularização Fundiária avança em Gurupi: mais 91 famílias do Trevo da Praia recebem escrituras nesta terça-feira, 26",
  "short": "2025-08-26_portal-lj_mais-91-familias-trev",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-08-26",
  "dl": "2025-08-26",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://lealjunior.com.br/regularizacao-fundiaria-avanca-em-gurupi-mais-91-familias-do-trevo-da-praia-recebem-escrituras-nesta-terca-feira-26/",
  "md": "docs/md/2025-08-26_portal-lj_mais-91-familias-trevo-da-praia.md"
 },
 {
  "id": "n-2025-08-26_prefeitura-gurupi-secom_mais-",
  "t": "Regularização Fundiária avança em Gurupi: mais 91 famílias do Trevo da Praia recebem escrituras nesta terça-feira, 26",
  "short": "2025-08-26_prefeitura-gurupi-secom_mais-91",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-08-26",
  "dl": "2025-08-26",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gurupi.to.gov.br/2025/08/regularizacao-fundiaria-avanca-em-gurupi-mais-91-familias-do-trevo-da-praia-recebem-escrituras-nesta-terca-feira-26/",
  "md": "docs/md/2025-08-26_prefeitura-gurupi-secom_mais-91-familias-trevo-da-praia.md"
 },
 {
  "id": "n-2025-08-27_prefeitura-gurupi-secom_mais-",
  "t": "Prefeitura de Gurupi entrega escrituras de imóveis no povoado Trevo da Praia e garante segurança jurídica para mais 86 famílias após décadas de espera",
  "short": "2025-08-27_prefeitura-gurupi-secom_mais-86",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-08-27",
  "dl": "2025-08-27",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gurupi.to.gov.br/2025/08/prefeitura-de-gurupi-entrega-escrituras-de-imoveis-no-povoado-trevo-da-praia-e-garante-seguranca-juridica-para-mais-86-familias-apos-decadas-de-espera/",
  "md": "docs/md/2025-08-27_prefeitura-gurupi-secom_mais-86-familias-trevo-da-praia.md"
 },
 {
  "id": "n-2025-08-27_surgiu_mais-86-familias-trevo",
  "t": "Prefeitura de Gurupi entrega escrituras de imóveis no povoado Trevo da Praia e garante segurança jurídica para mais 86 famílias após décadas de espera",
  "short": "2025-08-27_surgiu_mais-86-familias-trevo-d",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2025-08-27",
  "dl": "2025-08-27",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://surgiu.com.br/2025/08/27/prefeitura-de-gurupi-entrega-escrituras-de-imoveis-no-povoado-trevo-da-praia-e-garante-seguranca-juridica-para-mais-86-familias-apos-decadas-de-espera/",
  "md": "docs/md/2025-08-27_surgiu_mais-86-familias-trevo-da-praia.md"
 },
 {
  "id": "n-2026-03-19_prefeitura-gurupi-secom_3a-et",
  "t": "Prefeitura de Gurupi realiza 3ª etapa de entrega de escrituras às famílias do Trevo da Praia",
  "short": "2026-03-19_prefeitura-gurupi-secom_3a-etap",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2026-03-19",
  "dl": "2026-03-19",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://gurupi.to.gov.br/2026/03/prefeitura-de-gurupi-realiza-3a-etapa-de-entrega-de-escrituras-as-familias-do-trevo-da-praia/",
  "md": "docs/md/2026-03-19_prefeitura-gurupi-secom_3a-etapa-entrega-escrituras-trevo-da-praia.md"
 },
 {
  "id": "n-2026-03-19_surgiu_3a-etapa-entrega-escri",
  "t": "Prefeitura de Gurupi realiza 3ª etapa de entrega de escrituras às famílias do Trevo da Praia",
  "short": "2026-03-19_surgiu_3a-etapa-entrega-escritu",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2026-03-19",
  "dl": "2026-03-19",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://surgiu.com.br/2026/03/19/prefeitura-de-gurupi-realiza-3a-etapa-de-entrega-de-escrituras-as-familias-do-trevo-da-praia/",
  "md": "docs/md/2026-03-19_surgiu_3a-etapa-entrega-escrituras-trevo-da-praia.md"
 },
 {
  "id": "n-2026-03-23_tjto_semana-solo-seguro-titul",
  "t": "Semana Solo Seguro: CGJUS entrega títulos de propriedade e garante segurança jurídica a famílias de Gurupi e Paraíso",
  "short": "2026-03-23_tjto_semana-solo-seguro-titulos",
  "g": "Notícias das escrituras",
  "s": "press",
  "date": "2026-03-23",
  "dl": "2026-03-23",
  "issuer": "Imprensa / Secom / TJTO",
  "d": "Texto salvo da matéria. https://www.tjto.jus.br/comunicacao/noticias/semana-solo-seguro-cgjus-entrega-titulos-de-propriedade-e-garante-seguranca-juridica-a-familias-de-gurupi-e-paraiso",
  "md": "docs/md/2026-03-23_tjto_semana-solo-seguro-titulos-gurupi-paraiso.md"
 },
 {
  "id": "do-603",
  "t": "Diário Oficial nº 603, 10/10/2022: abertura da REURB-S",
  "short": "Edição 603 · REURB",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2022-10-10",
  "dl": "2022-10-10",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 603.",
  "md": "docs/md/do-603.md",
  "pdf": "diario-oficial/2022/2022-10-10-EN-603-v2.pdf"
 },
 {
  "id": "do-1113",
  "t": "Diário Oficial nº 1113, 23/10/2024: editais da REURB",
  "short": "Edição 1113 · editais",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2024-10-23",
  "dl": "2024-10-23",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1113.",
  "md": "docs/md/do-1113.md",
  "pdf": "diario-oficial/2024/2024-10-23-EN-1113-v2.pdf"
 },
 {
  "id": "do-1132",
  "t": "Diário Oficial nº 1132, 25/11/2024: conclusão da REURB",
  "short": "Edição 1132 · conclusão",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2024-11-25",
  "dl": "2024-11-25",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1132.",
  "md": "docs/md/do-1132.md"
 },
 {
  "id": "do-1369",
  "t": "Diário Oficial nº 1369, 19/11/2025: desmembramento do lote 13",
  "short": "Edição 1369 · lote 13",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2025-11-19",
  "dl": "2025-11-19",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1369.",
  "md": "docs/md/do-1369.md",
  "pdf": "diario-oficial/2025/2025-11-19-EN-1369.pdf"
 },
 {
  "id": "do-1497",
  "t": "Diário Oficial nº 1497, 08/06/2026: republicação do lote 13",
  "short": "Edição 1497 · republicação",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2026-06-08",
  "dl": "2026-06-08",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1497.",
  "md": "docs/md/do-1497.md",
  "pdf": "diario-oficial/2026/2026-06-08-EN-1497.pdf"
 },
 {
  "id": "do-1478",
  "t": "Diário Oficial nº 1478, 08/05/2026: show de R$ 150.000,00",
  "short": "Edição 1478 · show",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2026-05-08",
  "dl": "2026-05-08",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1478.",
  "md": "docs/md/do-1478.md",
  "pdf": "diario-oficial/2026/2026-05-08-EN-1478.pdf"
 },
 {
  "id": "do-1156",
  "t": "Diário Oficial extra nº 1156, 30/12/2024: Lei 2.741/2024",
  "short": "Edição extra 1156 · Lei 2.741",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2024-12-30",
  "dl": "2024-12-30",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1156.",
  "md": "docs/md/do-1156.md",
  "pdf": "diario-oficial/2024/2024-12-30-EE-1156-v2.pdf"
 },
 {
  "id": "do-1631",
  "t": "Diário Oficial nº 1631, 22/12/2026: Lei 2.889/2026",
  "short": "Edição 1631 · Lei 2.889",
  "g": "Diário Oficial",
  "s": "official",
  "date": "2026-12-22",
  "dl": "2026-12-22",
  "issuer": "Diário Oficial do Município de Gurupi",
  "d": "Trecho citado na pesquisa, edição 1631.",
  "md": "docs/md/do-1631.md",
  "pdf": "diario-oficial/2026/2026-12-22-EN-1631.pdf"
 }
];
  // REFS['beat.scene'] (0-based, as in M and PROMPTS) and QA_REFS[qa id]: { doc, page, role: 'source' | 'cross-ref', note }
  const REFS = {"0.0": [{"doc": "investigacao", "role": "source", "note": "Documento principal da investigação cidadã"}], "1.0": [{"doc": "investigacao", "role": "source", "note": "Aviso: o documento não acusa crime"}], "2.0": [{"doc": "tabela-casos", "role": "source", "note": "Os 17 casos da Fase 1"}, {"doc": "investigacao", "role": "source", "note": "Tabela dos 17 casos"}], "3.0": [{"doc": "matches", "role": "source", "note": "91 ocorrências em 86 edições"}, {"doc": "investigacao", "role": "source", "note": "Fase 2"}], "4.0": [{"doc": "investigacao", "role": "source", "note": "Por que 10 casos não aparecem no Diário municipal"}], "5.0": [{"doc": "analise-trevo", "role": "source", "note": "133 menções em 54 edições"}, {"doc": "investigacao", "role": "source", "note": "O que não foi encontrado"}], "6.0": [{"doc": "do-603", "role": "source", "note": "Abertura da REURB-S"}, {"doc": "do-1113", "role": "source", "note": "Editais e matrículas"}, {"doc": "analise-trevo", "role": "source", "note": "Menções da REURB"}], "7.0": [{"doc": "do-1132", "role": "source", "note": "Decisão de conclusão e lista não publicada"}, {"doc": "do-1113", "role": "source", "note": "Matrícula 25.286 nos editais"}], "8.0": [{"doc": "do-1369", "role": "source", "note": "Decreto 1.451/2025"}, {"doc": "do-1497", "role": "source", "note": "Republicação de 08/06/2026"}], "9.0": [{"doc": "analise-trevo", "role": "source", "note": "Nomes notificados e vínculos no Diário"}, {"doc": "do-1113", "role": "source", "note": "Editais de 23/10/2024"}], "10.0": [{"doc": "revisao-site", "role": "source", "note": "50 documentos do site"}], "11.0": [{"doc": "comparativo", "role": "source", "note": "143, 139 e 142"}, {"doc": "n-2024-12-10_prefeitura-gurupi-secom_famil", "role": "source", "note": "Anúncio de 10/12/2024"}, {"doc": "n-2024-12-12_prefeitura-gurupi-secom_apos-", "role": "source", "note": "Nota de 12/12/2024"}], "12.0": [{"doc": "comparativo", "role": "source", "note": "Divergências de 2025 e 2026"}, {"doc": "n-2025-07-14_prefeitura-gurupi-secom_ultim", "role": "source", "note": "87 e 67 em julho de 2025"}, {"doc": "n-2025-08-27_prefeitura-gurupi-secom_mais-", "role": "source", "note": "86 famílias em agosto"}, {"doc": "n-2026-03-23_tjto_semana-solo-seguro-titul", "role": "source", "note": "71 títulos, TJTO"}], "13.0": [{"doc": "comparativo", "role": "source", "note": "Soma 296/299 e os seis nomes"}], "14.0": [{"doc": "transcricao", "role": "source", "note": "Transcrição do vídeo"}], "15.0": [{"doc": "investigacao", "role": "source", "note": "Mínimo de R$ 3.231.700,00"}, {"doc": "matches", "role": "source", "note": "29 edições do Carnaval 2026"}], "16.0": [{"doc": "do-1631", "role": "source", "note": "Lei 2.889/2026"}, {"doc": "do-1156", "role": "source", "note": "Lei 2.741/2024"}, {"doc": "do-1478", "role": "source", "note": "Show de R$ 150.000,00"}], "17.0": [{"doc": "investigacao", "role": "source", "note": "Gestão transparente e listas não publicadas"}, {"doc": "revisao-site", "role": "source", "note": "Decisão 01/2026 de outro processo"}], "18.0": [{"doc": "investigacao", "role": "source", "note": "As 12 inconsistências"}], "19.0": [{"doc": "pedido-lai", "role": "source", "note": "Texto do pedido"}], "20.0": [{"doc": "pedido-lai", "role": "source", "note": "Prazo de 20+10 dias"}], "21.0": [{"doc": "investigacao", "role": "source", "note": "Próximos passos"}, {"doc": "pedido-lai", "role": "source", "note": "Pedido a protocolar"}], "12.1": [{"doc": "comparativo", "role": "source", "note": "Divergências de 2025 e 2026"}, {"doc": "n-2025-07-14_prefeitura-gurupi-secom_ultim", "role": "source", "note": "87 e 67 em julho de 2025"}, {"doc": "n-2025-08-27_prefeitura-gurupi-secom_mais-", "role": "source", "note": "86 famílias em agosto"}, {"doc": "n-2026-03-23_tjto_semana-solo-seguro-titul", "role": "source", "note": "71 títulos, TJTO"}]};
  const QA_REFS = {"reurb": [{"doc": "do-603", "role": "source", "note": "Abertura da REURB-S"}], "crf": [{"doc": "do-1132", "role": "source", "note": "A decisão remete à lista anexa"}], "list": [{"doc": "do-1132", "role": "source", "note": "Lista não publicada"}, {"doc": "revisao-site", "role": "source", "note": "Também ausente nos 50 documentos"}], "matricula": [{"doc": "do-1113", "role": "source", "note": "Editais com 25.286"}, {"doc": "do-1132", "role": "source", "note": "Decisão com 20.457"}], "lote13": [{"doc": "do-1369", "role": "source", "note": "Decreto 1.451/2025"}], "republish": [{"doc": "do-1497", "role": "source", "note": "Republicação"}], "lai": [{"doc": "pedido-lai", "role": "source", "note": "Texto do pedido"}], "deadline": [{"doc": "pedido-lai", "role": "source", "note": "Prazo legal"}], "numbers": [{"doc": "comparativo", "role": "source", "note": "Comparativo"}], "salary": [{"doc": "do-1631", "role": "source", "note": "Lei 2.889/2026"}], "show": [{"doc": "do-1478", "role": "source", "note": "Contratação do show"}], "video": [{"doc": "transcricao", "role": "source", "note": "Transcrição"}], "sources": [{"doc": "investigacao", "role": "source", "note": "Fontes reunidas"}], "cases17": [{"doc": "tabela-casos", "role": "source", "note": "Tabela dos 17 casos"}], "matched": [{"doc": "matches", "role": "source", "note": "Cruzamento"}]};

  const LABEL = { official: 'Oficial', court: 'Justiça', press: 'Imprensa', ngo: 'Pesquisa', study: 'Estudo' };
  const byId = Object.fromEntries(DOCS.map((d, i) => [d.id, i]));
  const files = DOCS.reduce((n, d) => n + !!d.pdf + !!d.md + (d.img ? d.img.length : 0), 0);
  const summary = DOCS.length + ' documentos · ' + files + ' arquivos';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- paths ---- */
  const root = new URL(String(window.LB_DOCS_BASE || './').replace(/\/?$/, '/'), document.baseURI).href;
  const enc = p => p.split('/').map(encodeURIComponent).join('/');
  const file = f => root + enc(f);
  const url = (kind, d, page) => kind === 'img' ? file(d.img[0]) : file(d[kind]) + (kind === 'pdf' && page ? '#page=' + page : '');
  const isWeb = /^https?:/.test(location.protocol);

  // True if the server really has the file (not a 404, and not an HTML fallback page).
  async function exists(u) {
    try {
      const r = await fetch(u.split('#')[0], { method: 'HEAD' });
      if (r.status === 405 || r.status === 501) return true; // server does not allow HEAD
      return r.ok && !(r.headers.get('content-type') || '').includes('text/html');
    } catch { return false; }
  }
  // Reading copy: fetch the .md over http(s); when that is not possible (file://), load its .md.js twin.
  function mdScript(d) {
    const k = d.md.split('/').pop();
    return new Promise((ok, no) => {
      if (window.LBD_MD && window.LBD_MD[k]) return ok(window.LBD_MD[k]);
      const s = document.createElement('script'); s.src = file(d.md) + '.js';
      s.onload = () => (window.LBD_MD && window.LBD_MD[k]) ? ok(window.LBD_MD[k]) : no();
      s.onerror = () => no(); document.head.appendChild(s);
    });
  }
  async function mdText(d) {
    if (isWeb) { try { const r = await fetch(file(d.md)); if (r.ok) return await r.text(); } catch { } }
    return mdScript(d);
  }

  /* ---- markdown ---- */
  // Small, dependency-free renderer. All source text is escaped; only the tags built here reach the page.
  function markdown(src, from) {
    const lines = src.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
    const toc = [];
    const link = (label, href) => {
      if (href[0] === '#') return `<a href="#" data-a="${esc(href.slice(1))}">${label}</a>`;
      try {
        const u = new URL(href, from);
        if (/^(https?|mailto|file):$/.test(u.protocol)) return `<a href="${esc(u.href)}" target="_blank" rel="noopener">${label}</a>`;
      } catch { }
      return label;
    };
    function inline(text) {
      const kept = [], keep = h => `\u0001${kept.push(h) - 1}\u0001`;
      let t = text
        .replace(/`([^`]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`))
        .replace(/\\([!-\/:-@[-`{-~])/g, (_, c) => keep(esc(c)))
        .replace(/<br\s*\/?>/gi, () => keep('<br>'))
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[([^\]]+)\]\(<?((?:[^()\s>]|\([^()\s]*\))+)>?(?:\s+"[^"]*")?\)/g, (_, l, h) => keep(link(inline(l), h)))
        .replace(/<(https?:[^\s>]+)>|\bhttps?:\/\/[^\s<>]*[^\s<>.,;:!?)\]*_]/g, (m, a) => keep(link(esc(a || m), a || m)));
      t = esc(t)
        .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|\W)__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>')
        .replace(/\*(?=[^\s*])([^*]*?[^\s*])\*/g, '<em>$1</em>')
        .replace(/(^|\W)_(?=[^\s_])([^_]*?[^\s_])_(?!\w)/g, '$1<em>$2</em>');
      return t.replace(/\u0001(\d+)\u0001/g, (_, i) => kept[i]);
    }
    const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
    const HEAD = /^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
    const RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
    const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => inline(c.trim()));
    const isTable = (a, b) => a.includes('|') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-*:?\s*)*$/.test(b || '') && b.includes('|');
    const starts = (l, n) => HEAD.test(l) || RULE.test(l) || ITEM.test(l) || /^\s*(>|```|~~~)/.test(l) || isTable(l, n);

    function blocks(ls, depth) {
      let out = '', i = 0, m;
      while (i < ls.length) {
        const l = ls[i];
        if (!l.trim()) { i++; continue; }
        if ((m = l.match(/^\s*(```|~~~)/))) {
          const code = [];
          for (i++; i < ls.length && !ls[i].trim().startsWith(m[1]); i++) code.push(ls[i]);
          i++; out += `<pre><code>${esc(code.join('\n'))}</code></pre>`;
        } else if ((m = l.match(HEAD))) {
          const n = m[1].length, html = inline(m[2]), id = 'lbd-h' + toc.length;
          toc.push({ n, id, text: html.replace(/<[^>]+>/g, '') });
          out += `<h${n} id="${id}" tabindex="-1">${html}</h${n}>`; i++;
        } else if (RULE.test(l)) { out += '<hr>'; i++; }
        else if (/^\s*>/.test(l) && depth < 8) {
          const q = [];
          while (i < ls.length && /^\s*>/.test(ls[i])) q.push(ls[i++].replace(/^\s*>\s?/, ''));
          out += `<blockquote>${blocks(q, depth + 1)}</blockquote>`;
        } else if (isTable(l, ls[i + 1])) {
          const head = cells(l), rows = [];
          for (i += 2; i < ls.length && ls[i].includes('|') && ls[i].trim(); i++) rows.push(cells(ls[i]));
          out += `<div class="lbd-tw"><table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${head.map((_, k) => `<td>${r[k] || ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        } else if ((m = l.match(ITEM)) && depth < 8) {
          const indent = m[1].length, ordered = /\d/.test(m[2]), start = parseInt(m[2], 10), items = [];
          while (i < ls.length) {
            const it = ls[i].match(ITEM);
            if (!it || it[1].length !== indent || /\d/.test(it[2]) !== ordered) break;
            const body = [it[3]];
            for (i++; i < ls.length; i++) {
              const x = ls[i], pad = x.match(/^\s*/)[0].length;
              if (!x.trim()) {
                const next = ls.slice(i + 1).find(y => y.trim());
                if (!next || next.match(/^\s*/)[0].length <= indent) break;
                body.push('');
              } else if (pad > indent) body.push(x.slice(Math.min(pad, indent + 2)));
              else if (starts(x, ls[i + 1])) break;
              else body.push(x);
            }
            items.push(blocks(body, depth + 1).replace(/^<p>([\s\S]*?)<\/p>/, '$1'));
            let j = i; while (j < ls.length && !ls[j].trim()) j++;
            if (ls[j] && ITEM.test(ls[j])) i = j;
          }
          const tag = ordered ? 'ol' : 'ul';
          out += `<${tag}${ordered && start !== 1 ? ` start="${start}"` : ''}>${items.map(x => `<li>${x}</li>`).join('')}</${tag}>`;
        } else {
          const p = [l.trim()];
          for (i++; i < ls.length && ls[i].trim() && !starts(ls[i], ls[i + 1]); i++) p.push(ls[i].trim());
          // numbered paragraphs, as in Explanatory Notes: **12\.** text
          const num = p[0].match(/^\*\*(\d+)\\?\.\*\*\s*/);
          if (num) p[0] = p[0].slice(num[0].length);
          out += `<p${num ? ` class="lbd-num" data-lbd-n="${num[1]}."` : ''}>${inline(p.join(' '))}</p>`;
        }
      }
      return out;
    }
    const html = blocks(lines, 0);
    const list = toc.filter(h => h.n <= 3);
    const nav = list.length > 2
      ? `<details class="lbd-toc"><summary>Contents</summary><div>${list.map(h => `<button type="button" data-h="${h.id}" style="--d:${h.n - 1}">${h.text}</button>`).join('')}</div></details>` : '';
    return nav + `<article>${html}</article>`;
  }


  /* ---- styles ---- */
  const css = document.createElement('style');
  css.textContent = `
#lbd-tab{position:fixed;right:0;top:calc(42% - 10px);z-index:58;transform:translateY(-100%);writing-mode:vertical-rl;padding:14px 8px;border:1px solid var(--line,#ddd);border-right:0;background:var(--card,#fff);color:var(--fg,#111);font:700 12px system-ui,sans-serif;letter-spacing:.06em;border-radius:10px 0 0 10px;cursor:pointer;transition:background .2s,color .2s,opacity .2s}
#lbd-tab:hover,#lbd-tab:focus-visible{background:var(--c,var(--ac,#e8625e));color:#fff;outline:0}
#lbd-bg{position:fixed;inset:0;z-index:65;background:rgba(0,0,0,.22);opacity:0;visibility:hidden;transition:.22s}
#lbd{position:fixed;top:0;right:0;bottom:0;z-index:70;box-sizing:border-box;width:min(var(--lbd-w,420px),98vw);background:var(--card,#fff);color:var(--fg,#111);border-left:1px solid var(--line,#ddd);box-shadow:-12px 0 36px rgba(0,0,0,.22);transform:translateX(100%);visibility:hidden;transition:transform .24s cubic-bezier(.4,0,.2,1),width .24s,visibility 0s .24s;display:flex;flex-direction:column;font:14px/1.45 var(--lbd-bf,system-ui,sans-serif)}
body.lbd-open #lbd{transform:none;visibility:visible;transition-delay:0s}
body.lbd-open #lbd-bg{opacity:1;visibility:visible}body.lbd-open #lbd-tab{opacity:0;pointer-events:none}
#lbd.wide{width:min(var(--lbd-w,860px),98vw)}
#lbd-grip{position:absolute;left:-5px;top:0;bottom:0;width:11px;cursor:col-resize;touch-action:none;z-index:2}
#lbd-grip::after{content:"";position:absolute;left:4px;top:50%;width:3px;height:48px;margin-top:-24px;border-radius:3px;background:var(--mut,#888);opacity:.5}
#lbd-grip:hover::after,#lbd-grip:focus-visible::after,#lbd.sizing #lbd-grip::after{background:var(--c,var(--ac,#e8625e));opacity:1;height:96px;margin-top:-48px}
#lbd.sizing{transition:none;user-select:none}#lbd.sizing iframe{pointer-events:none}
@media (max-width:600px){#lbd-grip{display:none}#lbd,#lbd.wide{width:100vw}}
#lbd [hidden]{display:none!important}
#lbd button{font:inherit;cursor:pointer}
#lbd :focus-visible{outline:2px solid var(--c,var(--ac,#e8625e));outline-offset:2px}
.lbd-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:16px 18px 10px}
.lbd-hd>div{min-width:0}.lbd-hd>span{display:flex;gap:6px;flex:none}
.lbd-hd h3{margin:0;font-size:16px}.lbd-hd small{display:block;color:var(--mut,#666);font-size:12px;font-weight:400}
.lbd-x,.lbd-back{border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:inherit;border-radius:8px;min-width:32px;height:32px;padding:0 10px}
.lbd-tools{padding:0 18px 10px;display:grid;gap:8px;border-bottom:1px solid var(--line,#ddd)}
.lbd-tools input{box-sizing:border-box;width:100%;border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:inherit;border-radius:8px;padding:8px 10px;font:inherit}
.lbd-chips{display:flex;gap:6px;flex-wrap:wrap}
.lbd-chips button{border:1px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--mut,#666);border-radius:99px;padding:4px 12px;font-size:12px!important;font-weight:600!important}
.lbd-chips button.on{background:var(--c,var(--ac,#e8625e));border-color:transparent;color:#fff}
#lbd-list{flex:1;overflow:auto;overscroll-behavior:contain;padding:6px 18px 24px}
#lbd-list h4{margin:18px 0 6px;font-size:13px;color:var(--mut,#666)}
.lbd-doc{border:1px solid var(--line,#ddd);border-left:3px solid var(--c,var(--ac,#e8625e));border-radius:10px;padding:10px 12px;margin:8px 0;background:var(--bg,#fff)}
.lbd-doc b{display:block;font-size:14px}.lbd-doc p{margin:4px 0 8px;font-size:12.5px;color:var(--mut,#666)}
.lbd-badge{display:inline-block;font-size:11px;font-weight:700;border:1px solid var(--line,#ddd);border-radius:99px;padding:1px 8px;margin-bottom:4px;color:var(--mut,#666)}
.lbd-badge.secondary{border-color:#c28a00;color:#9a6c00}
.lbd-act{display:flex;gap:6px;flex-wrap:wrap}
.lbd-act button,.lbd-act a{border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;text-decoration:none;border-radius:8px;padding:4px 10px;font-size:12px!important;font-weight:600!important}
.lbd-act button:hover,.lbd-act a:hover{border-color:var(--c,var(--ac,#e8625e))}
#lbd-view{flex:1;display:none;flex-direction:column;min-height:0}
#lbd.viewing #lbd-view{display:flex}#lbd.viewing #lbd-intro,#lbd.viewing #lbd-list,#lbd.viewing .lbd-tools{display:none}
#lbd-view iframe{flex:1;border:0;width:100%;background:#fff}
#lbd-doc{flex:1;overflow:auto;overscroll-behavior:contain;border-top:1px solid var(--line,#ddd)}
#lbd-doc>*{max-width:68ch;margin-left:auto;margin-right:auto;padding:0 28px}
#lbd-doc>.lbd-msg{padding-top:20px;white-space:pre-wrap;word-break:break-word;color:var(--mut,#666)}
#lbd-doc article{font:15.5px/1.65 var(--lbd-bf,system-ui,sans-serif);padding-top:8px;padding-bottom:64px;overflow-wrap:break-word}
#lbd-doc article *{animation:none;letter-spacing:normal;text-transform:none}
#lbd-doc :is(h1,h2,h3,h4,h5,h6){font-family:var(--lbd-hf,var(--lbd-bf,system-ui,sans-serif));line-height:1.3;margin:1.8em 0 .6em;padding:0;color:inherit;scroll-margin-top:12px}
#lbd-doc h1{font-size:24px}#lbd-doc h2{font-size:19px;padding-bottom:6px;border-bottom:1px solid var(--line,#ddd)}#lbd-doc h3{font-size:16px}#lbd-doc :is(h4,h5,h6){font-size:14px}
#lbd-doc p{margin:0 0 1em;padding:0;font-size:inherit;color:inherit}
#lbd-doc .lbd-num{position:relative;padding-left:2.8em}
#lbd-doc .lbd-num::before{content:attr(data-lbd-n);position:absolute;left:0;font:600 13px/2 var(--lbd-bf,system-ui,sans-serif);font-variant-numeric:tabular-nums;color:var(--mut,#666)}
#lbd-doc :is(ul,ol){margin:0 0 1em;padding:0 0 0 1.5em}#lbd-doc ul{list-style:disc}#lbd-doc ol{list-style:decimal}
#lbd-doc li{display:list-item;margin:.3em 0;padding:0;font-size:inherit;background:none;border:0;opacity:1}
#lbd-doc blockquote{margin:0 0 1.2em;padding:10px 16px;border-left:3px solid var(--c,var(--ac,#e8625e));background:var(--bg,#f4f4f4)}#lbd-doc blockquote>:last-child{margin-bottom:0}
#lbd-doc a{color:inherit;text-decoration:underline;text-decoration-color:var(--c,var(--ac,#e8625e));text-underline-offset:3px}
#lbd-doc code{font:.85em var(--mono,ui-monospace,Menlo,monospace);background:var(--bg,#f4f4f4);border:1px solid var(--line,#ddd);border-radius:var(--lbd-r,4px);padding:1px 4px}
#lbd-doc pre{overflow:auto;padding:12px;background:var(--bg,#f4f4f4);border:1px solid var(--line,#ddd);border-radius:var(--lbd-r,6px)}#lbd-doc pre code{border:0;background:none;padding:0}
#lbd-doc hr{border:0;border-top:1px solid var(--line,#ddd);margin:2em 0}
#lbd-doc .lbd-tw{overflow-x:auto;margin:0 0 1.2em}
#lbd-doc table{border-collapse:collapse;width:100%;font:13px/1.45 var(--lbd-bf,system-ui,sans-serif)}
#lbd-doc :is(th,td){border-bottom:1px solid var(--line,#ddd);padding:8px 10px;text-align:left;vertical-align:top}#lbd-doc th{border-bottom-width:2px}
.lbd-toc{padding-top:14px!important;font-size:13px}.lbd-toc summary{cursor:pointer;font-weight:700}
.lbd-toc div{max-height:40vh;overflow:auto;padding:6px 0}
#lbd .lbd-toc button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;padding:4px 0 4px calc(var(--d)*14px);font-size:13px}
#lbd .lbd-toc button:hover{text-decoration:underline}
.lbd-empty{color:var(--mut,#666);padding:20px 0}
#lbd-tab.new,#lbd-tab.cue{background:var(--c,var(--ac,#e8625e));border-color:transparent;color:#fff}
#lbd-tab.flash{animation:lbd-flash .9s ease-in-out 3}
@keyframes lbd-flash{50%{background:var(--card,#fff);color:var(--fg,#111);box-shadow:-6px 0 0 6px var(--c,var(--ac,#e8625e))}}
#lbd-tab i{display:inline-block;writing-mode:horizontal-tb;margin-top:8px;min-width:18px;line-height:18px;border-radius:99px;background:#fff;color:#111;font-style:normal;letter-spacing:0;text-align:center}
#lbd-tip{position:fixed;right:44px;top:calc(42% - 62px);transform:translateY(-50%);z-index:58;width:min(230px,70vw);text-align:left;padding:12px 14px;border:2px solid var(--c,var(--ac,#e8625e));border-radius:12px;background:var(--card,#fff);color:var(--fg,#111);font:13px/1.45 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.18);cursor:pointer}
#lbd-tip::after{content:"";position:absolute;right:-7px;top:50%;width:10px;height:10px;margin-top:-6px;background:var(--card,#fff);border:solid var(--c,var(--ac,#e8625e));border-width:2px 2px 0 0;transform:rotate(45deg)}
#lbd-tip[hidden],body.lbd-open #lbd-tip{display:none}
#lbd-intro{margin:12px 0 4px;padding:14px;border:2px solid var(--c,var(--ac,#e8625e));border-radius:12px}
#lbd-intro p{margin:0 0 8px;font-size:13px}
#lbd-intro button{border:0;border-radius:8px;padding:6px 16px;background:var(--c,var(--ac,#e8625e));color:#fff;font-weight:700}
.lbd-doc.now{border-width:2px 2px 2px 5px;border-color:var(--c,var(--ac,#e8625e))}
@media (prefers-reduced-motion:reduce){#lbd,#lbd-bg,#lbd-tab{transition:none!important}#lbd-tab.flash{animation:none}}
@media print{#lbd,#lbd-tab,#lbd-bg,#lbd-tip{display:none!important}}
#lbd-tab i{background:#fff;color:#111}
#lbd-tab.cue{box-shadow:inset 4px 0 0 0 #e3242f}
#lbd-tab.cue i{color:#e3242f;font-weight:800}
.lbd-badge.court{border-color:#5b6b8a;color:#3c4d70}.lbd-badge.press,.lbd-badge.ngo,.lbd-badge.study{border-color:#c28a00;color:#9a6c00}
.lbd-meta{display:block;font-size:11.5px;color:var(--mut,#666);margin:2px 0 0}
.lbd-cite{margin:6px 0 8px;padding:6px 8px;border-radius:8px;background:var(--bg,#f4f4f4);font-size:12.5px}
.lbd-cite div{margin:2px 0}.lbd-cite em{font-style:normal;font-weight:700;color:var(--c,#e3242f)}
#lbd .lbd-cite button{border:0;background:none;color:inherit;text-decoration:underline;text-decoration-color:var(--c,#e3242f);text-underline-offset:2px;padding:0 2px;font-size:12.5px}
#lbd-vb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 18px 10px;font-size:12.5px}
#lbd-vb button,#lbd-vb a{border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;text-decoration:none;border-radius:8px;padding:4px 10px;font-size:12px!important;font-weight:600!important}
#lbd-vb button.on{background:var(--c,#e3242f);border-color:transparent;color:#fff}
#lbd-vb .lbd-why{flex-basis:100%;color:var(--mut,#666)}
#lbd-doc figure{margin:16px auto;padding:0 18px;max-width:none}#lbd-doc figure img{display:block;max-width:100%;border:1px solid var(--line,#ddd)}#lbd-doc figcaption{font-size:12px;color:var(--mut,#666);margin-top:4px}
#lbd-doc .lbd-hit{outline:3px solid var(--c,#e3242f);outline-offset:4px}
.lbd-from-src{margin:4px 0 0;border:1px solid #999;background:#f4f4f4;color:#000;border-radius:6px;padding:2px 8px;font:600 12px system-ui;cursor:pointer;float:none!important}
/* document trail, in the empty space under the text column */
.stage.img #cap:not(.off){display:flex;flex-direction:column}
.stage.img #cap:not(.off)>#tx{flex:none}
#lbd-trk{display:none}
.stage.img #lbd-trk{display:flex;flex:1 1 0;min-height:0;flex-direction:column;overflow:hidden;margin-top:14px;padding-top:8px;border-top:1px dashed rgba(239,227,200,.35);color:#efe3c8;font:12px/1.35 system-ui,sans-serif}
#lbd-trk .lbd-th{flex:none;display:flex;align-items:baseline;justify-content:space-between;gap:8px;border:0;background:none;color:inherit;padding:0;cursor:pointer;text-align:left;font:700 11px/1.4 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}
#lbd-trk .lbd-th span{font-weight:600;letter-spacing:0;text-transform:none;color:#8e8e8e}
#lbd-trk ol{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;margin:6px 0 0;padding:0 2px 0 0;list-style:none;scrollbar-width:thin}
#lbd-trk li{margin:0 0 7px;opacity:.5;transition:opacity .3s}
#lbd-trk li.cur,#lbd-trk li.qa{opacity:1}
#lbd-trk li>span{display:block;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#8e8e8e;margin-bottom:2px}
#lbd-trk li.cur>span,#lbd-trk li.qa>span{color:#efe3c8}
#lbd-trk li button{display:inline-block;margin:2px 4px 2px 0;padding:2px 7px;border:1px solid rgba(239,227,200,.35);border-radius:4px;background:transparent;color:#efe3c8;font:11.5px/1.35 system-ui,sans-serif;cursor:pointer;text-align:left}
#lbd-trk li button:hover,#lbd-trk li button:focus-visible{border-color:#efe3c8;outline:0}
#lbd-trk li button.on{background:#efe3c8;color:#14161a;border-color:#efe3c8;box-shadow:inset 3px 0 0 #e3242f}
#lbd-trk li button small{opacity:.75}
#lbd-trk .lbd-none{opacity:.7;font-style:italic;margin:6px 0 0}
#lbd-trk.tight ol{display:none}
#lbd-trk li.cur button.on{animation:lbd-in .6s ease-out}
@keyframes lbd-in{from{transform:translateY(4px);opacity:.2}}
@media (orientation:landscape) and (max-height:540px){#lbd-tab{font-size:9px;padding:8px 3px}#lbd-tab i{min-width:15px;line-height:15px;margin-top:4px}#lbd-trk li>span{display:none}}
@media (prefers-reduced-motion:reduce){#lbd-trk li.cur button.on{animation:none}#lbd-tab.cue{box-shadow:inset 6px 0 0 0 #e3242f}}
@media print{#lbd-trk{display:none!important}}`;
  document.head.appendChild(css);

  /* ---- markup ---- */
  const tab = document.createElement('button');
  tab.id = 'lbd-tab'; tab.type = 'button'; tab.textContent = 'Documentos';
  tab.setAttribute('aria-controls', 'lbd'); tab.setAttribute('aria-expanded', 'false');
  const bg = document.createElement('div'); bg.id = 'lbd-bg';
  const side = document.createElement('aside');
  side.id = 'lbd'; side.setAttribute('aria-label', 'Documentos-fonte');
  side.innerHTML = `<div id="lbd-grip" role="separator" aria-orientation="vertical" aria-label="Redimensionar painel" tabindex="0" title="Drag to resize, double-click to reset"></div><div class="lbd-hd"><div><h3>Documentos-fonte</h3><small>${summary}</small></div><span><button type="button" class="lbd-back" id="lbd-bk" hidden>← Lista</button><button type="button" class="lbd-x" id="lbd-x" aria-label="Fechar">×</button></span></div>
<div class="lbd-tools"><input id="lbd-q" type="search" placeholder="Buscar documentos" aria-label="Buscar documentos"><div class="lbd-chips" id="lbd-f"></div></div>
<div id="lbd-list"></div><div id="lbd-view"><div id="lbd-vb"></div><div id="lbd-doc" tabindex="0" hidden></div><iframe id="lbd-if" title="Document preview" hidden></iframe></div>`;
  document.body.append(tab, bg, side);
  const $ = s => side.querySelector(s);
  let type = 'all', query = '', request = 0, current = [], currentDocs = [];
  let seen = false, timer, qa = null, lastKey = '';

  [['all', 'Todos'], ['pdf', 'PDF'], ['md', 'Texto'], ['official', 'Oficial'], ['court', 'Justiça'], ['press', 'Imprensa'], ['ngo', 'Pesquisa'], ['study', 'Estudo']].forEach(([k, l]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.dataset.k = k;
    b.onclick = () => { type = k; paint(); }; $('#lbd-f').appendChild(b);
  });

  const dp = page => page ? ' data-p="' + page + '"' : '';
  function actions(d, i, page) {
    const a = [];
    if (d.pdf) a.push(`<button type="button" data-v="pdf" data-i="${i}"${dp(page)}>Ver PDF${page ? ' · p. ' + page : ''}</button><a href="${esc(url('pdf', d, page))}" target="_blank" rel="noopener">Abrir PDF ↗</a>`);
    if (d.md) a.push(`<button type="button" data-v="md" data-i="${i}"${dp(page)}>Ler texto</button><a href="${esc(url('md', d))}" target="_blank" rel="noopener">Abrir texto ↗</a>`);
    if (d.img) a.push(`<button type="button" data-v="img" data-i="${i}">View ${d.img.length > 1 ? d.img.length + ' screenshots' : 'screenshot'}</button><a href="${esc(url('img', d))}" target="_blank" rel="noopener">Open image ↗</a>`);
    return a.join('');
  }
  function paint() {
    [...$('#lbd-f').children].forEach(b => {
      const on = b.dataset.k === type;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const rows = DOCS.filter(d => {
      if ((type === 'pdf' || type === 'md') && !d[type]) return false;
      if (LABEL[type] && d.s !== type) return false;
      const text = (d.t + ' ' + d.d + ' ' + d.g + ' ' + d.issuer + ' ' + d.dl).toLowerCase().replace(/’/g, "'");
      return words.every(w => text.includes(w.replace(/’/g, "'")));
    });
    let last = '', html = '';
    const here = rows.filter(d => currentDocs.includes(DOCS.indexOf(d)));
    [...here, ...rows.filter(d => !here.includes(d))].forEach(d => {
      const now = here.includes(d), group = now ? (qa ? 'Citado nesta resposta' : 'Citado neste passo') : d.g;
      if (group !== last) { html += '<h4>' + esc(group) + '</h4>'; last = group; }
      const i = DOCS.indexOf(d), mine = now ? current.filter(r => r.doc === d.id) : [];
      const cite = mine.length ? '<div class="lbd-cite">' + mine.map(r => '<div><em>' + (r.role === 'source' ? 'Fonte' : 'Referência cruzada') + '</em>' + (r.page ? ' · <button type="button" data-v="' + (d.pdf ? 'pdf' : 'md') + '" data-i="' + i + '" data-p="' + r.page + '">p. ' + r.page + '</button>' : '') + ': ' + esc(r.note) + '</div>').join('') + '</div>' : '';
      const p0 = (mine.find(r => r.page) || {}).page;
      html += `<div class="lbd-doc${now ? ' now' : ''}"><span class="lbd-badge ${d.s}">${LABEL[d.s]}</span><b>${esc(d.t)}</b><span class="lbd-meta">${esc(d.dl)} · ${esc(d.issuer)}${d.pages ? ' · ' + d.pages + (d.pages > 1 ? ' pages' : ' page') : ''}</span><p>${esc(d.d)}</p>${cite}<div class="lbd-act">${actions(d, i, p0)}</div></div>`;
    });
    $('#lbd-list').innerHTML = html || '<div class="lbd-empty">Nenhum documento encontrado. Tente uma busca mais curta ou escolha Todos.</div>';
  }

  function viewBar(kind, d, page, why) {
    const i = DOCS.indexOf(d), b = [];
    if (d.pdf) b.push('<button type="button" data-v="pdf" data-i="' + i + '"' + dp(page) + ' class="' + (kind === 'pdf' ? 'on' : '') + '">PDF</button>');
    if (d.md) b.push('<button type="button" data-v="md" data-i="' + i + '"' + dp(page) + ' class="' + (kind === 'md' ? 'on' : '') + '">Text</button>');
    if (d.img) b.push('<button type="button" data-v="img" data-i="' + i + '" class="' + (kind === 'img' ? 'on' : '') + '">Screenshots</button>');
    if (b.length < 2) b.length = 0;
    b.push('<a href="' + esc(url(kind, d, page)) + '" target="_blank" rel="noopener">Abrir em nova aba ↗</a>');
    const r = why || current.find(x => x.doc === d.id && (!page || x.page === page));
    $('#lbd-vb').innerHTML = b.join('') + '<span class="lbd-why">' + esc(d.dl) + ' · ' + esc(d.issuer) + (r ? ' · <b>' + (r.role === 'source' ? 'Fonte' : 'Referência cruzada') + (r.page ? ', p. ' + r.page : '') + ':</b> ' + esc(r.note) : '') + '</span>';
  }

  async function view(kind, d, page, why) {
    const id = ++request, doc = $('#lbd-doc'), fr = $('#lbd-if');
    side.classList.add('viewing', 'wide'); $('#lbd-bk').hidden = false;
    $('.lbd-hd h3').textContent = d.t;
    $('.lbd-hd small').textContent = (kind === 'pdf' ? 'Prévia do PDF' : kind === 'img' ? 'Screenshots' : 'Leitura') + (page && kind !== 'img' ? ' · página ' + page : '');
    viewBar(kind, d, page, why);
    const say = t => { doc.innerHTML = '<div class="lbd-msg">' + esc(t) + '</div>'; };
    doc.hidden = false; fr.hidden = true; fr.src = 'about:blank'; say('Loading…');
    const u = url(kind, d, page);
    try {
      if (kind === 'pdf') {
        if (isWeb && !(await exists(u))) throw 0;
        if (id !== request) return;
        // a fresh frame, so a new #page always takes effect
        const nf = fr.cloneNode(); nf.hidden = false; nf.src = u; fr.replaceWith(nf); doc.hidden = true;
      } else if (kind === 'img') {
        doc.innerHTML = d.img.map((f, k) => '<figure><a href="' + esc(file(f)) + '" target="_blank" rel="noopener"><img src="' + esc(file(f)) + '" alt="' + esc(d.t) + ', image ' + (k + 1) + '"></a><figcaption>' + esc(f.split('/').pop()) + '</figcaption></figure>').join('');
        doc.scrollTop = 0;
      } else {
        const text = await mdText(d);
        if (id !== request) return;
        doc.innerHTML = markdown(text, new URL(u, document.baseURI)); doc.scrollTop = 0;
        if (page) {
          const h = [...doc.querySelectorAll('h2')].find(x => x.textContent.trim() === 'Page ' + page);
          if (h) { h.classList.add('lbd-hit'); requestAnimationFrame(() => { doc.scrollTop = h.offsetTop - doc.offsetTop - 8; }); }
        }
      }
    } catch {
      if (id === request) say('Could not load this file. Check that it exists at:\n\n' + u.split('#')[0] + (kind === 'pdf' && d.md ? '\n\nThe text version (Text, above) is available.' : '') + (d.big ? '\n\nThis PDF is large (88 MB) and may not be in every copy of the folder.' : ''));
    }
  }

  function back() {
    request++; // ignore anything still loading
    side.classList.remove('viewing', 'wide'); $('#lbd-bk').hidden = true; $('#lbd-if').src = 'about:blank';
    $('.lbd-hd h3').textContent = 'Documentos-fonte'; $('.lbd-hd small').textContent = summary;
  }

  function setOpen(on) {
    if (on) {
      syncTheme(); tip.hidden = true; intro();
      // one side panel at a time
      [['#lsd', '#lsd-x'], ['#prd', '#prd-x']].forEach(([p, x]) => { const el = document.querySelector(p); if (el && !el.hidden) document.querySelector(x)?.click(); });
      if (document.body.classList.contains('cfg-open') && typeof setCfgOpen === 'function') setCfgOpen(false);
    }
    else if (!seen) dismissIntro(); // closing the panel counts as having read the intro
    document.body.classList.toggle('lbd-open', on); tab.setAttribute('aria-expanded', String(on));
    if (on) requestAnimationFrame(() => { if (!side.classList.contains('viewing')) $('#lbd-q').focus({ preventScroll: true }); });
    else { back(); tab.focus({ preventScroll: true }); }
  }
  // Open one document (optionally at a page) from anywhere: LBDocs.open('do-2023', 1)
  function openDoc(idOrIndex, page, why) {
    const d = typeof idOrIndex === 'number' ? DOCS[idOrIndex] : DOCS[byId[idOrIndex]]; if (!d) return;
    if (!document.body.classList.contains('lbd-open')) setOpen(true);
    view(d.pdf ? 'pdf' : d.md ? 'md' : 'img', d, page, why);
  }

  $('#lbd-doc').onclick = e => {
    const c = e.target.closest('[data-h]'), a = e.target.closest('a[data-a]');
    if (!c && !a) return;
    e.preventDefault();
    const slug = t => t.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/ /g, '-');
    const h = c ? $('#' + c.dataset.h) : [...side.querySelectorAll('article :is(h1,h2,h3,h4,h5,h6)')].find(x => slug(x.textContent) === a.dataset.a);
    if (!h) return;
    if (c) c.closest('details').open = false;
    h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true });
  };
  // keep space and arrow keys inside the panel, so reading does not move the story
  side.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });

  /* ---- resize ---- */
  const grip = $('#lbd-grip'), WIDTH_KEY = 'lbd.width';
  function setWidth(w, save) {
    if (w) {
      w = Math.round(Math.max(320, Math.min(w, innerWidth * .98)));
      side.style.setProperty('--lbd-w', w + 'px');
    } else side.style.removeProperty('--lbd-w');
    if (save) try { w ? localStorage.setItem(WIDTH_KEY, w) : localStorage.removeItem(WIDTH_KEY); } catch { }
  }
  try { setWidth(+localStorage.getItem(WIDTH_KEY)); } catch { }
  grip.onpointerdown = e => {
    if (e.button) return;
    e.preventDefault(); grip.setPointerCapture(e.pointerId); side.classList.add('sizing');
  };
  grip.onpointermove = e => { if (side.classList.contains('sizing')) setWidth(innerWidth - e.clientX); };
  grip.onlostpointercapture = () => { side.classList.remove('sizing'); setWidth(parseInt(side.style.getPropertyValue('--lbd-w'), 10), true); };
  grip.ondblclick = () => setWidth(0, true);
  grip.onkeydown = e => {
    const step = { ArrowLeft: 40, ArrowRight: -40 }[e.key];
    if (step) { e.preventDefault(); setWidth(side.offsetWidth + step, true); }
  };

  /* ---- theme ---- */
  // Colours come from the page's CSS variables. Fonts and corners are copied from the page as the theme renders it.
  function syncTheme() {
    const read = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : ''; };
    const set = (k, v) => v ? side.style.setProperty(k, v) : side.style.removeProperty(k);
    set('--lbd-bf', read('#tx p', 'fontFamily') || read('body', 'fontFamily'));
    set('--lbd-hf', read('#tx h2', 'fontFamily'));
    set('--lbd-r', read('#tx .pw', 'borderTopLeftRadius'));
  }
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-style'] });

  /* ---- first visit ---- */
  const INTRO_KEY = 'lbd.intro';
  try { seen = localStorage.getItem(INTRO_KEY) === '1'; } catch { }
  const tip = document.createElement('button');
  tip.id = 'lbd-tip'; tip.type = 'button'; tip.hidden = true;
  tip.textContent = 'Os documentos desta história estão aqui. Toque em Documentos para ler.';
  document.body.appendChild(tip);

  function paintTab() {
    const n = currentDocs.length;
    tab.textContent = 'Documentos';
    if (n) { const b = document.createElement('i'); b.textContent = n; tab.appendChild(b); }
    tab.classList.toggle('new', !seen);
    tab.classList.toggle('cue', n > 0);
    tab.setAttribute('aria-label', n ? 'Documentos, ' + n + ' citado' + (n>1?'s':'') + ' ' + (qa ? 'nesta resposta' : 'neste passo') : 'Documentos');
    tab.title = n ? current.map(r => '📄 ' + DOCS[byId[r.doc]].short + (r.page ? ', p. ' + r.page : '') + ' · ' + r.role).filter((v, k, a) => a.indexOf(v) === k).join('\n') : 'Documentos-fonte';
  }
  function showTip() { if (!seen && !document.body.classList.contains('lbd-open')) tip.hidden = false; }
  function dismissIntro() {
    seen = true; tip.hidden = true; clearTimeout(timer);
    try { localStorage.setItem(INTRO_KEY, '1'); } catch { }
    side.querySelector('#lbd-intro')?.remove(); paintTab();
  }
  function intro() {
    if (seen || side.querySelector('#lbd-intro')) return;
    const box = document.createElement('div');
    box.id = 'lbd-intro';
    box.innerHTML = '<p><b>O que há aqui</b></p><p>Os documentos desta história: a investigação, o Diário Oficial, as notícias das escrituras e o pedido LAI, em português.</p><p>Busque e filtre, veja o PDF aqui, leia o texto ou abra em outra aba. Cada um está marcado como Oficial, Justiça, Imprensa, Pesquisa ou Estudo.</p><p>Quando a alça Documentos acende e mostra um número, o passo atual cita essa quantidade de documentos. A trilha sob o texto guarda os documentos citados até aqui.</p><button type="button">Entendi</button>';
    box.querySelector('button').onclick = () => { dismissIntro(); $('#lbd-q').focus(); };
    $('#lbd-list').before(box);
  }

  /* ---- live cues while the story plays ---- */
  const N = () => (window.M || []).length;
  function pos() {
    let b = -1, s = 0;
    try { b = cur; } catch { b = parseInt(document.querySelector('#ct')?.textContent, 10) - 1; }
    try { s = typeof sc === 'number' ? sc : 0; } catch { s = 0; }
    return [b, s];
  }
  const uniq = rs => rs.map(r => byId[r.doc]).filter((v, k, a) => v >= 0 && a.indexOf(v) === k);
  function update(flash) {
    const [b, s] = pos();
    current = qa ? qa.refs : (REFS[b + '.' + s] || []);
    currentDocs = uniq(current);
    paintTab(); paint(); paintTrack(b, s);
    tab.classList.remove('flash');
    if (flash && current.length) { void tab.offsetWidth; tab.classList.add('flash'); }
    if (b > 0) showTip();
  }
  function onPos() {
    const [b, s] = pos(); if (!(b >= 0)) return;
    const k = b + '.' + s; if (k === lastKey) return;
    lastKey = k; qa = null; update(true);
  }

  /* ---- the document trail, in the empty space under the text column ---- */
  const cap = document.querySelector('#cap'), tx = document.querySelector('#tx');
  const trk = document.createElement('section');
  trk.id = 'lbd-trk'; trk.setAttribute('aria-label', 'Documentos citados até aqui');
  trk.innerHTML = '<button type="button" class="lbd-th" title="Open the documents panel">📄 Document trail <span></span></button><ol></ol>';
  if (cap && tx) tx.after(trk);
  const tl = trk.querySelector('ol');
  function chips(rs, on) {
    const m = new Map();
    rs.forEach(r => { if (!m.has(r.doc)) m.set(r.doc, { doc: r.doc, pages: [], roles: new Set(), notes: [] }); const x = m.get(r.doc); if (r.page && !x.pages.includes(r.page)) x.pages.push(r.page); x.roles.add(r.role); x.notes.push(r.note); });
    return [...m.values()].map(x => {
      const d = DOCS[byId[x.doc]], role = x.roles.has('source') ? 'source' : 'cross-ref';
      return '<button type="button" class="' + (on ? 'on' : '') + '" data-d="' + esc(x.doc) + '"' + dp(x.pages[0]) + ' title="' + esc(d.t + '\n' + x.notes.join('\n')) + '">📄 ' + esc(d.short) + (x.pages.length ? ' · ' + (x.pages.length > 1 ? 'pp. ' : 'p. ') + x.pages.join(', ') : '') + ' <small>· ' + (role === 'source' ? 'fonte' : 'referência') + '</small></button>';
    }).join('');
  }
  function paintTrack(b, s) {
    if (!cap) return;
    const rows = []; let total = 0;
    for (let i = 0; i <= b && i < N(); i++) {
      const keys = Object.keys(REFS).filter(k => +k.split('.')[0] === i && (i < b || +k.split('.')[1] <= s)).sort((x, y) => +x.split('.')[1] - +y.split('.')[1]);
      if (!keys.length) continue;
      const here = i === b;
      const html = keys.map(k => chips(REFS[k], here && !qa && +k.split('.')[1] === s)).join('');
      total += keys.reduce((n, k) => n + uniq(REFS[k]).length, 0);
      rows.push('<li class="' + (here ? 'cur' : '') + '"><span>' + (i + 1) + ' · ' + esc(String(window.M[i][0]).replace(/<[^>]+>/g, '')) + '</span>' + html + '</li>');
    }
    if (qa && qa.refs.length) rows.push('<li class="qa"><span>Q&amp;A · ' + esc(qa.q) + '</span>' + chips(qa.refs, true) + '</li>');
    tl.innerHTML = rows.length ? rows.join('') : '<li class="lbd-none">No document cited yet. They appear here as the story cites them.</li>';
    trk.querySelector('.lbd-th span').textContent = currentDocs.length ? currentDocs.length + ' cited here · ' + total + ' so far' : total ? total + ' so far' : '';
    const last = tl.querySelector('li.qa') || tl.querySelector('li.cur') || tl.lastElementChild;
    if (last) requestAnimationFrame(() => { const top = last.offsetTop - tl.offsetTop; tl.scrollTop = last.offsetHeight > tl.clientHeight ? top : Math.max(0, top - tl.clientHeight + last.offsetHeight + 4); });
    fitTrack();
  }
  function fitTrack() { trk.classList.toggle('tight', trk.clientHeight < 64); }
  if (window.ResizeObserver) new ResizeObserver(fitTrack).observe(trk);
  tl.onclick = e => { const c = e.target.closest('button[data-d]'); if (c) openDoc(c.dataset.d, +c.dataset.p || undefined); };

  function openFromTab() {
    if (currentDocs.length === 1) { const r = current.find(x => x.page) || current[0]; openDoc(r.doc, r.page); }
    else { setOpen(true); back(); $('#lbd-list').scrollTop = 0; }
  }
  trk.querySelector('.lbd-th').onclick = openFromTab;

  // watch the beat counter and the scene dots; the player repaints both
  const counter = document.querySelector('#ct');
  if (counter) new MutationObserver(onPos).observe(counter, { childList: true, characterData: true, subtree: true });
  const dots = document.querySelector('#sc');
  if (dots) new MutationObserver(onPos).observe(dots, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  // Q&A answers cite documents too
  if (typeof window.answer === 'function') {
    const base = window.answer;
    window.answer = function (x) {
      const r = base.apply(this, arguments);
      try { qa = { id: x.id, q: x.q, refs: QA_REFS[x.id] || [] }; update(qa.refs.length > 0); } catch { }
      return r;
    };
  }

  /* ---- the page's Sources drawer links here ---- */
  const lsd = document.querySelector('#lsd');
  if (lsd) {
    lsd.querySelectorAll('[data-lbd-open]').forEach(b => b.onclick = () => { const id = b.getAttribute('data-lbd-open'); if (id) openDoc(id); else { setOpen(true); back(); } });
    const MAP = [[/2022010890/, 'do-1132'], [/Lei 2\.889/, 'do-1631'], [/Lei 2\.741/, 'do-1156'], [/150\.000/, 'do-1478'], [/lote 13|Lote 13/, 'do-1369'], [/investigacao|Investigação/, 'investigacao'], [/pedido LAI|12\.527/, 'pedido-lai']];
    lsd.querySelectorAll('li').forEach(li => {
      MAP.filter(([re]) => re.test(li.textContent)).map(([, id]) => id).filter((v, k, a) => a.indexOf(v) === k).forEach(id => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'lbd-from-src';
        b.textContent = '📄 ' + DOCS[byId[id]].short; b.title = 'Abrir a cópia no painel de Documentos'; b.onclick = () => openDoc(id); li.append(' ', b);
      });
    });
  }

  window.LBDocs = { open: openDoc, list: () => { setOpen(true); back(); }, close: () => setOpen(false), docs: DOCS, refs: REFS, qaRefs: QA_REFS, now: () => current.slice() };

  paintTab(); onPos();
  if (!seen) timer = setTimeout(showTip, 12000); // for someone who stays on the first part
  tip.onclick = () => setOpen(true);

  tab.onclick = openFromTab;
  bg.onclick = $('#lbd-x').onclick = () => setOpen(false);
  $('#lbd-bk').onclick = () => { back(); $('#lbd-q').focus(); };
  $('#lbd-q').oninput = e => { query = e.target.value; paint(); };
  side.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b && (b.closest('#lbd-list') || b.closest('#lbd-vb'))) view(b.dataset.v, DOCS[+b.dataset.i], +b.dataset.p || undefined); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !document.body.classList.contains('lbd-open')) return;
    side.classList.contains('viewing') ? back() : setOpen(false);
  });

  paint();
})();
