# Trevo da Praia no Diário Oficial de Gurupi: análise de todas as menções

## 1. Escopo e método

Foram examinados os 1.639 arquivos de texto do Diário Oficial do Município de Gurupi em `/workspace/gurupi/do_txt`. A busca ignorou maiúsculas/minúsculas e acentos e aceitou espaços ou quebras de linha entre as palavras, além da grafia sem "da" ("TREVO PRAIA"). Resultado: **133 menções em 54 edições**. A busca literal por "trevo da praia" encontra 47 edições; as outras 7 entram por quebra de linha entre as palavras ou pela grafia "TREVO PRAIA" (por exemplo, o Edital 03/2023 de 26/05/2023).

Cada menção foi lida dentro do ato a que pertence. A página é a contagem de quebras de página (form feed) do pdftotext mais um. Várias edições têm diagramação em duas colunas, e o texto extraído às vezes mistura atos vizinhos; quando o número do ato ou o vínculo de uma pessoa não pôde ser confirmado, isso está dito explicitamente. Nada foi inferido além do que o diário imprime.

Uma linha por menção está em `mencoes-trevo-da-praia.csv`. Os números de menção [n] abaixo seguem a ordem cronológica e a ordem de aparição no arquivo.

## 2. Visão geral por categoria

| Categoria | Menções | O que aparece |
|---|---:|---|
| Eventos/cultura (shows, carnaval, arraiás, desfiles, trio elétrico, estrutura) | 62 | Contratações por inexigibilidade de artistas para festejos no Trevo da Praia (Divino Pai Eterno, Carnatrevo, Arraiá do Trevo, inauguração do asfalto), regulamento do Carnaval 2024, fiscais de contratos. |
| REURB / regularização fundiária | 28 | Abertura da REURB-S do Loteamento Trevo da Praia (2022), edital de notificação (2023) e quatro editais de notificação de proprietários e confrontantes (2024). |
| Saúde (UBS, pessoal, poço artesiano, manutenção) | 29 | Lotações e gratificações de enfermeiros responsáveis técnicos, listas do incentivo "Valorizar Servindo", recomendação do Conselho de Saúde, dispensa, contrato e ordem de serviço do poço artesiano, manutenção predial. |
| Terras/lotes | 5 | Desmembramento do lote 13, quadra 37 (decreto de 2025 e republicação de 2026) e zona fiscal 6.1 da planta genérica. |
| Educação | 4 | Escola Benevenuto Alves Moreira: renovação de autorização e listas com áreas. |
| Orçamento | 1 | Linha de emenda para reforma da escola do Trevo da Praia. |
| Outros | 4 | Notificação de posturas a morador do povoado (lotes em outro setor), lei que denomina a Praça Jovino Maria da Costa, legenda de audiência pública. |

Nenhuma das 133 menções é lei, decreto, termo de doação, concessão ou venda de lote do Trevo da Praia a pessoa física. Os atos fundiários encontrados são a REURB-S, dois decretos de desmembramento de um mesmo lote, a planta genérica e a lei de denominação da praça.


## 3. Linha do tempo

| Data | Edição | Menções | Fato |
|---|---|---|---|
| 28/12/2021 | 403 | [1] | Contrato temporário de motorista lotado na UBS Trevo da Praia. |
| 01/07/2022 | 533 | [2–3] | Banda Mistura Nativa no Festejo do Divino Pai Eterno, R$ 3.000,00. |
| 10/10/2022 | 603 | [4–12] | Abertura da REURB-S do Loteamento Trevo da Praia (Processo REURB nº 01/2022); parecer social: área "parcialmente cedida pelos Senhores Jovino Maria da Costa e Otalmir da Costa Gomes", ocupação desde 1980. |
| 11/11/2022 | 624 | [13–15] | Banda TRI-SHOW no aniversário da cidade no Trevo, R$ 5.000,00. |
| 02/12/2022 | 638 | [16] | Prorrogação do contrato do motorista da UBS até 31/12/2023. |
| 15–16/02/2023 | 697, 698 | [17–21] | Carnatrevo 2023: Nailson Lima R$ 15.500,00; Rafael Barbosa R$ 9.000,00. |
| 24/02/2023 | 701 | [22] | Notificação de posturas a morador do povoado sobre lotes no Parque Nova Fronteira. |
| 28/02/2023 | 703 | [23–24] | Conselho de Saúde recomenda exames e medicamentos na unidade Trevo da Praia. |
| 27/03/2023 | 722 | [25–26] | Edital de Notificação nº 01/2023 da REURB (processo 2022010890). |
| 19/05/2023 | 757 | [27] | Renovação da autorização da escola Benevenuto Alves Moreira. |
| 26/05/2023 | 762 | [28] | Edital 03/2023: apresentações do Arraiá também no Trevo da Praia, cachê R$ 5.000,00. |
| 08/11/2023 | 872 | [29] | Gratificação de responsável técnico da UBS (Thiago Dias Pinheiro). |
| 01/12/2023 | 890 | [30] | Lista de escolas com áreas da escola do povoado. |
| 21/12/2023 | 905 (extra) | [31] | Emenda para reforma da escola do Trevo da Praia. |
| 06/02/2024 | 937 | [32–37] | Decreto nº 0244/2024: Circuito Trevo da Praia no Carnaval; Centro Comunitário do Trevo. |
| 18/06/2024 | 1023 | [38–39] | Lei nº 2.725/2024: Praça Jovino Maria da Costa. |
| 05–12/07/2024 | 1036–1041 | [40–45] | TOK GERAL no Festejo do Divino Pai Eterno, R$ 5.000,00; portaria tornada sem efeito e errata. |
| 20/08/2024 | 1068 | [46] | Exclusão da gratificação do responsável técnico da UBS. |
| 23/10/2024 | 1113 | [47–63] | Editais de notificação da REURB-S do Setor Trevo da Praia: proprietários registrais e confrontantes, núcleo de 428.179,00 m². |
| 25/11/2024 | 1132 | (contexto) | Decisão de Conclusão da Regularização Fundiária nº 01/2024, processo 2022010890 — não cita "Trevo da Praia", mas é o mesmo processo. |
| 03/12/2024 | 1138 | [64] | Lista de escolas. |
| 30/12/2024 | 1155 | [65] | Planta genérica: Trevo da Praia na zona fiscal 6.1, R$ 10,00/m². |
| 09/01/2025 | 1162 | [66] | Vanessa Teixeira Marques responsável técnica da UBS. |
| 27/02/2025 | 1197 | [67–69] | Carnatrevo 2025: TOK GERAL R$ 10.000,00; Wagner dos Teclados R$ 7.000,00; Alan dos Teclados R$ 6.800,00. |
| 02/09/2025 | 1316 | [70–71] | Estrutura dos desfiles de 7 de setembro, centro e Trevo. |
| 19/11/2025 | 1369 | [72–73] | Decreto nº 1.451/2025: desmembramento do lote 13, quadra 37, 861,41 m². |
| 22/12/2025 | 1390 | [74] | Legenda "Audiência pública Trevo da Praia". |
| 06/05/2026 | 1476 | [75–76] | Vanessa Teixeira Marques designada responsável técnica da UBS. |
| 08/05/2026 | 1478 | [77–82] | Flaguim Moral na inauguração do asfalto do Trevo, R$ 150.000,00. |
| 12/05/2026 | 1480 | [83–88] | Retificação: despesa custeada por convênio com o Estado. |
| 20/05/2026 | 1486 | [89–90] | Fiscal do contrato do Flaguim Moral. |
| 28/05/2026 | 1492 | [91–92] | Apostilamento: contrapartida municipal de 1%. |
| 03/06/2026 | — | — | Diário do MPTO ed. 2404 noticia o caso "Doação de lotes no Trevo da Praia a familiares" (referência externa, não publicada no diário municipal analisado). |
| 08/06/2026 | 1497 | [93–94] | Republicação do desmembramento do lote 13, quadra 37, revogando o Decreto nº 1.451/2025. |
| 24–26/06/2026 | 1509–1511 | [95–106] | Arraiá do Trevo da Praia 2026: TOK GERAL, Chico Chokolate (R$ 35.000,00 por dois shows), Wagner, Rick Souza (R$ 10.000,00), Alan (R$ 5.000,00); fiscal. |
| 02–03/07/2026 | 1515–1516 | [107–111] | Fiscal e inexigibilidade dos credenciados do Chamamento II/2026, publicados após os eventos. |
| 20/07/2026 | 1527 | [112] | Fiscal de trio elétrico para turismo religioso no Trevo. |
| 24/08–19/10/2026 | 1552–1588 | [113–123] | Poço artesiano do Posto de Saúde: dispensa, homologação (R$ 54.500,00), contrato 222/2026, fiscais, ordem de serviço. |
| 02/09/2026 | 1559 | [116–117] | Pollyanna Costa Noleto responsável técnica da UBS. |
| 17/09/2026 | 1568 | [119] | Diagnóstico: extensão rural de saúde no Trevo da Praia. |
| 21/10/2026 | 1590 | [124] | Manutenção predial incluindo a UBS Trevo da Praia. |
| 08/12/2026 | 1621 | [125] | Lista de escolas: área construída da escola passa a 1.295,34 m². |
| 14–17/12/2026 | 1625, 1628 | [126–133] | Incentivo "Valorizar Servindo": profissionais lotados no Trevo da Praia. |

## 4. Atores recorrentes

| Ator | Papel | Onde aparece |
|---|---|---|
| Josiniane Braga Nunes | Prefeita; assina a abertura da REURB, editais de notificação, lei da praça, decretos de desmembramento, decreto do Carnaval e a ordem de serviço do poço | [4–12], [25–26], [32–39], [47–63], [72–73], [93–94], [122–123] |
| Liliane Pagliarini | Gestora do Fundo Municipal de Apoio a Cultura; assina as contratações artísticas de 2024 a 2026 | [40–45], [67–69], [77–112] |
| Amanda Pereira Costa | Secretária de Cultura e Turismo em 2022–2023 | [2–3], [13–15], [17–21] |
| Maria Ani Batista Pereira Monteiro / Banda TOK GERAL (CNPJ 26.618.987/0001-04) | Artista contratada para eventos no Trevo em 2024, 2025 e 2026 | [40–45], [67], [95–96], [102], [105], [110] |
| Deuzelina Fernandes da Costa Porto / Mistura Nativa (CNPJ 35.358.996/0001-96) | Artista em 2022 e credenciada em 2026 | [2–3], [105], [110] |
| Manoel da Cruz Barreira Gomes / Wagner dos Teclados (CNPJ 48.983.176/0001-37) | Artista em 2025 e 2026 | [68], [99], [105], [110] |
| Leticia Dias Lemos / Alan dos Teclados (CNPJ 43.713.175/0001-59) | Artista em 2025 e 2026 | [69], [101] |
| Francisco Gilvan Barbosa da Silva / Rafael Barbosa (CNPJ 44.009.917/0001-22) | Artista em 2023 e credenciado em 2026 | [19], [21], [105], [110] |
| Francisco de Sousa Pereira / Chico Chokolate (CNPJ 52.845.244/0001-79) | Artista em 2026, R$ 35.000,00 por dois shows | [97–98], [106] |
| F Moral Produções Ltda / Flaguim Moral (CNPJ 62.690.914/0001-89) | Show da inauguração do asfalto, R$ 150.000,00 | [77–92] |
| Paulo Ricardo Teixeira (matrícula 504634) | Fiscal de contratos artísticos em 2026 | [89–90], [103–105], [107] |
| Ricardo da Silva de Jesus | Secretário Municipal de Saúde em 2025–2026 | [66], [75–76], [113–117], [121–123] |
| Vanessa Teixeira Marques | Enfermeira responsável técnica da UBS Trevo da Praia (2025 e 2026) | [66], [75–76], [116–117] |
| Famílias Maria da Costa / Rodrigues da Costa | Proprietários registrais e confrontantes notificados na REURB | [47–63] |
| Jovino Maria da Costa | Citado em 2022 como um dos cedentes parciais da área; homenageado na praça em 2024 | [11], [38–39] |
| Alder Mendonça de Abreu | Responsável técnico dos dois decretos de desmembramento | [72–73], [93–94] |
| Gurupi Perfuração de Poços Artesiano Ltda (CNPJ 33.205.814/0001-11) | Contratada do poço do posto de saúde | [118], [120], [122–123] |
| Benevenuto Alves Moreira | Nome da escola do povoado e da avenida do lote desmembrado; também proprietário/notificado na REURB | [27], [30], [64], [72–73], [93–94], [125], [47–63] |

## 5. Pontos de atenção e relação com o caso "Doação de lotes no Trevo da Praia a familiares"

**5.1. Não há ato de doação publicado.** Nenhuma menção traz doação, venda, concessão ou legitimação de lote do Trevo da Praia a particular. Uma busca adicional por "doa…" em janelas próximas de "Trevo"/"Praia" em todo o acervo não encontrou nenhuma ocorrência.

**5.2. A REURB-S é o processo fundiário central.** Em 10/10/2022 a prefeita determinou "a abertura do procedimento administrativo de Regularização Fundiária do núcleo urbano denominado ou conhecido como “LOTEAMENTO TREVO DA PRAIA”", em imóvel privado, modalidade REURB-S. O parecer social diz: "O núcleo urbano informal advém de uma área parcialmente cedida pelos Senhores Jovino Maria da Costa e Otalmir da Costa Gomes, iniciado no ano de 1980." E: "o cadastramento dos beneficiários no âmbito da REURB está sendo realizado". Em 2024, os editais notificam os proprietários registrais, quase todos das famílias Maria da Costa e Rodrigues da Costa. São notificações de titulares e confrontantes, não títulos entregues a ocupantes.

**5.3. A conclusão da REURB remete a uma lista que não foi publicada.** A "DECISÃO DE CONCLUSÃO DA REGULARIZAÇÃO FUNDIÁRIA Nº 01/2024", de 25/11/2024 (edição 1132), do processo 2022010890 — o mesmo dos editais do Trevo — não usa a expressão "Trevo da Praia", por isso não entra como menção. Ela registra: "Quanto aos ocupantes, estes estão devidamente identificados na listagem anexa à Certidão de Regularização Fundiária, devidamente vinculados à sua unidade imobiliária e ao seu respectivo direito real." Essa listagem de beneficiários não aparece no texto do diário. É o documento que permitiria verificar se houve titulação em favor de familiares; ele precisa ser pedido ao Município ou ao cartório.

**5.4. Retificação de imóvel de particular dentro da REURB.** O edital dirigido a Lusmar Soares Filho (CPF 198.531.301-49) diz que, após vistoria, "a área de Vossa Senhoria é, em verdade" o lote nº 01, Quadra nº 16, Avenida Tocantins, com 5.477,08 m², e que "tais medidas NÃO acarretarão perda do seu direito real de propriedade". É uma correção registral, não uma transferência, mas mostra que a REURB mexeu na descrição de imóveis privados.

**5.5. Desmembramento sem proprietário identificado, republicado depois da notícia do MP.** O Decreto nº 1.451/2025 (19/11/2025) aprovou "o projeto e o desmembramento do lote 13, da Quadra 37, com área de 861,41m², situado na Avenida Benevenuto Alves, do Loteamento Trevo da Praia". Em 08/06/2026, cinco dias após o Diário do MPTO ed. 2404 (03/06/2026), o mesmo texto foi publicado de novo, com a cláusula "revogadas as disposições em contrário, em especial o Decreto nº 1.451, de 19 de novembro de 2.025". Nenhum dos dois decretos nomeia proprietário, requerente ou os lotes resultantes. O diário não diz por que houve republicação. A coincidência de datas é circunstancial e merece verificação no processo 2025102924001.

**5.6. Pessoas ligadas à terra do Trevo que também aparecem como servidores municipais.**
- Mauro Rodrigues da Costa, CPF 598.349.431-72, está entre os proprietários/confrontantes notificados em 2024 e é servidor temporário do Município em vários contratos (motorista da Educação em 2021, motorista da Saúde em 2021–2022, auxiliar de obras da Infraestrutura em 2025–2026). O CPF coincide; ele não aparece lotado no Trevo.
- Joana Pimentel Barros da Costa, CPF 586.834.531-20, notificada com o marido Joaquim Maria da Costa, corresponde pelo nome à servidora efetiva matrícula 779, auxiliar de obras e serviços da Secretaria de Educação.
- Vicente Maria da Costa, CPF 335.641.241-87, notificado na REURB, tem o mesmo nome de quem foi nomeado "Chefe de Divisão III" na Secretaria Municipal de Administração em 18/03/2025. O ato de nomeação não traz CPF, então a identidade é provável, não comprovada.
Esses vínculos mostram proximidade entre titulares da área e o quadro municipal, mas não demonstram parentesco com a prefeita nem recebimento de lotes.

**5.7. Sobrenomes.** Não foi encontrado nenhum beneficiário de lote. Os sobrenomes "Nunes" de agentes públicos (por exemplo, a secretária Luana Nunes Garcia) não bastam para afirmar parentesco com a prefeita, e nenhum deles aparece como proprietário ou beneficiário no Trevo. A avenida "Altamir da Rocha Gomes" (Centro Comunitário) lembra "Otalmir da Costa Gomes", citado como cedente em 2022; o diário não estabelece relação entre eles.

**5.8. Valores de eventos.** O show de Flaguim Moral na inauguração do asfalto do Trevo custou R$ 150.000,00, muito acima dos cachês anteriores no povoado (R$ 3.000,00 a R$ 15.500,00). A retificação diz que a despesa "será custeada com recursos provenientes do Termo de Convênio Nº 8 7010.000 00 103/2026, celebrado entre o Estado do Tocantins e o Município de Gurupi/TO, não se tratando de recurso próprio municipal", e o apostilamento fala em "exclusivamente ao percentual de 1% de contrapartida do Município". Chico Chokolate recebeu R$ 35.000,00 por duas apresentações, com recursos "provenientes de Emenda Parlamentar do Vereador Walter Coelho, complementados por recursos próprios". Os extratos dos contratos 174/2026 e 179/2026 não trazem valor.

**5.9. Inconsistências formais.** Contrato 055/2022: "R$ 3.000,00 (quatro mil reais)". Portaria de 15/02/2023 sobre Rafael Barbosa: "9.000,00 (nove mil e quinhentos reais)", enquanto o contrato diz "nove mil reais". A Portaria nº 109/2024 torna sem efeito a portaria 103/2024 "do dia 01 de julho de 2024", embora ela tenha sido datada e publicada em 05/07/2024. A Portaria nº 197/2026 declara inexigibilidade depois das apresentações ("As apresentações ocorreram").

**5.10. Valor venal.** A planta genérica de 30/12/2024 põe "TREVO DA PRAIA Todos os imóveis" na zona fiscal 6.1, de R$ 10,00/m², o menor valor da tabela.

**Conclusão sobre o caso.** O diário municipal documenta a regularização fundiária do Trevo da Praia (2022–2024) e um desmembramento de lote (2025, republicado em 2026), mas não publica a lista de ocupantes titulados nem qualquer doação. Os pontos que podem se relacionar, mesmo indiretamente, com a denúncia são: a origem da área em cessão parcial por Jovino Maria da Costa e Otalmir da Costa Gomes; a lista anexa à CRF, não publicada; a retificação do imóvel de Lusmar Soares Filho; o desmembramento do lote 13 da quadra 37, republicado cinco dias após a notícia do MP; e a presença de proprietários notificados que também são servidores municipais. Confirmar ou afastar a doação exige a CRF e sua lista de beneficiários, as matrículas 45.390, 25.286, 54.196 e 54.197 e o processo 2025102924001.

## 6. Detalhamento por menção

### [1] 2021-12-28-EN-403-v2.txt — 2021-12-28 — edição 403 — pág. 38

- **Tipo/número:** Extrato de contrato temporário — Contrato temporário nº 0133/2022
- **Categoria:** Saúde (UBS)
- **O que é:** Contratação temporária de Matias Pereira dos Santos como motorista de veículos pesados, lotado na UBS Trevo da Praia (lotação 7.512-UBS-TREVO DA PRAIA), pela Secretaria Municipal de Saúde/Fundo Municipal de Saúde. O Trevo da Praia aparece apenas como local de lotação do servidor.
- **Envolvidos:** Matias Pereira dos Santos, contratado, CPF 556.003.871-72; Vânio Rodrigues de Souza, secretário signatário ("contratante").
- **Valores:** Não informado no extrato.
- **Lotes/áreas:** —
- **Datas/prazos:** Vigência 03/01/2022 a 31/12/2022; assinatura 03/01/2022.
- **Pontos de atenção:** Na mesma edição, o contrato seguinte (nº 0134/2022) é de Mauro Rodrigues da Costa, CPF 598.349.431-72, motorista lotado em 7.771-APOIO ADMINISTRATIVO (não no Trevo). O mesmo CPF aparece em 2024 entre os coproprietários/notificados da matrícula 45.390, matrícula de origem da REURB do Trevo da Praia (ver menções 47–63). Vínculo funcional com o Trevo não é indicado.
- **Trecho [1] (p. 38):** "…para desempenhar a função de MOTORISTA DE VEÍCULOS PESADOS, com carga horária de 40 (Quarenta) horas semanais HABILITADO LOTAÇÃO: 7.512-UBS-TREVO DA PRAIA DOTAÇÃO: 10.301.1042.2132 - UN. BASICA SAUDE-PSF-CONTR-BLATB FUNDAMENTAÇÃO LEGAL: Artigo 2º, inciso I e X da Lei 2.392 de 29 de junho de 20…"

### [2–3] 2022-07-01-EN-533-v2.txt — 2022-07-01 — edição 533 — pág. 16, 17

- **Tipo/número:** Portaria de inexigibilidade e extrato de contrato — Portaria nº 015/2022; Contrato nº 055/2022 (processo 2022.007374; inexigibilidade 025/2022)
- **Categoria:** Eventos/cultura
- **O que é:** Declara inexigível a licitação e contrata a Banda Mistura Nativa para apresentação no Festejo do Divino Pai Eterno no Trevo da Praia. O Trevo da Praia é o local do evento.
- **Envolvidos:** Deuzelina Fernandes da Costa Porto (Banda Mistura Nativa), contratada, CNPJ 35.358.996/0001-96; Secretaria Municipal de Cultura e Turismo, CNPJ 17.526.555/0001-74; Amanda Pereira Costa, Secretária de Cultura e Turismo.
- **Valores:** R$ 3.000,00 — o extrato escreve "R$ 3.000,00 (quatro mil reais)", divergência entre algarismos e extenso.
- **Lotes/áreas:** —
- **Datas/prazos:** Apresentação e assinatura em 01/07/2022.
- **Pontos de atenção:** Divergência valor em algarismos × extenso. Artista reaparece em 2026 no credenciamento do Arraiá do Trevo da Praia (menções 105, 110).
- **Trecho [2] (p. 16):** "…pal de Cultura e Turismo para contratação da empresa DEUZELINA FERNANDES DA COSTA PORTO nas festividades do festejo do divino pai eterno no trevo da praia/gurupi-to. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de profi…"
- **Trecho [3] (p. 17):** "…ORTO, CNPJ sob o nº 35.358.996/0001-96. Objeto: CONTRATAÇÃO DA BANDA “MISTURA NATIVA”, PARA APRESENTAÇÃO NO FESTEJO DO DIVINO PAI ETERNO NO TREVO DA PRAIA/GURUPI-TO. Valor estimado: R$ 3.000,00 (quatro mil reais). Data de Assinatura: 01/07/2022. Amanda Pereira Costa Secretária de Cultura e Tur…"

### [4–12] 2022-10-10-EN-603-v2.txt — 2022-10-10 — edição 603 — pág. 14, 15, 16, 17

- **Tipo/número:** Decisão instauradora de REURB e parecer técnico social — Processo REURB nº 01/2022 (processo administrativo 2022010890)
- **Categoria:** REURB
- **O que é:** A prefeita determina a abertura do procedimento de regularização fundiária do núcleo urbano informal "Loteamento Trevo da Praia", em imóvel privado, e declara a modalidade REURB-S com base no parecer social que atesta predominância de população de baixa renda. O parecer técnico social descreve a origem do núcleo e conclui pela modalidade de interesse social.
- **Envolvidos:** Josiniane Braga Nunes, prefeita, signatária; Eremilson Ferreira Leite, Secretário de Desenvolvimento Urbano (coordenação); Isoé Morais dos Santos, assistente social, CRESS 3252, autora do parecer; Jovino Maria da Costa e Otalmir da Costa Gomes, apontados como quem cedeu parcialmente a área.
- **Valores:** Nenhum valor em R$.
- **Lotes/áreas:** Núcleo "Loteamento Trevo da Praia", zona urbana, a leste da BR-153; sem lotes individualizados.
- **Datas/prazos:** Parecer social datado de 07/10/2022; publicação 10/10/2022. Ocupação iniciada em 1980, segundo o parecer.
- **Pontos de atenção:** Ponto central para o caso de doação de lotes: é a origem formal da regularização fundiária do Trevo da Praia. "O núcleo urbano informal advém de uma área parcialmente cedida pelos Senhores Jovino Maria da Costa e Otalmir da Costa Gomes, iniciado no ano de 1980." O parecer registra que "o cadastramento dos beneficiários no âmbito da REURB está sendo realizado". Na p. 16, o título "REGULARIZAÇÃO FUNDIÁRIA DO LOTEAMENTO TREVO DA PRAIA" é seguido de parágrafo sobre o "Loteamento Jardim da Luz" (REURB 02/2022) — mistura de colunas; não atribuir ao Trevo a história do Jardim da Luz.
- **Trecho [4] (p. 14):** "…NTO DE ABERTURA DA REURB DECISÃO INSTAURADORA PROCESSO REURB N°: 01/2022 LEGITIMADO Município de Gurupi -TO NOME DO NÚCLEO: Loteamento Trevo da Praia LOCALIZAÇÃO: Zona Urbana de Gurupi MODALIDADE: Reurb S IMÓVEL: Imóvel privado JOSINIANE BRAGA NUNES, Prefeito(a) Municipal de Gurupi…"
- **Trecho [5] (p. 15):** "…7, DETERMINO a abertura do procedimento administrativo de Regularização Fundiária do núcleo urbano denominado ou conhecido como “LOTEAMENTO TREVO DA PRAIA”. Conforme a exigência prevista no art. 30, I da Lei 13.465/2017 e considerando o Parecer Social anexo, que atesta a predominância da popul…"
- **Trecho [6] (p. 15):** "…o art. 30, I da Lei 13.465/2017 e considerando o Parecer Social anexo, que atesta a predominância da população de baixa renda no Loteamento Trevo da Praia (que traça o perfil socioeconômico da população localizada no Loteamento Trevo da Praia), fica declarada a modalidade de Reurb de interesse…"
- **Trecho [7] (p. 15):** "…ominância da população de baixa renda no Loteamento Trevo da Praia (que traça o perfil socioeconômico da população localizada no Loteamento Trevo da Praia), fica declarada a modalidade de Reurb de interesse social – Reurb-S, no núcleo urbano informal Loteamento Trevo da Praia, situado neste mu…"
- **Trecho [8] (p. 15):** "…ada no Loteamento Trevo da Praia), fica declarada a modalidade de Reurb de interesse social – Reurb-S, no núcleo urbano informal Loteamento Trevo da Praia, situado neste município. Assim, com supedâneo no artigo 31, da Lei 13.465/2017, proceda-se com as buscas necessárias para determinar a tit…"
- **Trecho [9] (p. 16):** "…CRETARIA MUNICIPAL DE DESENVOLVIMENTO URBANO E HABITAÇÃO) CARACTERÍSTICAS DO NÚCLEO ASSUNTO/OBJETO: REGULARIZAÇÃO FUNDIÁRIA DO LOTEAMENTO TREVO DA PRAIA A área de análise do Trabalho Técnico Social está situada no núcleo de moradias do Município de Gurupi - TO, Loteamento Jardim da Luz, que…"
- **Trecho [10] (p. 16):** "…cia social, para análise e opinião técnica acerca da classificação da modalidade de regularização fundiária no núcleo denominado Loteamento Trevo da Praia, consubstanciadas aos dados das famílias preexistentes na Secretaria Municipal de Desenvolvimento Urbano e Habitação. Saliento que o cadast…"
- **Trecho [11] (p. 16):** "…ERÍSTICAS DO NÚCLEO A área de análise do Trabalho Técnico Social está situada no núcleo de moradias do Município de Gurupi - TO, Loteamento Trevo da Praia, que se localiza a leste da BR153. O núcleo urbano informal advém de uma área parcialmente cedida pelos Senhores Jovino Maria da Costa e Ot…"
- **Trecho [12] (p. 17):** "…Nº 0603- SEGUNDA-FEIRA, 10 DE OUTUBRO DE 2022 CONCLUSÃO Na análise dos dados internos do Poder Público é possível notar que no Loteamento Trevo da Praia predominam pessoas de baixa renda, atendendo as condições elencadas no artigo 8 do Decreto Municipal nº 020/2022, que fixa a caracterização…"

### [13–15] 2022-11-11-EN-624-v2.txt — 2022-11-11 — edição 624 — pág. 8, 9

- **Tipo/número:** Portaria de inexigibilidade e extrato de contrato — Portaria nº 040/2022; Contrato nº 110/2022 (processo 2022.011374; inexigibilidade 043/2022)
- **Categoria:** Eventos/cultura
- **O que é:** Declara inexigível e contrata a Banda TRI-SHOW para uma apresentação musical em comemoração ao aniversário da cidade, no Trevo da Praia.
- **Envolvidos:** Ivonildo Barbosa da Silva (Banda TRI-SHOW), contratado, CNPJ 19.030.080/0001-56; Secretaria Municipal de Cultura e Turismo, CNPJ 17.526.555/0001-74; Amanda Pereira Costa, secretária.
- **Valores:** R$ 5.000,00.
- **Lotes/áreas:** —
- **Datas/prazos:** Apresentação 13/11/2022; assinatura 11/11/2022.
- **Pontos de atenção:** Sem ponto relevante além do gasto com evento.
- **Trecho [13] (p. 8):** "…urismo para contratação da empresa IVONILDO BARBOSA DA SILVA – TRI-SHOW, no evento em comemoração ao aniversário da cidade de Gurupi-To, no Trevo da Praia-To. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de profissional…"
- **Trecho [14] (p. 8):** "…592 Bairro: Vila Feliz, Cariri-TO, para realização de 1(uma) apresentação Musical, em comemoração ao aniversário da cidade de Gurupi-To, no Trevo da Praia-To, dia 13 de novembro de 2022. No valor de 5.000,00 (cinco mil reais). Art. 2º. Esta Portaria entra em vigor na data da sua publicação. Ar…"
- **Trecho [15] (p. 9):** "…/0001-56. Objeto: CONTRATAÇÃO DA BANDA “TRI-SHOW”, PARA 1 (uma) APRESENTAÇÃO MUSICAL NO EVENTO EM COMEMORAÇÃO AO ANVERSÁRIO DE GURUPI-TO NO TREVO DA PRAIA, NO DIA 13 DE NOVEMBRO DE 2022. Valor estimado: R$ 5.000,00 (cinco mil reais). Data de Assinatura: 11/11/2022. AMANDA PEREIRA COSTA EXTRAT…"

### [16] 2022-12-02-EN-638-v2.txt — 2022-12-02 — edição 638 — pág. 18

- **Tipo/número:** Extrato de termo aditivo de contrato temporário — 2º termo aditivo do contrato temporário nº 0133/2022
- **Categoria:** Saúde (UBS)
- **O que é:** Prorroga o contrato temporário de Matias Pereira dos Santos, motorista lotado na Unidade Básica de Saúde Trevo da Praia, até 31/12/2023.
- **Envolvidos:** Matias Pereira dos Santos, contratado; Sinvaldo dos Santos Moraes, Secretário Municipal de Saúde.
- **Valores:** Não informado.
- **Lotes/áreas:** —
- **Datas/prazos:** Término prorrogado de 31/12/2022 para 31/12/2023.
- **Pontos de atenção:** Continuidade do contrato da menção 1.
- **Trecho [16] (p. 18):** "…UNDO MUNICIPAL DE SAÚDE e MATIAS PEREIRA DOS SANTOS, ocupante do cargo de MOT. DE VEICULOS PESADOS, Lotado(a) no(a) UNIDADE BÁSICA DE SAÚDE TREVO DA PRAIA. DA PRORROGAÇÃO: Fica prorrogado o término do contrato de 31/12/2022 para 31/12/2023. Os efeitos legais do presente instrumento do TERMO AD…"

### [17–19] 2023-02-15-EE-697-v2.txt — 2023-02-15 — edição 697 — pág. 5, 10

- **Tipo/número:** Portarias de inexigibilidade — Portaria nº 21/2022 (numeração como impressa; datada de 15/02/2023) e portaria do cantor Rafael Barbosa
- **Categoria:** Eventos/cultura
- **O que é:** Declaram inexigível a contratação do cantor Nailson Lima para o Carna Trevo da Praia (18 e 19/02/2023) e do cantor Rafael Barbosa para o Carna Trevo da Praia (18/02/2023).
- **Envolvidos:** Nailson Vitorino Ferreira (cantor Nailson Lima), CNPJ 29.515.265/0001-04; Francisco Gilvan Barbosa da Silva (cantor Rafael Barbosa), CNPJ 44.009.917/0001-22; Secretaria Municipal de Cultura e Turismo.
- **Valores:** Nailson Lima: R$ 15.500,00. Rafael Barbosa: "9.000,00 (nove mil e quinhentos reais)" — divergência entre algarismos e extenso.
- **Lotes/áreas:** —
- **Datas/prazos:** 15/02/2023 (portarias); shows em 18 e 19/02/2023.
- **Pontos de atenção:** Divergência de valor na portaria de Rafael Barbosa; o contrato (menção 21) diz "R$ 9.000,00 (nove mil reais)". Numeração "21/2022" em ato de 2023 parece erro de digitação.
- **Trecho [17] (p. 5):** "…encial dos cajueiros, CEP: 77.404010, Gurupi-TO, para realização de 1(uma) apresentação Musical nas festividades do Carnaval 2023, no Carna Trevo da Praia – Gurupi-TO, dia 18 e 19 de fevereiro de 2023. No valor de 15.500,00 (quinze mil e quinhentos reais). Art. 2º. Esta Portaria entra em vigor…"
- **Trecho [18] (p. 5):** "…SIDERANDO a necessidade da Secretaria Municipal de Cultura e Turismo para contratação da empresa NAILSON VITORINO FERREIRA no Carna Trevo – Trevo da Praia – Gurupi-TO 2023. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação d…"
- **Trecho [19] (p. 10):** "…e Residencial Madrid, CEP: 77418-010 Gurupi-TO, para realização de 1 (uma) apresentação Musical nas festividades do Carnaval 2023, no Carna Trevo da Praia – Gurupi-TO, dia 18 de fevereiro de 2023. No valor de 9.000,00 (nove mil e quinhentos reais). Art. 2º. Esta Portaria entra em vigor na data…"

### [20–21] 2023-02-16-EN-698-v2.txt — 2023-02-16 — edição 698 — pág. 15, 17

- **Tipo/número:** Extratos de contrato — Contrato nº 031/2023 (Nailson Lima); Contrato nº 042/2023 (Rafael Barbosa)
- **Categoria:** Eventos/cultura
- **O que é:** Extratos dos contratos dos cantores Nailson Lima e Rafael Barbosa para apresentações no Carnatrevo, no povoado Trevo da Praia.
- **Envolvidos:** Nailson Vitorino Ferreira 97609854115, CNPJ 29.515.265/0001-04; Francisco Gilvan Barbosa da Silva 82597723100, CNPJ 44.009.917/0001-22; Secretaria Municipal de Cultura e Turismo, CNPJ 17.526.555/000174; Amanda Pereira Costa.
- **Valores:** R$ 15.500,00 (Nailson Lima); R$ 9.000,00 (nove mil reais) (Rafael Barbosa).
- **Lotes/áreas:** —
- **Datas/prazos:** Assinatura 16/02/2023.
- **Pontos de atenção:** Os nomes empresariais trazem sequências de CPF ("97609854115", "82597723100"), como impressas. Rafael Barbosa reaparece no Arraiá de 2026.
- **Trecho [20] (p. 15):** "…NO FERREIRA 97609854115, CNPJ nº. 29.515.265/0001-04 Objeto: CONTRATAÇÃO DO CANTOR “NAILSON LIMA” para apresentação artística no CARNATREVO-TREVO DA PRAIA-GURUPI-TOCANTINS. Valor estimado: R$ 15.500,00 (quinze mil e quinhentos reais). Data de Assinatura: 16/02/2023. AMANDA PEREIRA COSTA SECRET…"
- **Trecho [21] (p. 17):** "…100, CNPJ nº. 44.009.917/0001-22. Objeto: CONTRATAÇÃO DO CANTOR “RAFAEL BARBOSA” para uma apresentação artística no (Carnatrevo- Povoado do Trevo da Praia). Valor estimado: R$ 9.000,00 (nove mil reais). Data de Assinatura: 16/02/2023. AMANDA PEREIRA COSTA SECRETARIA MUNICIPAL DE CULTURA E TURI…"

### [22] 2023-02-24-EN-701-v2.txt — 2023-02-24 — edição 701 — pág. 10

- **Tipo/número:** Edital de notificação (posturas) — Edital de Notificação nº 044/2023 - DPE (notificação nº 032631)
- **Categoria:** Outro (posturas/limpeza de lotes)
- **O que é:** Notifica Gerson Alves da Silva, residente no Povoado Trevo da Praia, sobre a obrigação de limpar lotes não edificados. Os lotes ficam no Parque Nova Fronteira, não no Trevo da Praia; o Trevo aparece só como endereço do notificado.
- **Envolvidos:** Gerson Alves da Silva, notificado, CPF 067.592.621-15; Alex Magalhães de Alencar Filho, Diretor de Posturas.
- **Valores:** —
- **Lotes/áreas:** Rua 16B, Quadra 29, Lote 03 e Rua 18, Quadra 29, Lote 20, Parque Nova Fronteira.
- **Datas/prazos:** Notificação lavrada em 23/02/2023; publicação 24/02/2023.
- **Pontos de atenção:** Não é ato sobre terras do Trevo da Praia. Fundamento: Código de Posturas, art. 34, Lei 1086/1994.
- **Trecho [22] (p. 10):** "…te, fica NOTIFICADO o sujeito passivo Gerson Alves da Silva, inscrito no CPF/ME sob o nº 067.592.621-15, residente e domiciliado no Povoado Trevo da Praia, Gurupi-TO. Na data de 23/02/2023 em Gurupi - TO, foi lavrada 10 a Notificação nº 032631, referente aos imóveis situados na Rua 16B, Quad…"

### [23–24] 2023-02-28-EN-703-v2.txt — 2023-02-28 — edição 703 — pág. 12

- **Tipo/número:** Recomendação do Conselho Municipal de Saúde — Recomendação nº 001, de 28/02/2023
- **Categoria:** Saúde (UBS)
- **O que é:** O Conselho Municipal de Saúde recomenda à Secretaria Municipal de Saúde implantar coleta e resultado de exames e entrega de medicamentos nas unidades Trevo da Praia, Vale Verde e Setor Industrial.
- **Envolvidos:** Conselho Municipal de Saúde; Luiz Augusto Rodrigues de Andrade, presidente (conforme assinatura); Secretaria Municipal de Saúde.
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** Reunião de 27/02/2023; recomendação de 28/02/2023.
- **Pontos de atenção:** Indica que a unidade do Trevo da Praia é tratada como posto rural/distrital junto com Vale Verde e Setor Industrial.
- **Trecho [23] (p. 12):** "…nicipal de saúde que seja implantado o sistema de coleta e resultado de exames e entrega de medicamentos nas unidades e ou postos de saúde: Trevo da Praia, Vale Verde e Setor industrial. O Plenário do Conselho Municipal de Saúde (CMS), no uso de suas atribuições legais e regimentais que lhes s…"
- **Trecho [24] (p. 12):** "…nicipal de saúde que seja implantado o sistema de coleta e resultado de exames e entrega de medicamentos nas unidades e ou postos de saúde: Trevo da Praia, Vale Verde e Setor industrial. 12 RESOLVE Art. 1º Aprovar por unanimidades dos seus conselheiros; Art. 2º - Que a presente Recomendação…"

### [25–26] 2023-03-27-EN-722-v2.txt — 2023-03-27 — edição 722 — pág. 3

- **Tipo/número:** Edital de notificação de REURB — Edital de Notificação nº 01/2023 (processo 2022010890)
- **Categoria:** REURB
- **O que é:** Notifica por edital confinantes e terceiros eventualmente interessados na REURB-S do Loteamento Trevo da Praia, substituindo anuências expressas não obtidas.
- **Envolvidos:** Josiniane Braga Nunes, prefeita, signatária; confinantes e terceiros não nominados.
- **Valores:** —
- **Lotes/áreas:** Perímetro delimitado no projeto urbanístico anexo (não reproduzido).
- **Datas/prazos:** Edital datado de 07/03/2023; prazo de 30 dias; publicação 27/03/2023.
- **Pontos de atenção:** Etapa procedimental da REURB; não lista beneficiários.
- **Trecho [25] (p. 3):** "…022010890, de regularização fundiária de interesse social, que tem por objetivo regularizar o núcleo urbano informal consolidado Loteamento Trevo da Praia, sendo que o perímetro abrangido pela regularização esta delimitado no projeto urbanístico anexo. Informo que os servidores municipais estã…"
- **Trecho [26] (p. 3):** "…1, § 1º e 2º da Lei n.º 13.465/2017. Ressalto que este trâmite visa dar celeridade ao procedimento da regularização fundiária do Loteamento Trevo da Praia, haja vista que em caso de impossibilidade de colher as anuências expressas quanto à regularização fundiária, o presente edital a substitui…"

### [27] 2023-05-19-EN-757-v2.txt — 2023-05-19 — edição 757 — pág. 16

- **Tipo/número:** Resolução do Conselho Municipal de Educação — Resolução COMEG nº 018, de 18/05/2023
- **Categoria:** Educação
- **O que é:** Renova a autorização de funcionamento e convalida estudos anteriores da Escola Municipal de Tempo Integral Benevenuto Alves Moreira, no Povoado Trevo da Praia, zona rural.
- **Envolvidos:** Conselho Municipal de Educação de Gurupi (COMEG); Secretaria Municipal da Educação.
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 18/05/2023.
- **Pontos de atenção:** A escola leva o nome de Benevenuto Alves Moreira, que também figura como proprietário/notificado na REURB de 2024 (CPF 212.542.731-15). Não há no texto indicação de parentesco ou de doação do terreno.
- **Trecho [27] (p. 16):** "…utorização de Funcionamento e Convalidação dos estudos anteriores da Escola Municipal de Tempo Integral Benevenuto Alves Moreira no Povoado Trevo da Praia – Zona Rural de Gurupi - TO”. RESOLUÇÃO COMEG N° 017, DE 18 DE MAIO DE 2023. “Renovação de Autorização de Funcionamento e Convalidação dos…"

### [28] 2023-05-26-EN-762-v2.txt — 2023-05-26 — edição 762 — pág. 10

- **Tipo/número:** Edital de credenciamento — Edital nº 03/2023
- **Categoria:** Eventos/cultura
- **O que é:** Credenciamento de apresentações musicais (forró e sertanejo) para o XXII Arraiá da Amizade 2023, com até 6 apresentações no Centro Cultural Mauro Cunha ou no Trevo da Praia.
- **Envolvidos:** Secretaria Municipal de Cultura e Turismo; proponentes não identificados nesta menção.
- **Valores:** Cachê de R$ 5.000,00 por apresentação.
- **Lotes/áreas:** —
- **Datas/prazos:** Mês junino de 2023.
- **Pontos de atenção:** A expressão está quebrada entre linhas ("Trevo da\nPraia"), por isso a busca literal não encontrou esta edição.
- **Trecho [28] (p. 10):** "…musicais, para execução dos serviços em qualquer um dos dias do mês junino tanto no palco principal do Centro Cultural Mauro Cunha, como no Trevo da Praia. 1.3 A mera inscrição do proponente não vincula sua seleção, devendo obrigatoriamente o mesmo ser habilitado na condição de APTO À CONTRATA…"

### [29] 2023-11-08-EN-872-v2.txt — 2023-11-08 — edição 872 — pág. 16

- **Tipo/número:** Portaria de gratificação — Portaria de gratificação de responsáveis técnicos (número não identificado com segurança)
- **Categoria:** Saúde (UBS)
- **O que é:** Inclui gratificação mensal de R$ 500,00 ao enfermeiro Thiago Dias Pinheiro, lotado na UBS Trevo da Praia, a partir de 01/11/2023.
- **Envolvidos:** Thiago Dias Pinheiro, matrícula 248816, enfermeiro; Luana Nunes Garcia, Secretária Municipal de Saúde.
- **Valores:** R$ 500,00/mês.
- **Lotes/áreas:** —
- **Datas/prazos:** Início 01/11/2023; gabinete em 31/10/2023.
- **Pontos de atenção:** Ato de pessoal rotineiro.
- **Trecho [29] (p. 16):** "…NE DE CIRQUEIRA PINTO SIEL ENFERMEIRO 500,00 01/11/2023 UBS-SÃO JOSÉ 248816 THIAGO DIAS PINHEIRO ENFERMEIRO 500,00 01/11/2023 UBS-TREVO DA PRAIA Art. 2º. Esta Portaria entra em vigor na data de sua publicação, produzindo seus efeitos a partir do dia 01 de novembro 2023. Gabinete da…"

### [30] 2023-12-01-EN-890-v2.txt — 2023-12-01 — edição 890 — pág. 57

- **Tipo/número:** Anexo de instrução normativa (lista de escolas) — Anexo XIV – IN nº 106/2023
- **Categoria:** Educação
- **O que é:** Lista de unidades escolares com áreas; inclui "BENEVENUTO ALVES MOREIRA - POVOADO TREVO DA PRAIA".
- **Envolvidos:** Secretaria Municipal da Educação.
- **Valores:** —
- **Lotes/áreas:** Área construída 1.007,08 m²; área do imóvel 4.697,32 m².
- **Datas/prazos:** Publicação 01/12/2023.
- **Pontos de atenção:** Dado cadastral da escola; sem transferência de imóvel.
- **Trecho [30] (p. 57):** "…TOR CENTRAL ESCOLA MUNICIPAL ANTONIO LINO DE SOUSA - AV. LINOLANDIA, CHÁCARA 67-B, SETOR ALTO DOS BURITIS BENEVENUTO ALVES MOREIRA -POVOADO TREVO DA PRAIA. DOMINGOS BARREIRA DE AMORIM - RUA 110 Nº 435 – RESIDENCIAL JARDIM DOS BURITIS ELIZEU DE CARVALHO - AV. TANCREDO NEVES S/Nº LOTEAMENTO CIDA…"

### [31] 2023-12-21-EE-905-v2.txt — 2023-12-21 — edição 905 — pág. 250

- **Tipo/número:** Anexo orçamentário (emendas parlamentares) — Peça orçamentária da edição extra 0905
- **Categoria:** Orçamento
- **O que é:** Tabela de ações/emendas com a linha "4073 - MANUTENÇÃO DAS UNIDADES ESCOLARES ED BASICA/ reforma Escola do Trevo da Praia".
- **Envolvidos:** Vereador autor não identificável com segurança por mistura de colunas.
- **Valores:** Coluna de valores mostra 165.000,00, 30.000,00, 45.000,00, 90.000,00 e 82.500,00; o valor da reforma da escola não pode ser atribuído com segurança.
- **Lotes/áreas:** —
- **Datas/prazos:** 21/12/2023.
- **Pontos de atenção:** Layout em colunas impede vincular valor e autor. Não afirmar valor.
- **Trecho [31] (p. 250):** "…CAO DE ATENDIMENTO SOCIOASSISTENCIAL BASICO/cadeiras de rodas e banho 4073 - MANUTENÇÃO DAS UNIDADES ESCOLARES ED BASICA/ reforma Escola do Trevo da Praia 4011- PRESTACAO DE ATENDIMENTO SOCIOASSISTENCIAL BASICO/ cestas básicas VALOR 165.000,00 30.000,00 45.000,00 90.000,00 82.500,00 Document…"

### [32–37] 2024-02-06-EN-937-v2.txt — 2024-02-06 — edição 937 — pág. 5, 6, 7

- **Tipo/número:** Decreto de regulamentação do Carnaval e extrato de contrato temporário — Decreto nº 0244, de 06/02/2024 (Carnaval); Extrato de contrato temporário nº 005/2024
- **Categoria:** Eventos/cultura
- **O que é:** O decreto regulamenta os circuitos do Carnaval 2024, incluindo o Circuito Trevo da Praia, com interdição e cercamento pela SECULT; o Anexo II delimita o circuito. Na mesma página, o extrato do contrato temporário nº 005/2024 indica como local de trabalho o Centro Comunitário do Trevo da Praia.
- **Envolvidos:** Josiniane Braga Nunes, prefeita; Secretaria Municipal de Cultura e Turismo; Júlio Tavares de Sousa, contratado AGD, CPF 050.028.70317, auxiliar de serviços gerais.
- **Valores:** —
- **Lotes/áreas:** Anexo II: "Circuito Trevo da Praia - Perímetro Urbano da TO-365 no Povoado do Trevo da Praia". Centro Comunitário na Avenida Altamir da Rocha Gomes, esquina com a Rua 4.
- **Datas/prazos:** Decreto de 06/02/2024; contrato de 07/02/2024 a 31/12/2024.
- **Pontos de atenção:** O decreto chama o Trevo de "Perímetro Urbano", enquanto atos de saúde e educação o tratam como zona rural/povoado. A avenida Altamir da Rocha Gomes tem sobrenome semelhante a Otalmir da Costa Gomes (cedente citado em 2022); o diário não estabelece relação.
- **Trecho [32] (p. 5):** "…ircuitos do Carnaval em Gurupi 2024, sujeitos a essa regulamentação: I - Circuito Avenida Pará, II - Circuito Parque Mutuca, III - Circuito Trevo da Praia. DA INTERDIÇÃO DA ÁREA Art. 3º. Os logradouros públicos DOS CIRCUITOS de Avenida Pará e Proximidades e Trevo da Praia poderão ser interdita…"
- **Trecho [33] (p. 5):** "…utuca, III - Circuito Trevo da Praia. DA INTERDIÇÃO DA ÁREA Art. 3º. Os logradouros públicos DOS CIRCUITOS de Avenida Pará e Proximidades e Trevo da Praia poderão ser interditados a partir da quarta-feira anterior à data do início do evento, com o objetivo de organização da área e sua utilizaç…"
- **Trecho [34] (p. 6):** "….801/2015, seguindo as diretrizes dos croquis anexos a este Decreto. §2º. O cercamento das áreas referentes aos Circuitos de Avenida Pará e Trevo da Praia ficará a cargo da Secretaria Municipal de Cultura e Turismo (SECULT), que poderão contratar empresa para essa finalidade, com o apoio logís…"
- **Trecho [35] (p. 7):** "…ntins, aos 06 dias do mês de fevereiro de 2.024. ANDRELINO (9,10) HELOISA (11) Agência Gurupiense de Desenvolvimento Anexo II - Circuito Trevo da Praia - Perímetro Urbano da TO-365 no Povoado do Trevo da Praia. EXTRATO CONTRATO TEMPORÁRIO Nº 005/2024 CONTRATANTE: Prefeitura Municipal de Gu…"
- **Trecho [36] (p. 7):** "…O (9,10) HELOISA (11) Agência Gurupiense de Desenvolvimento Anexo II - Circuito Trevo da Praia - Perímetro Urbano da TO-365 no Povoado do Trevo da Praia. EXTRATO CONTRATO TEMPORÁRIO Nº 005/2024 CONTRATANTE: Prefeitura Municipal de Gurupi- TO através da Agência Gurupiense de Desenvolvimento.…"
- **Trecho [37] (p. 7):** "…Gurupi- TO através da Agência Gurupiense de Desenvolvimento. CONTRATADO: JÚLIO TAVARES DE SOUSA CPF: 050.028.70317 (Centro Comunitário do Trevo da Praia, localizado na Avenida Altamir da Rocha Gomes, esquina com a Rua 4.) DECRETO Nº. 0245, DE 06 DE FEVEREIRO DE 2.024. “Exonera servidor ocup…"

### [38–39] 2024-06-18-EN-1023-v2.txt — 2024-06-18 — edição 1023 — pág. 6

- **Tipo/número:** Lei municipal — Lei Municipal nº 2.725, de 18/06/2024
- **Categoria:** Outro (denominação de logradouro)
- **O que é:** Denomina "Praça Jovino Maria da Costa" a praça pública localizada no Trevo da Praia.
- **Envolvidos:** Josiniane Braga Nunes, prefeita; Câmara Municipal de Gurupi; Jovino Maria da Costa, homenageado.
- **Valores:** —
- **Lotes/áreas:** Praça no Trevo da Praia.
- **Datas/prazos:** 18/06/2024.
- **Pontos de atenção:** Jovino Maria da Costa é um dos dois senhores que, segundo o parecer social de 2022, cederam parcialmente a área do núcleo. A homenagem é relevante para entender a origem fundiária, mas não é transferência de lote.
- **Trecho [38] (p. 6):** "…NE BRAGA NUNES Prefeita Municipal LEI MUNICIPAL Nº. 2.725, DE 18 DE JUNHO DE 2024. Dispõe sobre denominação de Praça Pública localizada no Trevo da Praia, passando a ser chamada de Praça Jovino Maria da Costa. A PREFEITA MUNICIPAL DE GURUPI, Estado do Tocantins, faz saber que a Câmara Munici…"
- **Trecho [39] (p. 6):** "…âmara Municipal de Gurupi, aprovou e eu sanciono a seguinte Lei: Art. 1º. Fica denominada Praça Jovino Maria da Costa a praça localizada no Trevo da Praia. Art. 2º. Essa Lei entra em vigor na data de sua publicação, revogadas as disposições em contrário. Gabinete da Prefeita do Município de Gu…"

### [40–41] 2024-07-05-EN-1036-v2.txt — 2024-07-05 — edição 1036 — pág. 24

- **Tipo/número:** Portaria de inexigibilidade — Portaria nº 103, de 05/07/2024
- **Categoria:** Eventos/cultura
- **O que é:** Declara inexigível a contratação da Banda TOK GERAL para o Festejo do Divino Pai Eterno – Trevo da Praia, em 06/07/2024.
- **Envolvidos:** 26.618.987 Maria Ani Batista Pereira Monteiro (Banda TOK GERAL), CNPJ 26.618.987/0001-04; Liliane Pagliarini, gestora do Fundo Municipal de Apoio à Cultura.
- **Valores:** R$ 5.000,00.
- **Lotes/áreas:** —
- **Datas/prazos:** 05/07/2024; show 06/07/2024.
- **Pontos de atenção:** Portaria depois tornada sem efeito pela Portaria nº 109/2024 (menções 43–44).
- **Trecho [40] (p. 24):** "…icipal de Cultura e Turismo para contratação da empresa 26.618.987 MARIA ANI BATISTA PEREIRA MONTEIRO para o FESTEJO DO DIVINO PAI ETERNO – TREVO DA PRAIA. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de profissional de…"
- **Trecho [41] (p. 24):** "…MG-F LOTE 27 CEP: 77.430-190, JARDIM MEDEIROS, GURUPI-TO, para realização de 1 (UMA) apresentação musical no FESTEJO DO DIVINO PAI ETERNO – TREVO DA PRAIA, no dia 06 de JULHO de 2024. No valor de R$ 5.000,00 (cinco mil reais), Art. 2º. Esta Portaria entra em vigor na data da sua publicação. Ar…"

### [42] 2024-07-09-EN-1038-v2.txt — 2024-07-09 — edição 1038 — pág. 4

- **Tipo/número:** Extrato de contrato — Contrato nº 129/2024 (número conforme errata posterior; processo 2024009646; IL/2024.115-GPI-SECULT)
- **Categoria:** Eventos/cultura
- **O que é:** Extrato do contrato da Banda TOK GERAL para show no Festejo do Divino Pai Eterno no Trevo da Praia 2024.
- **Envolvidos:** 26.618.987 Maria Ani Batista Pereira Monteiro, CNPJ 26.618.987/0001-04; Secretaria Municipal de Cultura e Turismo.
- **Valores:** R$ 5.000,00.
- **Lotes/áreas:** —
- **Datas/prazos:** Assinatura 28/06/2024 (depois corrigida para 27/06/2024); vigência 90 dias; show 06/07/2024.
- **Pontos de atenção:** Data de assinatura anterior à publicação da portaria de inexigibilidade.
- **Trecho [42] (p. 4):** "…L, PARA APRESENTAÇÃO DE 1 (UM) SHOW MUSICAL COM DURAÇÃO DE 2H00MIN (DUAS HORAS) PARA A REALIZAÇÃO DO EVENTO FESTEJO DO DIVINO PAI ETERNO NO TREVO DA PRAIA 2024, QUE SERÁ REALIZADO NO DIA 06/07/2024. Valor: R$ 5.000,00 (cinco mil reais). Vigência: 90 (noventa) dias corridos a partir da sua assi…"

### [43–44] 2024-07-10-EN-1039-v2.txt — 2024-07-10 — edição 1039 — pág. 6

- **Tipo/número:** Portaria de inexigibilidade (republicação) — Portaria nº 109, de 10/07/2024
- **Categoria:** Eventos/cultura
- **O que é:** Republica a inexigibilidade da TOK GERAL para o Festejo do Divino Pai Eterno – Trevo da Praia e torna sem efeito a Portaria nº 103/2024.
- **Envolvidos:** 26.618.987 Maria Ani Batista Pereira Monteiro, CNPJ 26.618.987/0001-04; Liliane Pagliarini.
- **Valores:** R$ 5.000,00.
- **Lotes/áreas:** —
- **Datas/prazos:** 10/07/2024; efeitos retroativos a 27/06/2024; show 06/07/2024.
- **Pontos de atenção:** "Torna-se sem efeito a portaria nº 103/2024 do dia 01 de julho de 2024" — a portaria 103 foi publicada em 05/07/2024 e datada de 05/07/2024; inconsistência de datas. Ato publicado após o evento.
- **Trecho [43] (p. 6):** "…icipal de Cultura e Turismo para contratação da empresa 26.618.987 MARIA ANI BATISTA PEREIRA MONTEIRO para a FESTEJO DO DIVINO PAI ETERNO – TREVO DA PRAIA. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de profissional de…"
- **Trecho [44] (p. 6):** "…MG-F LOTE 27 CEP: 77.430-190, JARDIM MEDEIROS, GURUPI-TO, para realização de 1 (UMA) apresentação musical no FESTEJO DO DIVINO PAI ETERNO – TREVO DA PRAIA, no dia 06 de JULHO de 2024. No valor de R$ 5.000,00 (cinco mil reais), Art. 2º. Torna-se sem efeito a portaria nº 103/2024 do dia 01 de ju…"

### [45] 2024-07-12-EN-1041-v2.txt — 2024-07-12 — edição 1041 — pág. 5

- **Tipo/número:** Errata de extrato de contrato — Errata do extrato do Contrato nº 129/2024
- **Categoria:** Eventos/cultura
- **O que é:** Corrige o extrato do contrato da Banda TOK GERAL para o Festejo do Divino Pai Eterno no Trevo da Praia 2024.
- **Envolvidos:** Banda TOK GERAL / Maria Ani Batista Pereira Monteiro; Secretaria Municipal de Cultura e Turismo.
- **Valores:** R$ 5.000,00 (inalterado).
- **Lotes/áreas:** —
- **Datas/prazos:** Assinatura corrigida de 28/06/2024 para 27/06/2024.
- **Pontos de atenção:** Correção formal.
- **Trecho [45] (p. 5):** "…L, PARA APRESENTAÇÃO DE 1 (UM) SHOW MUSICAL COM DURAÇÃO DE 2H00MIN (DUAS HORAS) PARA A REALIZAÇÃO DO EVENTO FESTEJO DO DIVINO PAI ETERNO NO TREVO DA PRAIA 2024, QUE SERÁ REALIZADO NO Documento assinado digitalmente conforme MP nº 2.200-2/2001 que Institui a Infraestrutura de Chaves Públicas.…"

### [46] 2024-08-20-EN-1068-v2.txt — 2024-08-20 — edição 1068 — pág. 8

- **Tipo/número:** Portaria de exclusão de gratificação — Portaria de RH da Saúde (número não identificado com segurança)
- **Categoria:** Saúde (UBS)
- **O que é:** Exclui a gratificação de R$ 500,00 de Thiago Dias Pinheiro por nova lotação na UBS São José, encerrando sua função de enfermeiro responsável técnico da UBS Trevo da Praia.
- **Envolvidos:** Thiago Dias Pinheiro, matrícula 248816; Luana Nunes Garcia, secretária.
- **Valores:** R$ 500,00/mês.
- **Lotes/áreas:** —
- **Datas/prazos:** Exclusão a partir de 01/08/2024.
- **Pontos de atenção:** Ato de pessoal rotineiro.
- **Trecho [46] (p. 8):** "…017, por motivo de nova lotação e a pedido do servidor abaixo relacionado, descontinuando a função de Enfermeiro Responsável Técnico da UBS-Trevo da Praia, conforme segue: MATRÍCULA SERVIDOR CARGO VALOR R$ DATA EXCLUSÃO LOTAÇÃO 248816 THIAGO DIAS PINHEIRO ENFERMEIRO 500,00 01/08/2024…"

### [47–48] 2024-10-23-EN-1113-v2.txt — 2024-10-23 — edição 1113 — pág. 12, 13

- **Tipo/número:** Edital de notificação de REURB (imóvel irregular) — Edital de notificação – processo 2022010890
- **Categoria:** REURB
- **O que é:** Notifica Lusmar Soares Filho de que tramita a REURB-S do Setor Trevo da Praia e de que, após vistoria, a área registrada em seu nome corresponde, em verdade, ao lote 01 da Quadra 16 do Loteamento Trevo da Praia; o Município providenciará a retificação sem custos cartorários.
- **Envolvidos:** Lusmar Soares Filho, proprietário notificado, CPF 198.531.301-49, residente em Palmas-TO; Josiniane Braga Nunes, prefeita, signatária.
- **Valores:** —
- **Lotes/áreas:** Matrícula 45.389, lote 08-K, área registrada 0,6268 ha; após vistoria, lote nº 01, Quadra nº 16, Avenida Tocantins, Loteamento Trevo da Praia, 5.477,08 m². Matrículas de origem: 45.390 (lote 08 remanescente, 31,8599 ha) e 25.286 (parte remanescente do lote 06, impresso "78.95.95 ha").
- **Datas/prazos:** Edital de 17/10/2024; prazo de 30 dias; publicação 23/10/2024.
- **Pontos de atenção:** Retificação de área/localização de imóvel de particular dentro da REURB. O edital afirma que "tais medidas NÃO acarretarão perda do seu direito real de propriedade". Não é doação, mas altera a descrição registral de imóvel privado.
- **Trecho [47] (p. 12):** "…referente à regularização fundiária urbana de interesse social, que tem por objetivo regularizar o núcleo urbano informal consolidado Setor Trevo da Praia, objeto da matrícula nº 45.390, lote 08 (remanescente), com área de 31,8599 ha e matrícula nº 25.286, parte remanescente do lote 06, com ár…"
- **Trecho [48] (p. 13):** "…ia é, em verdade, a seguinte: IMÓVEL: Um imóvel urbano denominado de lote n.º 01, Quadra n.º 16, situada na Avenida Tocantins do Loteamento Trevo da Praia, GURUPI - TO, com área total de 5.477,08 m², medindo: Para quem de dentro do lote 01 olha para a Avenida Tocantins inicia-se a descrição nu…"

### [49–63] 2024-10-23-EN-1113-v2.txt — 2024-10-23 — edição 1113 — pág. 14, 15, 16, 17, 19

- **Tipo/número:** Editais de notificação de REURB (imóvel registrado; confinantes e proprietários) — Editais de notificação – processo 2022010890
- **Categoria:** REURB
- **O que é:** Editais que notificam proprietários de imóveis registrados, confinantes e terceiros interessados da REURB-S do núcleo urbano informal consolidado Setor Trevo da Praia, com descrição do perímetro e lista nominal de proprietários e confrontantes, em sua maioria membros das famílias Maria da Costa e Rodrigues da Costa.
- **Envolvidos:** Josiniane Braga Nunes, prefeita, signatária. Proprietários/confrontantes notificados (CPFs como impressos): Teodora Rodrigues da Costa 802.076.421-68; Umbelino Maria da Costa 159.561.641-15 e Julita de Sales Costa 970.392.501-44; Nasaré Maria da Costa 027.094.001-46; Maria Madalena Ramalho 970.432.221-68; Anita Maria Guilherme da Costa 001.792.271-22 e Alberto Guilherme da Silva 251.682.071-20; Juraci Maria da Costa 372.275.211-68; Maria das Mercês Menezes da Costa 824.052.121-53 e Moacir Menezes da Silva 323.171.661-68; Joaquim Maria da Costa 431.670.551-20 e Joana Pimentel Barros da Costa 586.834.531-20; José Nonato Maria da Costa 330.520.771-04 e Elza Pereira Pinto Costa 015.069.041-06; Conceição Maria da Costa Cerqueira 196.055.441-72 e Adelmo Pinto de Cerqueira 282.644.011-04; Benvinda Maria da Costa 951.750.161-72; Vicente Maria da Costa 335.641.241-87 e Louracy da Silva Brito Costa 803.743.521-00; Doralice Rodrigues da Costa 001.624.271-82; Doracy Rodrigues da Costa Pereira 478.859.201-00 e José Pereira Rodrigues 307.349.672-68; Mauro Rodrigues da Costa 598.349.431-72; Maria Madalena Rodrigues da Costa Muniz 586.828.801-72; Marilene Rodrigues da Costa 977.798.651-34; Manoel Bonfim Rodrigues da Costa 900.686.101-49 e Keila Ribeiro de Carvalho Costa 003.284.011-02; Marcio Rodrigues da Costa 938.113.731-53; Marcivan Rodrigues da Costa 008.025.621-08 e Elivania Carlos de Sousa da Costa 735.976.941-87; Raimundo Maria da Costa 330.185.961-53 e Raimunda Rodrigues da Costa 828.976.541-04; Benevenuto Alves Moreira 212.542.731-15 (também impresso 212.542.741-15); Iolanda Querido Rocha 663.153.441-00; Constâncio de Bonfim Maria da Costa 070.834.401-15 e Lourencia Carneiro da Costa 988.907.351-04; José Robson Sales de Asevedo 022.933.551-95; Benilde Pires da Silva 146.838.651-49 e Luiza Costa e Silva 016.270.511-55; Eduardo Antonio de Abreu 412.182.64187; Francisco Rodrigues 278.934.641-00; Bonfim Maria da Costa 243.417.201-63; Brasil Telecom S/A, CNPJ 76.535.764/0001-43 (matrícula 20.457).
- **Valores:** —
- **Lotes/áreas:** Núcleo com 428.179,00 m². Matrículas de origem: 45.390 (132.551,00 m² dentro do núcleo), 25.286 (270.784,00 m²), 54.196 (17.113,00 m²), 54.197 (1.054,00 m²). Imóvel regular interno: matrícula 20.457 (Brasil Telecom S/A). Nasaré Maria da Costa reside na Travessa da Praia, quadra 27, lote 13, Trevo da Praia.
- **Datas/prazos:** Editais de 17/10/2024; prazo de 30 dias; publicação 23/10/2024.
- **Pontos de atenção:** São notificações de proprietários registrais e confrontantes, não outorga de títulos a ocupantes. "As matrículas 25.286, 45.390, 54.196, 54.197 compõem o núcleo mas também ultrapassam o perímetro do Trevo da Praia". Nomes recorrentes fora desta edição: Mauro Rodrigues da Costa (CPF 598.349.431-72) é servidor temporário do Município; Joana Pimentel Barros da Costa (mat. 779) é servidora efetiva da Educação; Vicente Maria da Costa foi nomeado Chefe de Divisão III em 2025 (sem CPF no ato, identidade provável mas não comprovada); Benevenuto Alves Moreira dá nome à escola do povoado. A lista de ocupantes beneficiários não foi publicada; a Decisão de Conclusão nº 01/2024 (25/11/2024, mesma edição-processo 2022010890, sem citar "Trevo da Praia") diz que os ocupantes estão "identificados na listagem anexa à Certidão de Regularização Fundiária".
- **Trecho [49] (p. 14):** "…referente à regularização fundiária urbana de interesse social, que tem por objetivo regularizar o núcleo urbano informal consolidado Setor Trevo da Praia, da área de 428.179,00 m², sendo que o perímetro abrangido pela regularização é o seguinte: O imóvel inicia junto ao marco P1, descrito em…"
- **Trecho [50] (p. 15):** "…referente à regularização fundiária urbana de interesse social, que tem por objetivo regularizar o núcleo urbano informal consolidado Setor Trevo da Praia, da área de 428.179,00 m², sendo que o perímetro abrangido pela regularização é o seguinte: O imóvel inicia junto ao marco P1, descrito em…"
- **Trecho [51] (p. 16):** "…ereço. Teodora Rodrigues da Costa, CPF nº 802.076.42168, brasileira, viúva, residente e domiciliada neste município, na Fazenda Gonçalves, Trevo da Praia, Zona rural. Umbelino Maria Da Costa, CPF nº 159.561.641-15 e Julita De Sales Costa, CPF nº 970.392.501-44, casados sob o regime da comunhã…"
- **Trecho [52] (p. 16):** "…a, CPF nº 027.094.001-46, brasileiro, solteiro, residente e domiciliado nesta cidade, em Travessa da Praia, quadra 27, lote 13, Zona Rural, Trevo da Praia. I - quando o proprietário e os confinantes não forem encontrados; e II – quando houver recusa da notificação por qualquer motivo. Todavia…"
- **Trecho [53] (p. 16):** "…de Gurupi/TO. Eduardo Antonio de Abreu, CPF nº 412.182.64187, brasileiro, divorciado, residente e domiciliado neste município, no povoado Trevo da Praia. Matrícula 38.101, registrado no Cartório de Registro de Imóveis de Gurupi/TO Francisco Rodrigues, CPF nº 278.934.641-00, brasileiro, div…"
- **Trecho [54] (p. 16):** "…óveis de Gurupi/TO Bonfim Maria da Costa, CPF nº 243.417.201-63, brasileiro, solteiro, residente e domiciliado neste Município, no Povoado Trevo da Praia. 16 Anita Maria Guilherme da Costa, CPF nº 001.792.271-22 e Alberto Guilherme da Silva, CPF nº 251.682.071-20, casados sob o regime de co…"
- **Trecho [55] (p. 16):** "…a, CPF nº 586.834.531-20, brasileiros, casados sob o regime da comunhão parcial de bens, residentes e domiciliados nesta cidade, no povoado Trevo da Praia. Matrícula nº 45.390, lote 08 (remanescente), com área de 31,8599 ha, registrado no Cartório de Registro de Imóveis de Gurupi/TO. José Non…"
- **Trecho [56] (p. 16):** "…o Tocantins, na fazenda morada do sol. As matrículas 25.286, 45.390, 54.196, 54.197 compõem o núcleo mas também ultrapassam o perímetro do Trevo da Praia, de forma que são indicadas como matrículas de origem e confrontantes. Vicente Maria Da Costa, CPF nº 335.641.241-87 e Louracy Da Silva Br…"
- **Trecho [57] (p. 16):** "…io de Registro de Imóveis de Gurupi/TO. As matrículas 25.286, 45.390, 54.196, 54.197 compõem o núcleo mas também ultrapassam o perímetro do Trevo da Praia, de forma que são indicadas como matrículas de origem e confrontantes. Raimundo Maria da Costa, CPF nº 330.185.961-53 e Raimunda Rodrigues…"
- **Trecho [58] (p. 17):** "…io de Registro de Imóveis de Gurupi/TO. As matrículas 25.286, 45.390, 54.196, 54.197 compõem o núcleo mas também ultrapassam o perímetro do Trevo da Praia, de forma que são indicadas como matrículas de origem e confrontantes. Matrícula nº 54.197, registrado no Cartório de Registro de Imóveis…"
- **Trecho [59] (p. 17):** "…io de Registro de Imóveis de Gurupi/TO. As matrículas 25.286, 45.390, 54.196, 54.197 compõem o núcleo mas também ultrapassam o perímetro do Trevo da Praia, de forma que são indicadas como matrículas de origem e confrontantes. Constâncio de Bonfim Maria da Costa, filho de Eduvirgens Maria da C…"
- **Trecho [60] (p. 17):** "…referente à regularização fundiária urbana de interesse social, que tem por objetivo regularizar o núcleo urbano informal consolidado Setor Trevo da Praia, da área de 428.179,00 m², sendo que o perímetro abrangido pela regularização é o seguinte: O imóvel inicia junto ao marco P1, descrito em…"
- **Trecho [61] (p. 19):** "…E 2024 Teodora Rodrigues da Costa, CPF nº 802.076.421-68, brasileira, viúva, residente e domiciliada neste município, na Fazenda Gonçalves, Trevo da Praia, Zona rural. Umbelino Maria Da Costa, CPF nº 159.561.641-15 e Julita De Sales Costa, CPF nº 970.392.501-44, casados sob o regime da comunhã…"
- **Trecho [62] (p. 19):** "…a, CPF nº 027.094.001-46, brasileiro, solteiro, residente e domiciliado nesta cidade, em Travessa da Praia, quadra 27, lote 13, Zona Rural, Trevo da Praia. Anita Maria Guilherme da Costa, CPF nº 001.792.271-22 e Alberto Guilherme da Silva, CPF nº 251.682.071-20, casados sob o regime de comunhã…"
- **Trecho [63] (p. 19):** "…a, CPF nº 586.834.531-20, brasileiros, casados sob o regime da comunhão parcial de bens, residentes e domiciliados nesta cidade, no povoado Trevo da Praia. José Nonato Maria da Costa, CPF nº 330.520.771-04 e Elza Pereira Pinto Costa, CPF nº 015.069.041-06, brasileiros, casados sob o regime da…"

### [64] 2024-12-03-EN-1138-v2.txt — 2024-12-03 — edição 1138 — pág. 23

- **Tipo/número:** Anexo de instrução normativa (lista de escolas) — Anexo XIV – IN nº 164/2024
- **Categoria:** Educação
- **O que é:** Lista de unidades escolares; inclui "BENEVENUTO ALVES MOREIRA -POVOADO TREVO DA PRAIA".
- **Envolvidos:** Secretaria Municipal da Educação.
- **Valores:** —
- **Lotes/áreas:** Área construída 1.007,08 m²; área do imóvel 4.697,32 m².
- **Datas/prazos:** 03/12/2024.
- **Pontos de atenção:** Dado cadastral; sem transferência.
- **Trecho [64] (p. 23):** "…TOR CENTRAL ESCOLA MUNICIPAL ANTONIO LINO DE SOUSA - AV. LINOLANDIA, CHÁCARA 67-B, SETOR ALTO DOS BURITIS BENEVENUTO ALVES MOREIRA -POVOADO TREVO DA PRAIA. DOMINGOS BARREIRA DE AMORIM - RUA 110 Nº 435 – RESIDENCIAL JARDIM DOS BURITIS ELIZEU DE CARVALHO - AV. TANCREDO NEVES S/Nº LOTEAMENTO CIDA…"

### [65] 2024-12-30-EN-1155-v2.txt — 2024-12-30 — edição 1155 — pág. 6

- **Tipo/número:** Anexo de planta genérica de valores — Anexo da planta genérica (zonas fiscais)
- **Categoria:** Terras/lotes (valor venal)
- **O que é:** Tabela de zonas fiscais: "TREVO DA PRAIA Todos os imóveis" enquadrados na zona fiscal 6.1.
- **Envolvidos:** Município de Gurupi.
- **Valores:** Anexo II: zona fiscal 6.1 = R$ 10,00 por m², o menor valor da tabela.
- **Lotes/áreas:** Todos os imóveis do Trevo da Praia.
- **Datas/prazos:** 30/12/2024.
- **Pontos de atenção:** Valor venal mínimo pode influenciar IPTU e valores de referência em transações; registrar como contexto, sem inferir irregularidade.
- **Trecho [65] (p. 6):** "…LOTEAMENTO SANTA Todos os imóveis 2.2 ROSA LOTEAMENTO SAO JORGE Todos os imóveis 2.1 VILA DOS FUNCIONARIOS Todos os imóveis 4.0 DO DERTINS TREVO DA PRAIA Todos os imóveis 6.1 Observações: 1. Os valores determinados na TABELA 2 não serão aplicados quando os imóveis estiverem inseridos na TABEL…"

### [66] 2025-01-09-EN-1162-v2.txt — 2025-01-09 — edição 1162 — pág. 91

- **Tipo/número:** Portaria de designação/gratificação — Portaria de RH da Saúde (número não identificado com segurança)
- **Categoria:** Saúde (UBS)
- **O que é:** Designa enfermeiros como responsáveis técnicos e inclui gratificação de R$ 500,00 para Vanessa Teixeira Marques, lotada na "UBS-TREVO PRAIA" (grafia sem "da").
- **Envolvidos:** Vanessa Teixeira Marques, matrícula 504353, enfermeira; Ricardo da Silva de Jesus, signatário.
- **Valores:** R$ 500,00/mês.
- **Lotes/áreas:** —
- **Datas/prazos:** Início 06/01/2025; gabinete em 08/01/2025.
- **Pontos de atenção:** Variante "TREVO PRAIA".
- **Trecho [66] (p. 91):** "…ALLANA LIMA DE OLIVEIRA ENFERMEIRO 500,00 06/01/2025 UBS-SEVILHA 504353 VANESSA TEIXEIRA MARQUES ENFERMEIRO 500,00 06/01/2025 UBS-TREVO PRAIA Art. 2º. Esta Portaria entra em vigor na data de sua publicação, retroagindo seus efeitos ao dia 06 de janeiro 2025. Gabinete da Secretari…"

### [67–69] 2025-02-27-EN-1197-v2.txt — 2025-02-27 — edição 1197 — pág. 6, 7, 11

- **Tipo/número:** Extratos de contrato — Contrato da TOK GERAL (número não identificado; processo 2025001823; IL/2025.024-GPI-SECULT); Contrato nº 046/2025 (Wagner dos Teclados); contrato de Alan dos Teclados (número não identificado)
- **Categoria:** Eventos/cultura
- **O que é:** Contratações artísticas para o Carnatrevo 2025, no Trevo da Praia: Banda TOK GERAL (28/02/2025), Wagner dos Teclados (02/03/2025) e Alan dos Teclados (01/03/2025).
- **Envolvidos:** 26.618.987 Maria Ani Batista Pereira Monteiro (TOK GERAL), CNPJ 26.618.987/0001-04; 48.983.176 Manoel da Cruz Barreira Gomes (Wagner dos Teclados), CNPJ 48.983.176/0001-37; 43.713.175 Leticia Dias Lemos (Alan dos Teclados), CNPJ 43.713.175/0001-59; Fundo Municipal de Apoio a Cultura, CNPJ 26.063.838/0001-18; Liliane Pagliarini.
- **Valores:** TOK GERAL R$ 10.000,00; Wagner dos Teclados R$ 7.000,00; Alan dos Teclados R$ 6.800,00.
- **Lotes/áreas:** —
- **Datas/prazos:** Assinaturas 26/02/2025; vigência 90 dias; shows 28/02, 01/03 e 02/03/2025.
- **Pontos de atenção:** TOK GERAL, Wagner e Alan voltam a ser contratados para o Arraiá do Trevo da Praia 2026.
- **Trecho [67] (p. 6):** "…/2025, PARA ATENDER AS NECESSIDADES E AS DEMANDAS DE APRESENTAÇÕES ARTÍSTICAS NA REALIZAÇÃO DAS FESTIVIDADES CARNAVALESCAS DO CARNATREVO NO TREVO DA PRAIA, MUNICIPIO DE GURUPI-TO. Valor: R$ 10.000,00 (dez mil reais). Vigência: 90 (noventa) dias corridos. Assinatura: 26/02/2025. Gurupi – TO. E…"
- **Trecho [68] (p. 7):** "…E 1 (UM) SHOW MUSICAL COM DURAÇÃO DE 02 (DUAS) HORAS, NO DIA 02 DE MARÇO DE 2025, POR OCASIÃO DA REALIZAÇÃO CARNATREVO 2025, NO DISTRITO DO TREVO DA PRAIA, LOCALIZADO NO MUNICIPIO DE GURUPI-TO. Valor: R$ 7.000,00 (sete mil reais). Vigência: 90 (noventa) dias. Assinatura: 26/02/2025. Gurupi – T…"
- **Trecho [69] (p. 11):** "…E 1 (UM) SHOW MUSICAL COM DURAÇÃO DE 02 (DUAS) HORAS, NO DIA 01 DE MARÇO DE 2025, POR OCASIÃO DA REALIZAÇÃO CARNATREVO 2025, NO DISTRITO DO TREVO DA PRAIA, LOCALIZADO NO MUNICIPIO DE GURUPI-TO. Valor: R$ 6.800,00 (seis mil e oitocentos reais). Vigência: 90 (noventa) dias. Assinatura: 26/02/202…"

### [70–71] 2025-09-02-EN-1316.txt — 2025-09-02 — edição 1316 — pág. 13, 14

- **Tipo/número:** Extratos de contrato — Contratos nº 199/2025 e nº 200/2025 (PE/2025.025-GPI-SECTUR SRP; ARP 015-3/2025 e 015-1/2025)
- **Categoria:** Eventos/cultura (estrutura)
- **O que é:** Locação de estrutura física e equipamentos para os circuitos dos desfiles cívico-militares de 7 de setembro no centro de Gurupi e no povoado Trevo da Praia, pela Secretaria Municipal de Educação.
- **Envolvidos:** João Carlos Moura de Oliveira, CNPJ 12.156.848/0001-93; Nova Locações de Estrutura e Comunicação Ltda, CNPJ 29.842.046/0001-30; Samuel Rodrigues Martins, Secretário Municipal de Educação.
- **Valores:** R$ 4.290,51 (contrato 199/2025); R$ 52.169,59 (contrato 200/2025). Valores cobrem centro e Trevo, sem divisão.
- **Lotes/áreas:** —
- **Datas/prazos:** Assinatura 02/09/2025.
- **Pontos de atenção:** Sem ponto específico.
- **Trecho [70] (p. 13):** "…CA E EQUIPAMENTOS, PARA MONTAGEM DOS CIRCUÍTOS DOS DESFILES CÍVICOMILITAR, EM ALUSÃO AO DIA 7 DE SETEMBRO, NO CENTRO DE GURUPI E NO POVOADO TREVO DA PRAIA. CONTRATO Nº 199/2025. VALOR: R$ 4.290,51 (Quatro mil, duzentos e noventa reais e cinquenta e um centavos). DATA DE ASSINATURA: 02 de setem…"
- **Trecho [71] (p. 14):** "…CA E EQUIPAMENTOS, PARA MONTAGEM DOS CIRCUÍTOS DOS DESFILES CÍVICOMILITAR, EM ALUSÃO AO DIA 7 DE SETEMBRO, NO CENTRO DE GURUPI E NO POVOADO TREVO DA PRAIA. CONTRATO Nº 200/2025. VALOR: R$ 52.169,59 (Cinquenta e dois mil, cento e sessenta e nove reais e cinquenta e nove centavos). DATA DE ASSIN…"

### [72–73] 2025-11-19-EN-1369.txt — 2025-11-19 — edição 1369 — pág. 2

- **Tipo/número:** Decreto de desmembramento de lote — Decreto nº 1.451/2025, de 19/11/2025
- **Categoria:** Terras/lotes
- **O que é:** Aprova o projeto e o desmembramento do lote 13 da Quadra 37, com 861,41 m², na Avenida Benevenuto Alves, Loteamento Trevo da Praia.
- **Envolvidos:** Josiniane Braga Nunes, prefeita; Diego Avelino Milhomens Nogueira, Secretário Municipal de Administração (cabeçalho); Alder Mendonça de Abreu, responsável técnico, CFT-BR 44145934172. Proprietário/requerente não nomeado.
- **Valores:** —
- **Lotes/áreas:** Lote 13, Quadra 37, 861,41 m², Avenida Benevenuto Alves, Loteamento Trevo da Praia. Não informa em quantos lotes foi dividido.
- **Datas/prazos:** Memorial e projeto de 01/10/2025; TRT 2505024967 de 02/10/2025; processo 2025102924001 de 24/10/2025; decreto de 19/11/2025.
- **Pontos de atenção:** Ato fundiário sobre lote do Trevo da Praia sem identificar o proprietário nem os lotes resultantes. Base: Lei Municipal 1.611/2005. Republicado em 08/06/2026 (menções 93–94).
- **Trecho [72] (p. 2):** "…go Avelino Milhomens Nogueira Secretário Municipal de Administração “Dispõe sobre o Desmembramento do lote 13, da quadra 37, do Loteamento Trevo da Praia, desta cidade, e dá outras providências”. A PREFEITA MUNICIPAL DE GURUPI, ESTADO DO TOCANTINS, no uso das atribuições legais e constitucio…"
- **Trecho [73] (p. 2):** "…m aprovados o projeto e o desmembramento do lote 13, da Quadra 37, com área de 861,41m², situado na Avenida Benevenuto Alves, do Loteamento Trevo da Praia, desta cidade, nos termos do memorial descritivo e do projeto, datados de 01/10/2025, firmado pelo R.T. ALDER MENDONÇA DE ABREU, CFT-BR 441…"

### [74] 2025-12-22-EN-1390.txt — 2025-12-22 — edição 1390 — pág. 100

- **Tipo/número:** Material de consulta pública (PPA/LDO) — Sem número identificado
- **Categoria:** Outro (planejamento)
- **O que é:** Legenda/título "4. Audiência pública Trevo da Praia" em material de audiências públicas de planejamento; a página não traz outro conteúdo sobre o Trevo.
- **Envolvidos:** Não identificados.
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 22/12/2025.
- **Pontos de atenção:** Menção apenas como legenda.
- **Trecho [74] (p. 100):** "…assinaturas eletrônicas. DIÁRIO OFICIAL DO MUNICÍPIO DE GURUPI Nº 1390 - SEGUNDA-FEIRA, 22 DE DEZEMBRO DE 2025 100 4. Audiência pública Trevo da Praia Este documento pode ser verificado no endereço eletrônico: http://diariooficial.gurupi.to.gov.br Documento assinado digitalmente conforme…"

### [75–76] 2026-05-06-EN-1476.txt — 2026-05-06 — edição 1476 — pág. 15

- **Tipo/número:** Portaria de designação/gratificação — Portaria RH/SEMUS nº 0141/2026, de 05/05/2026
- **Categoria:** Saúde (UBS)
- **O que é:** Designa Vanessa Teixeira Marques, enfermeira contratada, responsável técnica da enfermagem da UBS Trevo da Praia, com gratificação de R$ 500,00.
- **Envolvidos:** Vanessa Teixeira Marques, enfermeira; Ricardo da Silva de Jesus, Secretário Municipal de Saúde.
- **Valores:** R$ 500,00/mês.
- **Lotes/áreas:** —
- **Datas/prazos:** Início 04/05/2026; portaria de 05/05/2026.
- **Pontos de atenção:** Ato de pessoal rotineiro.
- **Trecho [75] (p. 15):** "…idora abaixo relacionada, contratada no cargo de Enfermeira para a função de Responsável Técnico da Enfermagem da Unidade Básica de Saúde – Trevo da Praia e INCLUIR o lançamento mensal de gratificação do Art. 4º do Decreto nº 802/2017, conforme lotação: MATRÍCULA SERVIDOR CARGO VALOR R$ IN…"
- **Trecho [76] (p. 15):** "…tação: MATRÍCULA SERVIDOR CARGO VALOR R$ INÍCIO PAGAMENTO LOTAÇÃO NOVO VANESSA TEIXEIRA MARQUES ENFERMEIRO 500,00 04/05/2026 UBS-TREVO PRAIA Art. 2º. Esta Portaria entra em vigor na data de sua publicação, retroagindo seus efeitos ao dia 04 de maio de 2026. Gabinete do Secretári…"

### [77–82] 2026-05-08-EN-1478.txt — 2026-05-08 — edição 1478 — pág. 11

- **Tipo/número:** Portaria de inexigibilidade e extrato de contrato — Portaria nº 125/2026, de 08/05/2026; Contrato nº 131/2026 (processo 2026011385; protocolo 2026050432002; IL/2026.112-GPI-FMAC)
- **Categoria:** Eventos/cultura
- **O que é:** Declara inexigível e contrata F Moral Produções Ltda para apresentação do cantor Flaguim Moral na inauguração do asfalto no Trevo da Praia, em 09/05/2026.
- **Envolvidos:** F Moral Produções Ltda (cantor Flaguim Moral), CNPJ 62.690.914/0001-89, Araguaína-TO; Fundo Municipal de Apoio a Cultura, CNPJ 26.063.838/0001-18; Liliane Pagliarini.
- **Valores:** R$ 150.000,00.
- **Lotes/áreas:** —
- **Datas/prazos:** Portaria e assinatura 08/05/2026; show 09/05/2026; vigência 90 dias.
- **Pontos de atenção:** Valor muito acima dos cachês de eventos anteriores no Trevo (R$ 3.000 a R$ 15.500). A portaria trata o artista como de renome nacional em trecho, enquanto o contrato diz "ARTISTA DE RECONHECIMENTO REGIONAL". A obra de asfaltamento em si não foi localizada entre as menções.
- **Trecho [77] (p. 11):** "…al de Apoio a Cultura para contratação da F MORAL PRODUCOES LTDA para apresentação musical por ocasião da realização INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação…"
- **Trecho [78] (p. 11):** "…ra contratação da F MORAL PRODUCOES LTDA para apresentação musical por ocasião da realização INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de prof…"
- **Trecho [79] (p. 11):** "…235 – BAIRRO SANTA MÔNICA, ARAGUAINA - TO - CEP: 77.809-570, para apresentação musical por ocasião da realização da INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO, no dia 09 de maio de 2026. Art. 2º. Esta Portaria entra em vigor na data da sua publicação. Art. 3º. RE…"
- **Trecho [80] (p. 11):** "…CA, ARAGUAINA - TO - CEP: 77.809-570, para apresentação musical por ocasião da realização da INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO, no dia 09 de maio de 2026. Art. 2º. Esta Portaria entra em vigor na data da sua publicação. Art. 3º. REGISTRE-SE, PUBLIQUE-SE n…"
- **Trecho [81] (p. 11):** "…189. Objeto: CONTRATAÇÃO DO CANTOR FLAGUIM MORAL, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO DO ASFALTO NO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI - TO. Valor: R$ 150.000,00 (cento e cinquenta mil reais). Vigência: A vigência será de 90 (noventa) dias, c…"
- **Trecho [82] (p. 11):** "…DO CANTOR FLAGUIM MORAL, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO DO ASFALTO NO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI - TO. Valor: R$ 150.000,00 (cento e cinquenta mil reais). Vigência: A vigência será de 90 (noventa) dias, com início na data de sua…"

### [83–88] 2026-05-12-EN-1480.txt — 2026-05-12 — edição 1480 — pág. 8

- **Tipo/número:** Retificação de portaria — Retificação da Portaria nº 125/2026 (portaria retificadora provavelmente nº 133/2026, de 12/05/2026)
- **Categoria:** Eventos/cultura
- **O que é:** Retifica a Portaria nº 125/2026 da contratação de F Moral Produções para a inauguração do asfalto do Trevo da Praia, acrescentando a fonte de recursos.
- **Envolvidos:** F Moral Produções Ltda, CNPJ 62.690.914/0001-89; Liliane Pagliarini.
- **Valores:** R$ 150.000,00 (contrato).
- **Lotes/áreas:** —
- **Datas/prazos:** 12/05/2026.
- **Pontos de atenção:** A retificação informa que a despesa "será custeada com recursos provenientes do Termo de Convênio Nº 8 7010.000 00 103/2026, celebrado entre o Estado do Tocantins e o Município de Gurupi/TO, não se tratando de recurso próprio municipal". O texto retificado repete considerandos de outro evento ("51° EXPOSIÇÃO AGROPECUARIA"), indicando reaproveitamento de modelo.
- **Trecho [83] (p. 8):** "…o de 2026, que dispõe sobre a contratação da empresa F MORAL PRODUÇÕES LTDA para apresentação musical por ocasião da INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA), Gurupi/TO, passando a vigorar com a seguinte redação: Onde se lê: I ... O FUNDO MUNICIPAL DE APOIO A CULTURA de…"
- **Trecho [84] (p. 8):** "…bre a contratação da empresa F MORAL PRODUÇÕES LTDA para apresentação musical por ocasião da INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA), Gurupi/TO, passando a vigorar com a seguinte redação: Onde se lê: I ... O FUNDO MUNICIPAL DE APOIO A CULTURA de Gurupi, Estado do Tocant…"
- **Trecho [85] (p. 8):** "…al de Apoio a Cultura para contratação da F MORAL PRODUCOES LTDA para apresentação musical por ocasião da realização INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação…"
- **Trecho [86] (p. 8):** "…ra contratação da F MORAL PRODUCOES LTDA para apresentação musical por ocasião da realização INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de pro…"
- **Trecho [87] (p. 8):** "…al de Apoio a Cultura para contratação da F MORAL PRODUCOES LTDA para apresentação musical por ocasião da realização INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. Art. 3º. REGISTRE-SE, PUBLIQUE-SE no Placar da PrefeituraMunicipal de Gurupi e CUMPRA-SE. CONSIDERAND…"
- **Trecho [88] (p. 8):** "…ra contratação da F MORAL PRODUCOES LTDA para apresentação musical por ocasião da realização INAUGURAÇÃO DO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. Art. 3º. REGISTRE-SE, PUBLIQUE-SE no Placar da PrefeituraMunicipal de Gurupi e CUMPRA-SE. CONSIDERANDO o art.74, II, da Lei 1…"

### [89–90] 2026-05-20-EN-1486.txt — 2026-05-20 — edição 1486 — pág. 3

- **Tipo/número:** Portaria de designação de fiscal — Portaria nº 143/2026, de 20/05/2026
- **Categoria:** Eventos/cultura
- **O que é:** Designa Paulo Ricardo Teixeira para fiscalizar, receber e atestar nota fiscal da contratação do cantor Flaguim Moral para a inauguração do asfalto do Trevo da Praia.
- **Envolvidos:** Paulo Ricardo Teixeira, Diretor III, matrícula 504634, fiscal; Liliane Pagliarini.
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 20/05/2026, com efeitos desde 08/05/2026.
- **Pontos de atenção:** Registra que a contratação foi "CUSTEADA COM RECURSOS PROVENIENTES DO TERMO DE CONVÊNIO Nº 8 7010.000 00 103/2026".
- **Trecho [89] (p. 3):** "…mo objeto trata da CONTRATAÇÃO DO CANTOR FLAGUIM MORAL, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI – TO CUSTEADA COM RECURSOS PROVENIENTES DO TERMO DE Documento assinado digitalmente conforme a Lei nº 14.0…"
- **Trecho [90] (p. 3):** "…ATAÇÃO DO CANTOR FLAGUIM MORAL, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO ASFALTO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI – TO CUSTEADA COM RECURSOS PROVENIENTES DO TERMO DE Documento assinado digitalmente conforme a Lei nº 14.063, de 23 de setembro de…"

### [91–92] 2026-05-28-EN-1492.txt — 2026-05-28 — edição 1492 — pág. 11

- **Tipo/número:** Extrato de termo de apostilamento — 1º termo de apostilamento ao Contrato nº 131/2026 (IL/2026.112-GPI-FMAC)
- **Categoria:** Eventos/cultura
- **O que é:** Inclui no contrato do Flaguim Moral a fonte de recurso da contrapartida municipal, sem alterar objeto ou valores, por adequação orçamentária.
- **Envolvidos:** F Moral Produções Ltda, CNPJ 62.690.914/000189; Fundo Municipal de Apoio a Cultura, CNPJ 26.063.838/0001-18.
- **Valores:** Sem alteração de valor; contrapartida municipal de 1%.
- **Lotes/áreas:** —
- **Datas/prazos:** 28/05/2026.
- **Pontos de atenção:** "exclusivamente ao percentual de 1% de contrapartida do Município". O apostilamento também corrige referência de portaria.
- **Trecho [91] (p. 11):** "…189. OBJETO: CONTRATAÇÃO DO CANTOR FLAGUIM MORAL, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO DO ASFALTO NO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. Em virtude da necessidade de adequação orçamentária referente ao Processo de Inexigibilidade nº IL/2026…"
- **Trecho [92] (p. 11):** "…DO CANTOR FLAGUIM MORAL, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO DURANTE A INAUGURAÇÃO DO ASFALTO NO TREVO DA PRAIA (POVOADO TREVO DA PRAIA) GURUPI-TO. Em virtude da necessidade de adequação orçamentária referente ao Processo de Inexigibilidade nº IL/2026.112-GPIFMAC e ao Contra…"

### [93–94] 2026-06-08-EN-1497.txt — 2026-06-08 — edição 1497 — pág. 3

- **Tipo/número:** Decreto de desmembramento de lote (republicação) — Decreto nº 0654/2026, de 08/06/2026 (número provável; colunas misturam com o Decreto nº 0653/2026, do Conselho Fiscal de Previdência)
- **Categoria:** Terras/lotes
- **O que é:** Republica a aprovação do desmembramento do lote 13 da Quadra 37, 861,41 m², Avenida Benevenuto Alves, Loteamento Trevo da Praia, e revoga expressamente o Decreto nº 1.451/2025.
- **Envolvidos:** Josiniane Braga Nunes, prefeita; Alder Mendonça de Abreu, responsável técnico, CFT-BR 44145934172. Proprietário/requerente não nomeado.
- **Valores:** —
- **Lotes/áreas:** Lote 13, Quadra 37, 861,41 m², Avenida Benevenuto Alves, Loteamento Trevo da Praia.
- **Datas/prazos:** Mesmos documentos de 2025 (memorial 01/10/2025, processo 2025102924001); publicação 08/06/2026.
- **Pontos de atenção:** "revogadas as disposições em contrário, em especial o Decreto nº 1.451, de 19 de novembro de 2.025." Publicado cinco dias depois do Diário do MPTO ed. 2404 (03/06/2026), que noticiou o caso "Doação de lotes no Trevo da Praia a familiares". O texto não explica o motivo da republicação nem identifica beneficiário; a proximidade temporal é circunstancial.
- **Trecho [93] (p. 3):** "…CIO GURUPI PREV Nº 2026.184, de 08 de Junho de 2026. D E C R E T A: “Dispõe sobre o Desmembramento do lote 13, da quadra 37, do Loteamento Trevo da Praia, desta cidade, e dá outras providências”. A PREFEITA MUNICIPAL DE GURUPI, ESTADO DO TOCANTINS, no uso das atribuições legais e constitucio…"
- **Trecho [94] (p. 3):** "…m aprovados o projeto e o desmembramento do lote 13, da Quadra 37, com área de 861,41m², situado na Avenida Benevenuto Alves, do Loteamento Trevo da Praia, desta cidade, nos termos do memorial descritivo e do projeto, datados de 01/10/2025, firmado pelo R.T. ALDER MENDONÇA DE ABREU, CFT-BR 441…"

### [95–96] 2026-06-24-EN-1509.txt — 2026-06-24 — edição 1509 — pág. 20

- **Tipo/número:** Portaria de inexigibilidade — Portaria nº 183/2026, de 24/06/2026
- **Categoria:** Eventos/cultura
- **O que é:** Declara inexigível a contratação da Banda TOK GERAL para o Arraiá do Trevo da Praia 2026.
- **Envolvidos:** 26.618.987 Maria Ani Batista Pereira Monteiro, CNPJ 26.618.987/0001-04; Liliane Pagliarini.
- **Valores:** Não informado na portaria.
- **Lotes/áreas:** —
- **Datas/prazos:** 24/06/2026.
- **Pontos de atenção:** Quarta contratação da TOK GERAL ligada ao Trevo (2024, 2025, 2026).
- **Trecho [95] (p. 20):** "…o Municipal de para contratação da empresa 26.618.987 MARIA ANI BATISTA PEREIRA MONTEIRO para apresentação musical por ocasião do Arraiá do trevo da Praia 2026. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contratação de profission…"
- **Trecho [96] (p. 20):** "…, n° 83 QUADRA PMG-F LOTE 27, JARDIM MEDEIROS CEP: 77.430-190, GURUPI -TO, para apresentação musical por ocasião da realização do Arraiá do trevo da Praia 2026. Art. 2º. Esta Portaria entra em vigor na data da sua publicação; Art. 3º. REGISTRE-SE, PUBLIQUE-SE no Placar da PrefeituraMunicipal d…"

### [97–102] 2026-06-25-EN-1510.txt — 2026-06-25 — edição 1510 — pág. 6, 8, 9

- **Tipo/número:** Portaria de inexigibilidade e extratos de contrato — Portaria nº 188/2026 (Chico Chokolate); Contratos nº 174/2026 (Wagner dos Teclados), 177/2026 (Rick Souza), 178/2026 (Alan dos Teclados) e 179/2026 (TOK GERAL)
- **Categoria:** Eventos/cultura
- **O que é:** Contratações artísticas para o Arraiá do Trevo da Praia 2026 (Chico Chokolate também para o Arraiá da Amizade): Wagner dos Teclados, Rick Souza, Alan dos Teclados e TOK GERAL.
- **Envolvidos:** 52.845.244 Francisco de Sousa Pereira (Chico Chokolate), CNPJ 52.845.244/0001-79; 48.983.176 Manoel da Cruz Barreira Gomes / Da Cruz Show Ao Vivo (Wagner dos Teclados), CNPJ 48.983.176/0001-37; Ricardo de Sousa Bezerra (Rick Souza), CNPJ 50.507.686/0001-80; Leticia Dias Lemos (Alan dos Teclados), CNPJ 43.713.175/0001-59; Maria Ani Batista Pereira Monteiro (TOK GERAL), CNPJ 26.618.987/0001-04; Fundo Municipal de Apoio a Cultura, CNPJ 26.063.838/0001-18; vereador Walter Coelho (autor da emenda citada).
- **Valores:** Rick Souza R$ 10.000,00; Alan dos Teclados R$ 5.000,00; contratos 174/2026 e 179/2026 sem valor impresso no extrato.
- **Lotes/áreas:** —
- **Datas/prazos:** 25/06/2026; apresentações 25 e 26/06/2026; vigência 90 dias.
- **Pontos de atenção:** Sobre Chico Chokolate: "recursos destinados à presente contratação são provenientes de Emenda Parlamentar do Vereador Walter Coelho, complementados por recursos próprios". Extratos sem valor reduzem a transparência.
- **Trecho [97] (p. 6):** "…por ocasião da rea- Este documento pode ser verificado no endereço eletrônico: http://diariooficial.gurupi.to.gov.br 6 lização DO ARRAIÁ TREVO DA PRAIA E ARRAIÁ DA AMIZADE 2026. CONSIDERANDO o art.74, II, da Lei 14.133/21 que dispõe a possibilidade de INEXIGIBILIDADE de licitação para contr…"
- **Trecho [98] (p. 6):** "…N - QUADRA 28LOTEAMENTO CAMPO BELLO – GURUPI-TO – CEP: 77.426-138, para 2 (duas) apresentações musicais por ocasião da realização DO ARRAIÁ TREVO DA PRAIA E ARRAIÁ DA AMIZADE 2026, no dia 25 de junho de 2026 e 26 de junho de 2026. Art. 2º. Esta Portaria entra em vigor na data da sua publicação…"
- **Trecho [99] (p. 8):** "…37. CONTRATAÇÃO DO CANTOR WAGNER DOS TECLADOS, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO POR OCASIÃO DA REALIZAÇÃO DO ARRAIA DO TREVO DA PRAIA - 2026. Vigência: O contrato administrativo terá vigência de 90 (noventa) dias, com início na data de sua assinatura e eficácia após à sua…"
- **Trecho [100] (p. 9):** "…RATAÇÃO DO CANTOR RICK SOUZA, ARTISTA DE RECONHECIMENTO REGIONAL, PARA APRESENTAÇÃO POR OCASIÃO DA REALIZAÇÃO DAS FESTIVIDADES DO ARRAIA DO TREVO DA PRAIA 2026 NO MUNICIPIO DE GURUPI-TO. Valor: R$ 10.000,00 (dez mil reais). Vigência: A vigência será de 90 (noventa) dias, com início na data de…"
- **Trecho [101] (p. 9):** "…001-59. Objeto: CONTRATAÇÃO DO CANTOR ALAN DOS TECLADOS DE RENOME REGIONAL PARA APRESENTAÇÃO MUSICAL POR OCASIÃO DA REALIZAÇÃO DO ARRAIÁ DO TREVO DA PRAIA - 2026. Valor: R$ 5.000,00 (cinco mil reais). Vigência: Será de 90 (noventa) dias, com início na data de sua assinatura e eficácia condicio…"
- **Trecho [102] (p. 9):** "…6.618.987/0001-04. CONTRATAÇÃO DO GRUPO/BANDA TOK GERAL DE RENOME REGIONAL PARA APRESENTAÇÃO MUSICAL POR OCASIÃO DA REALIZAÇÃO DO ARRAIÁ DO TREVO DA PRAIA 2026. Vigência: O contrato administrativo terá vigência de 90 (noventa) dias, com início na data de sua assinatura e eficácia após à sua pu…"

### [103–106] 2026-06-26-EN-1511.txt — 2026-06-26 — edição 1511 — pág. 4, 5

- **Tipo/número:** Portaria de designação de fiscal e extrato de contrato — Portaria nº 191/2026, de 26/06/2026; Contrato nº 187/2026 (Chico Chokolate)
- **Categoria:** Eventos/cultura
- **O que é:** Designa Paulo Ricardo Teixeira fiscal dos artistas convocados pelo Edital de Chamamento Público nº II/2026 para o Arraiá da Amizade e o Arraiá do Trevo da Praia 2026; publica o contrato de Chico Chokolate para duas apresentações.
- **Envolvidos:** Paulo Ricardo Teixeira, Diretor III, matrícula 504634; proponentes listados: João Lucas da Silva Reis / Grupo Nupagodjé, Deuselina Pinheiro de Melo, Vitória Alves, Forró Eskandalo, Higor Queiroz, Silon Santos, Deuzelina Fernandes da Costa Porto / Banda Mistura Nativa, Mário Souzza, Luciana Batidão, Francisco Gilvan Barbosa da Silva / Rafael Barbosa, Wagner Lacerda Amorim / Wagner dos Teclados, Maria Ani Batista Pereira Monteiro / Grupo Tok Geral; 52.845.244 Francisco de Sousa Pereira, CNPJ 52.845.244/0001-79; Liliane Pagliarini.
- **Valores:** Chico Chokolate R$ 35.000,00 pelas duas apresentações (Trevo e Arraiá da Amizade).
- **Lotes/áreas:** —
- **Datas/prazos:** 26/06/2026; eventos de 25 a 28/06/2026.
- **Pontos de atenção:** Valor de R$ 35.000,00 acima dos cachês regionais habituais no Trevo. A lista mistura artistas dos dois arraiás; não é possível separar quais tocaram no Trevo.
- **Trecho [103] (p. 4):** "…r, fiscalizar e atestar a correta execução das apresentações artísticas integrantes da programação do Arraiá da Amizade 2026 e do Arraiá do Trevo da Praia 2026, realizados nos dias 25 e 28 de junho de 2026; R E S O L V E: Art. 1º Designar o servidor público municipal PAULO RICARDO TEIXEIRA, oc…"
- **Trecho [104] (p. 4):** "…al e/ou Contratos celebrados com os artistas e bandas convocados para compor a programação oficial do Arraiá da Amizade 2026 e do Arraiá do Trevo da Praia 2026, competindo-lhe: I – acompanhar e fiscalizar a execução das apresentações artísticas; II – verificar o fiel cumprimento das obrigações…"
- **Trecho [105] (p. 5):** "…de Chamamento Público nº II/2026, para realização de apresentações culturais durante a programação do Arraiá da Amizade 2026 e do Arraiá do Trevo da Praia 2026, realizados entre os dias 25 a 28 de junho de 2026. PROPONENTE NOME ARTISTICO PROCESSO ELETRÔNICO 1 João Lucas da Silva Reis Grup…"
- **Trecho [106] (p. 5):** "…Objeto: CONTRATAÇÃO DO CANTOR CHICO CHOKOLATE RENOME REGIONAL, PARA REALIZAÇÃO DE DUAS APRESENTAÇÕES ARTÍSTICAS, SENDO A PRIMEIRA NO ARRAIÁ TREVO DA PRAIA, NO DIA 25 DE JUNHO DE 2026, E A SEGUNDA NO ARRAIÁ DA AMIZADE DE GURUPI – 2026, NO DIA 26 DE JUNHO DE 2026. Valor: R$ 35.000,00 (trinta e c…"

### [107] 2026-07-02-EN-1515.txt — 2026-07-02 — edição 1515 — pág. 27

- **Tipo/número:** Portaria de designação de fiscal — Portaria nº 192/2026, de 02/07/2026
- **Categoria:** Eventos/cultura
- **O que é:** Designa Paulo Ricardo Teixeira para fiscalizar contratações nacionais e regionais do Arraiá da Amizade e do Arraiá do Trevo da Praia 2026.
- **Envolvidos:** Paulo Ricardo Teixeira, matrícula 504634; artistas listados incluem Joan Alessandro, Nalberth & Murilo, Dayanna, DJ Diego e outros.
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 02/07/2026; eventos de 25 a 27/06/2026.
- **Pontos de atenção:** Publicada após os eventos. Lista conjunta dos dois arraiás.
- **Trecho [107] (p. 27):** "…ais referentes às contratações nacionais e regionais relacionadas a APRESENTAÇÃO POR OCASIÃO DA REALIZAÇÃO DO ARRAIA DA AMIZADE e ARRAIA DO TREVO DA PRAIA de GURUPI-TO - 2026 , realizadas no período de 25 a 27 de junho de 2026. ITEM DESCRIÇÃO PROCESSO ELETRÔNICO PROCESSO ADMINISTRATIVO 1.…"

### [108–111] 2026-07-03-EN-1516.txt — 2026-07-03 — edição 1516 — pág. 13, 14

- **Tipo/número:** Portaria de inexigibilidade — Portaria nº 197/2026, de 03/07/2026
- **Categoria:** Eventos/cultura
- **O que é:** Declara inexigível a contratação dos artistas credenciados pelo Chamamento Público nº II/2026 para o Arraiá da Amizade e o Arraiá do Trevo da Praia 2026.
- **Envolvidos:** Deuzelina Fernandes da Costa Porto / Mistura Nativa e Silon Santos, CNPJ 35.358.996/0001-96; Deusa Pinheiro Produções Artísticas Ltda, 25.300.665/0001-41; Forró Eskandalo, 59.300.439/0001-82; João Lucas da Silva Reis / Nupagodjé, 48.360.750/0001-09; Tok Geral, 26.618.987/0001-04; Higor Queiroz, 24.981.806/0001-76; Luciana Batidão, 46.731.523/0001-09; Mário Souzza, 12.363.838/0001-29; Rafael Barbosa, 44.009.917/0001-22; Vitória Alves, 51.486.096/0001-80; Wagner dos Teclados, 48.983.176/0001-37; Liliane Pagliarini.
- **Valores:** Não detalhado por artista na menção.
- **Lotes/áreas:** —
- **Datas/prazos:** 03/07/2026; eventos de 25 a 28/06/2026.
- **Pontos de atenção:** "Art. 3º As apresentações ocorreram" — inexigibilidade declarada depois das apresentações.
- **Trecho [108] (p. 13):** "…enciados por meio do Edital de Chamamento Público nº II/2026, para apresentações culturais realizadas no Arraiá da Amizade 2026 e Arraiá do Trevo da Praia 2026, e dá outras providências.” A GESTORA DO FUNDO MUNICIPAL DE APOIO A CULTURA do Município de Gurupi, Estado do Tocantins, no uso das s…"
- **Trecho [109] (p. 14):** "…redenciados por meio do Edital de Chamamento Público nº II/2026 para compor a programação cultural do Arraiá da Amizade 2026 e do Arraiá do Trevo da Praia 2026; CONSIDERANDO o disposto no art. 74, inciso IV, da Lei Federal nº 14.133/2021, que prevê a inexigibilidade de licitação para contrataç…"
- **Trecho [110] (p. 14):** "…s por meio do Edital de Chamamento Público nº II/2026, para realização de apresentações artísticas no Arraiá da Amizade 2026 e no Arraiá do Trevo da Praia 2026, conforme relação abaixo: NOME EMPRESARIAL NOME ARTISTICO CNPJ DEUZELINA FERNANDES DA COSTA PORTO 46341234104 MISTURA NATIVA 35.3…"
- **Trecho [111] (p. 14):** "…ssos administrativos individuais. Art. 3º As apresentações ocorreram durante a programação oficial do Arraiá da Amizade 2026 e do Arraiá do Trevo da Praia 2026, realizados entre os dias 25 e 28 de junho de 2026. Notificado: JOSÉ ASEVEDO GUIMARÃES CPF: ***.681.811-** Autuação: 033573 Fundament…"

### [112] 2026-07-20-EN-1527.txt — 2026-07-20 — edição 1527 — pág. 8

- **Tipo/número:** Portaria de designação de fiscal — Portaria nº 202/2026, de 20/07/2026
- **Categoria:** Eventos/cultura (turismo religioso)
- **O que é:** Designa Laryssa Samara Ferreira Silva de Sá fiscal do contrato de sonorização em trio elétrico para evento de apoio ao turismo religioso no Trevo da Praia.
- **Envolvidos:** Laryssa Samara Ferreira Silva de Sá, Chefe de Divisão II, fiscal; Liliane Pagliarini. Empresa contratada não identificada na menção.
- **Valores:** Não informado.
- **Lotes/áreas:** —
- **Datas/prazos:** 20/07/2026; processos 2026070132001 e 2026017072.
- **Pontos de atenção:** Sem valor publicado nesta menção.
- **Trecho [112] (p. 8):** "…M FORNECIMENTO DE ESTRUTURA DE SOM E OPERAÇÃO TÉCNICA, DESTINADA AO ATENDIMENTO DE EVENTO DE APOIO AO TURISMO RELIGIOSO, A SER REALIZADO NO TREVO DA PRAIA, NO MUNICÍPIO DE GURUPI – TO. Art. 2º Art. 2º Esta Portaria entra em vigor na data de sua publicação; Art. 3º REGISTRE-SE, PUBLIQUE-SE, atr…"

### [113–114] 2026-08-24-EN-1552.txt — 2026-08-24 — edição 1552 — pág. 11

- **Tipo/número:** Portaria de dispensa de licitação — Portaria GAB/SMS nº 0302/2026 (DL-2026-158-GPI-FMS; protocolo 2026062407004)
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** Declara dispensa de licitação para contratar empresa de perfuração de poço artesiano para o Posto de Saúde do Trevo da Praia.
- **Envolvidos:** Ricardo da Silva de Jesus, Secretário Municipal de Saúde; Fundo Municipal de Saúde.
- **Valores:** Não informado na portaria.
- **Lotes/áreas:** —
- **Datas/prazos:** 24/08/2026.
- **Pontos de atenção:** Base: art. 75, I, Lei 14.133/2021.
- **Trecho [113] (p. 11):** "…esa especializada para prestação de serviços de perfuração de poço artesiano destinado ao atendimento das necessidades do Posto de Saúde do Trevo da Praia, no Município de Gurupi/TO. ERRATA DE EXTRATO DE PAGAMENTO DE DIÁRIAS PREFEITURA MUNICIPAL DE GURUPI- TO, ATRAVÉS DA SECRETARIA MUNICIPAL…"
- **Trecho [114] (p. 11):** "…esa especializada para prestação de serviços de perfuração de poço artesiano destinado ao atendimento das necessidades do Posto de Saúde do Trevo da Praia, no Município de Gurupi/TO. Art. 2º - Esta Portaria entra em vigor na data de sua publicação. Art. 3º - Registre-se, Publique-se no Diário…"

### [115] 2026-08-25-EN-1553.txt — 2026-08-25 — edição 1553 — pág. 4

- **Tipo/número:** Retificação de extrato de contrato temporário (com texto de outro ato) — Retificação do extrato do contrato temporário nº 1155/2026
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** A página traz uma retificação de contrato temporário da Educação e, junto, o objeto "perfuração de poço artesiano ... Posto de Saúde do Trevo da Praia", referente à edição 1552. A menção decorre de texto do processo do poço impresso ao lado da retificação.
- **Envolvidos:** Kemilly Oliveira da Silva (contratada da Educação, ato vizinho).
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 25/08/2026.
- **Pontos de atenção:** Colisão de diagramação; a retificação em si trata de dotação FUNDEB, não do poço.
- **Trecho [115] (p. 4):** "…ESA ESPECIALIZADA PARA PRESTAÇÃO DE SERVIÇOS DE PERFURAÇÃO DE POÇO ARTESIANO DESTINADO AO ATENDIMENTO DAS NECESSIDADES DO POSTO DE SAÚDE DO TREVO DA PRAIA, NO MUNICÍPIO DE GURUPI/TO. ONDE SE LÊ: DOTAÇÃO: 7763 - 14.2010 - REMUNERACAO DOS PROFISSIONAIS DAS CRECHES E PRIMEIRA INFÂNCIA -FUNDEB. L…"

### [116–117] 2026-09-02-EN-1559.txt — 2026-09-02 — edição 1559 — pág. 11

- **Tipo/número:** Portaria de designação/gratificação — Portaria RH/SEMUS nº 0308/2026, de 01/09/2026
- **Categoria:** Saúde (UBS)
- **O que é:** Designa Pollyanna Costa Noleto responsável técnica da enfermagem da UBS Trevo da Praia, com gratificação de R$ 500,00; na mesma página é excluída a gratificação de Vanessa Teixeira Marques, com nova lotação na UBS Waldir Lins.
- **Envolvidos:** Pollyanna Costa Noleto, matrícula 508519; Vanessa Teixeira Marques, matrícula 508294 (em 2025 aparecia como 504353); Ricardo da Silva de Jesus.
- **Valores:** R$ 500,00/mês.
- **Lotes/áreas:** —
- **Datas/prazos:** Início 31/08/2026; exclusão a partir de 01/09/2026.
- **Pontos de atenção:** Matrícula de Vanessa diverge entre 2025 e 2026.
- **Trecho [116] (p. 11):** "…1º. DESIGNAR a servidora abaixo relacionada, contratada no cargo de Enfermeiro, para a função de Responsável Técnico da Enfermagem da UBS – Trevo da Praia e INCLUIR o lançamento mensal de gratificação do Art. 4º do Decreto nº 802/2017, conforme segue: MATRÍCULA SERVIDOR CARGO VALOR R$ INÍC…"
- **Trecho [117] (p. 11):** "…segue: MATRÍCULA SERVIDOR CARGO VALOR R$ INÍCIO PAGAMENTO LOTAÇÃO 508519 POLLYANNA COSTA NOLETO ENFERMEIRO 500,00 31/08/2026 UBS-TREVO PRAIA Art. 2º. Esta Portaria entra em vigor na data de sua publicação, retroagindo seus efeitos ao dia 31 de agosto de 2026. às gratificações d…"

### [118] 2026-09-10-EN-1563.txt — 2026-09-10 — edição 1563 — pág. 12

- **Tipo/número:** Adjudicação e homologação — Dispensa DL-2026-158-GPI-FMS
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** Adjudica e homologa a dispensa para perfuração de poço artesiano do Posto de Saúde do Trevo da Praia em favor de Gurupi Perfuração de Poços Artesiano Ltda.
- **Envolvidos:** Gurupi Perfuração de Poços Artesiano Ltda, CNPJ 33.205.814/0001-11.
- **Valores:** R$ 54.500,00.
- **Lotes/áreas:** —
- **Datas/prazos:** 10/09/2026.
- **Pontos de atenção:** Menor preço, conforme o texto.
- **Trecho [118] (p. 12):** "…esa especializada para prestação de serviços de perfuração de poço artesiano destinado ao atendimento das necessidades do Posto de Saúde do Trevo da Praia, no Município de Gurupi/TO, em favor da empresa GURUPI PERFURACAO DE POCOS ARTESIANO LTDA, inscrita no CNPJ sob n° 33.205.814/0001-11, da q…"

### [119] 2026-09-17-EN-1568.txt — 2026-09-17 — edição 1568 — pág. 10

- **Tipo/número:** Plano/diagnóstico municipal — Documento de planejamento (provável Plano Municipal de Assistência Social)
- **Categoria:** Saúde (UBS)
- **O que é:** Diagnóstico informa que a rede municipal tem 15 UBS urbanas e 3 extensões rurais, uma delas no Trevo da Praia.
- **Envolvidos:** —
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 17/09/2026.
- **Pontos de atenção:** Confirma o caráter de extensão rural da unidade.
- **Trecho [119] (p. 10):** "…ública Municipal de Saúde conta com 15 Unidades Básicas de Saúde (UBS) na zona urbana, e 03 extensões que se localizam na zona rural uma no Trevo da Praia, uma no assentamento Vale Verde e outra no setor Industrial. Composta por 35 equipes de Estratégia Saúde da Família (ESF), representando um…"

### [120] 2026-09-22-EN-1571.txt — 2026-09-22 — edição 1571 — pág. 4

- **Tipo/número:** Extrato de contrato — Contrato nº 222/2026
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** Extrato do contrato entre o Fundo Municipal de Saúde e Gurupi Perfuração de Poços Artesiano Ltda para o poço artesiano do Posto de Saúde do Trevo da Praia.
- **Envolvidos:** Fundo Municipal de Saúde, CNPJ 11.336.672/0001-99; Gurupi Perfuração de Poços Artesiano Ltda, CNPJ 33.205.814/0001-11.
- **Valores:** Não impresso no extrato; homologação de R$ 54.500,00.
- **Lotes/áreas:** —
- **Datas/prazos:** Assinatura 22/09/2026; vigência 60 dias.
- **Pontos de atenção:** Extrato sem valor.
- **Trecho [120] (p. 4):** "…DAS NECESSIDADES DO POSTO DE SAÚDE DO Este documento pode ser verificado no endereço eletrônico: http://diariooficial.gurupi.to.gov.br 4 TREVO DA PRAIA, NO MUNICÍPIO DE GURUPI/TO. Vigência: O contrato será de 60 (sessenta) dias, com início na data de sua assinatura e eficácia após à sua pub…"

### [121] 2026-09-28-EN-1575.txt — 2026-09-28 — edição 1575 — pág. 9

- **Tipo/número:** Portaria de designação de fiscais — Portaria GAB/SMS nº 0324/2026, de 28/09/2026
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** Designa fiscais técnico e administrativo do contrato de perfuração do poço artesiano do Posto de Saúde do Trevo da Praia.
- **Envolvidos:** Elizaldo Ferreira Coelho Filho, matrícula 506973, fiscal técnico; Gustavo Weber, matrícula 508066, fiscal do contrato; Ricardo da Silva de Jesus.
- **Valores:** —
- **Lotes/áreas:** —
- **Datas/prazos:** 28/09/2026; processo administrativo 2026019236.
- **Pontos de atenção:** Rotina de fiscalização.
- **Trecho [121] (p. 9):** "…esa especializada para prestação de serviços de perfuração de poço artesiano destinado ao atendimento das necessidades do Posto de Saúde do Trevo da Praia, no Município de Gurupi/TO; CONSIDERANDO a necessidade de designar servidor responsável técnico para acompanhar a execução, fiscalizar o ob…"

### [122–123] 2026-10-19-EN-1588.txt — 2026-10-19 — edição 1588 — pág. 11

- **Tipo/número:** Ordem de início de serviço — Ordem de Início de Serviço nº 01/2026 (contrato 222/2026)
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** Autoriza o início da perfuração do poço artesiano do Posto de Saúde do Trevo da Praia, indicando o endereço da obra.
- **Envolvidos:** Gurupi Perfuração de Poços Artesiano Ltda; Osnir Galizi, representante; Josiniane Braga Nunes, prefeita; Ricardo da Silva de Jesus, secretário.
- **Valores:** —
- **Lotes/áreas:** "Gleba 01, Lote 08, Povoado Trevo da Praia (Trevo do Tocantins), Zona Rural", CEP 77402-970, coordenadas 11°26′21″S 48°38′18″W.
- **Datas/prazos:** 19/10/2026; mobilização em 30 dias.
- **Pontos de atenção:** Localização em "Gleba 01, Lote 08" — descrição de gleba, coerente com a origem rural do núcleo (lote 08 da matrícula 45.390 na REURB), mas o diário não liga os dois.
- **Trecho [122] (p. 11):** "…esa especializada para prestação de serviços de perfuração de poço artesiano destinado ao atendimento das necessidades do Posto de Saúde do Trevo da Praia, no Município de Gurupi/TO, objeto do contrato acima indicado, localizado no endereço Gleba 01, Lote 08, Povoado Trevo da Praia (Trevo do T…"
- **Trecho [123] (p. 11):** "…de Saúde do Trevo da Praia, no Município de Gurupi/TO, objeto do contrato acima indicado, localizado no endereço Gleba 01, Lote 08, Povoado Trevo da Praia (Trevo do Tocantins), Zona Rural, Gurupi - TO, CEP: 77402-970, Coordenadas: 11°26′21″S 48°38′18″W - GURUPI-TO, em estrita observância às or…"

### [124] 2026-10-21-EN-1590.txt — 2026-10-21 — edição 1590 — pág. 16

- **Tipo/número:** Ordem de início de serviço — Ordem de Início de Serviço nº 02/2026 – ARP nº 028/2026, lote 02 (Pregão Eletrônico 018/2026)
- **Categoria:** Saúde (infraestrutura da UBS)
- **O que é:** Autoriza o início da manutenção predial preventiva e corretiva em unidades de saúde, incluindo a UBS Trevo da Praia, UBS Vale Verde, UBS Rosendo e UBS São José.
- **Envolvidos:** BF Construtora e Incorporadora Ltda, CNPJ 10.926.401/000120 (como impresso); Rubervaldo Lima dos Santos, representante.
- **Valores:** Não capturado.
- **Lotes/áreas:** —
- **Datas/prazos:** 21/10/2026; mobilização em 10 dias; protocolo 2025121607012.
- **Pontos de atenção:** CNPJ impresso incompleto.
- **Trecho [124] (p. 16):** "…ão de obra, com o fito de promover manutenção predial preventiva e corretiva nas seguintes unidades de saúde do Município de Gurupi-TO: UBS Trevo da Praia, UBS Vale Verde, UBS Rosendo e UBS São José, em estrita observância às orientações e exigências técnicas previstas nos autos do Protocolo E…"

### [125] 2026-12-08-EN-1621.txt — 2026-12-08 — edição 1621 — pág. 34

- **Tipo/número:** Anexo de instrução normativa (lista de escolas) — Anexo XIV – IN nº 237/2026
- **Categoria:** Educação
- **O que é:** Lista de unidades escolares; inclui "BENEVENUTO ALVES MOREIRA - POVOADO TREVO DA PRAIA".
- **Envolvidos:** Secretaria Municipal da Educação.
- **Valores:** —
- **Lotes/áreas:** Área construída 1.295,34 m²; área do imóvel 4.690,76 m²; 30 ambientes.
- **Datas/prazos:** 08/12/2026.
- **Pontos de atenção:** Área construída maior que em 2023/2024 (1.007,08 m²), compatível com ampliação/reforma; área do imóvel ligeiramente menor (4.690,76 contra 4.697,32 m²).
- **Trecho [125] (p. 34):** "…OR CENTRAL ESCOLA MUNICIPAL ANTONIO LINO DE SOUSA - AV. LINOLANDIA, CHÁCARA 67-B, SETOR ALTO DOS BURITIS BENEVENUTO ALVES MOREIRA - POVOADO TREVO DA PRAIA. DOMINGOS BARREIRA DE AMORIM - RUA 110 Nº 435 – RESIDENCIAL JARDIM DOS BURITIS ELIZEU DE CARVALHO - RUA CAXAMBU, QD. 67-A, N° 490, LOTEAMEN…"

### [126–129] 2026-12-14-EN-1625.txt — 2026-12-14 — edição 1625 — pág. 6, 7, 14

- **Tipo/número:** Portaria de resultado de incentivo — Portaria GAB/SEMUS nº 0385/2026, de 14/12/2026
- **Categoria:** Saúde (pessoal)
- **O que é:** Divulga servidores contemplados pelo incentivo "Valorizar Servindo" (Lei 2.872/2026); tabelas incluem profissionais com unidade "TREVO DA PRAIA".
- **Envolvidos:** Angela Alves Pereira Aguiar, matrícula 508298, técnica de enfermagem, Trevo da Praia, contrato; Eva Francisca da Silva Santos, matrícula 3498, auxiliar de consultório odontológico, Trevo da Praia, efetiva. Em [126], "TREVO DA PRAIA" aparece ao lado da linha de Dianny Teles Schmitt (médica, Sevilha), sem vínculo seguro.
- **Valores:** Valores do incentivo não atribuíveis por unidade.
- **Lotes/áreas:** —
- **Datas/prazos:** 14/12/2026; recursos até 15/12/2026 23h59.
- **Pontos de atenção:** Tabelas em colunas; a linha da médica não deve ser atribuída ao Trevo.
- **Trecho [126] (p. 6):** "…RAUJO DA SILVA 508434 MEDICO PEDROSO 2 DEBORA VIEIRA RABELO 505084 MEDICO ROSENDO 3 DIANNY TELES SCHMITT 506866 MEDICO SEVILHA TREVO DA PRAIA CONSIDERANDO a necessidade de dar publicidade à relação dos servidores contemplados, assegurando transparência ao procedimento e possibili…"
- **Trecho [127] (p. 7):** "…NTRATO 35 LUZIA ALVES BARBOSA DE SOUZA 248753 TEC ENFERMAGEM ROSENDO EFETIVO 6 ANGELA ALVES PEREIRA AGUIAR 508298 TEC ENFERMAGEM TREVO DA PRAIA CONTRATO 36 MARIA DE LOURDES DOS SANTOS SILVA 247592 TEC ENFERMAGEM VILA NOVA CONTRATO 7 BRUNA JUMA A DOS SANTOS 508407 TEC ENFE…"
- **Trecho [128] (p. 14):** "…494959 AUX. CONSULTÓRIO ODONTOLOGICO VILA NOVA EFETIVA CONTRATO 8 EVA FRANCISCA DA SILVA SANTOS 3498 AUX. CONSULTÓRIO ODONTOLOGICO TREVO DA PRAIA EFETIVA 9 JANISMARIA DIAS MOREIRA 494890 AUX. CONSULTÓRIO ODONTOLOGICO BURITIS EFETIVA 10 KAROLAYNE FERREIRA LEAO 508202 AUX. CO…"
- **Trecho [129] (p. 14):** "…de ser verificado no endereço eletrônico: http://diariooficial.gurupi.to.gov.br UNIDADE DE SAÚDE BELA VISTA CLARA MOTA WALDIR LINS PEDROSO TREVO DA PRAIA SEVILHA SÃO JOSE VÍNCULO CONTRATO CONTRATO EFETIVO CONTRATO CONTRATO CONTRATO CONTRATO SEVILHA EFETIVA ROSENDO CONTRATO Documento ass…"

### [130–133] 2026-12-17-EN-1628.txt — 2026-12-17 — edição 1628 — pág. 21, 22, 29, 30

- **Tipo/número:** Portaria de resultado de recursos do incentivo — Portaria GAB/SEMUS nº 0389/2026, de 17/12/2026
- **Categoria:** Saúde (pessoal)
- **O que é:** Resultado dos recursos do incentivo "Valorizar Servindo"; tabelas incluem profissionais lotados no Trevo da Praia.
- **Envolvidos:** Angela Alves Pereira Aguiar, 508298, técnica de enfermagem; Mariza Ferreira da Paz Leão, 508239, técnica de enfermagem; David Arnez Arnez, 503166, odontólogo; Eva Francisca da Silva Santos, 3498, auxiliar de consultório odontológico.
- **Valores:** Não atribuível por unidade.
- **Lotes/áreas:** —
- **Datas/prazos:** 17/12/2026.
- **Pontos de atenção:** Listas de pessoal; sem relação fundiária.
- **Trecho [130] (p. 21):** "…DE 2026 10 KELLE MAIANE MARTINS PEREIRA 495919 ENFERMEIRO VILA NOVA EFETIVO 6 ANGELA ALVES PEREIRA AGUIAR 508298 TEC ENFERMAGEM Trevo da Praia CONTRATO 11 KEMILY BARBOSA SOARES FIGUEIRA NUNES 508454 ENFERMEIRO SEVILHA CONTRATO 7 BRUNA JUMA A DOS SANTOS 508407 TEC ENFERMA…"
- **Trecho [131] (p. 22):** "…A FERNANDES FERREIRA DOS SANTOS 505094 TEC ENFERMAGEM NOVA FRONTEIRA CONTRATO 41 MARIZA FERREIRA DA PAZ LEAO 508239 TEC ENFERMAGEM Trevo da Praia CONTRATO 11 IVANEIDE LIRA DE OLIVEIRA 506911 TEC ENFERMAGEM BELA VISTA CONTRATO 42 MILENA DE OLIVEIRA SILVA 506849 TEC ENFERMAGE…"
- **Trecho [132] (p. 29):** "…OSA DE SOUSA 506671 ODONTOLOGA PEDROSO CONTRATO MATRÍCULA CARGO UNIDADE DE SAÚDE VÍNCULO 5 DAVID ARNEZ ARNEZ 503166 ODONTOLOGO TREVO DA PRAIA CONTRATO 1 IRACEMA DOS REIS ALVES 506929 ASSISTENTE SOCIAL SÃO JOSE CONTRATO 6 DAYANE EVANGELISTA MORAIS 506888 ODONTOLOGA SEVI…"
- **Trecho [133] (p. 30):** "…FREITAS 494959 AUX. CONSULTÓRIO ODONTOLOGICO VILA NOVA EFETIVA 8 EVA FRANCISCA DA SILVA SANTOS 3498 AUX. CONSULTÓRIO ODONTOLOGICO TREVO DA PRAIA EFETIVA Nº NOME DOPROFISSIONAL MATRÍCULA 9 JANISMARIA DIAS MOREIRA 494890 AUX. CONSULTÓRIO ODONTOLOGICO BURITIS EFETIVA 1 MARCU…"


## Documentos do site da Prefeitura (revisão)

Foram revisados 50 documentos do site da Prefeitura (notícias, PDFs de leis, planos, contas e recortes do diário). O detalhamento está em `revisao-arquivos-site-prefeitura.md` e `revisao-arquivos-site-prefeitura.csv`.

**Relevância:** alta 0; média 5; baixa 29; nenhuma 16. Nenhum documento traz lista de beneficiários de títulos, doação de lotes do Trevo da Praia ou ato sobre o lote 13 da quadra 37.

**O que acrescentam:**
- **Entrega de títulos no Trevo da Praia.** A notícia de 11/07/2025 sobre o senador Irajá traz no rodapé o link "Próxima: Gurupi avança na regularização fundiária com última etapa para a entrega de mais 87 títulos no Trevo da Praia e início do processo no Cidade Industrial". A matéria linkada, reproduzida por Surgiu (14/07/2025) e Cleber Toledo (15/07/2025), diz que a prefeita e Eremilson Leite protocolaram no cartório "as Certidões de Regularização Fundiária (CRFs) para mais 87 imóveis do Povoado Trevo da Praia" e que o distrito "já conta com 119 títulos entregues de um total de 240 áreas cadastradas". A mesma fala da prefeita menciona "mais esses 67 títulos", sem explicar a diferença. Outra matéria (Conexão Tocantins, 26/08/2025) diz que "mais 91 famílias serão beneficiadas com a entrega das escrituras de seus imóveis no povoado Trevo da Praia" e que "Em dezembro de 2024, outras 142 famílias já haviam sido contempladas". Nenhuma dessas fontes lista os beneficiários.
- **Documentos de títulos do conjunto.** As notícias "Programa Escritura Gurupi" (2022), "42 títulos" (09/2026) e "45 famílias" (11/2026) tratam de outros setores (Aeroporto, Vila Nova, Nova Fronteira; Jardim da Luz e Vila Independência; União I, IV e V) e não citam o Trevo da Praia.
- **Lei 2656/2023.** Trata do instituto de assistência dos servidores Vida + Gurupi; "doações" aparece só como receita do instituto.
- **Notícia de 2019 do povoado.** É sobre o Carnatrevo no Centro Comunitário, não sobre terras.
- **Decisão de conclusão de REURB nº 01/2026.** É de outro processo (2025092324001) e repete que os ocupantes estão "identificados na listagem anexa à Certidão de Regularização Fundiária", sem publicar a lista.
- **Diário de 13/04/2026 (edição 1462).** Não cita o Trevo da Praia; "TREVO OESTE 2 ETAPA" é outro bairro.
- **Cruzamento de nomes.** Nenhum nome ou CPF dos proprietários notificados na REURB de 2024, nem dos responsáveis listados na estrutura organizacional, coincide entre os documentos e as famílias do Trevo.

**Documentos a solicitar:** CRF do processo 2022010890 com a listagem de ocupantes; relação nominal dos beneficiários das escrituras entregues no Trevo da Praia; matrículas 45.390, 25.286, 54.196 e 54.197; processo 2025102924001 do desmembramento do lote 13, quadra 37.
