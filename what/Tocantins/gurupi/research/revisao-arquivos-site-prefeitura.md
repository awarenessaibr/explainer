# Revisão dos documentos do site da Prefeitura de Gurupi – caso Trevo da Praia

## 1. Escopo e método

Foram extraídos os 50 documentos de `files-to-review.tgz` para `/workspace/gurupi/files-to-review/` (os arquivos `._*` são metadados do macOS e foram ignorados). Os PDFs foram convertidos com `pdftotext -layout`; todos tinham camada de texto, então não foi preciso OCR. As páginas de telefones guardam parte dos dados em JSON codificado em base64; esse conteúdo foi decodificado e também pesquisado.

A busca por "Trevo da Praia" ignorou maiúsculas e acentos e aceitou quebras de linha e a grafia sem "da". Também foram procurados termos de regularização (REURB, escritura, títulos, doação, desmembramento), o processo 2022010890, as matrículas 45.390, 25.286, 54.196 e 54.197, o processo 2025102924001 e os nomes das famílias Maria da Costa / Rodrigues da Costa e dos demais proprietários notificados na REURB de 2024.

Uma linha por arquivo está em `revisao-arquivos-site-prefeitura.csv`.

## 2. Resultado por relevância

| Relevância | Arquivos |
|---|---:|
| Alta | 0 |
| Média | 5 |
| Baixa | 29 |
| Nenhuma | 16 |

Nenhum dos 50 documentos traz lista de beneficiários de títulos, doação de lotes ou ato sobre o lote 13 da quadra 37. Por isso nenhum recebeu relevância alta. Cinco documentos tratam de regularização fundiária ou de decisões de conclusão de REURB e receberam relevância média, embora só um deles cite o Trevo da Praia, e apenas num link de navegação.

Menções: 25 arquivos citam "Trevo da Praia" no próprio conteúdo; 3 só em links de navegação ("Próxima"/"Anterior"); 2 citam apenas a escola do povoado; 20 não citam.

## 3. Novos achados

### 3.1. Houve entrega de títulos de regularização no Trevo da Praia (pista nova)

O arquivo `010_0020_2025_07_parceria-entre-prefeitura-de-gurupi-e-senador-iraja-.txt` (11/07/2025) não fala do Trevo no corpo do texto. No rodapé, porém, traz: "Próxima: Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial".

Essa matéria seguinte não está entre os 50 arquivos. Ela foi localizada em sites que reproduzem o texto da Secom:
- Surgiu, 14/07/2025: https://surgiu.com.br/2025/07/14/gurupi-avanca-na-regularizacao-fundiaria-com-ultima-etapa-para-a-entrega-de-mais-87-titulos-no-trevo-da-praia-e-inicio-do-processo-no-cidade-industrial/
- Cleber Toledo, 15/07/2025: https://clebertoledo.com.br/tocantins/gurupi-avanca-na-regularizacao-fundiaria-com-mais-87-imoveis-do-povoado-trevo-da-praia-e-da-inicio-ao-processo-do-loteamento-cidade-industrial/

Trechos: "a prefeita Josi Nunes, acompanhada do secretário municipal de Desenvolvimento Urbano, Eremilson Leite, protocolou no Cartório de Registro de Imóveis as Certidões de Regularização Fundiária (CRFs) para mais 87 imóveis do Povoado Trevo da Praia." E: "Com esses 87 novos títulos, a gestão avança significativamente no processo de regularização do distrito, que já conta com 119 títulos entregues de um total de 240 áreas cadastradas." A prefeita também diz: "Em breve, estaremos no Trevo da Praia realizando uma grande festa para entregar mais esses 67 títulos". O texto traz 87 e 67 para a mesma etapa, sem explicar a diferença.

Outra matéria, também fora do conjunto (Conexão Tocantins, 26/08/2025, https://www.conexaoto.com.br/index.php/2025/08/26/mais-91-familias-do-trevo-da-praia-recebem-escrituras-em-gurupi), diz: "mais 91 famílias serão beneficiadas com a entrega das escrituras de seus imóveis no povoado Trevo da Praia" e "Em dezembro de 2024, outras 142 famílias já haviam sido contempladas."

Isso muda o quadro da análise do diário. O diário mostrou a abertura da REURB (2022), as notificações (2023–2024) e a conclusão (25/11/2024), mas não mostrou entregas de títulos. As notícias indicam entregas de escrituras no Trevo da Praia em dezembro de 2024 e em 2025. Os números divulgados (119 de 240; 142; 91; 87/67) não são consistentes entre si, e nenhuma fonte traz os nomes dos beneficiários. A lista de ocupantes anexa à CRF continua sendo o documento decisivo.

### 3.2. Os documentos de títulos do conjunto não tratam do Trevo da Praia

- "Programa Escritura Gurupi" (20/10/2022): beneficiários dos setores Aeroporto, Vila Nova e Nova Fronteira; "foram beneficiadas 5 famílias". Não cita o Trevo.
- "entrega nesta quinta-feira 42 títulos" (10/09/2026): "moradores dos setores Jardim da Luz e Vila Independência"; total de "1.516 títulos entregues". Não cita o Trevo.
- "contempla 45 famílias" (24/11/2026): setores União I, IV e V. Não cita o Trevo.

Esses três arquivos provavelmente vieram de uma busca por regularização fundiária. Eles mostram o funcionamento do programa, mas não identificam beneficiários do Trevo.

### 3.3. Lei 2656/2023

A Lei nº 2.656/2023 trata da reorganização do Instituto de Assistência dos Servidores Públicos – Vida + Gurupi. "Doações" aparece apenas como fonte de receita e patrimônio do instituto. Não há relação com terras ou com o Trevo da Praia. Provável resultado de busca ampla.

### 3.4. O "povoado Trevo da Praia" de 2019

O arquivo de 21/02/2019 é sobre o Carnatrevo: "A programação será realizada no Centro Comunitário do Trevo da Praia." Não é programa fundiário. Mostra apenas que o carnaval do povoado já existia na gestão de Laurez Moreira.

### 3.5. Decisão de conclusão de REURB de outro processo

O PDF `004_0048_84d5b559-...` contém a "DECISÃO DE CONCLUSÃO DA REGULARIZAÇÃO FUNDIÁRIA Nº 01/2026", processo nº 2025092324001, matrículas 39.086, 5.793 e 31.550, "regularização fundiária de interesse específico". Usa a mesma fórmula do Trevo: "Quanto aos ocupantes, estes estão devidamente identificados na listagem anexa à Certidão de Regularização Fundiária". A lista também não é publicada. Não cita o Trevo da Praia.

### 3.6. Diário Oficial de 13/04/2026 (edição 1462)

Os dois arquivos (parcial e completo) não citam o Trevo da Praia. O edital de isentos do IPTU 2026 lista o bairro "TREVO OESTE 2 ETAPA", que é outro lugar. Há nomes com "Rodrigues da Costa" e a "AV OTALMIR DA ROCHA GOMES" em outros bairros, sem ligação demonstrada com o Trevo. Há desmembramentos de outros loteamentos, com o mesmo responsável técnico Alder Mendonça de Abreu, mas nenhum do lote 13 da quadra 37.

### 3.7. Cruzamento de nomes

Foram cruzados os nomes e CPFs dos proprietários e confrontantes notificados na REURB de 2024, além de Jovino Maria da Costa, Otalmir da Costa Gomes e Alder Mendonça de Abreu, com os 50 documentos. Nenhum desses nomes ou CPFs aparece nos documentos. A estrutura organizacional lista 19 responsáveis por secretarias e órgãos; nenhum tem os sobrenomes Maria da Costa / Rodrigues da Costa. Eremilson Ferreira Leite aparece como responsável pela Secretaria de Desenvolvimento Urbano, que tem o departamento de regularização fundiária.

Isoé Morais dos Santos, autora do parecer social da REURB de 2022, aparece numa lista de participantes do PMAS 2026–2029, sem relação declarada com o Trevo.

## 4. Cruzamento com a análise do diário

| Tema da análise do diário | O que os documentos do site acrescentam |
|---|---|
| REURB 2022010890 e lista de ocupantes da CRF | Nenhum documento traz a lista. As notícias externas ligadas ao arquivo 010_0020 indicam entregas de títulos no Trevo (dez/2024 e 2025). |
| Desmembramento do lote 13, quadra 37, republicado em 08/06/2026 | Nada. A lista de decretos da transparência não traz esse lote nem o Trevo. |
| Famílias Maria da Costa / Rodrigues da Costa e servidores | Nenhum dos nomes aparece nos documentos. |
| Matrículas 45.390, 25.286, 54.196, 54.197 | Não aparecem. |
| Processo 2025102924001 | Não aparece. |
| Show de Flaguim Moral (R$ 150.000,00) | Os PDFs 010_0024, 010_0025, 010_0027 e 010_0028 repetem a contratação e a fiscalização já analisadas. Nada novo. |

## 5. Novas pistas

1. Entregas de escrituras no Trevo da Praia: dezembro de 2024 (142 famílias, segundo a matéria de 26/08/2025), julho de 2025 (protocolo de CRFs para 87 imóveis) e agosto de 2025 (91 famílias).
2. Total de áreas cadastradas no distrito: 240, segundo a matéria de julho de 2025.
3. A notícia de 2010 linkada em 010_0008 ("População comemora asfalto no Trevo da Praia") indica asfalto anterior; não está no conjunto.

## 6. Documentos a solicitar

1. CRF do processo 2022010890 e a listagem de ocupantes anexa, com unidade imobiliária e direito real de cada ocupante.
2. Relação nominal dos beneficiários das entregas de escrituras no Trevo da Praia (dezembro de 2024, julho/agosto de 2025), junto à Secretaria de Desenvolvimento Urbano e ao Cartório de Registro de Imóveis.
3. Matrículas 45.390, 25.286, 54.196 e 54.197 e as matrículas abertas após a REURB.
4. Processo 2025102924001 do desmembramento do lote 13, quadra 37, com requerente, proprietário e lotes resultantes, e a justificativa da republicação de 08/06/2026.
5. As matérias da Secom sobre as entregas de títulos no Trevo da Praia (dezembro de 2024, 14/07/2025 e 26/08/2025).

## 7. Ficha de cada arquivo (por relevância)
### Relevância média

#### 004_0040_2022_10_programa-escritura-gurupi-titulos-de-regularizacao-f.txt

- **Título:** Programa Escritura Gurupi – Títulos de regularização fundiária são entregues por meio de ação da Prefeitura
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 20/10/2022
- **Menciona Trevo da Praia:** não
- **Relevância:** média
- **Resumo:** Notícia sobre a retomada do Programa Escritura Gurupi, com entrega de títulos de regularização fundiária. Não cita o Trevo da Praia; os beneficiários citados são dos setores Aeroporto, Vila Nova e Nova Fronteira.
- **Envolvidos:** Josi Nunes, prefeita; Eremilson Leite, secretário de Desenvolvimento Urbano; Marilene Rodrigues de Carvalho, moradora do setor Aeroporto beneficiada.
- **Valores/lotes:** 5 famílias beneficiadas nesta etapa; programa voltado a "mais de 10 mil imóveis"; 14 bairros.
- **Novidade em relação ao diário:** Mostra que o programa de títulos já funcionava em outubro de 2022, dez dias depois da abertura da REURB do Trevo da Praia (10/10/2022). Não acrescenta dados sobre o Trevo nem lista de beneficiários.
- **Trecho:** "Nesta etapa do programa, foram beneficiadas 5 famílias dos setores Aeroporto, Vila Nova e Nova Fronteira."

#### 004_0042_2026_09_prefeitura-de-gurupi-entrega-nesta-quinta-feira-42-t.txt

- **Título:** Prefeitura de Gurupi entrega nesta quinta-feira 42 títulos de regularização fundiária e ultrapassa 1,5 mil famílias beneficiadas
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 10/09/2026
- **Menciona Trevo da Praia:** não
- **Relevância:** média
- **Resumo:** Anuncia a entrega de 42 títulos de regularização fundiária a moradores dos setores Jardim da Luz e Vila Independência, pelo programa Escritura Gurupi. Não cita o Trevo da Praia.
- **Envolvidos:** Josi Nunes, prefeita; Eremilson Leite, secretário de Desenvolvimento Urbano; NUPREF (Poder Judiciário); Cartório de Registro de Imóveis de Gurupi.
- **Valores/lotes:** 42 títulos; total acumulado de 1.516 títulos entregues.
- **Novidade em relação ao diário:** Dá o total municipal de títulos (1.516) e os parceiros do programa, mas não informa quantos foram no Trevo da Praia nem quem os recebeu.
- **Trecho:** "promove nesta quinta-feira, 10, a entrega de mais 42 títulos de regularização fundiária a moradores dos setores Jardim da Luz e Vila Independência."

#### 004_0043_2026_11_prefeitura-de-gurupi-contempla-45-familias-em-etapa-.txt

- **Título:** Prefeitura de Gurupi contempla 45 famílias em etapa da regularização fundiária nos setores União I, IV e V
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 24/11/2026 (audiência em 23/11/2026)
- **Menciona Trevo da Praia:** não
- **Relevância:** média
- **Resumo:** Relata audiência de regularização fundiária no setor União, com 45 famílias contempladas. Não cita o Trevo da Praia.
- **Envolvidos:** Josi Nunes, prefeita; Eremilson Leite, secretário; vice-prefeito Adailton Fonseca; vereadores Ivanilson Marinho, Célia Lima e Matheus Monteiro; pastor Lindomar de França; Maria Alves, moradora do União V.
- **Valores/lotes:** 45 famílias: 5 do União I, 20 do União IV e 20 do União V.
- **Novidade em relação ao diário:** Nada novo sobre o Trevo da Praia. Mostra que as etapas de regularização de 2026 divulgadas no site são de outros setores.
- **Trecho:** "Ao todo, 45 famílias foram contempladas nesta etapa, sendo cinco do União I, 20 do União IV e 20 do União V."

#### 004_0048_84d5b559-4dfc-11f1-82da-66fa4288fab2.txt

- **Título:** Páginas do Diário Oficial nº 1475 (05/05/2026) e nº 1476 (06/05/2026), com a Decisão de Conclusão da Regularização Fundiária nº 01/2026
- **Tipo:** PDF – recorte do Diário Oficial
- **Data:** 05–06/05/2026
- **Menciona Trevo da Praia:** não
- **Relevância:** média
- **Resumo:** Recorte do diário com portarias da Secretaria de Ciência, Tecnologia e Inovação, editais de posturas e a Decisão de Conclusão da Regularização Fundiária nº 01/2026, de outro processo. Não cita o Trevo da Praia.
- **Envolvidos:** Josiniane Braga Nunes, prefeita, signatária da decisão; Talita Pereira de Souza Ferreira, secretária de Ciência, Tecnologia e Inovação; Espólio de Manuel Martins Carneiro da Silva, notificado de postura.
- **Valores/lotes:** Processo nº 2025092324001; matrículas originárias nº 39.086, 5.793 e 31.550.
- **Novidade em relação ao diário:** Mostra o mesmo modelo de decisão de conclusão usado no Trevo: "Quanto aos ocupantes, estes estão devidamente identificados na listagem anexa à Certidão de Regularização Fundiária". É REURB de interesse específico, processo diferente de 2022010890, e a listagem também não vem publicada.
- **Trecho:** "DECISÃO DE CONCLUSÃO DA REGULARIZAÇÃO FUNDIÁRIA Nº 01/2026 Processo n° 2025092324001 Matrícula/transcrição originária: nº 39.086, 5.793 e 31.550."

#### 010_0020_2025_07_parceria-entre-prefeitura-de-gurupi-e-senador-iraja-.txt

- **Título:** Parceria entre Prefeitura de Gurupi e senador Irajá fortalece ações para o bem-estar e desenvolvimento sustentável
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 11/07/2025
- **Menciona Trevo da Praia:** sim (apenas no link "Próxima")
- **Relevância:** média
- **Resumo:** O corpo da notícia trata da visita do senador Irajá e de projetos de bem-estar, sem falar do Trevo da Praia. A menção está só no rodapé de navegação: "Próxima: Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial".
- **Envolvidos:** Josi Nunes, prefeita; senador Irajá; José Carlos Bessa, chefe de gabinete; vereadores Ivanilson Marinho, Ronaldo Lira e Colemar da Saborele.
- **Valores/lotes:** Não há valores ligados ao Trevo da Praia.
- **Novidade em relação ao diário:** Nova pista. A análise do diário não registrou entrega de títulos no Trevo da Praia. A matéria seguinte, localizada fora deste conjunto (Secom, reproduzida por Surgiu e Cleber Toledo, 14–15/07/2025), diz que a prefeita e Eremilson Leite protocolaram no cartório "as Certidões de Regularização Fundiária (CRFs) para mais 87 imóveis do Povoado Trevo da Praia" e que o distrito "já conta com 119 títulos entregues de um total de 240 áreas cadastradas". Outra matéria (Conexão Tocantins, 26/08/2025) fala em 91 famílias no Trevo e em "Em dezembro de 2024, outras 142 famílias já haviam sido contempladas". Os números não batem entre si e nenhuma matéria traz a lista de beneficiários.
- **Trecho:** "Próxima: Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial"

### Relevância baixa

#### 004_0050_transparencia_estrutura_organizacional.txt

- **Título:** Transparência – Estrutura organizacional (organograma, contatos e competências)
- **Tipo:** Página do portal da transparência
- **Data:** sem data
- **Menciona Trevo da Praia:** não
- **Relevância:** baixa
- **Resumo:** Descreve secretarias, responsáveis e competências. Não cita o Trevo da Praia. Identifica a Secretaria de Desenvolvimento Urbano e o departamento de regularização fundiária.
- **Envolvidos:** Eremilson Ferreira Leite, responsável pela Secretaria de Desenvolvimento Urbano; Liliane Pagliarini (Cultura); Luana Nunes Garcia; Samuel Rodrigues Martins; Diego Avelino Milhomens Nogueira; entre outros.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Usado para cruzar nomes: nenhum dos responsáveis listados tem os sobrenomes Maria da Costa / Rodrigues da Costa nem coincide com os proprietários notificados na REURB. O departamento de regularização fundiária tem como competência a "Coordenação de processos de titulação de propriedades".
- **Trecho:** "1.2.16.3 DIRETOR DE REGULARIZAÇÃO FUNDIÁRIA SUSTENTÁVEL E ESCRITURAÇÃO-SEDUR"

#### 009_0030_transparencia_documento_aeee8e2b-d9bd-11eb-8ad0-cced4282c34f.txt

- **Título:** Transparência – lista de decretos (ementário)
- **Tipo:** Página do portal da transparência
- **Data:** decretos de 2025–2026
- **Menciona Trevo da Praia:** não
- **Relevância:** baixa
- **Resumo:** Lista de decretos com ementas, incluindo muitos desmembramentos e remembramentos de lotes e decretos que instituem a Comissão de Regularização Fundiária. Não cita o Trevo da Praia nem o lote 13 da quadra 37.
- **Envolvidos:** Diversos servidores nomeados/exonerados.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada sobre o desmembramento do lote 13, quadra 37, nem sobre a republicação de 08/06/2026. Registra decretos de Comissão de Regularização Fundiária (0233/2026 e 0238/2026), sem ligação declarada com o Trevo.
- **Trecho:** "DECRETO Nº. 0238/2026, DE 11 DE FEVEREIRO DE 2.026 - institui a Comissão de Regularização Fundiária"

#### 010_0006_19_plano-municipal-de-seguranca-alimentar.txt

- **Título:** Plano Municipal de Segurança Alimentar e Nutricional – PLAMSAN, vigência 2025–2028
- **Tipo:** PDF – plano municipal
- **Data:** 2025–2028
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Plano de segurança alimentar. Cita o Trevo da Praia apenas ao descrever a rede de saúde, como uma das três extensões rurais de UBS.
- **Envolvidos:** Câmara Técnica Intersetorial de Segurança Alimentar e Nutricional.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo: mesmo texto de diagnóstico já visto na edição 1568 (menção [119]).
- **Trecho:** "A Rede Pública Municipal de Saúde conta com 15 Unidades Básicas de Saúde (UBS) na zona urbana, e 03 extensões que se localizam na zona rural uma no Trevo da Praia, uma no assentamento Vale Verde e outra no setor Industrial."

#### 010_0007_19_pmas-2026-2029-setas-finalassinadocom-resolassinaturas-ok.txt

- **Título:** Plano Municipal de Assistência Social – PMAS, vigência 2026–2029
- **Tipo:** PDF – plano municipal
- **Data:** 2026
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Plano de assistência social. Cita o Trevo da Praia na descrição da rede de saúde e como área atendida pela equipe volante do CRAS.
- **Envolvidos:** Secretaria Municipal de Assistência Social; Isoé Morais dos Santos aparece em lista de participantes (a mesma assistente social autora do parecer da REURB de 2022).
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Acrescenta apenas que o Trevo da Praia é área de abrangência da equipe volante do CRAS. Nada sobre lotes.
- **Trecho:** "... Setor Muniz Santana, Chácara Santa Luzia, Trevo da Praia, PA Vale Verde, Micro Jandira e Zona Rural."

#### 010_0008_2010_07_convocacao.txt

- **Título:** CONVOCAÇÃO
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 14–15/07/2010
- **Menciona Trevo da Praia:** sim (apenas no link "Próxima")
- **Relevância:** baixa
- **Resumo:** Convocação de 2010. O Trevo da Praia aparece só no link de navegação "Próxima: População comemora asfalto no Trevo da Praia".
- **Envolvidos:** Leilane Lustosa Macedo, secretária de Comunicação interina.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Indica que já havia obra de asfalto comemorada no Trevo em 2010, mas a matéria linkada não está no conjunto. Nada sobre lotes.
- **Trecho:** "Próxima: População comemora asfalto no Trevo da Praia"

#### 010_0009_2015_02_reunioes-com-produtores-visam-fortalecer-a-agricultu.txt

- **Título:** Reuniões com produtores visam fortalecer a agricultura familiar em Gurupi
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 02/02/2015
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Ciclo de reuniões com produtores; a última seria no Trevo da Praia, junto com o programa Gurupi Bairro a Bairro.
- **Envolvidos:** Produtores da agricultura familiar.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "o Ciclo de reuniões se encerra na segunda-feira (09), no Trevo da Praia"

#### 010_0010_2017_05_comeca-a-copa-gurupi-de-futebol-amador.txt

- **Título:** Começa a Copa Gurupi de Futebol Amador
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 29/05/2017
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Resultados de jogos; "Trevo da Praia" aparece como nome de equipe. O link seguinte cita entrega de lotes do Park Filó Moreira, outro loteamento.
- **Envolvidos:** Equipes de futebol amador.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "16h00 – Trevo da Praia 7 X 0 Setor Industrial, Centro Olímpico, Gurupi"

#### 010_0011_2018_09_desfile-civico-discute-temas-da-atualidade-e-brinca-.txt

- **Título:** Desfile Cívico discute temas da atualidade e brinca com o imaginário das pessoas
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 07/09/2018
- **Menciona Trevo da Praia:** sim (apenas no link "Próxima")
- **Relevância:** baixa
- **Resumo:** Notícia sobre o desfile de 7 de setembro. O Trevo aparece só no link "Próxima: Comunidade Trevo da Praia é beneficiada com mutirão de atendimentos sociais".
- **Envolvidos:** —
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "Próxima: Comunidade Trevo da Praia é beneficiada com mutirão de atendimentos sociais"

#### 010_0012_2019_02_povoado-trevo-da-praia-em-gurupi-tambem-tera-program.txt

- **Título:** Povoado Trevo da praia em Gurupi também terá programação de Carnaval
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 21/02/2019
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Anuncia a programação do Carnatrevo 2019 no Centro Comunitário do Trevo da Praia. É carnaval, não um programa fundiário.
- **Envolvidos:** Laurez Moreira, prefeito à época; Secretaria Municipal de Cultura e Turismo; bandas Tri Show, Banda Skenta e Nailson Lima.
- **Valores/lotes:** Sem valores. Povoado "a cerca de 70 quilômetros da cidade".
- **Novidade em relação ao diário:** Anterior ao período coberto pelo diário analisado (a partir de 2021). Mostra que o Carnatrevo e artistas como Tri Show e Nailson Lima já se apresentavam no povoado em 2019. Nada sobre lotes.
- **Trecho:** "A programação será realizada no Centro Comunitário do Trevo da Praia. “Fazemos questão de estender o nosso carnaval até a comunidade do Trevo da praia..."

#### 010_0013_2020_02_3-dia-de-folia-em-gurupi-teve-lambasaia-desfile-de-b.txt

- **Título:** 3° dia de folia em Gurupi teve Lambasaia, desfile de blocos tradicionais, festival kids e muito mais
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 27/02/2020
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Balanço do carnaval 2020, com o Carnatrevo no Trevo da Praia.
- **Envolvidos:** Zenaide Costa, secretária de Cultura e Turismo; bandas Skenta, Tri Show, Nailson Lima, Cleitinho Fontana.
- **Valores/lotes:** Cerca de mil pessoas nos dois dias.
- **Novidade em relação ao diário:** Nada sobre lotes.
- **Trecho:** "A comunidade do Trevo da Praia também curtiu o carnaval."

#### 010_0014_2022_02_em-gurupi-mais-de-20-mil-procedimentos-odontologicos.txt

- **Título:** Em Gurupi, mais de 20 mil procedimentos odontológicos foram realizados pela rede pública de saúde, em 2021
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 22/02/2022
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Balanço da saúde bucal; cita os postos do Trevo da Praia e de Vale Verde.
- **Envolvidos:** Lorena Paula de Freitas; Vânio Rodrigues, secretário de Saúde.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "mais os postos de saúde do Trevo da Praia e da comunidade do Vale Verde, que estão ligadas à UBS Sol Nascente"

#### 010_0015_2022_10_prefeitura-de-gurupi-promove-dia-d-do-outubro-rosa-n.txt

- **Título:** Prefeitura de Gurupi promove ‘Dia D’ do Outubro Rosa no Trevo da Praia
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 26/10/2022
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Ação de saúde da mulher no posto do povoado.
- **Envolvidos:** Sinvaldo Moraes, secretário de Saúde.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso. Publicada no mesmo mês da abertura da REURB, sem relação com ela.
- **Trecho:** "estão na comunidade do Povoado Trevo da Praia nesta quarta-feira, 26, para atender especialmente as mulheres"

#### 010_0016_2022_10_um-dia-no-circo-e-tema-de-festa-das-criancas-que-pre.txt

- **Título:** "Um dia no circo" é tema de festa das crianças que Prefeitura de Gurupi realiza nesta quarta
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 11/10/2022
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Festa das crianças; transporte gratuito também a partir do povoado.
- **Envolvidos:** Secretaria da Educação.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "também no Povoado no Trevo da Praia"

#### 010_0017_2023_11_projeto-saude-no-trevo-da-prefeitura-de-gurupi-leva-.txt

- **Título:** Projeto Saúde no Trevo da Prefeitura de Gurupi leva série de atendimentos à comunidade
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 29/11/2023
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Mutirão de saúde no povoado, com mais de 200 atendimentos.
- **Envolvidos:** Secretaria Municipal de Saúde.
- **Valores/lotes:** Mais de 200 atendimentos.
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "Mais de 200 atendimentos foram realizados nesta última terça-feira, 28, durante o evento “Saúde no Trevo da Praia”"

#### 010_0018_2024_02_banda-jammil-e-atracoes-regionais-agitam-folioes-na-.txt

- **Título:** Banda Jammil e atrações regionais agitam foliões na abertura do Carnaval de Gurupi 2024
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 10/02/2024
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Programação do carnaval 2024, com palco no Trevo da Praia.
- **Envolvidos:** Josi Nunes; artistas Rafael Barbosa, Tok Geral, Wagner dos Teclados, Rick Souza, entre outros.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Confirma artistas que depois aparecem nos contratos do diário. Nada sobre lotes.
- **Trecho:** "Trevo da Praia 21 horas: Palco – Rafael Barbosa 23 horas: Palco – Tok Geral 00:30 horas: Palco – Wagner dos Teclados"

#### 010_0019_2024_11_castramovel-e-equipe-de-combate-a-dengue-realizam-ac.txt

- **Título:** Castramóvel e equipe de combate à dengue realizam ação no Trevo da Praia nesta sexta
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 21/11/2024
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Ação de zoonoses e dengue no povoado.
- **Envolvidos:** Centro de Controle de Zoonoses.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "o povoado Trevo da Praia será contemplado com serviços do Castramóvel e da equipe de combate à dengue"

#### 010_0021_2025_11_programacao-cultural-do-aniversario-de-gurupi-tera-c.txt

- **Título:** Programação cultural do aniversário de Gurupi terá Circuito Gastronômico, Festival do Pequi, shows regionais e acendimento das luzes de Natal
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 11/11/2025
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Programação do aniversário, com shows no povoado.
- **Envolvidos:** Josi Nunes; bandas Mistura Nativa e Skema do Brasil; Nailson Lima.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "o povoado Trevo da Praia também será palco de muita música, com apresentações das bandas Mistura Nativa e Skema do Brasil"

#### 010_0022_telefones.txt

- **Título:** Portal do Servidor – telefones e contatos
- **Tipo:** Página do site (lista de contatos)
- **Data:** sem data
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Lista de contatos de unidades municipais; inclui "UBS Trevo da Praia".
- **Envolvidos:** —
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "UBS Trevo da Praia (63) 98484-3866"

#### 010_0023_40ae1ef5-1445-11ef-8a0c-cae419cec15c.txt

- **Título:** Página 16 do Diário Oficial nº 0872 (08/11/2023) – portarias de gratificação da Saúde
- **Tipo:** PDF – recorte do Diário Oficial
- **Data:** 08/11/2023
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Portarias de gratificação de enfermeiros; inclui Thiago Dias Pinheiro, lotado na UBS Trevo da Praia.
- **Envolvidos:** Thiago Dias Pinheiro, matrícula 248816; Luana Nunes Garcia, secretária.
- **Valores/lotes:** R$ 500,00/mês.
- **Novidade em relação ao diário:** Nada novo: corresponde à menção [29].
- **Trecho:** "248816 THIAGO DIAS PINHEIRO ENFERMEIRO 500,00 01/11/2023 UBS-TREVO DA PRAIA"

#### 010_0024_42ade46b-5456-11f1-82da-66fa4288fab2.txt

- **Título:** Portaria nº 132/2026 e retificação da Portaria nº 125/2026 (Diário Oficial nº 1480, 12/05/2026)
- **Tipo:** PDF – ato publicado
- **Data:** 12/05/2026
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Retificação da Portaria nº 125/2026 sobre a contratação de F Moral Produções para a inauguração do asfalto do Trevo da Praia.
- **Envolvidos:** F Moral Produções Ltda; Liliane Pagliarini.
- **Valores/lotes:** R$ 150.000,00 (contrato).
- **Novidade em relação ao diário:** Nada novo: corresponde às menções [83–88]. Confirma que a portaria retificadora é a de 12/05/2026.
- **Trecho:** "RETIFICAR a PORTARIA Nº 125/2026 ... contratação da empresa F MORAL PRODUÇÕES LTDA para apresentação musical por ocasião da INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA"

#### 010_0025_43dc5033-539e-11f1-82da-66fa4288fab2.txt

- **Título:** Portaria nº 129/2026 e outros atos do Fundo Municipal de Apoio a Cultura (Diário Oficial nº 1480, 12/05/2026)
- **Tipo:** PDF – ato publicado
- **Data:** 12/05/2026
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Portaria nº 129/2026 e, nas páginas seguintes, a mesma retificação da Portaria nº 125/2026 sobre Flaguim Moral no Trevo da Praia.
- **Envolvidos:** F Moral Produções Ltda; Liliane Pagliarini; vereador Matheus Monteiro (emenda citada na Portaria 129/2026, de outro evento).
- **Valores/lotes:** R$ 150.000,00 (contrato).
- **Novidade em relação ao diário:** Nada novo: mesma retificação já analisada.
- **Trecho:** "contratação da empresa F MORAL PRODUÇÕES LTDA para apresentação musical por ocasião da INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA"

#### 010_0027_6e33a2c7-539b-11f1-82da-66fa4288fab2.txt

- **Título:** Portaria nº 126/2026 e atos do Fundo Municipal de Apoio a Cultura (inclui a contratação de Flaguim Moral)
- **Tipo:** PDF – ato publicado
- **Data:** 08/05/2026
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Traz a Portaria nº 126/2026 e, ao lado, atos da contratação do cantor Flaguim Moral para a inauguração do asfalto no Trevo da Praia, já analisados no diário.
- **Envolvidos:** F Moral Produções Ltda / Flaguim Moral; Liliane Pagliarini, Fundo Municipal de Apoio a Cultura; DS Serviços e Produção Ltda (Tânia Castro), ato vizinho.
- **Valores/lotes:** R$ 150.000,00 (contrato de Flaguim Moral).
- **Novidade em relação ao diário:** Nada novo: repete a contratação de R$ 150.000,00 já registrada na edição 1478.
- **Trecho:** "APRESENTAÇÃO DURANTE A INAUGURAÇÃO DO ASFALTO NO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI - TO. Valor: R$ 150.000,00 (cento e cinquenta mil reais)."

#### 010_0028_714bd752-55d3-11f1-82da-66fa4288fab2.txt

- **Título:** Página 3 do Diário Oficial nº 1486 (20/05/2026) – Portaria nº 143/2026, fiscal do contrato de Flaguim Moral
- **Tipo:** PDF – recorte do Diário Oficial
- **Data:** 20/05/2026
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Designa fiscal para o contrato de Flaguim Moral na inauguração do asfalto do Trevo da Praia.
- **Envolvidos:** Paulo Ricardo Teixeira, fiscal; Liliane Pagliarini.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo: corresponde às menções [89–90] da análise do diário.
- **Trecho:** "PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI – TO CUSTEADA COM RECURSOS PROVENIENTES DO TERMO DE"

#### 010_0029_ed37821d-9a48-11f1-bc00-66fa4288fab2.txt

- **Título:** Portaria nº 188/2026, de 25/06/2026 – inexigibilidade para contratação de Chico Chokolate
- **Tipo:** PDF – ato publicado
- **Data:** 25/06/2026
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Declara inexigível a contratação de Chico Chokolate para o Arraiá Trevo da Praia e o Arraiá da Amizade 2026.
- **Envolvidos:** 52.845.244 Francisco de Sousa Pereira (Chico Chokolate), CNPJ 52.845.244/0001-79; vereador Walter Coelho (emenda).
- **Valores/lotes:** Não impresso nesta portaria (o contrato 187/2026 no diário indica R$ 35.000,00).
- **Novidade em relação ao diário:** Nada novo: corresponde às menções [97–98].
- **Trecho:** "recursos destinados à presente contratação são provenientes de Emenda Parlamentar do Vereador Walter Coelho ... DO ARRAIÁ TREVO DA PRAIA E ARRAIÁ DA AMIZADE 2026"

#### 015_0001_telefones.txt

- **Título:** Portal do Cidadão – telefones e contatos
- **Tipo:** Página do site (lista de contatos)
- **Data:** sem data
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Lista de contatos; inclui a Escola Benevenuto Alves Moreira e o Posto de Saúde Trevo da Praia.
- **Envolvidos:** —
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "POSTO DE SAÚDE TREVO DA PRAIA (63) 3319 - 1019 POVOADO TREVO DA PRAIA"

#### 015_0002_2021_01_prefeitura-de-gurupi-implanta-projeto-modelo-de-aqua.txt

- **Título:** Prefeitura de Gurupi implanta projeto modelo de Aquaponia em Escola do Povoado Trevo da Praia
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 01/01/2021
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Projeto de aquaponia na escola Benevenuto Alves Moreira.
- **Envolvidos:** Secretaria Municipal de Educação.
- **Valores/lotes:** 300 tilápias.
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "o Projeto de Aquaponia “Aquaescola”, na Escola Municipal de Tempo Integral Benevenuto Alves Moreira, no povoado Trevo da Praia"

#### 015_0003_2022_05_fase-regional-dos-jogos-estudantis-etapa-gurupi-sera.txt

- **Título:** Fase regional dos jogos estudantis etapa Gurupi será aberta nesta terça-feira, 10
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 09/05/2022
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Jogos estudantis; cita a escola do povoado.
- **Envolvidos:** Escola Benevenuto Alves Moreira.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada relevante para o caso.
- **Trecho:** "a Escola Municipal de Tempo Integral Benevenuto Alves Moreira que fica no Povoado Trevo da Praia, zona rural de Gurupi"

#### 015_0004_2022_05_secretaria-de-saude-de-gurupi-promove-mutirao-da-sau.txt

- **Título:** Secretaria de Saúde de Gurupi promove Mutirão da Saúde no Trevo da Praia nesta sexta
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 18/05/2022
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Mutirão de saúde na UBS e na escola do povoado.
- **Envolvidos:** Sinvaldo Moraes; Maria Auxiliadora da Paixão Alves; Fluviana Freitas.
- **Valores/lotes:** "mais de 300 famílias do Trevo da Praia e das propriedades rurais da região"
- **Novidade em relação ao diário:** Dá uma ordem de grandeza da população atendida (mais de 300 famílias). Nada sobre lotes.
- **Trecho:** "O Mutirão da Saúde pretende mobilizar as mais de 300 famílias do Trevo da Praia e das propriedades rurais da região"

#### 015_0005_2024_10_duas-escolas-municipais-de-gurupi-sao-premiadas-com-.txt

- **Título:** Duas Escolas Municipais de Gurupi são premiadas com incentivo para melhorias na infraestrutura
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 31/10/2024
- **Menciona Trevo da Praia:** sim
- **Relevância:** baixa
- **Resumo:** Escola do povoado premiada com incentivo para reformas.
- **Envolvidos:** Escolas Benevenuto Alves Moreira e Elizeu de Carvalho.
- **Valores/lotes:** R$ 250 mil por unidade.
- **Novidade em relação ao diário:** Pode explicar o aumento da área construída da escola visto no diário de 2026; nada sobre lotes.
- **Trecho:** "Cada unidade receberá um incentivo financeiro de R$ 250 mil, que será destinado a reformas, obras e ampliações"

### Relevância nenhuma

#### 004_0039_2020_06_empreendedoras-desenvolvem-projeto-de-piscicultura-s.txt

- **Título:** Empreendedoras desenvolvem projeto de piscicultura sustentável em área doada pela Prefeitura
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 24/06/2020
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Doação de terreno no Parque Agroindustrial (PAIG) para piscicultura. Não cita o Trevo da Praia.
- **Envolvidos:** Laurez Moreira; Domingos Tavares; Marise Tanaka Suzuki e Marcilene de Assis Alves Araújo (Alves e Tanaka Piscicultura Sustentável).
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo. Provavelmente capturado por busca por "doação".
- **Trecho:** "A Prefeitura efetuou a doação de um terreno no Parque Agroindustrial de Gurupi (PAIG)"

#### 004_0041_2024_12_sala-do-empreendedor-de-gurupi-e-destaque-no-tocanti.txt

- **Título:** Sala do Empreendedor de Gurupi é destaque no Tocantins com Selo Ouro em Referência em Atendimento
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 18/12/2024
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Premiação da Sala do Empreendedor. Não cita o Trevo da Praia. O link "Próxima" fala em doação de terreno para a Cidade da Polícia Civil.
- **Envolvidos:** Josi Nunes; João Sales; Zelfa Mariano.
- **Valores/lotes:** R$ 3 mil de premiação por agente.
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "Próxima: Prefeitura de Gurupi oficializa doação de terreno para construção da Cidade da Polícia Civil"

#### 004_0044_4_lei-municipal-2656-de-04-08-2023-compilado.txt

- **Título:** Lei nº 2.656/2023, de 04/08/2023 (compilada) – Instituto de Assistência dos Servidores Públicos Vida + Gurupi
- **Tipo:** PDF – lei municipal
- **Data:** 04/08/2023
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Reorganiza o instituto de assistência dos servidores. "Doações" aparece só como fonte de receita do instituto. Não trata de terras nem do Trevo da Praia.
- **Envolvidos:** Instituto Vida + Gurupi.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo. Parece ter vindo de busca ampla por "doação" ou por legislação.
- **Trecho:** "Art. 52. Constitui patrimônio do Vida + Gurupi: I – bens móveis e imóveis; II – ações, apólices e títulos; III – reservas técnicas; IV - doações, legados, subvenções outras rendas eventuais"

#### 004_0045_0aaed7f9-ff33-11ee-a321-12206ab54e66.txt

- **Título:** Balanço Anual (DCA) – exercício 2019
- **Tipo:** PDF – demonstrativo contábil
- **Data:** 2019
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Demonstrações contábeis anuais de 2019. Não cita o Trevo da Praia.
- **Envolvidos:** Prefeitura Municipal de Gurupi.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "Balanço Anual (DCA) Prefeitura Municipal de Gurupi - TO (Poder Executivo) ... Exercício: 2019"

#### 004_0046_6656017b-2435-11ef-88e3-66fa4288fab2.txt

- **Título:** TCE-TO – Prestação de contas consolidadas, exercício 2023
- **Tipo:** PDF – prestação de contas
- **Data:** exercício 2023
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Prestação de contas consolidada de 2023. Não cita o Trevo da Praia.
- **Envolvidos:** Prefeitura Municipal de Gurupi.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "TRIBUNAL DE CONTAS DO ESTADO DO TOCANTINS PRESTAÇÃO DE CONTAS CONSOLIDADAS ... EXERCÍCIO DE 2023"

#### 004_0047_727a235d-471a-11ef-a19e-66fa4288fab2.txt

- **Título:** Balanço Anual (DCA) – exercício 2023
- **Tipo:** PDF – demonstrativo contábil
- **Data:** 2023
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Demonstrações contábeis anuais de 2023. Não cita o Trevo da Praia.
- **Envolvidos:** Prefeitura Municipal de Gurupi; Josiniane Braga Nunes.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "Balanço Anual (DCA) Prefeitura Municipal de Gurupi - TO (Poder Executivo) ... Exercício: 2023"

#### 004_0049_fedb974d-2429-11ef-88e3-66fa4288fab2.txt

- **Título:** TCE-TO – Relatório de análise da prestação de contas, exercício 2022
- **Tipo:** PDF – relatório do Tribunal de Contas
- **Data:** março/2024
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Análise das contas de 2022 pelo TCE-TO. Não cita o Trevo da Praia.
- **Envolvidos:** Conselheiro Napoleão de Souza Luz Sobrinho; gestora Josiniane Braga Nunes; processo nº 3774/2023.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "RELATÓRIO DE ANÁLISE DA PRESTAÇÃO DE CONTAS PREFEITURA MUNICIPAL DE GURUPI CONTAS CONSOLIDADAS DO EXERCÍCIO DE 2022"

#### 005_0031_20_domg-13042026-en-1462.txt

- **Título:** Diário Oficial nº 1462, de 13/04/2026 (a partir da página 15) – inclui o Edital de Comunicação de Isentos do IPTU 2026
- **Tipo:** PDF – Diário Oficial
- **Data:** 13/04/2026
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Parte da edição 1462, com o edital de imóveis isentos de IPTU 2026. Não cita o Trevo da Praia; aparece "TREVO OESTE 2 ETAPA", outro bairro. Nomes com "Rodrigues da Costa" e a "AV OTALMIR DA ROCHA GOMES" aparecem em outros bairros.
- **Envolvidos:** Contribuintes isentos de IPTU.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo. As coincidências de sobrenome não ligam essas pessoas ao Trevo da Praia.
- **Trecho:** "BAIRRO: TREVO OESTE 2 ETAPA"

#### 005_0032_5_ata-prestacao-de-contas-2-semestre-2026.txt

- **Título:** Ata do CACS-FUNDEB – prestação de contas do 2º semestre de 2026
- **Tipo:** PDF – ata de conselho
- **Data:** 09/11/2026
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Ata do conselho do FUNDEB. Cita a escola Benevenuto Alves Moreira apenas quanto à representação de alunos maiores de 18 anos.
- **Envolvidos:** Conselheiros do CACS-FUNDEB.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "a Escola Municipal de Tempo Integral Benevenuto Alves Moreira (quando houver alunos maiores de 18 anos ou emancipados)"

#### 005_0033_5_relatorio-de-prestacao-de-contas-cacs-fundeb-2-semestre-20.txt

- **Título:** Relatório e parecer do CACS-FUNDEB – 2º semestre de 2026
- **Tipo:** PDF – relatório de conselho
- **Data:** 09/11/2026
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Parecer do conselho do FUNDEB. Cita a escola Benevenuto Alves Moreira como "Escola Campo".
- **Envolvidos:** Jucivanya Alves Ferreira, presidente.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "quando tiver estudantes emancipados ou maiores de 18 anos da Escola de Tempo Integral Benevenuto Alves Moreira, pois é considerada Escola Campo"

#### 005_0034_DOMG-13042026-EN-1462.txt

- **Título:** Diário Oficial nº 1462, de 13/04/2026 (edição completa)
- **Tipo:** PDF – Diário Oficial
- **Data:** 13/04/2026
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Edição completa do diário de 13/04/2026, com decretos de remembramento/desmembramento de outros loteamentos e o edital de isentos de IPTU 2026. Não cita o Trevo da Praia.
- **Envolvidos:** Josiniane Braga Nunes; Alder Mendonça de Abreu (RT de desmembramento de outro loteamento).
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo sobre o Trevo da Praia. Duplica em parte o arquivo 005_0031.
- **Trecho:** "“Dispõe sobre o Desmembramento do lote 12-D, desmembrado do lote 12, do Loteamento Fazenda Santo Antônio..."

#### 005_0035_2024_05_jogos-estudantis-30-atletas-da-rede-municipal-de-ens.txt

- **Título:** Jogos Estudantis: 30 atletas da rede municipal de ensino de Gurupi passam para a fase estadual do JETS 2024
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 20/05/2024
- **Menciona Trevo da Praia:** não (cita a escola do povoado)
- **Relevância:** nenhuma
- **Resumo:** Jogos estudantis; cita a escola Benevenuto Alves Moreira e atletas.
- **Envolvidos:** Atletas da rede municipal.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "a escola de tempo integral rural Benevenuto Alves Moreira"

#### 005_0036_2025_01_educacao-de-gurupi-avanca-na-alfabetizacao-e-registr.txt

- **Título:** Educação de Gurupi avança na alfabetização e registra crescimento na fluência em leitura em 2024
- **Tipo:** Notícia (site da Prefeitura)
- **Data:** 31/01/2025
- **Menciona Trevo da Praia:** não (cita a escola do povoado)
- **Relevância:** nenhuma
- **Resumo:** Resultados de alfabetização; lista escolas, incluindo a Benevenuto Alves Moreira.
- **Envolvidos:** Escolas municipais.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "Escola Municipal de Tempo Integral Benevenuto Alves Moreira"

#### 005_0037_1b4b80a2-5e7c-11f1-88b0-66fa4288fab2.txt

- **Título:** Relatório de acompanhamento, monitoramento e avaliação do Plano Municipal de Educação – período jan/2024 a dez/2025
- **Tipo:** PDF – relatório educacional
- **Data:** dezembro/2025
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Relatório do PME. Não cita o Trevo da Praia.
- **Envolvidos:** Secretaria Municipal da Educação; Fórum Municipal de Educação.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "RELATÓRIO DE ACOMPANHAMENTO, MONITORAMENTO E AVALIAÇÃO DO PLANO MUNICIPAL DE EDUCAÇÃO - PME"

#### 005_0038_5fd7f88f-49b2-11ef-a19e-66fa4288fab2.txt

- **Título:** Relatório de acompanhamento, monitoramento e avaliação do Plano Municipal de Educação – período jun/2015 a dez/2023
- **Tipo:** PDF – relatório educacional
- **Data:** dezembro/2023
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Relatório do PME. Não cita o Trevo da Praia.
- **Envolvidos:** Secretaria Municipal da Educação; Fórum Municipal de Educação.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "RELATÓRIO DE ACOMPANHAMENTO, MONITORAMENTO E AVALIAÇÃO DO PLANO MUNICIPAL DE EDUCAÇÃO - PME"

#### 010_0026_55d2f593-2cb3-11ef-88e3-66fa4288fab2.txt

- **Título:** Programação Anual de Saúde 2024
- **Tipo:** PDF – plano de saúde
- **Data:** 2024
- **Menciona Trevo da Praia:** não
- **Relevância:** nenhuma
- **Resumo:** Programação anual de saúde. Não cita o Trevo da Praia.
- **Envolvidos:** Josiniane Braga Nunes; Luana Nunes Garcia.
- **Valores/lotes:** —
- **Novidade em relação ao diário:** Nada novo.
- **Trecho:** "Programação Anual de Saúde de 2024"
