# Los Bronces explainer: validation report

Checked on 30 December 2026 (UTC-3). File: `/workspace/los-bronces-review/los-bronces-explainer.html`. The original is in `original/`, and the diff is in `changes.diff`.

## How it was checked
- Every factual claim in the visible beats (M), the narration (XD), the 70 Q&A answers, the scene captions (PROMPTS tags and the duplicated TG captions in the illustration script), the Sources drawer and the meta text was put on the checklist below. The CSV exports and the Prompts tab are generated from the same data, so they pick up the edits automatically.
- Sources were used in this order: the official resolutions first (RCA 20229900122, `docs/r2022.txt`; Res. Ex. 202399101873, `docs/r2023.txt`; Acta CM 3/2025, Acuerdo 5/2025 and Res. 2025991011052 in `/workspace/anglo-american/docs/`), then the dossier and the earlier research, then outside sources (court, SMA, SEA, Sernageomin, CDE, Codelco and the press). The outside findings, with quotes, are in `web-findings.md`.
- Origin column: **res** = official resolution; **dossier** = the user's files only; **web** = outside source; **dossier → web** = the claim was only in the files and was checked outside.
- The page was loaded in headless Chrome 157 and every beat was shown. There were no JavaScript errors; the only console messages were for missing optional audio and image files, and the original page shows the same ones. Screenshots of the edited beats are in `test/`.

## Counts
- Checklist items: 99
- Confirmed: 81
- Corrected: 14
- Unverified: 4
- Not in our data, then checked outside (included in the counts above): 58

## Most important corrections
1. **Donoso approval, 2004.** COREMA of the Metropolitan Region approved the dump in RCA 29/2004, not CONAMA's executive director.
2. **Donoso closure, 2015.** The SMA's closure was temporary, lasting until a permanent fix is in place, with a fine of 6,554 UTA. The 17 July 2015 change came on the company's own appeal (Res. Ex. 586/2015).
3. **The 2011 and 2013 fines.** These are now confirmed as SEA fines of 450 UTM and 1,000 UTM. Only the signatory, listed as Ignacio Toro, is still unverified.
4. **Committee of 17 April 2023.** Javiera Petersen sat as *acting* Economy Minister, so "six ministers" now reads "six members". The resolution itself does not record the vote; the unanimity comes from press reports.
5. **Invalidation requests.** They were filed between 21 Dec 2023 and 17 Jan 2024, not "in January 2024". R-436-2023 is a 2023 case, admitted in January 2024.
6. **The August 2026 hearing.** It was suspended, but "suspended on 4 Aug" was not supported: 4 Aug is when the court page was created, as an agenda notice, and it was edited on 16 Sep.
7. **Compliance plan, 5 Nov 2026.** The SMA ordered corrections (about 90 observations) rather than "sending it back", and a revised plan filed in December is under review. Ibarra took office on 1 Sep 2026.
8. **Piñera** resigned from RN in January 2010; he did not suspend his membership. **Kast** left the Republican Party on taking office. Both keep their party tags under the user's rule.
9. **Wanblad** gave his statement as a suspect on 23 Dec, not 22 Dec. The CDE lawsuit (D-100-2026, filed 21 Dec), the CDE's criminal complaint and the details of the 64–44 vote (22 Dec, 11 abstentions, non-binding) were added.
10. **The 2026 charges** (D-310-2026). A compliance plan is barred because the company filed one in D-305-2024 less than three years earlier, and this reason was added.

## Left unverified
- **Fines imposed by Ignacio Toro, SEA director until Sept 2013** (B7, QA fines). Toro left SEA 30 Sep 2013 (DF, 6 Sep 2013). No source names him as signatory; Donoso is a Metropolitan Region project, so a regional SEA director may have signed. Kept flagged.
- **Who filed R-589-2026 and R-590-2026** ((dossier, not in page)). Chile Ambiental says invalidation requesters went to court in Jan 2026; not confirmed.
- **11 Dec 2026 partial-suspension request; company opposed 17 Dec saying spills unrelated** (B21, XD21, QA suspend, tags). Only the Chile Ambiental X thread (first post confirms a partial-suspension request, dates not retrievable): https://x.com/ChileAmbiental/status/2134660178725482656. Text now attributes it to that thread and says no ruling found.
- **Signatures not checked for 2004, 2007 and the 2026 Donoso fix** (B2 / B6 / B20 bullets). Signatures not seen; flag kept and 2004 added.
- The 11 Dec request and the company's 17 Dec opposition stay in the page, attributed to the Chile Ambiental thread. The court's case-file system (causas.tribunalambiental.cl) returned 403, so the claims and the suspension order could not be read.

## Full checklist
| # | Where | Claim | Verdict | Origin | Source / note |
|---|---|---|---|---|---|
| 1 | B1 | Los Bronces is run by Anglo American Sur | Confirmed | res | REC visto 1.1 / RCA ('Anglo American Sur S.A.') https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 2 | B1, QA what/threads | Three separate threads: Donoso dump, Integrado permit, late-2026 spills; Donoso is a different deposit/basin from the spills | Confirmed | web | https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml ('Donoso no forma parte de las instalaciones involucradas en los derrames') |
| 3 | B1/B3, tags | Donoso approved 2004, acid drainage from 2005 | Confirmed | dossier+web | https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml |
| 4 | B1 | Expansion rejected 2022, approved on appeal 2023 | Confirmed | res | https://firma.sea.gob.cl/publicaciones/a2/56/2155784408 ; https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 5 | B1, B22 | Spills from 25 Nov 2026; mine halted | Confirmed | web | https://tribunalambiental.cl/por-10-dias-corridos-tribunal-autorizo-paralizacion-de-faenas-de-los-bronces/ ; https://portal.sma.gob.cl/index.php/sma-formula-cargos-a-anglo-american-los-bronces-por-descargas-al-estero-san-francisco-que-habrian-causado-dano-ambiental-y-por-el-reporte-tardio-e-incompleto-de-la-contingencia/ |
| 6 | B2 | Appointees tagged with appointing president's party; appointment ≠ direction | Confirmed | user rule | Method statement, not a fact claim |
| 7 | B3, QA governments, tag corridor | 2002–2026: seven terms, five presidents (Lagos, Bachelet, Piñera, Bachelet, Piñera, Boric, Kast) | Confirmed | general | Lagos 2000–06, Bachelet 2006–10, Piñera 2010–14, Bachelet 2014–18, Piñera 2018–22, Boric 2022–26, Kast from 11 Mar 2026 (https://es.wikipedia.org/wiki/Gobierno_de_Jos%C3%A9_Antonio_Kast) |
| 8 | B3, QA what | 36 dated events in the dossier | Confirmed | dossier | events.jsonl E01–E36 |
| 9 | QA governments / colours | Party labels: Lagos PPD CL, Bachelet PS CL, Piñera RN CR, Boric CS L, Kast Republican R | Confirmed | user rule | Per user's labelling rule; see Piñera/Kast membership rows below |
| 10 | B4, QA sale2002, tag handshake | Anglo American bought Los Bronces (Disputada de Las Condes) Oct–Nov 2002 | Confirmed | dossier+web | Completed 13 Nov 2002, US$1.3bn from ExxonMobil: https://www.angloamerican.com/media/press-releases/archive/2002/2002-11-13 |
| 11 | B4, QA enami | Enami cleared the sale; Alfonso Dulanto, Mining Minister and Enami chair | Confirmed | dossier+web | https://www.bnamericas.com/en/news/Enami_clears_Disputada_sale (21 Oct 2002). Check label updated from 'files' to 'confirmed online'. |
| 12 | B4, QA enami | Dulanto: independent, close to the Christian Democrats; appointed by Lagos | Confirmed | dossier+web | https://es.wikipedia.org/wiki/Alfonso_Dulanto_Rencoret |
| 13 | B5, XD5, QA conama, tags | Donoso approved 10 Feb 2004 by the executive director of CONAMA | Corrected | dossier → web | Approved by COREMA Región Metropolitana, RCA 29/2004 (dated 10-02-2004). Old: 'approved by the executive director of CONAMA… signatory not identified'. New: 'approved in RCA 29/2004 by the Metropolitan Region's environment commission (COREMA), part of the CONAMA system at the time; who signed it was not checked'. https://snifa.sma.gob.cl/General/Descargar/1107333560 ; https://portal.sma.gob.cl/index.php/sma-sanciona-a-anglo-american-sur-por-incumplimientos-ambientales-graves-y-gravisimos/ ; https://tribunalambiental.cl/tribunal-ambiental-aprobo-clausura-total-y-temporal-de-deposito-de-esteriles-donoso-de-la-mina-los-bronces/ |
| 14 | B5, QA donoso | Acid drainage appeared 2005; dump used until 2009 | Confirmed | dossier+web | https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml |
| 15 | QA sma | CONAMA did the SEA's job in 2004 and 2007 | Corrected | general | Now 'CONAMA and its regional commissions (COREMA)'; 2007 permit was CONAMA Dirección Ejecutiva (REC §1.2). |
| 16 | B6, QA permit2007, tags | Desarrollo Los Bronces approved under RE 3159/2007 of CONAMA's executive directorate | Confirmed | res | REC §1.2: 'Resolución Exenta N° 3159/2007 de la Dirección Ejecutiva de la Comisión Nacional del Medio Ambiente'. https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 17 | B6 | Approval date 26 Nov 2007 | Confirmed | dossier → web | SEA resolution opening review of 'RCA N° 3159, de fecha 26 de noviembre de 2007': https://seia.sea.gob.cl/archivos/2023/11/16/2._Resolucion.pdf ; Fast Check 21 Dec 2026: https://www.fastcheck.cl/2026/12/21/gobierno-de-boric-si-aprobo-proyecto-los-bronces-integrado-en-2023-pero-no-proyecto-los-bronces-2007-que-provoco-el-derrame-en-el-rio-mapocho/ |
| 18 | B6 | Álvaro Sapag head of CONAMA, PPD, under Bachelet; signature not checked | Confirmed | dossier | timeline.md (Wikipedia link). Signature still not checked (flag kept). |
| 19 | B7, XD7, QA fines, tags | Two Donoso fines in 2011 and 2013 (2013 date unverified) | Corrected | dossier → web | Fines confirmed: SEA fined 450 UTM (2011) and 1,000 UTM (2013). https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml. 'Two fines nobody can pin down' → 'Two fines, an unchecked signature…'. |
| 20 | B7, QA fines | Fines imposed by Ignacio Toro, SEA director until Sept 2013 | Unverified | dossier | Toro left SEA 30 Sep 2013 (DF, 6 Sep 2013). No source names him as signatory; Donoso is a Metropolitan Region project, so a regional SEA director may have signed. Kept flagged. |
| 21 | B7, XD7, QA codelco2012 | Aug 2012 Codelco took a stake in Anglo American Sur | Confirmed | dossier+web | Agreed 23 Aug 2012 to buy 24.5% (US$1.7bn; with Mitsui 29.5%): https://www.reuters.com/article/business/codelco-to-pay-under-18-billion-for-anglo-stake-sources-idUSBRE87M042/. Text made precise: 'agreed to buy 24.5%'. |
| 22 | B7, QA codelco2012 | Gerardo Jofré, Codelco chair, made chair by Piñera; no party found | Confirmed | dossier+web | https://www.cooperativa.cl/noticias/pais/gobierno/gerardo-jofre-es-el-nuevo-presidente-del-directorio-de-codelco/2010-05-11/181131.html (11 May 2010) |
| 23 | B7, QA pinera | Piñera suspended his RN membership while in office | Corrected | dossier → web | He resigned from RN on 28 Jan 2010, as president-elect. https://www.latercera.com/politica/noticia/a-proposito-de-jeannette-jara-que-hicieron-con-su-militancia-los-presidentes-electos-desde-el-regreso-a-la-democracia/ |
| 24 | QA pinera (added) | Kast's party membership | Corrected | web | Added: Kast resigned from the Republican Party on 11 Mar 2026 before taking office; still tagged Republican per the user's rule. https://www.latercera.com/politica/noticia/kast-cumple-compromiso-y-renuncia-al-partido-republicano-previo-a-su-asuncion/ |
| 25 | B8, XD8, QA closure2015, tags | 4 May 2015 SMA fined the company and ordered Donoso closed | Corrected | dossier → web | Res. Ex. SMA 363 of 4 May 2015 (F-054-2014): fine 6,554 UTA and TEMPORARY total closure of the dump until a permanent acid-drainage fix is in place. Old 'ordered the Donoso dump closed' → 'ordered… temporarily closed until a permanent fix… is in place'. https://snifa.sma.gob.cl/General/Descargar/1107333560 ; https://portal.sma.gob.cl/index.php/sma-sanciona-a-anglo-american-sur-por-incumplimientos-ambientales-graves-y-gravisimos/ ; https://tribunalambiental.cl/tribunal-ambiental-aprobo-clausura-total-y-temporal-de-deposito-de-esteriles-donoso-de-la-mina-los-bronces/ |
| 26 | B8, XD8, QA postponed, tags | 17 Jul 2015 one-year deadline postponed until all permits exist; reason not recorded | Corrected | dossier → web | Res. Ex. 586/2015 accepted the company's reposición: the year runs only once all permits are obtained; company argued the deadline was impossible. QA 'no detailed reason' replaced. https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml ; https://tribunalambiental.cl/tribunal-ambiental-aprobo-clausura-total-y-temporal-de-deposito-de-esteriles-donoso-de-la-mina-los-bronces/ |
| 27 | B8, QA closure2015 | SMA headed by Cristián Franz, appointed by Bachelet | Confirmed | dossier+web | https://portal.sma.gob.cl/index.php/presidenta-de-la-republica-confirma-en-el-cargo-al-superintendente-del-medio-ambiente-sr-cristian-franz-despues-de-riguroso-proceso-de-seleccion-realizado-por-el-sistema-de-alta-direccion-publica/ (signature on Res. 363/586 not checked) |
| 28 | B8, QA closure2015 | Franz: no confirmed party; reported close to the Socialist Party | Confirmed | dossier | La Tercera via timeline.md; attributed as reporting |
| 29 | B8, QA court2015 | Sept 2015 Second Environmental Court confirmed the closure | Confirmed | dossier+web | Court approved the sanction in consultation (C-5-2015), posted 15 Sep 2015: https://tribunalambiental.cl/tribunal-ambiental-aprobo-clausura-total-y-temporal-de-deposito-de-esteriles-donoso-de-la-mina-los-bronces/ |
| 30 | B9, QA heldback | July 2019 company held back its finished Donoso fix study | Confirmed | dossier → web | Company letter to SMA, 4 July 2019: 'El EIA Solución definitiva se encuentra terminado', filing deferred. https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml. Source label updated. |
| 31 | B9, QA filed2019 | EIA for Los Bronces Integrado filed 19 Jul 2019 | Confirmed | res | REC §2.1 https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 32 | B9, QA fixstudy, B17 | Donoso fix study filed 8 Oct 2024 | Confirmed | dossier+web | https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml (Reporte Minero gives the file opening as 15 Oct 2024: https://www.reporteminero.cl/noticia/noticias/2026/11/sea-aprueba-obras-hidricas-donoso-norte-anglo-american-90-millones ; https://electromineria.cl/anglo-american-aprobacion-ambiental-proyecto-donoso-norte/) |
| 33 | B10, QA integrado | Presented as 'adecuación y optimización' of the mine plan (REC §1.1) | Confirmed | res | https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 34 | B10 | Citizen participation opened 5 Aug 2019, a second round later | Confirmed | res | RCA p. PAC section: 'se inició el día 5 de agosto de 2019'; a new PAC was opened later (RCA line ~22068). https://firma.sea.gob.cl/publicaciones/a2/56/2155784408 |
| 35 | B10, tag dust | Adenda, complementary Adenda and extraordinary Adenda on the area of influence | Confirmed | res | https://firma.sea.gob.cl/publicaciones/a2/56/2155784408 |
| 36 | B10, QA ice, tag report | ICE of 22 Apr 2022 recommended rejection | Confirmed | res | RCA vistos 3° and considerando 2° https://firma.sea.gob.cl/publicaciones/a2/56/2155784408 |
| 37 | QA topics | Review also covered glaciers, water, Yerba Loca etc.; REC treats each | Confirmed | res | REC §1.1 (Santuario Yerba Loca), §15.4.3–15.4.6 https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 38 | B11, QA rejected, tags | 2 May 2022 RCA 20229900122 rated the project unfavourably on Considerando 6.1 (area of influence for air quality, health risk not ruled out) | Confirmed | res | RCA Resuelvo 1° https://firma.sea.gob.cl/publicaciones/a2/56/2155784408 |
| 39 | B11, QA duran | Signed by Valentina Durán, SEA executive director | Confirmed | res | Digital signature 02/05/2022 https://firma.sea.gob.cl/publicaciones/a2/56/2155784408 |
| 40 | B11, QA duran, tag stamp | Durán appointed directly by Boric (no competition); no party found | Confirmed | dossier+web | https://www.sea.gob.cl/noticias/directora-valentina-duran-realiza-balance-de-gestion-en-entrevista-con-diario-la-segunda ('balas de plata'); appointed by DS 40 of 6 Apr 2022 (REC visto 6) |
| 41 | B11 | Boric's party in 2022: Convergencia Social, left | Confirmed | general | https://www.emol.com/noticias/Nacional/2023/03/10/1088915/oficialismo-equilibrio-fuerzas-politicas-partidos.html |
| 42 | QA recmod, B15 | 2023 ruling adds Considerandos 16–25 and replaces the operative part | Confirmed | res | REC Resuelve 3.1–3.3 https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 43 | B12, QA appeals, tag queue | Company appealed 13 Jun 2022; residents' groups too | Confirmed | res | REC visto 1.1–1.8 https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 44 | B12, QA nine | REC §3.1 counts nine appeals but lists eight numbered entries | Confirmed | res | REC §3.1 ('9 recursos') vs vistos 1.1–1.8. Note: Cristóbal Del Río appears in both 1.2 and 1.6. Flag kept. |
| 45 | B12, QA article | Article (Aug 2026) names councillors, Modatima, Greenpeace; not in the REC list | Confirmed | res+dossier | los_bronces_dossier/sources/glaciares_article_2026-08-11.pdf (Fundación Glaciares Chilenos, 11 Aug 2026). Added context: regional councillors filed one of the later invalidation requests (Acuerdo 5/2025 visto 1), which may explain the wording. |
| 46 | QA appeals | Company appeal upheld, the others rejected | Confirmed | res | REC Resuelve 1–2 |
| 47 | B13, QA offset, tags | 30 Jan 2023 offer: offset raised from 120% to 150% | Confirmed | res | REC §3.3, note 41 (120% PPDA), measure 1,184 t over first seven years https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 48 | B13, QA receptors | 53 receptors accepted as affected population | Confirmed | res | REC §5 https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 49 | B13 | Road, bus, heater (≥89 homes on G-21), monitoring measures; La Ermita truck stop removed; trips 136→74 | Confirmed | res | REC §5 measures (i)–(viii), table 'Buses 136 → 74' https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 50 | B14, QA committee, tags | 17 Apr 2023 Committee of Ministers voted unanimously to approve | Confirmed | res+web | Session date in REC visto 3; unanimity is not stated in the REC text but reported by La Tercera/Reporte Minero (17 Apr 2023): https://www.latercera.com/pulso/noticia/comite-de-ministros-aprobo-de-manera-unanime-proyecto-minero-los-bronces-integrado-pero-con-condiciones/QSYRBJHPNVAZLI77QM3JNBKOTY/ |
| 51 | B14, QA committee | Members: Rojas (chair), Pardow, Petersen, Hernando, Valenzuela, Aguilera | Confirmed | res | REC visto 3 |
| 52 | B14, XD14, QA committee, tags | Petersen = 'deputy Economy Minister'; 'Six ministers' | Corrected | res | REC: 'Javiera Petersen Muga, Ministra de Economía, Fomento y Turismo (S)' – the undersecretary sitting as acting minister. Now 'acting Economy Minister'; 'Six ministers' → 'Six members'. Why Grau did not sit is not stated in the REC (not claimed). |
| 53 | B14, QA parties | Parties: Rojas ind., Aguilera ind., Pardow CS, Petersen PC, Hernando PR, Valenzuela FRVS | Confirmed | dossier+web | https://www.emol.com/noticias/Nacional/2023/03/10/1088915/oficialismo-equilibrio-fuerzas-politicas-partidos.html |
| 54 | B14 | Rojas: Boric campaign (environment) spokesperson | Confirmed | dossier+web | https://www.df.cl/df-lab/cambio-climatico/maisa-rojas-se-suma-como-vocera-medioambiental-de-la-campana-de-boric |
| 55 | B14, QA leftright | All six appointed by Boric | Confirmed | general | All were Boric's ministers/undersecretary in 2023 (https://www.emol.com/noticias/Nacional/2023/03/10/1088915/oficialismo-equilibrio-fuerzas-politicas-partidos.html) |
| 56 | B14, QA whyapproved | Committee found significant impact on health risk; package judged sufficient | Confirmed | res | REC §5 (Tables 3–5 and conclusion) https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 57 | B15, QA conditions, tags | 8 Nov 2023 Res. Exenta 202399101873 signed by Durán as committee secretary | Confirmed | res | Digital signature 08-11-2023; signature block 'Secretaria del Comité de Ministros' https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf; number confirmed in Acuerdo 5/2025 visto 1 |
| 58 | B15, QA conditions | Conditions §15.4.1–15.4.6; glaciers §15.4.4; water §15.4.5 | Confirmed | res | https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf |
| 59 | Sources drawer | REC 226 pp.; RCA 377 pp. | Confirmed | res | pdfinfo: 226 and 377 pages (REC footer numbers 225) |
| 60 | B16, XD16, QA invalidation, tags | January 2024: opponents filed invalidation requests and court challenges | Corrected | res+web | Four requests dated 21 Dec 2023, 10 Jan, 16 Jan and 17 Jan 2024 (Acuerdo 5/2025 vistos 1–4: https://seia.sea.gob.cl/archivos/2025/12/01/acuerdo.pdf). R-436-2023 bears a 2023 number; its admission notice was posted 19 Jan 2024: https://tribunalambiental.cl/r-436-2023-ad/ (posted 19 Jan 2024; https://tribunalambiental.cl/wp-json/wp/v2/posts/22490). Text now 'Between 21 December 2023 and 17 January 2024… admitted in January 2024'; labels 'Dec 2023 – Jan 2024'. |
| 61 | B16, QA courtcase | R-436-2023 with R-589-2026 and R-590-2026 joined | Confirmed | web | https://tribunalambiental.cl/r-436-2023-ac-r-589-590-2026-suspendida/ (WordPress API: https://tribunalambiental.cl/wp-json/wp/v2/posts/30267 — created 2026-08-04 with slug ending -agenda, modified 2026-09-16) |
| 62 | B16, B25 | No judgment as of 30 Dec 2026 | Confirmed | web | No later notice on the court site; searches for R-436-2023 and Los Bronces Integrado rulings found none (case system causas.tribunalambiental.cl returns 403). Status: open. |
| 63 | (dossier, not in page) | Who filed R-589-2026 and R-590-2026 | Unverified | dossier | Chile Ambiental says invalidation requesters went to court in Jan 2026; not confirmed. |
| 64 | B17, QA charges2024, tags | 20 Dec 2024 SMA (Plumer) filed four charges over Donoso and other issues (D-305-2024) | Confirmed | dossier+web | One gravísimo (no permanent Donoso fix, reincidence), two grave, one leve: https://eldesconcierto.cl/medio-ambiente/las-otras-causas-ambientales-que-complican-anglo-american-medio-crisis-los-bronces-n5464890 ; period from 2016: https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml |
| 65 | B17, QA plumer | Plumer appointed by Boric (ADP), took office 3 Jan 2023 | Confirmed | dossier+web | https://www.df.cl/empresas/medio-ambiente/se-activan-los-cambios-en-medio-ambiente-gobierno-pide-la-renuncia-de ; https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/04/44590/01/2894824.pdf |
| 66 | B17, QA compliance | Compliance plan filed 15 Jan 2025 | Confirmed | dossier+web | https://eldesconcierto.cl/medio-ambiente/las-otras-causas-ambientales-que-complican-anglo-american-medio-crisis-los-bronces-n5464890 |
| 67 | B18, QA works | Expansion works began April 2025 | Confirmed | dossier → web | Announced 4 Apr 2025: https://www.maray.cl/pais/04/04/2025/anglo-american-inicia-obras-del-proyecto-los-bronces-integrado/ (also S1). Label updated. |
| 68 | B18, QA april2025, tag five | 14 Apr 2025 committee unanimously rejected four invalidation requests; present Rojas (chair), Williams, Grau, Pardow, Aguilera; Agriculture not listed | Confirmed | res(web doc) | Acta Sesión Ordinaria N° 3/2025 https://www.sea.gob.cl/sites/default/files/imce/archivos/2025/04/30/Acta%20CM%203.25_VF_FirmadaDE-MMA.pdf (line 424: 'acordaron unánimemente rechazar') |
| 69 | B18, QA invalidation | Resolution giving effect signed 28 Nov 2025 | Confirmed | res(web doc) | Res. 2025991011052, signed 28-11-2025 https://seia.sea.gob.cl/archivos/2025/12/01/Res_mas_correo_de_notificaciones.pdf; Acuerdo N° 5/2025 https://seia.sea.gob.cl/archivos/2025/12/01/acuerdo.pdf |
| 70 | B19, QA codelco, tag bridge | 16 Sep 2025 joint mine plan signed; chair Máximo Pacheco (PS), appointed by Boric | Confirmed | dossier+web | https://www.codelco.com/prensa/2025/codelco-y-anglo-american-firman-acuerdo-definitivo-para-implementar-plan |
| 71 | B19, QA codelco | 24 Jun 2026 deal closed; chair Bernardo Fontaine (independent, right-leaning), appointed by Kast | Confirmed | dossier+web | https://www.codelco.com/prensa/2026/anglo-american-y-codelco-completan-acuerdo-andina-los-bronces ; https://www.codelco.com/prensa/2026/bernardo-fontaine-asume-como-presidente-del-directorio-de-codelco |
| 72 | B19, QA tapia | Committee chaired by deputy Cristián Tapia (ind.-PPD) demanded answers | Confirmed | dossier+web | https://www.diariohuarpe.com/nota/diputados-chilenos-citan-a-codelco-y-anglo-american-por-el-derrame-20261229174700 |
| 73 | B19, B25, QA tapia | Mining Minister Daniel Mas (independent, Kast appointee) reviewing the deal | Confirmed | dossier+web | https://www.redimin.cl/ministro-de-mineria-plantea-revisar-el-acuerdo-ya-cerrado-entre-codelco-y-anglo-american ; https://www.biobiochile.cl/noticias/economia/actualidad-economica/2026/12/18/kast-ordena-a-daniel-mas-que-enfrente-la-produccion-de-cobre-mas-baja-en-dos-decadas.shtml (Mas has been Mining Minister only since 18 Dec 2026; the page never called him Economy minister) |
| 74 | B20, QA plumer, tag chairs | March 2026 Kast government asked Plumer to resign | Confirmed | dossier+web | Letter of 13 Mar 2026; DS 23 of 16 Mar 2026: https://www.df.cl/empresas/medio-ambiente/se-activan-los-cambios-en-medio-ambiente-gobierno-pide-la-renuncia-de ; https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/04/44590/01/2894824.pdf |
| 75 | B20, QA ibarra | Ibarra: no party found, appointed by Kast | Confirmed | dossier+web | Appointed via ADP, took office 1 Sep 2026: https://portal.sma.gob.cl/index.php/presidente-de-la-republica-nombra-a-emanuel-ibarra-soto-como-nuevo-superintendente-del-medio-ambiente/. Start date added. |
| 76 | B20, XD20, QA compliance, tags | 5 Nov 2026 compliance plan 'sent back' | Corrected | dossier → web | Res. of 5 Nov 2026 ordered corrections (~90 observations, 20 working days); revised plan filed in December, under review. https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml |
| 77 | B20, QA fix2028, tag fixplan | 20 Nov 2026 SEA under Arturo Farías approved the Donoso fix, due to operate May 2028 | Confirmed | dossier+web | Executive directorate RCA of 20 Nov 2026, US$90m, operation from May 2028: https://www.reporteminero.cl/noticia/noticias/2026/11/sea-aprueba-obras-hidricas-donoso-norte-anglo-american-90-millones ; https://electromineria.cl/anglo-american-aprobacion-ambiental-proyecto-donoso-norte/ ; Farías appointed Apr 2026: https://www.sea.gob.cl/noticias/ministra-toledo-ratifica-al-nuevo-director-ejecutivo-del-servicio-de-evaluacion-ambiental. Signature not seen (flag kept). |
| 78 | B20 bullets | Ibarra and Farías appointed by Kast | Confirmed | web | https://portal.sma.gob.cl/index.php/presidente-de-la-republica-nombra-a-emanuel-ibarra-soto-como-nuevo-superintendente-del-medio-ambiente/ ; https://www.sea.gob.cl/noticias/ministra-toledo-ratifica-al-nuevo-director-ejecutivo-del-servicio-de-evaluacion-ambiental |
| 79 | B21, XD21, QA hearing, tags | 13 Aug 2026 hearing suspended on 4 Aug | Corrected | dossier → web | Suspension confirmed; the court page was created 4 Aug 2026 as an agenda notice (slug '-agenda') and last edited 16 Sep 2026, so the date of the suspension itself is unconfirmed. LMN (Aug 2026): court a judge short. https://tribunalambiental.cl/r-436-2023-ac-r-589-590-2026-suspendida/ (WordPress API: https://tribunalambiental.cl/wp-json/wp/v2/posts/30267 — created 2026-08-04 with slug ending -agenda, modified 2026-09-16) ; https://londonminingnetwork.org/2026/08/anglo-americans-los-bronces-under-scrutiny-by-chiles-environmental-justice-system/ |
| 80 | B21, QA hearing | No new hearing date | Confirmed | web | None found on the court site or in the press |
| 81 | B21, XD21, QA suspend, tags | 11 Dec 2026 partial-suspension request; company opposed 17 Dec saying spills unrelated | Unverified | dossier | Only the Chile Ambiental X thread (first post confirms a partial-suspension request, dates not retrievable): https://x.com/ChileAmbiental/status/2134660178725482656. Text now attributes it to that thread and says no ruling found. |
| 82 | B21, QA linked | No source links the spills to the expansion | Confirmed | web | No source found; the company told the court they are unrelated (attributed). |
| 83 | B22, QA spills, tag river | 25 Nov 2026 discharges toward the Mapocho began | Confirmed | web | Overflow after a power failure reached the estero San Francisco, a Mapocho tributary: https://tribunalambiental.cl/por-10-dias-corridos-tribunal-autorizo-paralizacion-de-faenas-de-los-bronces/ ; https://portal.sma.gob.cl/index.php/sma-formula-cargos-a-anglo-american-los-bronces-por-descargas-al-estero-san-francisco-que-habrian-causado-dano-ambiental-y-por-el-reporte-tardio-e-incompleto-de-la-contingencia/. QA now names the San Francisco stream. |
| 84 | B22, QA charges2026, tags | 17 Dec 2026 SMA (Ibarra) filed three charges; no compliance plan allowed | Confirmed | web | D-310-2026: one gravísimo, one grave, one leve; PdC barred because the company filed one in D-305-2024 under three years earlier (art. 42 LOSMA). https://portal.sma.gob.cl/index.php/sma-formula-cargos-a-anglo-american-los-bronces-por-descargas-al-estero-san-francisco-que-habrian-causado-dano-ambiental-y-por-el-reporte-tardio-e-incompleto-de-la-contingencia/ ; https://www.reporteminero.cl/noticia/noticias/2026/12/sma-formula-cargos-los-bronces-arriesga-13-8-millones. Reason and case number added to QA. |
| 85 | B22, QA shutdown, tags | 19 Dec SMA halted the mine with court authorisation; renewed to 15 Jan 2027 | Confirmed | web | 10-day authorisation in S-87-2026 (https://tribunalambiental.cl/por-10-dias-corridos-tribunal-autorizo-paralizacion-de-faenas-de-los-bronces/); renewal for 29 Dec–15 Jan 2027 (https://tribunalambiental.cl/tribunal-renovo-hasta-el-15-de-enero-de-2027-la-paralizacion-de-los-bronces/). No SMA halt on 2 Dec (urgent measures only: https://www.reporteminero.cl/noticia/noticias/2026/12/sma-ordena-medidas-anglo-american-descargas-los-bronces). |
| 86 | B22, QA sernageomin, tag padlocks | 23 Dec Sernageomin closed the mine | Confirmed | web | Provisional closure of the productive function: https://www.sernageomin.cl/sernageomin-dispone-clausura-temporal-de-la-funcion-productiva-de-los-bronces-tras-incumplimientos-de-anglo-american/ ; https://www.cooperativa.cl/noticias/pais/medioambiente/contaminacion/pese-a-estar-clausurada-los-bronces-reconocio-otro-derrame-en-el/2026-12-28/185139.html. QA wording made precise. |
| 87 | QA spills (added) | Seepage after the halt; 29 Dec government says it stopped | Confirmed | web | https://www.cooperativa.cl/noticias/pais/medioambiente/contaminacion/pese-a-estar-clausurada-los-bronces-reconocio-otro-derrame-en-el/2026-12-28/185139.html ; https://www.emol.com/noticias/Economia/2026/12/29/1221284/ministro-mas-fin-filtraciones-bronces.html |
| 88 | B23, QA criminal, tag investigation | 22 Dec 2026 regional prosecutor Lorena Parra took charge | Confirmed | dossier+web | Fiscal Regional Metropolitana Oriente; took over from Manuel Zará, who stays on the team: https://www.ex-ante.cl/nacional/los-bronces-lorena-parra-nueva-fiscal-caso/ |
| 89 | B23, QA criminal | Parra: career prosecutor, no party found | Confirmed | dossier | No party found in searches |
| 90 | B23, XD23, QA wanblad | Wanblad gave a statement as a suspect (implied 22 Dec) | Corrected | dossier → web | Statement as imputado on 23 Dec 2026 (date added): https://www.emol.com/noticias/Nacional/2026/12/23/1220784/ceo-anglo-american-derrame-bronces.html |
| 91 | B23, QA cde | CDE environmental-damage lawsuit pending at the Second Environmental Court | Confirmed | dossier+web | Filed 21 Dec 2026, D-100-2026, admissibility stage; precautionary measures 24 Dec; CDE also filed a criminal complaint against two managers. https://www.cde.cl/ofensiva-judicial-del-cde-contra-anglo-american/ ; https://www.cde.cl/cde-presenta-querella-criminal-contra-gerentes-de-anglo-american-sur-por-el-delito-de-afectacion-grave-del-medio-ambiente/ ; https://tribunalambiental.cl/tribunal-realizo-visita-inspectiva-a-los-bronces-para-resolver-solicitud-de-medidas-cautelares-del-cde/ ; https://tribunalambiental.cl/tribunal-decreta-de-oficio-medidas-cautelares-tras-vertimientos-de-minera-los-bronces/. Details added. |
| 92 | B23, QA vote, tag chamber | Lower house voted 64–44 asking for Ibarra's removal; Kast decides | Confirmed | dossier+web | 22 Dec 2026, 11 abstentions, non-binding Resolución 320: https://publilegales.cl/2026/12/23/camara-exige-hacer-efectivas-las-responsabilidades-por-derrame-de-los-bronces/ ; https://www.elciudadano.com/actualidad/actuo-a-tiempo-la-sma-ante-la-catastrofe-de-los-bronces-los-cuestionamientos-al-superintendente-ibarra-ex-lobista-de-empresas-infractoras/12/27/. Details added. |
| 93 | QA ibarra | Press reports Ibarra lobbied for companies (Collahuasi) | Confirmed | dossier+web | CIPER, 15 Oct 2026: https://www.ciperchile.cl/2026/10/15/actual-superintendente-de-medio-ambiente-represento-a-seis-empresas-infractoras-de-normas-ambientales-por-faltas-gravisimas/ (attributed; Anglo owns 44% of Collahuasi per El Ciudadano) |
| 94 | B24, XD24, QA pattern | Which government did what; 'disputed fines' under Piñera | Corrected | derived | Fines now confirmed, so 'disputed fines' → 'SEA's Donoso fines'. Rest of the summary matches the rows above. |
| 95 | B25, QA open | Eight open matters + the court case; next date 15 Jan 2027 | Confirmed | web | Matches rows above: https://tribunalambiental.cl/tribunal-renovo-hasta-el-15-de-enero-de-2027-la-paralizacion-de-los-bronces/ |
| 96 | QA boricparty, B26 | Convergencia Social merged into Frente Amplio in 2024 | Confirmed | general → web | Servel approved the single party, 13 May 2024: https://www.cnnchile.com/pais/servel-aprueba-fusion-frente-amplio-partido-unico_20240513/ |
| 97 | B26, XD26, Sources drawer | 'Many older and 2026 events… were not re-checked'; unverified list | Corrected | — | Updated to say they were re-checked online on 30 Dec 2026, and the flagged/unverified lists now match this report. Drawer gained links for RCA, REC, Acuerdo 5/2025, BioBio, court notices, Sernageomin, CDE and Emol. |
| 98 | Sources drawer | MIN link (sea.gob.cl acta) and Cooperativa link resolve | Confirmed | web | HTTP 200 on 30 Dec 2026 |
| 99 | B2 / B6 / B20 bullets | Signatures not checked for 2004, 2007 and the 2026 Donoso fix | Unverified | dossier | Signatures not seen; flag kept and 2004 added. |

## Every text change (old → new)
1. OLD: `On 10 February 2004 the Donoso waste dump was approved by the executive director of CONAMA, the environment commission at the time; the signatory has not been identified.`
   NEW: `On 10 February 2004 the Donoso waste dump was approved in RCA 29/2004 by the Metropolitan Region's environment commission (COREMA), part of the CONAMA system at the time; who signed it was not checked.`
2. OLD: `Approver: CONAMA executive director, an office appointed by Lagos`
   NEW: `Approver: COREMA of the Metropolitan Region, under Lagos`
3. OLD: `The Donoso waste dump is approved by the executive director of CONAMA, the environment commission of the time. We could not identify who actually signed.`
   NEW: `The Donoso waste dump is approved by the regional environment commission for the Santiago area, COREMA, part of the CONAMA system of the time. Who actually signed has not been checked.`
4. OLD: `The executive director of CONAMA, the environment commission at the time, an office appointed by Lagos. The actual signatory has not been identified.`
   NEW: `The Metropolitan Region's environment commission (COREMA), in RCA 29/2004, under the Lagos government. The individual signatory has not been checked.`
5. OLD: `CONAMA did that job in 2004 and 2007.`
   NEW: `CONAMA and its regional commissions (COREMA) did that job in 2004 and 2007.`
6. OLD: `Signatory not identified (CONAMA executive director)`
   NEW: `Signatory not checked (COREMA, Metropolitan Region)`
7. OLD: `"Signatory not identified","CONAMA executive director"`
   NEW: `"Signatory not checked","COREMA, Metropolitan Region"`
8. OLD: `Two fines nobody can pin down, and Codelco walks in`
   NEW: `Two fines, an unchecked signature, and Codelco walks in`
9. OLD: `Two fines over Donoso are recorded for 2011 and 2013, listed under Ignacio Toro, SEA director until September 2013. That attribution and the 2013 date are unverified.`
   NEW: `The SEA, which then policed environmental permits, fined the company twice over Donoso: 450 UTM in 2011 and 1,000 UTM in 2013. Your files list the fines under Ignacio Toro, SEA director until September 2013; who signed them is unverified.`
10. OLD: `In August 2012 Codelco took a stake in Anglo American Sur; its chair`
   NEW: `In August 2012 Codelco agreed to buy 24.5% of Anglo American Sur; its chair`
11. OLD: `"Fines: check label 'unverified'"`
   NEW: `"Fines confirmed; signatory: check label 'unverified'"`
12. OLD: `Piñera suspended his RN membership while in office`
   NEW: `Piñera resigned from RN in January 2010, as president-elect`
13. OLD: `The tables still mark his governments RN, centre-right.`
   NEW: `The tables still mark his governments RN, centre-right. Kast likewise left the Republican Party on taking office in March 2026, and is still tagged Republican.`
14. OLD: `Two fines over Donoso, in 2011 and 2013, are listed under Ignacio Toro, then director of the SEA. Careful: that attribution needs a primary source, and the 2013 date is not confirmed.`
   NEW: `Two fines over Donoso, in 2011 and 2013, were imposed by the SEA, which then policed permits: 450 and 1,000 monthly tax units. Your files list them under Ignacio Toro, then director of the SEA. Careful: who signed them still needs a primary source.`
15. OLD: `Two fines over Donoso are listed for 2011 and 2013 under Ignacio Toro, SEA director until September 2013. Both the attribution and the 2013 date are unverified and need a primary source.`
   NEW: `The SEA fined the company twice over Donoso: 450 UTM in 2011 and 1,000 UTM in 2013 (BioBio, 23 Dec 2026). Your files list the fines under Ignacio Toro, SEA director until September 2013; that attribution is unverified and needs a primary source.`
16. OLD: `2011 and 2013: two fines (Over Donoso · listed under Ignacio Toro, SEA) | Unverified (Attribution and 2013 date need a primary source)`
   NEW: `2011 and 2013: two SEA fines (Over Donoso · 450 and 1,000 UTM) | Signatory unverified (Listed under Ignacio Toro, SEA director)`
17. OLD: `"2011 and 2013: two fines","Over Donoso · listed under Ignacio Toro, SEA","c",0.3)+TG(800,650,514,"Unverified","Attribution and 2013 date need a primary source"`
   NEW: `"2011 and 2013: two SEA fines","Over Donoso · 450 and 1,000 UTM","c",0.3)+TG(800,650,514,"Signatory unverified","Listed under Ignacio Toro, SEA director"`
18. OLD: `In August 2012 Codelco took a stake in Anglo American Sur. Its chair, Gerardo Jofré`
   NEW: `In August 2012 Codelco agreed to buy 24.5% of Anglo American Sur. Its chair, Gerardo Jofré`
19. OLD: `fined the company and ordered the Donoso dump closed. On 17 July 2015 the one-year deadline for a fix was postponed until all permits exist.`
   NEW: `fined the company and ordered the Donoso dump temporarily closed until a permanent fix for its acid drainage is in place. On 17 July 2015, on the company's appeal, the one-year deadline for that fix was set to run only once all permits exist.`
20. OLD: `The regulator, the SMA, fines the company and orders the Donoso dump closed.`
   NEW: `The regulator, the SMA, fines the company and orders the Donoso dump temporarily closed until a permanent fix is in place.`
21. OLD: `the same office postpones the one-year deadline for a fix until all the permits exist.`
   NEW: `on the company's appeal, the same office decides that the one-year deadline for a fix will only start once all the permits exist.`
22. OLD: `fined the company and ordered the Donoso dump closed. Franz has no confirmed party`
   NEW: `fined the company and ordered the Donoso dump temporarily closed until a permanent fix is in place. Franz has no confirmed party`
23. OLD: `On 17 July 2015 the one-year deadline for a fix was postponed until all permits exist. The files record the postponement, not a detailed reason.`
   NEW: `On 17 July 2015 the SMA (Res. Ex. 586/2015) accepted the company's appeal that the one-year deadline for a fix should run only once all permits were obtained. The company argued the original deadline was impossible to meet (BioBio, 23 Dec 2026).`
24. OLD: `SMA fines and orders the Donoso dump closed`
   NEW: `SMA fines and temporarily closes the Donoso dump`
25. OLD: `"cue": "The SMA fines the company and orders the Donoso dump closed"`
   NEW: `"cue": "The SMA fines the company and orders the Donoso dump temporarily closed"`
26. OLD: `In July 2019 the company held back its finished study for the Donoso fix (as described in your timeline image).`
   NEW: `In July 2019 the company held back its finished study for the Donoso fix (its letter to the SMA of 4 July 2019, reported by BioBio).`
27. OLD: `According to your timeline image, in July 2019 the company held back its finished study for the Donoso fix.`
   NEW: `In a letter to the SMA on 4 July 2019 the company said its study for the Donoso fix was finished but would be filed later (BioBio, 23 Dec 2026).`
28. OLD: `"Donoso fix study: held back (from your files)"`
   NEW: `"Donoso fix study: held back (confirmed by BioBio)"`
29. OLD: `Six ministers, one unanimous yes`
   NEW: `Six members, one unanimous yes`
30. OLD: `Javiera Petersen, deputy Economy Minister: Communist Party`
   NEW: `Javiera Petersen, acting Economy Minister: Communist Party`
31. OLD: `Javiera Petersen, deputy Economy minister;`
   NEW: `Javiera Petersen, the deputy minister sitting as acting Economy minister;`
32. OLD: `Javiera Petersen (deputy)`
   NEW: `Javiera Petersen (acting Economy Minister)`
33. OLD: `Six ministers, all appointed by Boric (Four parties, two independents)`
   NEW: `Six members, all appointed by Boric (Four parties, two independents)`
34. OLD: `"Six ministers, all appointed by Boric"`
   NEW: `"Six members, all appointed by Boric"`
35. OLD: `A committee of six ministers, all appointed by Boric`
   NEW: `A committee of six members, all appointed by Boric`
36. OLD: `"2024 court", "Jan 2024 · Court and invalidation"`
   NEW: `"2024 court", "Dec 2023 – Jan 2024 · Court and invalidation"`
37. OLD: `In January 2024 opponents filed invalidation requests and court challenges. The court case against the approval is R-436-2023`
   NEW: `Between 21 December 2023 and 17 January 2024 opponents filed four invalidation requests with the committee, and they also challenged the approval in court. The court case against the approval is R-436-2023, admitted in January 2024`
38. OLD: `January 2024. Opponents push back on two fronts: requests to invalidate the approval, and a challenge in court.`
   NEW: `December 2023 and January 2024. Opponents push back on two fronts: requests to invalidate the approval, and a challenge in court.`
39. OLD: `"Filed from January 2024. On 14 April 2025`
   NEW: `"Filed between 21 December 2023 and 17 January 2024. On 14 April 2025`
40. OLD: `Jan 2024 (Invalidation requests and court challenges)`
   NEW: `Dec 2023 – Jan 2024 (Invalidation requests and court challenges)`
41. OLD: `"Jan 2024","Invalidation requests and court challenges"`
   NEW: `"Dec 2023 – Jan 2024","Invalidation requests and court challenges"`
42. OLD: `Under the new SMA head, Emanuel Ibarra, the compliance plan was sent back on 5 November 2026.`
   NEW: `Under the new SMA head, Emanuel Ibarra (in office from 1 September 2026), the SMA ordered corrections to the compliance plan on 5 November 2026.`
43. OLD: `The new SMA head, Emanuel Ibarra, sends the company's compliance plan back in November.`
   NEW: `The new SMA head, Emanuel Ibarra, in office since September, orders corrections to the company's compliance plan in November.`
44. OLD: `Filed on 15 January 2025, sent back on 5 November 2026 by SMA head Emanuel Ibarra. The revised plan is under review.`
   NEW: `Filed on 15 January 2025. On 5 November 2026 the SMA, under Emanuel Ibarra, ordered corrections (about 90 observations, according to the company). The company filed a revised plan in December, which is under review.`
45. OLD: `5 Nov 2026 (Compliance plan sent back)`
   NEW: `5 Nov 2026 (Corrections ordered to compliance plan)`
46. OLD: `"5 Nov 2026","Compliance plan sent back"`
   NEW: `"5 Nov 2026","Compliance plan: corrections ordered"`
47. OLD: `He sent the compliance plan back, filed the 2026 spill charges and halted the mine. Press reporting in your files says he lobbied for companies; that claim is not confirmed here and stays attributed.`
   NEW: `Under him the SMA ordered corrections to the compliance plan, filed the 2026 spill charges and, with court authorisation, halted the mine. CIPER reported on 15 October 2026 that before his appointment he lobbied for companies facing SMA cases, including Collahuasi; that is CIPER's reporting and stays attributed.`
48. OLD: `On 4 August 2026 the Second Environmental Court suspended the hearing set for 13 August; no new date has been found. On 11 December 2026 the claimants asked the court to partly suspend the approval. The company opposed on 17 December and told the court the spills have nothing to do with the expansion.`
   NEW: `The Second Environmental Court's hearing set for 13 August 2026 was suspended; the court's notice was first posted on 4 August, so the date of the suspension itself is unconfirmed, and no new date has been found. According to a Chile Ambiental thread, on 11 December 2026 the claimants asked the court to partly suspend the approval, and the company opposed on 17 December, telling the court the spills have nothing to do with the expansion.`
49. OLD: `"Hearing of 13 Aug: suspended on 4 Aug"`
   NEW: `"Hearing of 13 Aug: suspended (date unconfirmed)"`
50. OLD: `A hearing set for 13 August 2026 is suspended on 4 August, with no new date. On 11 December the claimants ask the court to partly suspend the approval. On the seventeenth the company opposes, and tells the court`
   NEW: `A hearing set for 13 August 2026 is suspended, with no new date; the court's notice first went up on 4 August. On 11 December, according to a Chile Ambiental thread, the claimants ask the court to partly suspend the approval. On the seventeenth the company opposes, and tells the court`
51. OLD: `A hearing set for 13 August 2026 was suspended on 4 August. No new date was found.`
   NEW: `A hearing set for 13 August 2026 was suspended; the court's notice was first posted on 4 August, so the exact date of the suspension is unconfirmed. London Mining Network reported the court was a judge short. No new date was found.`
52. OLD: `Yes. On 11 December 2026 the claimants asked the court to partly suspend it. The company opposed on 17 December.`
   NEW: `According to a Chile Ambiental thread, yes: on 11 December 2026 the claimants asked the court to partly suspend it, and the company opposed on 17 December. No ruling has been found.`
53. OLD: `13 Aug 2026 hearing (Suspended on 4 Aug · no new date)`
   NEW: `13 Aug 2026 hearing (Suspended · notice posted 4 Aug · no new date)`
54. OLD: `"13 Aug 2026 hearing","Suspended on 4 Aug · no new date"`
   NEW: `"13 Aug 2026 hearing","Suspended · notice posted 4 Aug"`
55. OLD: `Duncan Wanblad gave a statement as a suspect. The state's legal body`
   NEW: `Duncan Wanblad gave a statement as a suspect on 23 December. The state's legal body`
56. OLD: `the CDE, filed an environmental damage lawsuit, pending at the Second Environmental Court.`
   NEW: `the CDE, filed an environmental damage lawsuit on 21 December (D-100-2026), pending at the Second Environmental Court, and a criminal complaint against two Los Bronces managers.`
57. OLD: `The lower house voted 64 to 44 to ask for Ibarra's removal; whether he stays`
   NEW: `On 22 December the lower house voted 64 to 44, with 11 abstentions, in a non-binding resolution asking for Ibarra's removal; whether he stays`
58. OLD: `CEO Duncan Wanblad gave a statement as a suspect in the criminal investigation.`
   NEW: `CEO Duncan Wanblad gave a statement as a suspect in the criminal investigation on 23 December 2026.`
59. OLD: `The CDE, the state's legal body, filed an environmental damage lawsuit. The Second Environmental Court has yet to decide.`
   NEW: `The CDE, the state's legal body, filed an environmental damage lawsuit on 21 December 2026 (case D-100-2026). On 24 December the Second Environmental Court ordered precautionary measures; the lawsuit itself has yet to be decided. The CDE also filed a criminal complaint against two Los Bronces managers.`
60. OLD: `The lower house voted 64 to 44 to ask for SMA head Emanuel Ibarra's removal. President Kast decides whether Ibarra stays.`
   NEW: `On 22 December 2026 the lower house voted 64 to 44, with 11 abstentions, for a non-binding resolution asking for SMA head Emanuel Ibarra's removal. President Kast decides whether Ibarra stays.`
61. OLD: `On 17 December 2026 the SMA filed three charges over the spills. No compliance plan is allowed for them.`
   NEW: `On 17 December 2026 the SMA filed three charges over the spills (case D-310-2026): one very serious, one serious and one minor. The company cannot offer a compliance plan, because it filed one in the Donoso case less than three years earlier.`
62. OLD: `From 25 November 2026, discharges flowed toward the Mapocho. Charges, a halt and a criminal investigation followed in December.`
   NEW: `From 25 November 2026, discharges flowed into the San Francisco stream, which feeds the Mapocho. Charges, a halt and a criminal investigation followed in December. Seepage continued after the halt; on 29 December the government said it had stopped.`
63. OLD: `Yes. The SMA halted Los Bronces on 19 December 2026 with court authorisation, later renewed to 15 January 2027.`
   NEW: `Yes. The SMA halted Los Bronces on 19 December 2026 with the court's authorisation for 10 days, later renewed to 15 January 2027.`
64. OLD: `The mining regulator closed the mine on 23 December 2026. That comes from a web source, not your files;`
   NEW: `The mining regulator stopped the mine's production on 23 December 2026 as a provisional measure, according to its own statement and press reports; this is not in your files;`
65. OLD: `Under the centre-right (Piñera) came the disputed fines and the Codelco stake.`
   NEW: `Under the centre-right (Piñera) came the SEA's Donoso fines and the Codelco stake.`
66. OLD: `Under the centre-right came the disputed fines and the Codelco stake.`
   NEW: `Under the centre-right came the SEA's Donoso fines and the Codelco stake.`
67. OLD: `Centre-right: disputed fines, Codelco stake.`
   NEW: `Centre-right: SEA fines, Codelco stake.`
68. OLD: `The appellants listed in the 2023 resolution do not include regional councillors, Modatima or Greenpeace. Flagged, not settled.`
   NEW: `The appellants listed in the 2023 resolution do not include regional councillors, Modatima or Greenpeace. Regional councillors did file one of the later invalidation requests, which may explain the article's wording. Flagged, not settled.`
69. OLD: `Expansion events are matched to the 2022 and 2023 resolutions. Many older and 2026 events come from your files and were not re-checked. Flagged: the 2011/2013 fines, appellant counts and names, unchecked signatures for 2007 and the 2026 Donoso fix, the Sernageomin closure (web only), and press claims about Ibarra.`
   NEW: `Expansion events are matched to the 2022 and 2023 resolutions. Older and 2026 events were re-checked online on 30 Dec 2026. Flagged: who signed the 2011/2013 fines, appellant counts and names, unchecked signatures for 2004, 2007 and the 2026 Donoso fix, the date of the hearing's suspension, and press claims about Ibarra.`
70. OLD: `Much of the rest comes from your files, and it is marked that way.`
   NEW: `The rest comes from your files and was re-checked online at the end of December 2026.`
71. OLD: `Others stay flagged: the 2011 and 2013 fines, the appeal counts,`
   NEW: `Others stay flagged: who signed the 2011 and 2013 fines, the appeal counts,`
72. OLD: `"The 2011 and 2013 fines; nine appeals versus eight listed;`
   NEW: `"Who signed the 2011 and 2013 fines; when the August 2026 hearing was suspended; nine appeals versus eight listed;`
73. OLD: `Five present in April 2025, not six. The August 2026 hearing was suspended.`
   NEW: `Five present in April 2025, not six. The August 2026 hearing was suspended. On 30 Dec 2026 a fact-check also corrected the Donoso approver (COREMA), the temporary nature of the 2015 closure, the start of the invalidation requests (21 Dec 2023), Petersen's role and Piñera's RN membership.`
74. OLD: `<p><b>Confirmed online:</b> the 14 Apr 2025 vote (minutes), the 2026 spills, the 17 Dec charges, the 19 Dec halt, and Sernageomin’s 23 Dec closure (web only, not in your files).</p>`
   NEW: `<p><b>Confirmed online:</b> the 14 Apr 2025 vote (minutes), the 2026 spills, the 17 Dec charges, the 19 Dec halt and its renewal to 15 Jan 2027 (court notices), and Sernageomin’s 23 Dec closure (Sernageomin statement; not in your files).</p>`
75. OLD: `<p><b>From your files, not re-checked:</b> most ownership, Donoso, regulator and litigation events, and all party labels.</p>`
   NEW: `<p><b>From your files, re-checked online on 30 Dec 2026:</b> ownership, Donoso, regulator, litigation and spill events, and the party labels (see validation-report.md). Still only from your files: the 11 Dec 2026 partial-suspension request and the 17 Dec opposition (Chile Ambiental thread).</p>`
76. OLD: `<p><b>Unverified:</b> the 2011 and 2013 Donoso fines and their attribution to an SEA director.</p>`
   NEW: `<p><b>Unverified:</b> who signed the 2011 and 2013 Donoso fines (the fines themselves, 450 and 1,000 UTM, are confirmed by BioBio); the date the 13 Aug 2026 hearing was suspended; who filed R-589-2026 and R-590-2026.</p>`
77. OLD: `the August 2026 hearing was suspended on 4 Aug with no new date;`
   NEW: `the August 2026 hearing was suspended with no new date (the court’s notice was first posted on 4 Aug);`
78. OLD: `Sernageomin also closed the mine on 23 Dec.</p>`
   NEW: `Sernageomin also closed the mine on 23 Dec. Fact-check of 30 Dec 2026: Donoso was approved by the Metropolitan Region’s COREMA (RCA 29/2004), not CONAMA’s executive director; the 2015 closure was temporary, pending a permanent fix; the invalidation requests began on 21 Dec 2023; Petersen sat as acting Economy Minister; Piñera resigned from RN in 2010.</p>`
79. OLD: `signatures for 2007 and the 2026 Donoso fix were not checked`
   NEW: `signatures for 2004, 2007 and the 2026 Donoso fix were not checked`
80. OLD: `the claim that Ibarra lobbied for companies is press reporting;`
   NEW: `the claim that Ibarra lobbied for companies is CIPER’s reporting (15 Oct 2026);`
81. OLD: `<li>RCA N° 20229900122, 2 May 2022 (SEA): rejection of Los Bronces Integrado, 377 pp.</li><li>Res. Exenta N° 202399101873, 8 Nov 2023: Committee of Ministers ruling on the appeals, 226 pp.</li>`
   NEW: `<li><a href="https://firma.sea.gob.cl/publicaciones/a2/56/2155784408" target="_blank" rel="noopener">RCA N° 20229900122, 2 May 2022 (SEA): rejection of Los Bronces Integrado, 377 pp.</a></li><li><a href="https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf" target="_blank" rel="noopener">Res. Exenta N° 202399101873, 8 Nov 2023: Committee of Ministers ruling on the appeals, 226 pp.</a></li>`
82. OLD: `<li>S1 · glaciares_article_2026-08-11.pdf`
   NEW: `<li><a href="https://seia.sea.gob.cl/archivos/2025/12/01/acuerdo.pdf" target="_blank" rel="noopener">Acuerdo N° 5/2025 (invalidation requests), executed by Res. 2025991011052 of 28 Nov 2025</a></li><li><a href="https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml" target="_blank" rel="noopener">BioBio investigation on Donoso, 23 Dec 2026</a></li><li><a href="https://tribunalambiental.cl/tribunal-ambiental-aprobo-clausura-total-y-temporal-de-deposito-de-esteriles-donoso-de-la-mina-los-bronces/" target="_blank" rel="noopener">Second Environmental Court · temporary closure of Donoso, Sep 2015</a></li><li><a href="https://tribunalambiental.cl/r-436-2023-ac-r-589-590-2026-suspendida/" target="_blank" rel="noopener">Second Environmental Court · R-436-2023 hearing notice</a></li><li><a href="https://tribunalambiental.cl/tribunal-renovo-hasta-el-15-de-enero-de-2027-la-paralizacion-de-los-bronces/" target="_blank" rel="noopener">Second Environmental Court · halt renewed to 15 Jan 2027</a></li><li><a href="https://www.sernageomin.cl/sernageomin-dispone-clausura-temporal-de-la-funcion-productiva-de-los-bronces-tras-incumplimientos-de-anglo-american/" target="_blank" rel="noopener">Sernageomin · temporary closure, 23 Dec 2026</a></li><li><a href="https://www.cde.cl/ofensiva-judicial-del-cde-contra-anglo-american/" target="_blank" rel="noopener">CDE · lawsuit and criminal complaint, 22 Dec 2026</a></li><li><a href="https://www.emol.com/noticias/Nacional/2023/03/10/1088915/oficialismo-equilibrio-fuerzas-politicas-partidos.html" target="_blank" rel="noopener">Emol · parties of Boric’s ministers, 10 Mar 2023</a></li><li>S1 · glaciares_article_2026-08-11.pdf`
83. OLD: `"Check: from your files (timeline image 1)"`
   NEW: `"Check: confirmed online (BNamericas, 21 Oct 2002)"`
84. OLD: `appointed by Lagos. This comes from your files.`
   NEW: `appointed by Lagos. This comes from your files and is confirmed by BNamericas (21 Oct 2002).`
85. OLD: `"Works begin: April 2025 (from your files)"`
   NEW: `"Works begin: April 2025 (announced 4 Apr 2025)"`
86. OLD: `Yes, according to your files expansion works began in April 2025.`
   NEW: `Yes. Anglo American announced the start of works on 4 April 2025 (Radio Maray, Cooperativa).`
87. OLD: `Anglo American's chief executive, Duncan Wanblad, has given a statement as a suspect.`
   NEW: `Anglo American's chief executive, Duncan Wanblad, gave a statement as a suspect the next day.`

## Sources
- https://firma.sea.gob.cl/publicaciones/a2/56/2155784408
- https://recursos.sea.gob.cl/storage/documents/2023/11/08/182416_058_2156268657_Resuelve_lo_que_Indica.pdf
- https://www.sea.gob.cl/sites/default/files/imce/archivos/2025/04/30/Acta%20CM%203.25_VF_FirmadaDE-MMA.pdf
- https://seia.sea.gob.cl/archivos/2025/12/01/acuerdo.pdf
- https://seia.sea.gob.cl/archivos/2025/12/01/Res_mas_correo_de_notificaciones.pdf
- https://www.biobiochile.cl/especial/bbcl-investiga/noticias/articulos/2026/12/23/ni-las-sanciones-la-apuraron-21-anos-sin-resolver-el-drenaje-acido-de-anglo-american-en-los-bronces.shtml
- https://tribunalambiental.cl/tribunal-ambiental-aprobo-clausura-total-y-temporal-de-deposito-de-esteriles-donoso-de-la-mina-los-bronces/
- https://snifa.sma.gob.cl/General/Descargar/1107333560
- https://portal.sma.gob.cl/index.php/sma-sanciona-a-anglo-american-sur-por-incumplimientos-ambientales-graves-y-gravisimos/
- https://portal.sma.gob.cl/index.php/presidenta-de-la-republica-confirma-en-el-cargo-al-superintendente-del-medio-ambiente-sr-cristian-franz-despues-de-riguroso-proceso-de-seleccion-realizado-por-el-sistema-de-alta-direccion-publica/
- https://tribunalambiental.cl/por-10-dias-corridos-tribunal-autorizo-paralizacion-de-faenas-de-los-bronces/
- https://tribunalambiental.cl/tribunal-realizo-visita-inspectiva-a-los-bronces-para-resolver-solicitud-de-medidas-cautelares-del-cde/
- https://tribunalambiental.cl/tribunal-decreta-de-oficio-medidas-cautelares-tras-vertimientos-de-minera-los-bronces/
- https://tribunalambiental.cl/tribunal-renovo-hasta-el-15-de-enero-de-2027-la-paralizacion-de-los-bronces/
- https://tribunalambiental.cl/r-436-2023-ac-r-589-590-2026-suspendida/ (WordPress API: https://tribunalambiental.cl/wp-json/wp/v2/posts/30267 — created 2026-08-04 with slug ending -agenda, modified 2026-09-16)
- https://tribunalambiental.cl/r-436-2023-ad/ (posted 19 Jan 2024; https://tribunalambiental.cl/wp-json/wp/v2/posts/22490)
- https://londonminingnetwork.org/2026/08/anglo-americans-los-bronces-under-scrutiny-by-chiles-environmental-justice-system/
- https://x.com/ChileAmbiental/status/2134660178725482656
- https://portal.sma.gob.cl/index.php/sma-formula-cargos-a-anglo-american-los-bronces-por-descargas-al-estero-san-francisco-que-habrian-causado-dano-ambiental-y-por-el-reporte-tardio-e-incompleto-de-la-contingencia/
- https://www.reporteminero.cl/noticia/noticias/2026/12/sma-formula-cargos-los-bronces-arriesga-13-8-millones
- https://www.reporteminero.cl/noticia/noticias/2026/12/sma-ordena-medidas-anglo-american-descargas-los-bronces
- https://www.sernageomin.cl/sernageomin-dispone-clausura-temporal-de-la-funcion-productiva-de-los-bronces-tras-incumplimientos-de-anglo-american/
- https://www.cooperativa.cl/noticias/pais/medioambiente/contaminacion/pese-a-estar-clausurada-los-bronces-reconocio-otro-derrame-en-el/2026-12-28/185139.html
- https://www.emol.com/noticias/Economia/2026/12/29/1221284/ministro-mas-fin-filtraciones-bronces.html
- https://www.ex-ante.cl/nacional/los-bronces-lorena-parra-nueva-fiscal-caso/
- https://www.emol.com/noticias/Nacional/2026/12/23/1220784/ceo-anglo-american-derrame-bronces.html
- https://www.cde.cl/ofensiva-judicial-del-cde-contra-anglo-american/
- https://www.cde.cl/cde-presenta-querella-criminal-contra-gerentes-de-anglo-american-sur-por-el-delito-de-afectacion-grave-del-medio-ambiente/
- https://publilegales.cl/2026/12/23/camara-exige-hacer-efectivas-las-responsabilidades-por-derrame-de-los-bronces/
- https://www.elciudadano.com/actualidad/actuo-a-tiempo-la-sma-ante-la-catastrofe-de-los-bronces-los-cuestionamientos-al-superintendente-ibarra-ex-lobista-de-empresas-infractoras/12/27/
- https://portal.sma.gob.cl/index.php/presidente-de-la-republica-nombra-a-emanuel-ibarra-soto-como-nuevo-superintendente-del-medio-ambiente/
- https://www.ciperchile.cl/2026/10/15/actual-superintendente-de-medio-ambiente-represento-a-seis-empresas-infractoras-de-normas-ambientales-por-faltas-gravisimas/
- https://www.df.cl/empresas/medio-ambiente/se-activan-los-cambios-en-medio-ambiente-gobierno-pide-la-renuncia-de
- https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/04/44590/01/2894824.pdf
- https://eldesconcierto.cl/medio-ambiente/las-otras-causas-ambientales-que-complican-anglo-american-medio-crisis-los-bronces-n5464890
- https://www.reporteminero.cl/noticia/noticias/2026/11/sea-aprueba-obras-hidricas-donoso-norte-anglo-american-90-millones
- https://electromineria.cl/anglo-american-aprobacion-ambiental-proyecto-donoso-norte/
- https://www.sea.gob.cl/noticias/ministra-toledo-ratifica-al-nuevo-director-ejecutivo-del-servicio-de-evaluacion-ambiental
- https://www.reuters.com/article/business/codelco-to-pay-under-18-billion-for-anglo-stake-sources-idUSBRE87M042/
- https://www.cooperativa.cl/noticias/pais/gobierno/gerardo-jofre-es-el-nuevo-presidente-del-directorio-de-codelco/2010-05-11/181131.html
- https://www.codelco.com/prensa/2025/codelco-y-anglo-american-firman-acuerdo-definitivo-para-implementar-plan
- https://www.codelco.com/prensa/2026/anglo-american-y-codelco-completan-acuerdo-andina-los-bronces
- https://www.codelco.com/prensa/2026/bernardo-fontaine-asume-como-presidente-del-directorio-de-codelco
- https://www.diariohuarpe.com/nota/diputados-chilenos-citan-a-codelco-y-anglo-american-por-el-derrame-20261229174700
- https://www.redimin.cl/ministro-de-mineria-plantea-revisar-el-acuerdo-ya-cerrado-entre-codelco-y-anglo-american
- https://www.biobiochile.cl/noticias/economia/actualidad-economica/2026/12/18/kast-ordena-a-daniel-mas-que-enfrente-la-produccion-de-cobre-mas-baja-en-dos-decadas.shtml
- https://www.angloamerican.com/media/press-releases/archive/2002/2002-11-13
- https://www.bnamericas.com/en/news/Enami_clears_Disputada_sale
- https://es.wikipedia.org/wiki/Alfonso_Dulanto_Rencoret
- https://www.emol.com/noticias/Nacional/2023/03/10/1088915/oficialismo-equilibrio-fuerzas-politicas-partidos.html
- https://www.latercera.com/politica/noticia/a-proposito-de-jeannette-jara-que-hicieron-con-su-militancia-los-presidentes-electos-desde-el-regreso-a-la-democracia/
- https://www.latercera.com/politica/noticia/kast-cumple-compromiso-y-renuncia-al-partido-republicano-previo-a-su-asuncion/
- https://www.sea.gob.cl/noticias/directora-valentina-duran-realiza-balance-de-gestion-en-entrevista-con-diario-la-segunda
- https://www.maray.cl/pais/04/04/2025/anglo-american-inicia-obras-del-proyecto-los-bronces-integrado/
- https://www.latercera.com/pulso/noticia/comite-de-ministros-aprobo-de-manera-unanime-proyecto-minero-los-bronces-integrado-pero-con-condiciones/QSYRBJHPNVAZLI77QM3JNBKOTY/
- https://www.df.cl/df-lab/cambio-climatico/maisa-rojas-se-suma-como-vocera-medioambiental-de-la-campana-de-boric
- https://www.cnnchile.com/pais/servel-aprueba-fusion-frente-amplio-partido-unico_20240513/
- los_bronces_dossier/sources/glaciares_article_2026-08-11.pdf (Fundación Glaciares Chilenos, 11 Aug 2026)
- https://seia.sea.gob.cl/archivos/2023/11/16/2._Resolucion.pdf
- Dossier: DOSSIER.md, CORRECTIONS.md, events.jsonl, sources/*.md, resolutions/RCA_2022_rejection.md and REC_2023_appeal.md
- Earlier research: /workspace/anglo-american/sources.md and docs/
