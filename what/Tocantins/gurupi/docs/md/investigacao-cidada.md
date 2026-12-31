# Investigação Cidadã Independente: Administração Municipal de Gurupi (TO), 2020–2026

**Autor:** Leandro Disconzi (pesquisador cidadão independente)  
**Município analisado:** Gurupi — Estado do Tocantins  
**Gestão analisada:** Prefeita Josiniane "Josi" Braga Nunes  
**Data do levantamento:** 31 de dezembro de 2026  

---

## 1. Introdução

Nós somos um grupo de pesquisa cidadã independente liderado por **Leandro Disconzi**. Não temos vínculo partidário, não ocupamos cargo público e não temos poder de polícia nem autoridade judicial. O que nós temos — e o que qualquer morador de Gurupi também tem — é o direito constitucional de acompanhar como o dinheiro público é gasto e como as terras e os atos da Prefeitura são administrados.

Nós decidimos fazer este levantamento porque, nos últimos anos, uma sequência de notícias e publicações oficiais de órgãos de controle (Tribunal de Contas do Estado, Ministério Público, Tribunal Regional Eleitoral, Câmara Municipal e Tribunal de Contas da União) levantou questionamentos sobre a gestão municipal de Gurupi a partir de 2020. Em vez de repetir boatos ou conclusões prontas de redes sociais, nós escolhemos o caminho mais trabalhoso e mais honesto: baixar e ler os documentos públicos oficiais, edição por edição, número por número.

O que você vai encontrar neste documento é o relato passo a passo de **cinco fases de pesquisa**, seguido de uma comparação direta entre o **vídeo divulgado pela prefeita Josi Nunes no fim de 2026 sobre as medidas para 2027** e o que os próprios registros oficiais mostram. No final, reunimos em uma lista objetiva todas as **inconsistências encontradas** e apresentamos um **Pedido Formal de Informações pela Lei de Acesso à Informação (Lei nº 12.527/2011)**, pronto para ser protocolado na Prefeitura e na Câmara Municipal de Gurupi.

Um aviso importante antes de começar: **este documento não acusa ninguém de crime**. O nosso papel não é condenar, mas apontar fatos documentados, mostrar onde os números públicos não fecham, indicar claramente o que **não** foi encontrado nos arquivos oficiais e fazer perguntas precisas que a administração pública tem o dever legal de responder com provas.

---

## 2. Fase 1 — O levantamento inicial de casos (desde 2020)

Na primeira etapa do nosso trabalho, nós reunimos a partir de reportagens e publicações de órgãos oficiais (TCE-TO, MPTO, TRE/DJE, Câmara Municipal e TCU) uma lista inicial de **17 casos** envolvendo possíveis irregularidades, questionamentos administrativos, prestação de contas ou gestão de recursos públicos em Gurupi a partir de 2020 [1].

A tabela abaixo apresenta os 17 casos levantados e as datas ou referências oficiais que serviram de ponto de partida para o nosso cruzamento:

| Nº | Caso | Data / Publicação Oficial de Referência |
|---:|---|---|
| 1 | Prestação de contas 2021 (irregularidades em créditos e bens patrimoniais) | Decisão recorrida no Boletim Oficial nº 3828, de 29/10/2025; publicação em 30/10/2025 |
| 2 | Prestação de contas 2023 (déficit atuarial, FUNDEB, créditos orçamentários) | Despacho 1514/2025-RELT2, de 26/11/2025, deferiu prorrogação de prazo |
| 3 | Prestação de contas 2022 (rejeição: déficit atuarial de R$ 407,3 mi, ITBI, FUNDEB) | Junho de 2026 (julgamento pela 1ª Câmara) |
| 4 | Suspensão de licitação de sinalização urbana (R$ 7 mi) | Boletim Oficial do TCETO nº 3795 |
| 5 | Doação de lotes no Trevo da Praia a familiares | Publicado no Diário Oficial do MPTO, edição nº 2404, de 03/06/2026 |
| 6 | Evento Celebra Saúde – uso de recursos da Saúde para promoção política | Publicado no Diário do MPTO de 15/05/2026 |
| 7 | Aumento salarial da prefeita, vice e secretários (Lei 2.741/2024) | 2026 (recomendação para revisão em 60 dias) |
| 8 | Portal da Transparência – omissão de dados de diárias | 03/02/2026 |
| 9 | Ação Civil Pública – gastos com Carnaval 2026 em meio à crise da saúde | Ajuizada em 04/02/2026; decisão judicial favorável à Prefeitura manteve o Carnaval |
| 10 | Emendômetro – propaganda eleitoral irregular (outdoor) | Sentença em setembro de 2026; multa de R$ 10 mil à prefeita e R$ 5 mil a Dorinha |
| 11 | AIJE 2020 – abuso de poder político e econômico (cestas básicas, cessão de servidores) | Acórdão publicado no DJE de 05/11/2025 |
| 12 | CPI da aposentadoria suspeita da prefeita | Apresentado em 03/09/2024 |
| 13 | Contratação irregular de servidores em período eleitoral (2024) | 2024 |
| 14 | Obra da UBS do Setor Bela Vista – execução de 19,77% com 90% do prazo | 17/02/2026 |
| 15 | Contratos de pavimentação e recapeamento no TCU | Pauta de julgamento em 1º/09/2026 |
| 16 | Fake news (uso de IA) – denúncia arquivada | 2024 |
| 17 | Operação da PF falsa (site clonado) | 06/10/2024 |

*Fonte: Levantamento inicial compilado em `tabela-casos.csv` [1].*

Essa lista não significa que todos os 17 casos sejam iguais em gravidade ou desfecho — note, por exemplo, que o caso 16 foi arquivado, o caso 17 envolve um site clonado com falsa operação da Polícia Federal e no caso 9 houve decisão judicial favorável à Prefeitura mantendo o Carnaval. O objetivo da Fase 1 foi apenas montar um mapa completo do que vinha sendo discutido publicamente para, em seguida, conferir o que constava nos atos oficiais da própria Prefeitura.

---

## 3. Fase 2 — O cruzamento com o Diário Oficial do Município (2020–2026)

Na segunda fase, nós reunimos e convertemos em texto pesquisável **1.639 edições do Diário Oficial do Município de Gurupi**, cobrindo o período de **2020 a 2026** (`do_txt/*.txt`) [2]. Em seguida, cruzamos os 17 casos da Fase 1 contra todo esse acervo, buscando números de processos, licitações, contratos, leis, portarias, nomes de empresas e objetos correspondentes.

O resultado consolidado em `matches.csv` [3] mostrou o seguinte:

- **7 dos 17 casos** apresentaram correspondências diretas no Diário Oficial do Município.
- Ao todo, foram registradas **91 ocorrências distribuídas em 86 edições (PDFs) únicas** do Diário Oficial (algumas edições trazem atos referentes a mais de um caso).

| Caso (nº da Fase 1) | Edições encontradas | Resumo do que o Diário Oficial mostra |
|---|---:|---|
| **4. Suspensão de licitação de sinalização urbana (R$ 7 mi)** | 9 | Pregão Eletrônico nº PE/2024.040-SRP-GPI-SEINFRA: avisos, prorrogações, suspensões *sine die*, republicações, Portaria nº 036/2025 suspendendo o pregão em razão do Despacho 1082/2025-RELT5-TCE/TO (valor estimado de **R$ 7.033.229,86**, ed. 1321, 10/09/2025) e revogação final na ed. 1328 (19/09/2025). |
| **6. Evento Celebra Saúde** | 5 | Adesão parcial à ARP nº 047.2/2024 para serviços de buffet (Real Fotografias e Eventos Ltda / Palaciu's Real Eventos, ed. 1370, 24/11/2025); inexigibilidade IL-2025-143-GPI-FMS e Contrato nº 236/2025 para locação de espaço da reunião anual e jantar de encerramento dos servidores da Saúde em 05/12/2025, no valor de **R$ 20.100,00** (eds. 1378 e 1379, 04–05/12/2025); portarias de fiscalização (eds. 1391 e 1435). |
| **7. Aumento salarial (Lei 2.741/2024 e Lei 2.889/2026)** | 2 | Lei Municipal nº 2.741, de 30/12/2024 (ed. extra 1156), que fixou o subsídio da Prefeita em **R$ 22.500,00**, do Vice-Prefeito em **R$ 18.000,00** e dos Secretários em **R$ 11.355,30**; e Lei Municipal nº 2.889, de 22/12/2026 (ed. 1631), que revogou os incisos I e II e o § 1º do art. 1º da Lei 2.741/2024 e fixou os novos subsídios a partir de 1º/01/2027 em **R$ 24.504,27** para a Prefeita e **R$ 12.477,92** para o Vice-Prefeito. |
| **9. Ação Civil Pública – Carnaval 2026** | 29 | Licitação e ata de trio elétrico, chamamento de patrocínio (Edital VIII/2025), decreto de camarotes (Decreto nº 0239/2026), portarias e extratos de contratações de dezenas de artistas nacionais e regionais, dispensas de serviços elétricos e material visual, horas extras e fiscalizações (eds. 1374 a 1445, de nov/2025 a mar/2026). |
| **13. Contratações em período eleitoral (2024)** | 7 | Entre 01/07/2024 e 09/07/2024 (eds. 1032 a 1038), centenas de extratos de contratos temporários e termos aditivos em diversas secretarias (Educação, Saúde, Infraestrutura, Assistência Social, AGD), inclusive publicações já dentro do período vedado pela Lei nº 9.504/97 e parte com dispensa de processo seletivo (art. 10, § 2º, Lei 2.422/2019). |
| **14. Obra da UBS do Setor Bela Vista** | 11 | Concorrência CE/2025.002-GPI-SEMUS e Contrato nº 121/2025 com a HR Serviços e Negócios para Empresas Ltda por **R$ 2.235.278,78** e prazo de 300 dias (ed. 1225, 11/04/2025); prorrogação da execução até 14/02/2027 (ed. 1468, 23/04/2026); aditivo de acréscimo de **R$ 186.871,44** (~8,3%, ed. 1497, 08/06/2026); comunicado de férias coletivas e interrupção parcial (ed. 1629, 18/12/2026). |
| **15. Contratos de pavimentação e recapeamento no TCU** | 28 | Adesão à ARP da AGETO com o Consórcio Edeconsil/JCGontijo de **R$ 34.623.873,24** (Contrato nº 167/2023, eds. 897–899, dez/2023), com supressão de R$ 1.007.577,30, seis termos aditivos, apostilamentos e paralisação/reinício; Contrato nº 188/2025 com a Edeconsil de **R$ 11.080.514,69** (Contrato de Repasse 908814, ed. 1277, 04/07/2025), com ordens de paralisação em jan/2026 e dez/2026; e Concorrência CE/2026.005 (Convênio 985028-2025) contratada com a Lemes e Lemes Construtora (ed. 1595, 28/10/2026). |

*Fonte: `matches.csv` [3] e edições correspondentes em `do_txt/` [2]. Total: 91 linhas em `matches.csv`, correspondentes a 86 arquivos PDF únicos.*

### Por que 10 dos 17 casos não aparecem no Diário Oficial do Município?

É fundamental explicar isso com clareza ao cidadão: **o fato de um caso não aparecer no Diário Oficial da Prefeitura não significa que ele não exista — nem que a Prefeitura o escondeu do seu diário**. Significa, na maior parte das vezes, que se trata de procedimentos conduzidos por **outros órgãos públicos**, cujos atos são publicados nos respectivos veículos oficiais:

- **Prestações de contas de 2021, 2022 e 2023 (casos 1, 2 e 3):** são julgadas pelo Tribunal de Contas do Estado do Tocantins (TCE-TO) e publicadas no Boletim Oficial do TCE-TO.
- **Doação de lotes no Trevo da Praia (caso 5):** a notícia oficial saiu no Diário Oficial do Ministério Público do Tocantins (MPTO, edição nº 2404, de 03/06/2026).
- **Portal da Transparência – diárias (caso 8):** envolve omissão de dados no portal, não um ato publicado no Diário.
- **Emendômetro (caso 10) e AIJE 2020 (caso 11):** são processos eleitorais que tramitam na Justiça Eleitoral (TRE-TO / DJE).
- **CPI da aposentadoria (caso 12):** é procedimento da Câmara Municipal.
- **Fake news / IA (caso 16) e Operação da PF falsa (caso 17):** são casos policiais/eleitorais externos à rotina de publicações administrativas do Executivo.

Entre esses 10 casos sem correspondência direta imediata na Fase 2, um chamou especialmente a nossa atenção por envolver patrimônio imobiliário e famílias de um povoado inteiro: **o caso 5 — "Doação de lotes no Trevo da Praia a familiares"**, publicado pelo MPTO em 03/06/2026. Por isso, nós decidimos mergulhar fundo no Trevo da Praia.

---

## 4. Fase 3 — Mergulho profundo no caso "Trevo da Praia" no Diário Oficial

Na terceira fase, nós vasculhamos todos os **1.639 arquivos** do Diário Oficial do Município em busca de qualquer referência ao povoado/distrito/loteamento **Trevo da Praia** (ignorando acentos, maiúsculas, quebras de linha e incluindo a grafia "TREVO PRAIA") [4].

Encontramos **133 menções em 54 edições** do Diário Oficial, entre dezembro de 2021 e dezembro de 2026. Cada menção foi lida dentro do ato completo a que pertence (`analise-trevo-da-praia.md` e `mencoes-trevo-da-praia.csv`) [4].

A distribuição das 133 menções por tema foi:
- **Eventos e cultura:** 62 menções (shows, Carnatrevo, Arraiá do Trevo, Festejo do Divino Pai Eterno, inauguração do asfalto).
- **Saúde:** 29 menções (UBS Trevo da Praia, pessoal, poço artesiano, manutenção).
- **REURB / regularização fundiária:** 28 menções (abertura do processo e editais de notificação).
- **Terras e lotes:** 5 menções (desmembramento de um lote e planta genérica).
- **Educação:** 4 menções (Escola Benevenuto Alves Moreira).
- **Outros:** 4 menções (praça, notificação de posturas, audiência pública).
- **Orçamento:** 1 menção (emenda para reforma da escola).

### O que NÃO foi encontrado no Diário Oficial

Antes de apontar qualquer ponto de atenção, precisamos dizer com total clareza o que **não** existe no acervo analisado:

> **Nenhuma das 133 menções no Diário Oficial do Município é lei, decreto, termo de doação, concessão ou venda de lote do Trevo da Praia a pessoa física.** Uma busca adicional por termos começados com `"doa..."` próximos de `"Trevo"` ou `"Praia"` em todas as 1.639 edições não encontrou nenhuma ocorrência [4].

### O que o Diário Oficial efetivamente mostra

Embora não exista ato de doação publicado, a leitura detalhada das 54 edições revelou **cinco pontos centrais** que precisam de esclarecimento:

#### 4.1. A REURB-S do Trevo da Praia e a lista de beneficiários nunca publicada
Em **10/10/2022** (edição 603), a prefeita Josiniane Braga Nunes determinou a abertura da **Regularização Fundiária Urbana de Interesse Social (REURB-S)** do "Loteamento Trevo da Praia" (Processo REURB nº 01/2022, tramitado sob o **processo administrativo nº 2022010890**), em imóvel privado [4]. O parecer social publicado na mesma edição registra que *"o núcleo urbano informal advém de uma área parcialmente cedida pelos Senhores Jovino Maria da Costa e Otalmir da Costa Gomes, iniciado no ano de 1980"*.

Depois do Edital de Notificação nº 01/2023 (27/03/2023, ed. 722), a Prefeitura publicou em **23/10/2024** (edição 1113) quatro editais notificando os proprietários registrais e confrontantes de um núcleo de **428.179,00 m²**, formado por quatro matrículas de origem:
- **Matrícula 45.390:** 132.551,00 m² dentro do núcleo;
- **Matrícula 25.286:** 270.784,00 m²;
- **Matrícula 54.196:** 17.113,00 m²;
- **Matrícula 54.197:** 1.054,00 m² [4].

Um mês depois, em **25/11/2024** (edição 1132), foi publicada a **Decisão de Conclusão da Regularização Fundiária nº 01/2024**, do mesmo **processo nº 2022010890** [2][4]. Curiosamente, o texto da decisão **não menciona o nome "Trevo da Praia"** e lista como matrículas originárias **"45.390, 20.457, 54.197 e 54.196"** (trocando a matrícula 25.286 por 20.457). E o ponto mais importante está no parágrafo sobre quem recebeu os lotes:

> *"Quanto aos ocupantes, estes estão devidamente identificados na listagem anexa à Certidão de Regularização Fundiária, devidamente vinculados à sua unidade imobiliária e ao seu respectivo direito real."* (Diário Oficial nº 1132, 25/11/2024, p. 21) [2][4].

**Essa listagem de ocupantes/beneficiários anexa à Certidão de Regularização Fundiária (CRF) nunca foi publicada no Diário Oficial.** Sem ela, nenhum cidadão consegue conferir quem recebeu escrituras no Trevo da Praia, qual lote recebeu e por qual critério.

*(Nota adicional: na edição 1113, de 23/10/2024, também há edital dirigido a Lusmar Soares Filho, CPF 198.531.301-49, informando que, após vistoria, seu imóvel na matrícula 45.389 corresponde ao lote nº 01, Quadra nº 16, Avenida Tocantins, com 5.477,08 m², sem perda do direito real de propriedade — uma retificação registral interna à REURB [4].)*

#### 4.2. O desmembramento do Lote 13, Quadra 37 — republicado 5 dias após o MPTO
Em **19/11/2025** (edição 1369), a prefeita publicou o **Decreto nº 1.451/2025**, aprovando o projeto e o desmembramento do **lote 13, da Quadra 37**, com área de **861,41 m²**, na Avenida Benevenuto Alves, Loteamento Trevo da Praia, conforme o **processo administrativo nº 2025102924001** (de 24/10/2025), firmado pelo responsável técnico Alder Mendonça de Abreu [2][4].

Em **03/06/2026**, o Diário Oficial do MPTO (edição nº 2404) publicou a referência ao caso "Doação de lotes no Trevo da Praia a familiares" [1]. **Cinco dias depois, em 08/06/2026** (edição 1497), a Prefeitura publicou novamente o **mesmo texto** de aprovação do desmembramento do lote 13 da Quadra 37 (mesmo memorial, mesmo processo `2025102924001`, mesmo responsável técnico), acrescentando a cláusula: *"revogadas as disposições em contrário, em especial o Decreto nº 1.451, de 19 de novembro de 2.025"* [2][4].

**Nenhum dos dois decretos informa quem é o proprietário do lote, quem requereu o desmembramento ou quais lotes resultaram da divisão.** O Diário também não explica o motivo da republicação. A proximidade de cinco dias em relação à publicação do MPTO é uma coincidência temporal que não prova irregularidade por si só, mas justifica plenamente pedir a íntegra do processo `2025102924001`.

#### 4.3. Proprietários notificados da área que também são servidores municipais
Os editais da REURB de 23/10/2024 (ed. 1113) notificam proprietários registrais e confrontantes — quase todos das famílias **Maria da Costa** e **Rodrigues da Costa** [4]. Ao cruzar esses nomes e CPFs com o próprio Diário Oficial, verificamos que três pessoas notificadas na REURB também aparecem ligadas ao quadro funcional do Município [4]:
- **Mauro Rodrigues da Costa** (CPF `598.349.431-72`, coincidente): servidor temporário em diversos contratos municipais (motorista da Educação em 2021, motorista da Saúde em 2021–2022, auxiliar de obras da Infraestrutura em 2025–2026).
- **Joana Pimentel Barros da Costa** (CPF `586.834.531-20`, notificada com o marido Joaquim Maria da Costa): mesmo nome da servidora efetiva matrícula 779, auxiliar de obras e serviços da Secretaria de Educação.
- **Vicente Maria da Costa** (CPF `335.641.241-87`): mesmo nome de quem foi nomeado "Chefe de Divisão III" na Secretaria Municipal de Administração em 18/03/2025 (o ato de nomeação não traz CPF, de modo que a identidade é provável, mas não comprovada).

Reforçamos: esses registros são de **proprietários/confrontantes notificados**, e não provam parentesco com a prefeita nem recebimento irregular de lotes. Também não encontramos nenhum titular ou beneficiário no Trevo com o sobrenome "Nunes" [4].

#### 4.4. O show de R$ 150.000,00 na inauguração do asfalto do Trevo da Praia
Ao mapear os eventos no povoado, chamou atenção o salto de valores nos cachês artísticos. Entre 2022 e 2025, os shows contratados para o Trevo da Praia (Divino Pai Eterno, aniversário da cidade, Carnatrevo, Arraiá) variaram entre **R$ 3.000,00 e R$ 15.500,00** [4].

Em **08/05/2026** (edição 1478), porém, foi publicada a contratação do cantor **Flaguim Moral** (F Moral Produções Ltda) por **R$ 150.000,00** para a inauguração do asfalto no Trevo da Praia — quase dez vezes o maior cachê anterior registrado no povoado [4]. Quatro dias depois (ed. 1480, 12/05/2026), uma retificação informou que a despesa *"será custeada com recursos provenientes do Termo de Convênio Nº 8 7010.000 00 103/2026, celebrado entre o Estado do Tocantins e o Município de Gurupi/TO, não se tratando de recurso próprio municipal"*, e um apostilamento (ed. 1492, 28/05/2026) registrou a contrapartida municipal de **1%** (R$ 1.500,00) [4]. Em junho de 2026, para o Arraiá do Trevo, também houve contratação de Chico Chokolate por **R$ 35.000,00** por duas apresentações (emenda parlamentar do vereador Walter Coelho complementada por recursos próprios) [4].

#### 4.5. Valor venal mínimo e inconsistências formais em atos do povoado
A planta genérica de valores publicada em 30/12/2024 (edição 1155) enquadra todos os imóveis do Trevo da Praia na **zona fiscal 6.1**, a **R$ 10,00/m²** — o menor valor da tabela municipal [4]. Além disso, encontramos erros formais em atos ligados ao povoado: divergência entre algarismo e valor por extenso no Contrato 055/2022 (`"R$ 3.000,00 (quatro mil reais)"`) e na portaria de 15/02/2023 de Rafael Barbosa (`"9.000,00 (nove mil e quinhentos reais)"`), erro de data na Portaria nº 109/2024 e declaração de inexigibilidade **após** a realização das apresentações na Portaria nº 197/2026 (`"As apresentações ocorreram"`) [4].

---

## 5. Fase 4 — Revisão dos 50 documentos do site da Prefeitura

Como o Diário Oficial não trouxe a lista de beneficiários do Trevo da Praia, na quarta fase nós revisamos **50 documentos** baixados diretamente do site da Prefeitura de Gurupi (`files-to-review.tgz`), incluindo notícias, PDFs de leis, planos, contas e recortes do Diário Oficial (`revisao-arquivos-site-prefeitura.md`) [5].

O resultado da triagem foi o seguinte:

| Relevância para o caso Trevo da Praia | Quantidade de arquivos |
|---|---:|
| Alta | 0 |
| Média | 5 |
| Baixa | 29 |
| Nenhuma (descartados) | 16 |
| **Total revisado** | **50** |

*Fonte: `revisao-arquivos-site-prefeitura.md` [5].*

Os **16 documentos sem relevância foram descartados**. Nenhum dos 50 arquivos trouxe lista de beneficiários de títulos do Trevo da Praia, termo de doação de lotes ou ato sobre o lote 13 da quadra 37 [5]. Entre os 5 documentos de relevância média, três notícias sobre entregas de títulos (2022 e 2026) tratavam de outros setores (Aeroporto, Vila Nova, Nova Fronteira, Jardim da Luz, Vila Independência e União I, IV e V), e um recorte do Diário (eds. 1475–1476, maio/2026) trazia a Decisão de Conclusão de REURB nº 01/2026 de outro processo (`2025092324001`), repetindo exatamente a mesma prática de não publicar a listagem anexa à CRF [5].

Ainda assim, a Fase 4 nos deu uma **pista decisiva**: no rodapé de uma notícia de 11/07/2025 sobre parceria com o senador Irajá (`010_0020`), apareceu o link de navegação: *"Próxima: Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial"* [5]. Isso comprovou que **houve entregas públicas de escrituras no Trevo da Praia após a conclusão da REURB de novembro de 2024** — e nos levou direto à Fase 5.

---

## 6. Fase 5 — As entregas de títulos nas notícias e os números que não fecham

Na quinta fase, nós coletamos e analisamos **17 matérias jornalísticas e notas oficiais** publicadas entre dezembro de 2024 e março de 2026 pela própria Secretaria de Comunicação da Prefeitura de Gurupi (Secom), pelo Tribunal de Justiça do Tocantins (TJTO/Corregedoria) e por veículos locais que reproduziram ou reescreveram os textos oficiais (Surgiu, Gazeta do Cerrado, Cleber Toledo, Conexão Tocantins e Portal LJ) [6].

O resultado do cruzamento (`comparativo-numeros.md`) revelou que **os números oficiais divulgados para o Trevo da Praia divergem entre si em praticamente todas as etapas** [6].

### Tabela comparativa das etapas e números divulgados

| Etapa / Evento | Número divulgado | O que a fonte afirma | Fonte e data |
|---|---:|---|---|
| **1ª etapa — Dez/2024 (anúncio prévio)** | **143** famílias | *"nesta quinta-feira, 143 famílias serão beneficiadas"* | Secom, 10/12/2024 (reprod. Surgiu) [7][8] |
| **Previsto para 10/01/2025 (anúncio prévio)** | **243** famílias | *"e no dia 10 de janeiro de 2025, outras 243 famílias terão acesso"* | Secom, 10/12/2024 (reprod. Surgiu) [7][8] |
| **1ª etapa — 12/12/2024 (após o evento)** | **139** famílias | *"entrega de títulos de regularização fundiária para 139 famílias"*; prefeita: *"hoje 139 famílias estão recebendo"* | Secom, 12/12/2024; Gazeta e Surgiu, 13/12/2024; TJTO, 13/12/2024 [9][10][11][12] |
| **Previsto para 10/01/2025 (após 12/12/2024)** | **104** títulos (total **243**) | *"no dia 10 de janeiro, outros 104 títulos serão entregues, totalizando 243 escrituras no Trevo da Praia"* | Secom, 12/12/2024 (reprod. Surgiu e Gazeta) [9][10][11] |
| **Entrega anunciada para 10/01/2025** | **Sem registro** | **Nenhuma matéria encontrada** no site da Prefeitura (API verificada de 13/12/2024 a 30/06/2025) nem em outros veículos | Busca em `comparativo-numeros.md` [6] |
| **Protocolo no cartório — Jul/2025** | **87** imóveis/títulos | *"protocolou no Cartório de Registro de Imóveis as Certidões de Regularização Fundiária (CRFs) para mais 87 imóveis"* / *"Com esses 87 novos títulos"* | Secom, 14/07/2025 (reprod. Surgiu, 14/07; Cleber Toledo, 15/07) [13][14][15] |
| **Protocolo no cartório — Jul/2025 (fala da prefeita)** | **67** títulos | Fala da prefeita na mesma matéria: *"para entregar mais esses 67 títulos"* | Secom, 14/07/2025 [13] |
| **Acumulado e total — Jul/2025** | **119** de **240** áreas | *"que já conta com 119 títulos entregues de um total de 240 áreas cadastradas"* | Secom, 14/07/2025 [13] |
| **2ª etapa — Ago/2025 (anúncio prévio)** | **91** famílias (e **142** em dez/2024) | *"mais 91 famílias serão beneficiadas"* e *"Em dezembro de 2024, outras 142 famílias já haviam sido contempladas"* (prefeita: *"já entregamos 142 escrituras e agora realizaremos mais 91 entregas"*) | Secom, 26/08/2025 (reprod. Conexão Tocantins e Portal LJ) [16][17][18] |
| **2ª etapa — 26/08/2025 (após o evento)** | **86** famílias (e **142** em dez/2024) | *"mais 86 famílias do povoado Trevo da Praia receberam as escrituras"*; legenda: *"beneficiou 86 famílias"*; repete *"142 famílias"* em dez/2024 | Secom, 27/08/2025 (reprod. Surgiu) [19][20] |
| **3ª etapa — 18/03/2026** | **Sem número** (Secom) / **71** títulos (TJTO) | Secom diz apenas *"diversos moradores da região"*, sem informar quantos. TJTO informa: *"foram 71 títulos entregues às famílias do Trevo da Praia, em Gurupi"* | Secom e Surgiu, 19/03/2026; TJTO, 23/03/2026 [21][22][23] |

*Fonte: Verificação direta dos 17 arquivos em `trevo-da-praia/noticias-titulos/` e `comparativo-numeros.md` [6].*

### Onde a aritmética não fecha

Quando colocamos os números oficiais lado a lado, ficam evidentes seis divergências que nenhuma fonte explica [6]:

1. **Dezembro de 2024 tem três números diferentes (143, 139 e 142):** anunciou-se 143 em 10/12/2024; após o evento, Prefeitura e TJTO registraram 139; oito meses depois, em agosto de 2025, a própria Prefeitura e a fala da prefeita passaram a citar 142.
2. **"243" aparece como etapa e como total:** em 10/12/2024, o secretário falou em "outras 243 famílias" para janeiro de 2025; em 12/12/2024, o texto corrigiu para "outros 104 títulos, totalizando 243 escrituras" (139 + 104 = 243).
3. **A entrega de 10/01/2025 desapareceu da cobertura oficial:** não há uma única matéria confirmando se esses 104 títulos foram entregues ou se a data foi cancelada/adiada.
4. **Julho de 2025 traz 87 e 67 no mesmo texto — e 119 entregues de 240 áreas:** além da diferença de 20 títulos entre o texto da Secom (87) e a fala da prefeita (67), o número de **119 títulos já entregues** não bate com dezembro de 2024 (139, 142 ou 143), e o total de **240 áreas cadastradas** não bate com o total de **243** previsto em dezembro de 2024. Além disso, 119 + 87 = 206 (e 119 + 67 = 186), ambos abaixo de 240.
5. **Agosto de 2025 cai de 91 para 86:** anunciou-se 91 famílias em 26/08/2025 e noticiou-se 86 após o evento em 27/08/2025, sem explicação para a diferença de 5.
6. **A soma das três etapas ultrapassa o total de áreas cadastradas:** se somarmos apenas os números publicados após cada evento — **139** (dez/2024) + **86** (ago/2025) + **71** (mar/2026, TJTO) — chegamos a **296 títulos** (ou **299**, usando 142 em dez/2024). Ambos os totais ultrapassam tanto as **240 áreas cadastradas** quanto as **243 escrituras previstas**. Isso sugere que as notas podem estar misturando bases de contagem diferentes (famílias, imóveis, lotes ou etapas), mas nenhuma fonte esclarece qual é a base real.

### Os seis beneficiários nomeados nas notícias

Ao longo de todas as 17 matérias, apenas **seis moradores beneficiários** são citados nominalmente [6]:
1. **Carlos Fonseca** (Secom 12/12/2024; Surgiu e Gazeta 13/12/2024);
2. **Antônio Alves Feitosa** (TJTO 13/12/2024);
3. **Marluce Maria Borges** (Secom e Surgiu 27/08/2025);
4. **Adianna Barreira** (Secom e Surgiu 27/08/2025 — única beneficiária nomeada em legenda de foto);
5. **Edivaldo Santos Ramalho** (Secom e Surgiu 27/08/2025);
6. **João Batista Bispo** (Secom e Surgiu 19/03/2026; TJTO 23/03/2026).

**Nenhum desses seis nomes aparece na lista de proprietários registrais e confrontantes notificados na REURB de 2024 (edição 1113)** [6]. Há apenas coincidências parciais no Diário Oficial que **não provam identidade nem parentesco** (por exemplo, "Marluce Maria Borges" aparece como professora contratada temporária da Educação em 2020–2026 sem indicação de lotação; "Adianna Barreira da Costa" e "Carlos Fonseca Soares" aparecem em listas gerais do IPTU Premiado 2026; "João Batista Bispo Ramos" é servidor efetivo) [6]. Mais uma vez, **somente a listagem oficial anexa à CRF pode confirmar quem realmente recebeu cada lote**.

---

## 7. O vídeo da prefeita sobre 2027 — O discurso diante dos registros oficiais

No fim de 2026, a prefeita Josi Nunes publicou um vídeo dirigido à população de Gurupi falando sobre a situação financeira do município e anunciando medidas de contenção para 2027 [24]. Nós transcrevemos e conferimos cada trecho do vídeo frente ao que consta no próprio Diário Oficial do Município.

### O que a prefeita diz no vídeo

Logo no início, a prefeita descreve um quadro de aperto financeiro e pede controle rigoroso dos gastos:

> *"Assim como muitos municípios brasileiros, Gurupi enfrenta um cenário financeiro desafiador e 2027 ainda será um ano de muitas incertezas. Diante dessa realidade, precisamos fazer alguns ajustes administrativos, colocar tudo na ponta do lápis e agir com responsabilidade na aplicação dos recursos públicos."* — Vídeo de Josi Nunes, `(0:16)` a `(0:36)` [24].

Em seguida, ela anuncia duas medidas concretas de corte e reorganização para 2027:

> *"A retomada da jornada de oito horas de trabalho para os servidores. Essa reorganização vai nos permitir otimizar nossas equipes, reduzir despesas e melhorar o atendimento à nossa população. Outra medida é repensar nosso calendário de eventos, como por exemplo, o nosso carnaval, que faz parte da nossa tradição e movimenta a economia da nossa cidade."* — `(0:53)` a `(1:19)` [24].

Sobre o Carnaval de 2027, ela afirma:

> *"Ao longo da nossa gestão, o carnaval sempre foi realizado também com o apoio e os recursos de importantes parceiros. Infelizmente, para 2027, até o momento, não conseguimos viabilizar todos os recursos necessários para a realização desta festa. Seguimos em busca, mas precisamos ter responsabilidade e respeitar as prioridades da nossa população."* — `(1:25)` a `(1:46)` [24].

E encerra o pronunciamento com um compromisso de transparência:

> *"Meu compromisso é manter uma gestão transparente, com responsabilidade financeira e, acima de tudo, com respeito às necessidades da nossa gente."* — `(2:00)` a `(2:14)` [24].

### O que os registros oficiais mostram em contraponto

Colocar o discurso da prefeita ao lado do Diário Oficial do Município revela quatro contrastes objetivos que merecem explicação pública:

#### 7.1. "Sem recursos para o Carnaval 2027" vs. os gastos publicados do Carnaval 2026
No vídeo, a prefeita afirma que o município não conseguiu viabilizar recursos para o Carnaval 2027 e que precisa respeitar as prioridades da população. Apenas dez meses antes, porém, o **Carnaval 2026** foi alvo de uma **Ação Civil Pública** ajuizada em **04/02/2026** questionando os gastos com a festa em meio à crise da saúde (mantida por decisão judicial favorável à Prefeitura) [1].

Nós auditamos todas as **29 edições do Diário Oficial** ligadas ao Carnaval 2026 (`matches.csv` e `do_txt/`) [2][3]. O levantamento direto dos extratos e homologações publicados mostra:
- **66 contratos de inexigibilidade** para apresentações musicais e entretenimento (publicados entre 22/12/2025 e 13/02/2026), somando **R$ 3.148.500,00** — incluindo cachês como **Vitinho Imperador** (R$ 250.000,00, Contrato 244/2025, ed. 1395), **Banda Rapazolla** (R$ 230.000,00, Contrato 002/2026, ed. 1398), **Banda Patchanka** (R$ 220.000,00, Contrato 242/2025, ed. 1390), **Jefferson Morais** (R$ 220.000,00, IL/2026.014, ed. 1413), **Banda Patrulha do Samba** (R$ 200.000,00, Contrato 063/2026, ed. 1425), **Glow Produções** (R$ 168.000,00, Contrato 041/2026, ed. 1417) e **Banda Voadois** (R$ 150.000,00, Contrato 243/2025, ed. 1390) [2].
- **2 dispensas de licitação homologadas** na edição 1423 (10/02/2026) com valor publicado: **R$ 57.000,00** para instalação, manutenção e retirada de materiais elétricos do circuito (DL-2025-010-GPI-SECULT) e **R$ 26.200,00** para wind banners e camisetas personalizadas (Natalya Brindes Ltda), somando **R$ 83.200,00** [2].
- **Total mínimo verificado com valor publicado no Diário Oficial: R$ 3.231.700,00.**
- **O que não tem valor publicado no Diário:** diversos outros itens do Carnaval 2026 aparecem no Diário sem valor nos extratos ou portarias, como a Ata de Registro de Preços para locação de **trio elétrico** (ed. 1406, 20/01/2026), **brinquedos infláveis** da matinê (ed. 1431), **hospedagem de artistas** (ed. 1434), **água mineral, caixas térmicas, mesa de som e refrigerantes do camarote institucional** (ed. 1435) e o **decreto de horas extras** no período do carnaval (ed. 1422) [2][3].

Além disso, embora a prefeita diga que o carnaval sempre contou com *"o apoio e os recursos de importantes parceiros"* `(1:25)`, **os extratos dos contratos publicados no Diário Oficial não discriminam quanto do total saiu de recursos próprios municipais, quanto veio de convênios/emendas e quanto foi efetivamente arrecadado com cotas de patrocínio** (Chamamento Público nº VIII/2025, ed. 1393) ou camarotes (Decreto nº 0239/2026, ed. 1425) [2].

#### 7.2. "Colocar tudo na ponta do lápis" vs. Show de R$ 150.000,00 no Trevo da Praia
Três meses depois do Carnaval 2026, em maio de 2026, a Prefeitura contratou o show de **Flaguim Moral** por **R$ 150.000,00** para a inauguração do asfalto no Trevo da Praia (ed. 1478, 08/05/2026) — valor quase dez vezes superior aos cachês locais anteriores no povoado (R$ 3.000,00 a R$ 15.500,00) [4]. Ainda que a retificação (ed. 1480) e o apostilamento (ed. 1492) registrem custeio por convênio estadual (`Termo de Convênio Nº 8 7010.000 00 103/2026`) com contrapartida municipal de 1%, trata-se de dinheiro público estadual e municipal aplicado em evento festivo no mesmo ano em que, segundo o vídeo, o cenário financeiro já exigia cortes drásticos para 2027.

#### 7.3. "Reduzir despesas" e jornada de 8h para servidores vs. novo subsídio da prefeita a partir de 1º/01/2027
O contraste mais direto aparece na **edição nº 1631 do Diário Oficial, de 22 de dezembro de 2026** — no mesmo encerramento de ano em que a prefeita gravou o vídeo anunciando aperto financeiro e o retorno à jornada de 8 horas para os servidores em 2027 [2][24].

Naquela edição foi sancionada pela própria prefeita a **Lei Municipal nº 2.889, de 22 de dezembro de 2026**, com entrada em vigor no *"primeiro dia do mês subsequente ao de sua publicação"* — ou seja, **1º de janeiro de 2027** [2]. Compare os dois textos oficiais:

| Agente político | Lei nº 2.741/2024 (ed. extra 1156, 30/12/2024) | Lei nº 2.889/2026 (ed. 1631, 22/12/2026 — vigor em 1º/01/2027) | Variação |
|---|---:|---:|---:|
| **Prefeita Municipal** | R$ 22.500,00 | **R$ 24.504,27** | **+R$ 2.004,27 (+8,91%)** |
| **Vice-Prefeito** | R$ 18.000,00 | **R$ 12.477,92** | -R$ 5.522,08 (-30,68%) |
| **Secretários Municipais** | R$ 11.355,30 | *(inciso III mantido pela Lei 2.741/2024)* | — |

*Fonte: Diário Oficial de Gurupi, ed. extra nº 1156 (30/12/2024, p. 282) e ed. nº 1631 (22/12/2026, pp. 5–6) [2].*

A Lei nº 2.889/2026 registra em seu art. 1º, parágrafo único, que *"os valores fixados resultam de recomposição inflacionária até 31 de dezembro de 2025, a partir dos subsídios anteriores à Lei nº 2.741/2024, e não produzem efeitos retroativos"* [2]. Ainda que legalmente justificada como recomposição inflacionária após a recomendação de revisão da Lei 2.741/2024 [1], o fato objetivo é que **o subsídio mensal da Prefeita passa de R$ 22.500,00 para R$ 24.504,27 exatamente em 1º de janeiro de 2027** — o mesmo dia em que começa o ano de austeridade, cortes de eventos e retomada da jornada de 8 horas anunciados no vídeo.

#### 7.4. "Gestão transparente" vs. listas de beneficiários e informações não publicadas
A prefeita conclui o vídeo reafirmando: *"Meu compromisso é manter uma gestão transparente"* `(2:00)` [24]. No entanto, nos documentos que analisamos, a transparência ativa falhou em pontos essenciais:
- A **listagem de ocupantes/beneficiários anexa à CRF** da REURB-S do Trevo da Praia (processo `2022010890`, ed. 1132) **nunca foi publicada** — prática repetida na Decisão nº 01/2026 de outro processo (`2025092324001`, eds. 1475–1476) [4][5].
- Os **decretos de desmembramento** do lote 13, quadra 37 (eds. 1369 e 1497) **não identificam proprietário, requerente nem lotes resultantes** [4].
- As **notícias oficiais** sobre as entregas de títulos no Trevo da Praia trazem **números incompatíveis entre si** e, na 3ª etapa (19/03/2026), sequer informam quantos títulos foram entregues [6].
- Além disso, consta na lista inicial de casos o questionamento de **03/02/2026** sobre omissão de dados de diárias no Portal da Transparência [1].

---

## 8. Inconsistências encontradas (resumo numerado)

Abaixo, reunimos de forma direta todas as inconsistências e lacunas documentais identificadas nas cinco fases da pesquisa e na comparação com o vídeo de 2027, cada uma acompanhada de sua fonte:

1. **Lista de beneficiários da REURB-S do Trevo da Praia não publicada:** A Decisão de Conclusão da Regularização Fundiária nº 01/2024 (processo `2022010890`) afirma que os ocupantes *"estão devidamente identificados na listagem anexa à Certidão de Regularização Fundiária"*, mas essa listagem nunca foi publicada no Diário Oficial nem localizada nos 50 documentos do site da Prefeitura. *(Fonte: Diário Oficial nº 1132, 25/11/2024, p. 21; `analise-trevo-da-praia.md`; `revisao-arquivos-site-prefeitura.md` [2][4][5].)*
2. **Divergência no número de matrículas originárias do processo 2022010890:** Os editais de notificação de 23/10/2024 listam as matrículas `45.390, 25.286, 54.196 e 54.197`, enquanto a Decisão de Conclusão nº 01/2024 (25/11/2024) lista `45.390, 20.457, 54.197 e 54.196` (substituindo 25.286 por 20.457) e omite o nome "Trevo da Praia". *(Fonte: Diário Oficial nº 1113, 23/10/2024, e nº 1132, 25/11/2024 [2][4].)*
3. **Desmembramento do lote 13, quadra 37 sem identificação de proprietário/requerente e republicado 5 dias após publicação do MPTO:** O Decreto nº 1.451/2025 (19/11/2025, processo `2025102924001`) foi republicado em 08/06/2026 revogando o decreto anterior, cinco dias depois da publicação no Diário Oficial do MPTO (ed. 2404, 03/06/2026), sem explicar o motivo e sem nomear proprietário, requerente ou lotes resultantes. *(Fonte: Diário Oficial nº 1369, 19/11/2025, e nº 1497, 08/06/2026; `tabela-casos.csv` [1][2][4].)*
4. **Três números distintos para a entrega de dezembro de 2024 (143, 139 e 142):** 143 anunciadas em 10/12/2024; 139 reportadas em 12–13/12/2024 (Prefeitura e TJTO); 142 citadas retroativamente em 26–27/08/2025 (Secom e fala da prefeita). *(Fonte: Secom 10/12/2024, 12/12/2024, 26/08/2025 e 27/08/2025; TJTO 13/12/2024 [7][9][12][16][19].)*
5. **"243" usado como etapa e depois como total — e ausência total de registro da entrega de 10/01/2025:** Em 10/12/2024 falava-se em "outras 243 famílias" em 10/01/2025; em 12/12/2024 mudou para "outros 104 títulos, totalizando 243 escrituras". Nenhuma notícia da Prefeitura (entre 13/12/2024 e 30/06/2025) ou de outros veículos confirma se a entrega de 10/01/2025 aconteceu. *(Fonte: Secom 10/12/2024 e 12/12/2024; `comparativo-numeros.md` [6][7][9].)*
6. **Divergência interna em julho de 2025 (87 vs. 67) e acumulado incompatível (119 de 240):** A mesma matéria oficial fala em protocolar CRFs para **87 imóveis/títulos**, cita fala da prefeita prometendo entregar **67 títulos**, informa **119 títulos já entregues** (número que não bate com 139, 142 ou 143) e fixa o total em **240 áreas cadastradas** (divergente das 243 previstas em dez/2024). *(Fonte: Secom 14/07/2025; Surgiu 14/07/2025; Cleber Toledo 15/07/2025 [13][14][15].)*
7. **Divergência em agosto de 2025 (91 vs. 86):** Anunciou-se 91 famílias em 26/08/2025 e reportou-se 86 após o evento em 27/08/2025, sem explicação. *(Fonte: Secom 26/08/2025 e 27/08/2025 [16][19].)*
8. **Omissão do número pela Prefeitura na 3ª etapa (março/2026) e soma superior ao total de áreas:** A Secom (19/03/2026) não informa quantas escrituras foram entregues em 18/03/2026; o TJTO (23/03/2026) informa **71 títulos**. A soma das etapas pós-evento (139 + 86 + 71 = **296**, ou 142 + 86 + 71 = **299**) ultrapassa tanto as 240 áreas cadastradas quanto as 243 previstas. *(Fonte: Secom 19/03/2026; TJTO 23/03/2026; `comparativo-numeros.md` [6][21][23].)*
9. **Nenhum dos 6 beneficiários nomeados coincide com os proprietários notificados na REURB:** Os 6 moradores citados nas notícias não constam na lista de notificados da edição 1113 (23/10/2024), enquanto três proprietários notificados (famílias Maria da Costa / Rodrigues da Costa) aparecem ligados ao quadro de servidores municipais. *(Fonte: Diário Oficial nº 1113, 23/10/2024; `analise-trevo-da-praia.md`; `comparativo-numeros.md` [4][6].)*
10. **Falta de transparência sobre a origem dos recursos do Carnaval 2026 (mínimo de R$ 3.231.700,00 publicados) e despesas sem valor no Diário:** Os extratos de 66 contratos artísticos (R$ 3.148.500,00) e 2 dispensas (R$ 83.200,00) não detalham a divisão entre recursos próprios, convênios e patrocínios, e vários serviços (trio elétrico, hospedagem, camarote, brinquedos) foram publicados sem valor. *(Fonte: 29 edições do Diário Oficial listadas em `matches.csv`, eds. 1374 a 1445 [2][3].)*
11. **Contraste entre o discurso de austeridade para 2027 e o aumento do subsídio da Prefeita a partir de 1º/01/2027:** Enquanto o vídeo anuncia retorno à jornada de 8h dos servidores e corte do Carnaval 2027 por falta de recursos, a Lei Municipal nº 2.889/2026 (sancionada em 22/12/2026 com vigência em 1º/01/2027) elevou o subsídio da Prefeita de R$ 22.500,00 (Lei 2.741/2024) para R$ 24.504,27 (+8,91%). *(Fonte: Diário Oficial ed. extra nº 1156, 30/12/2024, e nº 1631, 22/12/2026; transcrição do vídeo [2][24].)*
12. **Erros formais em atos do Diário Oficial:** Divergência entre valor numérico e por extenso em contratos/portarias do Trevo da Praia (Contrato 055/2022 e portaria de 15/02/2023), inexigibilidade declarada após a ocorrência das apresentações (Portaria nº 197/2026) e erro de grafia de valores em extratos do Carnaval 2026 (ex.: `R16.000,00` no Contrato 053/2026). *(Fonte: `analise-trevo-da-praia.md`; Diário Oficial nº 1417, 03/02/2026 [2][4].)*

---

## 9. Pedido Formal de Informações (Lei de Acesso à Informação — Lei nº 12.527/2011)

O texto abaixo está pronto para ser preenchido e protocolado (presencialmente, via e-SIC/Portal da Transparência ou por e-mail institucional) tanto na **Prefeitura Municipal de Gurupi** quanto na **Câmara Municipal de Gurupi**. Uma cópia avulsa e formatada deste pedido encontra-se no arquivo `pedido-LAI-prefeitura-camara.docx`.

---

### PEDIDO DE ACESSO À INFORMAÇÃO — LEI FEDERAL Nº 12.527/2011

**À Excelentíssima Senhora**  
**JOSINIANE BRAGA NUNES**  
Prefeita Municipal de Gurupi — Estado do Tocantins  

**À Excelentíssima Presidência da**  
**CÂMARA MUNICIPAL DE GURUPI — Estado do Tocantins**  

**Requerente:** `[NOME]`  
**CPF:** `[CPF]`  
**E-mail para recebimento da resposta:** `[E-MAIL]`  
**Data:** `[DATA]`  

Com fundamento no art. 5º, inciso XXXIII, e no art. 37, § 3º, inciso II, da Constituição Federal, bem como na **Lei Federal nº 12.527/2011 (Lei de Acesso à Informação)**, venho respeitosamente requerer o fornecimento, preferencialmente em formato digital aberto (PDF pesquisável e/ou planilhas CSV/XLSX), das informações e cópias integrais dos documentos públicos abaixo discriminados, referentes à regularização fundiária e atos imobiliários no **Distrito/Povoado Trevo da Praia**, aos gastos com o **Carnaval 2026** e ao show de inauguração do asfalto no Trevo da Praia:

1. **Certidão de Regularização Fundiária (CRF) e listagem completa de beneficiários do Processo nº 2022010890:** Cópia integral da CRF emitida em decorrência da Decisão de Conclusão da Regularização Fundiária nº 01/2024 (Diário Oficial nº 1132, de 25/11/2024), acompanhada da **listagem nominal completa de todos os ocupantes/beneficiários** anexa à CRF, com a vinculação de cada beneficiário à respectiva unidade imobiliária (lote e quadra) e ao direito real outorgado.

2. **Detalhamento por etapa das entregas de títulos no Trevo da Praia:** Para cada uma das etapas anunciadas ou realizadas — **dezembro de 2024** (12/12/2024), **janeiro de 2025** (anunciada para 10/01/2025), **julho de 2025** (protocolo de 14/07/2025), **agosto de 2025** (26/08/2025) e **março de 2026** (3ª etapa, 18/03/2026) — informar:
   - a) se a entrega ocorreu efetivamente (esclarecendo expressamente se a etapa prevista para **10/01/2025** foi realizada, adiada ou cancelada);
   - b) o número exato de títulos efetivamente entregues em cada etapa;
   - c) a relação nominal completa dos beneficiários de cada etapa, indicando o **lote, a quadra e o número da matrícula** de cada imóvel titulado.

3. **Esclarecimento sobre as divergências nos números oficialmente divulgados:** Informar formalmente qual é o número exato e correto em cada conjunto de dados divergentes publicados pela Comunicação da Prefeitura e pelo TJTO, explicando o motivo de cada diferença:
   - a) **139, 142 ou 143** famílias/títulos em dezembro de 2024;
   - b) **243** como etapa de janeiro/2025 versus total de duas etapas (139 + 104);
   - c) **67 ou 87** títulos em julho de 2025, bem como a composição do acumulado de **119 títulos entregues** informado em 14/07/2025;
   - d) **86 ou 91** famílias em agosto de 2025;
   - e) a quantidade oficial da 3ª etapa em 18/03/2026 (**71** segundo o TJTO) e por que a soma das etapas divulgadas ultrapassa o total de 240/243 áreas.

4. **Localização e situação das 240 áreas cadastradas:** Relação, mapa/planta de localização e situação cadastral e registral atual de **todas as 240 áreas cadastradas** no Distrito Trevo da Praia (mencionadas na nota oficial de 14/07/2025), esclarecendo ainda a diferença em relação ao total de 243 áreas mencionado em dezembro de 2024.

5. **Comprovação de registro em cartório:** Comprovantes oficiais de protocolo e de registro definitivo no **Cartório de Registro de Imóveis de Gurupi** referentes às CRFs e aos títulos individuais entregues no Trevo da Praia em todas as etapas.

6. **Critérios de enquadramento e verificação de vínculos com o poder público:** Informar os critérios objetivos adotados para enquadramento na modalidade REURB-S e seleção dos beneficiários no Trevo da Praia, e declarar expressamente **se algum beneficiário de título ou lote no Trevo da Praia é servidor público municipal (efetivo, comissionado ou temporário), agente político (prefeita, vice-prefeito, secretário ou vereador) ou parente até o 3º grau de autoridade municipal**, indicando, em caso positivo, o nome, o vínculo e o fundamento legal da titulação.

7. **Processo administrativo nº 2025102924001 (Desmembramento do Lote 13, Quadra 37):** Cópia integral do processo administrativo nº `2025102924001` (de 24/10/2025), referente ao desmembramento do lote 13, da Quadra 37 (861,41 m², Avenida Benevenuto Alves, Loteamento Trevo da Praia), contendo:
   - a) identificação do **requerente** e do **proprietário registral** do imóvel;
   - b) memorial descritivo e planta indicando os **lotes resultantes** do desmembramento;
   - c) **justificativa formal** para a republicação do ato em **08/06/2026** (Diário Oficial nº 1497) com revogação expressa do Decreto nº 1.451/2025 (Diário Oficial nº 1369, de 19/11/2025).

8. **Matrículas originárias e derivadas do núcleo do Trevo da Praia:** Informações e cópias das certidões constantes nos autos administrativos referentes às **matrículas nº 45.390, 25.286, 54.196 e 54.197**, bem como esclarecimento sobre a menção à **matrícula nº 20.457** na Decisão de Conclusão nº 01/2024 (Diário Oficial nº 1132, em vez de 25.286), e listagem das matrículas abertas após a conclusão da REURB.

9. **Gastos totais com o Carnaval 2026 (valor total e por fonte de recurso):** Relatório financeiro consolidado e notas de empenho/liquidação/pagamento de **todos os gastos realizados com o Carnaval de Gurupi 2026** (incluindo os 66 contratos artísticos/entretenimento, dispensas de licitação, locação de trio elétrico, estrutura, sonorização, hospedagem, alimentação, camarotes, matinê e horas extras), discriminando:
   - a) o **valor total empenhado e pago**;
   - b) o detalhamento **por fonte de recurso** (recursos próprios do Município, convênios estaduais ou federais, emendas parlamentares, arrecadação efetiva do Chamamento Público de patrocínios nº VIII/2025 e receita de camarotes do Decreto nº 0239/2026).

10. **Show de Flaguim Moral (R$ 150.000,00) e Termo de Convênio estadual:** Cópia integral do processo de contratação do show de **Flaguim Moral** (F Moral Produções Ltda, R$ 150.000,00, Diário Oficial nº 1478, de 08/05/2026) na inauguração do asfalto do Trevo da Praia, bem como cópia integral do **Termo de Convênio nº 8 7010.000 00 103/2026** celebrado com o Estado do Tocantins (incluindo plano de trabalho, comprovação da contrapartida municipal de 1% mencionada na edição 1492 e prestação de contas).

11. **Prazo legal para resposta:** Nos termos do **art. 11, §§ 1º e 2º, da Lei Federal nº 12.527/2011**, requer-se o fornecimento das informações no prazo legal de **20 (vinte) dias**, prorrogável por mais **10 (dez) dias** mediante justificativa expressa e prévia ciência ao requerente. Na hipótese de algum dado pessoal sensível (como CPF completo) necessitar de tarjamento conforme a LGPD (Lei nº 13.709/2018), requer-se o fornecimento integral dos demais dados públicos (nome, lote, quadra, matrícula, valores e atos), preservando o interesse público e a transparência administrativa.

Termos em que pede e aguarda resposta.

Gurupi — TO, `[DATA]`.

______________________________________________  
**`[NOME]`**  
CPF: `[CPF]`  
E-mail: `[E-MAIL]`  

---

## 10. Próximos passos

Com este relatório concluído e todas as fontes conferidas, os próximos passos do nosso trabalho cidadão são claros e objetivos:

1. **Protocolar o Pedido de Acesso à Informação (LAI)** na Prefeitura Municipal de Gurupi (via e-SIC / protocolo oficial) e na Presidência da Câmara Municipal de Gurupi, guardando os números de protocolo e a data de recebimento.
2. **Acompanhar o prazo legal de 20 dias** (prorrogável por mais 10 dias com justificativa). Em caso de omissão ou negativa sem amparo legal, interpor recurso administrativo previsto na própria Lei nº 12.527/2011 e comunicar aos órgãos de controle.
3. **Conferir a documentação recebida:** assim que a Prefeitura entregar a CRF do processo `2022010890` com a lista de beneficiários, o processo `2025102924001` (lote 13, quadra 37) e a prestação de contas detalhada do Carnaval 2026, nós faremos o cruzamento público para verificar se as inconsistências foram esclarecidas.
4. **Consulta registral complementar:** caso necessário, obter certidões atualizadas das matrículas `45.390`, `25.286`, `20.457`, `54.196` e `54.197` diretamente no Cartório de Registro de Imóveis de Gurupi (documentos públicos de acesso garantido pela Lei de Registros Públicos).
5. **Publicação aberta dos resultados:** independentemente do que os documentos venham a confirmar — seja a regularidade das entregas ou a confirmação de falhas administrativas —, nós tornaremos pública a resposta oficial da Prefeitura e da Câmara com o mesmo rigor factual adotado neste documento.

---

## Fontes e Referências

[1] `tabela-casos.csv` — Levantamento inicial de 17 casos compilados pelo pesquisador cidadão Leandro Disconzi a partir de notícias e órgãos oficiais (TCE-TO, MPTO, TRE/DJE, Câmara Municipal e TCU), `/workspace/gurupi/tabela-casos.csv`.  
[2] `do_txt/*.txt` — Acervo de 1.639 edições em texto do Diário Oficial do Município de Gurupi (2020–2026), `/workspace/gurupi/do_txt/`, com destaque para as edições: nº 603 (10/10/2022), nº 722 (27/03/2023), nº 1113 (23/10/2024), nº 1132 (25/11/2024), nº 1155 (30/12/2024), edição extra nº 1156 (30/12/2024 — Lei nº 2.741/2024), nº 1369 (19/11/2025 — Decreto nº 1.451/2025), nº 1374 a nº 1445 (nov/2025 a mar/2026 — Carnaval 2026), nº 1478 (08/05/2026), nº 1480 (12/05/2026), nº 1492 (28/05/2026), nº 1497 (08/06/2026) e nº 1631 (22/12/2026 — Lei nº 2.889/2026).  
[3] `matches.csv` — Resultado do cruzamento da Fase 2 (91 ocorrências em 86 edições/PDFs únicos para 7 dos 17 casos), `/workspace/gurupi/matches.csv`.  
[4] `analise-trevo-da-praia.md` e `mencoes-trevo-da-praia.csv` — Análise integral das 133 menções ao Trevo da Praia em 54 edições do Diário Oficial do Município, `/workspace/gurupi/trevo-da-praia/`.  
[5] `revisao-arquivos-site-prefeitura.md` — Revisão dos 50 documentos extraídos do site da Prefeitura de Gurupi (0 alta, 5 média, 29 baixa, 16 descartados), `/workspace/gurupi/trevo-da-praia/revisao-arquivos-site-prefeitura.md`.  
[6] `comparativo-numeros.md` e arquivos em `noticias-titulos/*.md` — Levantamento e cruzamento das 17 matérias jornalísticas sobre entregas de títulos no Trevo da Praia, `/workspace/gurupi/trevo-da-praia/noticias-titulos/`.  
[7] Prefeitura de Gurupi / Secom (10/12/2024): *"Famílias do Distrito Trevo da Praia recebem títulos de regularização fundiária nesta quinta-feira, 12"* — https://gurupi.to.gov.br/2024/12/familias-do-distrito-trevo-da-praia-recebem-titulos-de-regularizacao-fundiaria-nesta-quinta-feira-12/  
[8] Surgiu (10/12/2024, reproduz Secom): *"Famílias do Distrito Trevo da Praia recebem títulos de regularização fundiária"* — https://surgiu.com.br/2024/12/10/familias-do-distrito-trevo-da-praia-recebem-titulos-de-regularizacao-fundiaria/  
[9] Prefeitura de Gurupi / Secom (12/12/2024): *"Após quase 50 anos de espera, moradores do Trevo da Praia comemoram a entrega de escrituras de imóveis"* — https://gurupi.to.gov.br/2024/12/apos-quase-50-anos-de-espera-moradores-do-trevo-da-praia-comemoram-a-entrega-de-escrituras-de-imoveis/  
[10] Gazeta do Cerrado (13/12/2024, reproduz Secom): *"Gurupi: Após quase 50 anos de espera, moradores do Trevo da Praia comemoram a entrega das escrituras de imóveis"* — https://gazetadocerrado.com.br/politica/gurupi-apos-quase-50-anos-de-espera-moradores-do-trevo-da-praia-comemoram-a-entrega-das-escrituras-de-imoveis/  
[11] Surgiu (13/12/2024, reproduz Secom): *"Após quase 50 anos de espera, moradores do Trevo da Praia comemoram a entrega de escrituras de imóveis"* — https://surgiu.com.br/2024/12/13/apos-quase-50-anos-de-espera-moradores-do-trevo-da-praia-comemoram-a-entrega-de-escrituras-de-imoveis/  
[12] TJTO / Corregedoria (13/12/2024): *"Regularização Fundiária leva cidadania a moradores de Gurupi, São Valério e Ponte Alta com a entrega de 391 títulos de propriedade"* — https://www.tjto.jus.br/comunicacao/noticias/regularizacao-fundiaria-leva-cidadania-a-moradores-de-gurupi-sao-valerio-e-ponte-alta-com-a-entrega-de-391-titulos-de-propriedade  
[13] Prefeitura de Gurupi / Secom (14/07/2025): *"Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial"* — https://gurupi.to.gov.br/2025/07/gurupi-avanca-na-regularizacao-fundiaria-com-ultima-etapa-para-a-entrega-de-mais-87-titulos-no-trevo-da-praia-e-inicio-do-processo-no-cidade-industrial/  
[14] Surgiu (14/07/2025, reproduz Secom): *"Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial"* — https://surgiu.com.br/2025/07/14/gurupi-avanca-na-regularizacao-fundiaria-com-ultima-etapa-para-a-entrega-de-mais-87-titulos-no-trevo-da-praia-e-inicio-do-processo-no-cidade-industrial/  
[15] Cleber Toledo (15/07/2025, reproduz Secom): *"Gurupi avança na regularização fundiária com mais 87 imóveis do Povoado Trevo da Praia e dá início ao processo do loteamento Cidade Industrial"* — https://clebertoledo.com.br/tocantins/gurupi-avanca-na-regularizacao-fundiaria-com-mais-87-imoveis-do-povoado-trevo-da-praia-e-da-inicio-ao-processo-do-loteamento-cidade-industrial/  
[16] Prefeitura de Gurupi / Secom (26/08/2025): *"Regularização Fundiária avança em Gurupi: mais 91 famílias do Trevo da Praia recebem escrituras nesta terça-feira, 26"* — https://gurupi.to.gov.br/2025/08/regularizacao-fundiaria-avanca-em-gurupi-mais-91-familias-do-trevo-da-praia-recebem-escrituras-nesta-terca-feira-26/  
[17] Conexão Tocantins (26/08/2025, reproduz Secom): *"Mais 91 famílias do Trevo da Praia recebem escrituras em Gurupi"* — https://www.conexaoto.com.br/2025/08/26/mais-91-familias-do-trevo-da-praia-recebem-escrituras-em-gurupi  
[18] Portal LJ (26/08/2025, reproduz Secom): *"Regularização Fundiária avança em Gurupi: mais 91 famílias do Trevo da Praia recebem escrituras nesta terça-feira, 26"* — https://lealjunior.com.br/regularizacao-fundiaria-avanca-em-gurupi-mais-91-familias-do-trevo-da-praia-recebem-escrituras-nesta-terca-feira-26/  
[19] Prefeitura de Gurupi / Secom (27/08/2025): *"Prefeitura de Gurupi entrega escrituras de imóveis no povoado Trevo da Praia e garante segurança jurídica para mais 86 famílias após décadas de espera"* — https://gurupi.to.gov.br/2025/08/prefeitura-de-gurupi-entrega-escrituras-de-imoveis-no-povoado-trevo-da-praia-e-garante-seguranca-juridica-para-mais-86-familias-apos-decadas-de-espera/  
[20] Surgiu (27/08/2025, reproduz Secom): *"Prefeitura de Gurupi entrega escrituras de imóveis no povoado Trevo da Praia e garante segurança jurídica para mais 86 famílias após décadas de espera"* — https://surgiu.com.br/2025/08/27/prefeitura-de-gurupi-entrega-escrituras-de-imoveis-no-povoado-trevo-da-praia-e-garante-seguranca-juridica-para-mais-86-familias-apos-decadas-de-espera/  
[21] Prefeitura de Gurupi / Secom (19/03/2026): *"Prefeitura de Gurupi realiza 3ª etapa de entrega de escrituras às famílias do Trevo da Praia"* — https://gurupi.to.gov.br/2026/03/prefeitura-de-gurupi-realiza-3a-etapa-de-entrega-de-escrituras-as-familias-do-trevo-da-praia/  
[22] Surgiu (19/03/2026, versão reescrita): *"Prefeitura de Gurupi realiza 3ª etapa de entrega de escrituras às famílias do Trevo da Praia"* — https://surgiu.com.br/2026/03/19/prefeitura-de-gurupi-realiza-3a-etapa-de-entrega-de-escrituras-as-familias-do-trevo-da-praia/  
[23] TJTO / CGJUS (23/03/2026): *"Semana Solo Seguro: CGJUS entrega títulos de propriedade e garante segurança jurídica a famílias de Gurupi e Paraíso"* — https://www.tjto.jus.br/comunicacao/noticias/semana-solo-seguro-cgjus-entrega-titulos-de-propriedade-e-garante-seguranca-juridica-a-familias-de-gurupi-e-paraiso  
[24] Vídeo da prefeita Josi Nunes sobre 2027 — Facebook Reel (id `1225758653487129`): https://www.facebook.com/share/v/19g3H34WXN/ — transcrição em `/workspace/gurupi/video-prefeita-2027-transcricao.txt`.
