# City Daily: l’Albo Pretorio di Enna spiegato ai cittadini

Idea e formato della puntata · bozza del 24 dicembre 2026 · titolo provvisorio

## L’idea
Un personaggio, scene, voce, sottotitoli e documenti di fonte trasformano gli atti pubblicati dal Comune in un racconto breve e chiaro. Le informazioni sono spesso già pubbliche, ma sparse e difficili da leggere. L’attenzione è sul livello più vicino: Sindaco, Giunta, Consiglio comunale e dirigenti. Dove vanno i soldi? Chi è stato incaricato? Che cosa è stato votato, e come?

Il progetto **non è di parte**: non sostiene candidati e applica a tutti le stesse regole. Parte da Enna ed è pensato per essere replicato.

## Principi
1. **Ogni affermazione ha una fonte**: atto, numero, data e pagina.
2. **Prima i fatti, nessun verdetto**: nessuno viene definito corrotto e nessun atto illegittimo.
3. **Stesse regole per tutti**, con criteri pubblicati.
4. **Italiano semplice**: i termini giuridici si spiegano alla prima occorrenza.
5. **Si dice ciò che non si sa**: dati mancanti, file illeggibili, portali non raggiungibili.
6. **Una persona approva ogni puntata** prima della diffusione.
7. **Correzioni pubbliche** e diritto di replica.

## Da dove vengono i dati
| Fonte | Che cosa offre | Stato al 24/12/2026 |
| --- | --- | --- |
| Albo Pretorio del Comune di Enna | Delibere, determinazioni, ordinanze, avvisi | Fonte principale. Indirizzo e atti non ancora verificati |
| Sito del Comune, Amministrazione Trasparente | Contratti, incarichi, bilanci | Da esplorare |
| [Sedute del Consiglio](https://enna.consiglicloud.it/home) | Ordini del giorno e dirette | Trovato; copertura non controllata |
| BDNCP dell’ANAC | Appalti e contratti pubblici | Da interrogare |
| Stampa locale | Segnalazioni da confermare sugli atti | Utile, ma non è un atto ufficiale |
| Corte dei conti, ANAC | Controlli e pareri | Da esplorare |

## Il lavoro del mattino
1. **Raccogliere** i nuovi atti, con indirizzo, ora e impronta (hash). L’Albo li espone di norma per 15 giorni: vanno archiviati subito.
2. **Leggere** il testo; usare l’OCR solo per le scansioni.
3. **Strutturare** una scheda per atto. I totali li calcola il codice.
4. **Controllare** che nomi, importi e date compaiano nel testo.
5. **Scegliere** secondo i criteri pubblicati.
6. **Scrivere** solo dalle schede controllate.
7. **Rivedere**: una persona approva, corregge o scarta.
8. **Pubblicare** con le fonti allegate.

Se non ci sono atti, non si inventano notizie.

## La puntata (90–120 secondi; le scene vuote si saltano)
| Scena | Domanda |
| --- | --- |
| Buongiorno | Che giorno è e quali atti leggiamo? |
| In breve | Quali sono le tre cose da sapere? |
| Soldi | Che cosa è stato impegnato o liquidato? |
| Persone | Quali nomine e incarichi? |
| Consiglio | Che cosa è stato votato, e come? |
| Servizi | Che cosa cambia per i residenti? |
| Da seguire | Che cosa resta senza risposta? |
| Fonti | Dove posso controllare? |

## Una scheda per atto
```json
{"comune":"Enna","fonte":{"tipo":"albo_pretorio","numero":0,"pagina":0,"url":"","sha256":""},
 "pubblicato_il":"AAAA-MM-GG","scade_il":"AAAA-MM-GG",
 "atto":{"tipo":"determinazione","numero":"","organo":""},
 "sintesi":"","importo_eur":null,"beneficiario":"","cig":"","prova":"testo esatto",
 "segnalazioni":[],"revisione":{"stato":"in attesa","da":"","il":""}}
```

## Che cosa si mette in evidenza
Una segnalazione vuol dire **da guardare**, non irregolarità: importi elevati, affidamenti diretti, proroghe e varianti, beneficiari ricorrenti, debiti fuori bilancio, somme urgenze, modifiche a tributi e bilancio. Le soglie si fissano dopo alcune settimane di lettura.

## Tutele
- **Diffamazione**: riportare l’atto senza aggettivi né intenzioni attribuite; consulenza legale prima del lancio.
- **Dati personali** (GDPR e indicazioni del Garante): niente codici fiscali, indirizzi, salute o minori.
- **Elezioni**: verificare le regole prima di ogni campagna, anche su voci e immagini sintetiche.
- **Trasparenza**: dichiarare l’uso dell’IA, chi gestisce e chi finanzia.
- **Sospette irregolarità**: non accusare; chiedere risposta all’ente e rivolgersi agli organi competenti.

## Altri comuni
Il motore resta uguale. Ogni comune ha un file di configurazione: nome e codice ISTAT, indirizzo dell’Albo, organi e consiglieri, soglie, personaggio e tema.

## Piano
1. Prendere dieci atti e confrontare a mano le schede con i PDF.
2. Produrre una puntata pilota, non pubblica.
3. Due settimane di prova privata, registrando errori, tempi e costi.
4. Aggiungere Consiglio e BDNCP.
5. Pubblicare con una pagina correzioni, poi provare un secondo comune.

Si pubblica solo dopo due settimane senza nomi o importi sbagliati nelle bozze riviste.

## Decisioni aperte
Nome del progetto; chi rivede ogni mattina; canale (sito, WhatsApp, YouTube, Instagram); personaggio; eventuali partner.
