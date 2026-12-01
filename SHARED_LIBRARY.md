Aggiornamento 01/12/2026: su richiesta esplicita del titolare, eliminata la conferma manuale delle licenze per i file della libreria locale. Nuove importazioni locali subito disponibili; accesso, pairing e ruoli invariati. Le indicazioni precedenti sulla conferma manuale sono superate per la modalità locale.

# Modalità locale approvata · 0.6.1

La configurazione scelta usa il PC sulla stessa rete Wi-Fi di iPad/iPhone. Nessun account Cloudflare, Worker, R2 o servizio a pagamento viene attivato. Il backend Cloudflare rimane soltanto codice facoltativo non attivato e non è necessario.

Il server Node locale conserva metadati in SQLite e legge gli originali dalla cartella privata, senza copiarli né cancellarli. Aggiornamento cartella solo su richiesta, confronto dimensione/data e SHA-256 per nuovi file o file cambiati. Nessun polling della cartella. Solo i dispositivi associati ricevono manifest/audio; gestione dalla console PC su loopback, codici monouso 2 minuti, token forti, revoca e WebSocket autenticato.

Avvio: Node >=22 con node:sqlite e modulo ws 8.21; OpenSSL per il certificato. RADIO_LOCAL_DATA indica una cartella privata fuori dal sito. Eseguire local/setup.mjs e local/server.mjs. RADIO_WS_PATH può indicare il modulo ws già disponibile. Il setup non installa certificati né modifica firewall o impostazioni del sistema. Non pubblicare mai cartella privata, chiavi o audio.

Da PC: https://localhost:19443. Da iPad sulla stessa Wi-Fi: aprire l’indirizzo HTTP del PC, porta19444, installare il profilo contenente solo la CA locale e abilitarne l’attendibilità. Verificare l’impronta sulla console PC. Poi usare il solito indirizzo della radio, inserire URL HTTPS PC porta19443 e codice monouso generato sul PC. Su Windows concedere soltanto l’accesso alla rete privata se il firewall lo richiede. Nessuna apertura di porte Internet.

Licenze: importazione iniziale come provini non autorizzati. Confermare i diritti effettivi dall’interfaccia prima della distribuzione/riproduzione; nessuna licenza viene inventata. Tre spot e due jingle originali conservati senza rigenerazioni.

Scaricare i file offline sull’iPad prima di spegnere/allontanare il PC. Comandi remoti e nuovi trasferimenti richiedono PC acceso e stessa rete. Riproduzione delle copie locali indipendente dal PC. iOS può sospendere app e liberare archivi: richiede prova sul dispositivo, non promessa di servizio continuo in background. File MP4 conservati: compatibilità dipende dal codec audio, da verificare su iPad reale.

Se cambia IP del PC, rieseguire setup per aggiornare il certificato del server (stessa CA) e correggere l’URL del collegamento nell’app. È utile riservare l’IP nel router. Certificato server valido un anno.

Kokoro e i suoi collegamenti rimossi; importazione, registrazione, audio precedenti e voci di sistema conservati.

---
Documentazione tecnica del motore condiviso riutilizzato (la parte Cloudflare seguente non è attivata):

# Radio Studio — libreria privata e sponsor

Ramo `radio/shared-library-v1`, base stabile `23c46a97b4906f1db4e1f6ce79f5902d5c8f6b1e` (0.5.4).
Il frontend conserva l'indirizzo `https://rebymorghiso-svg.github.io/radio-studio/`.
La versione condivisa non deve essere pubblicata finché configurazione cloud, costi e pubblicazione non sono autorizzati.

## Stato e risorse

Codice frontend e backend pronti per test locali; nessun account, bucket, sottoscrizione R2 o database cloud attivato. Il backend risponde disattivato finché `DEPLOY_APPROVED` non è impostato esplicitamente. Serve un account Cloudflare dedicato alla radio; non riutilizzare gli account degli altri programmi.

Backend proposto: Worker HTTPS + bucket R2 **Standard privato** + Durable Object con storage SQLite e WebSocket Hibernation. Non serve D1 aggiuntivo. Il backend conserva metadati, dispositivi, comandi e report; R2 conserva solo gli originali audio. Nessun cron né polling periodico di metadati. I WebSocket dei manager si chiudono quando la pagina è nascosta; si riconnettono con backoff. Presenza significa connessione, non prova che l'audio sia già sbloccato: lo stato del player lo distingue.

## Cartella e importazione

Sorgente privata `Documenti\TWO BARLADIES RADIO`, fuori dal repository. Le cartelle 01 e 05 contengono musica, 02 spot, 03 jingle; 04 playlist e 06 backup non vengono caricati come audio. La cartella 07 è importabile solo selezionando esplicitamente sponsor. Nessuna sorveglianza del disco o lettura a browser chiuso.

Selezione cartella Windows o multipla da File su iPhone/iPad; anteprima quantità/dimensione e conferma prima dell'upload. È possibile condividere anche gli audio già presenti nell'archivio locale, con conferma; gli originali locali restano utilizzabili e non vengono cancellati. MP3, M4A/AAC, WAV, OGG, FLAC e MP4 solo se il browser dichiara supporto. Per MP4 viene usata la traccia audio; la compatibilità concreta dipende dal codec e dal dispositivo. Nessuna conversione o ricodifica.

SHA-256 incrementale a blocchi di 8 MiB, senza caricare l'intero file in un array JavaScript. File condivisi fino a 512 MiB. Upload multipart riprendibile, verifica hash delle parti e hash finale server tramite DigestStream, massimo tre tentativi per parte, annullamento esplicito, massimo tre upload incompleti. Il manifest è pubblicato solo dopo la verifica finale. Rimuovere esplicitamente gli upload incompleti oppure configurarvi, prima dell'attivazione, una lifecycle R2 che interrompa i multipart incompleti dopo un giorno.

I cinque audio forniti non sono inclusi nel Git pubblico: si importano come **provini/licenza da verificare**, con pulsanti di anteprima locale. Produzione bloccata fino a conferma documentata dei diritti. È disponibile autorizzazione multipla dei file selezionati, atomica e con controllo versioni; il programma non presume diritti musicali o licenze commerciali AI.

## Primo collegamento, dopo autorizzazione

1. Identificare l'account dedicato alla radio, verificare piano, quote e checkout R2. Non completare checkout o upgrade senza consenso.
2. Solo dopo consenso: creare bucket privato, Worker e namespace SQLite nell'account dedicato, aggiungere `ADMIN_SECRET` tramite binding segreto (almeno 32 caratteri casuali), verificare `ALLOWED_ORIGIN`, account e limiti. Nessun segreto va nel repository o nel frontend.
3. Rimuovere il blocco `DEPLOY_APPROVED=false` solo quando approvato. `backend/check-deployment.mjs` è un controllo, non un comando di attivazione. Pubblicare backend e poi aggiornare Pages sullo stesso indirizzo, dopo autorizzazione.
4. In Regia immettere URL backend e chiave forte; generare codice monouso di due minuti per il ruolo player dell'iPad. Il dispositivo riceve una sessione forte, non usa il codice corto come credenziale permanente.
5. Selezionare il player del locale, caricare file una volta, confermare i diritti verificati, salvare playlist/impostazioni/palinsesto condivisi. Su iPad: Sincronizza → Scarica per offline → Attiva questo player con un tocco iniziale.

Ruoli manager/player, revoca e scadenza sessioni. Manifest paginato/ETag. URL audio permanenti non vengono pubblicati: download autenticati, anche Range; i byte vengono riprodotti dai blob locali e non riscaricati a ogni brano. CORS limitato all'origine Pages (localhost solo nello sviluppo). Una chiave Regia non viene mai inserita nel QR o nell'URL. I token dispositivo sono conservati nel database locale dell'origine dell'app: mantenere affidabili gli altri siti dello stesso dominio GitHub Pages.

## Player autonomo e comandi

Con i file già scaricati l'iPad non dipende dal PC e può continuare senza rete. iOS può sospendere PWA, eliminare cache o richiedere un nuovo tocco per l'audio. Non è promessa la riproduzione a schermo bloccato senza collaudo fisico; per l'uso al locale prevedere alimentazione e, se necessario, schermo acceso. Un dispositivo revocato ma offline conserva le copie già scaricate: non è DRM né cancellazione remota istantanea.

Avvio/pausa/stop/prossimo, scegli prossimo, volume, spot subito o dopo brano e stop annuncio hanno ID, destinazione, scadenza e ACK. Una conferma veloce non viene sovrascritta dalla risposta HTTP; inviato/ricevuto/eseguito/errore sono distinti dallo stato audio. Nessuna esecuzione dei comandi scaduti al ritorno online. La coda manuale non viene riattivata automaticamente dopo ricaricamento dell'app.

Spot mixati: pausa musica e ripresa dalla posizione esatta; gli altri annunci riusano il ducking. Una firma già mixata esclude un jingle aggiuntivo nello stesso blocco. Stop/errore ripristinano l'audio senza considerare il passaggio completato. Le regole condivise aggiungono giorni e fasce Europe/Rome alle impostazioni di rotazione esistenti, senza imporre nuovi default.

## Sponsor

Attività, contatti/notes privati, campagna, audio, autorizzazioni, date, giorni e fasce, obiettivo/massimo giornaliero, priorità, sospensione e nota amministrativa. Nessuna fatturazione o incasso automatico. Toggle sponsor indipendente dagli spot del locale. Anteprima solo sul dispositivo Regia, destinazione del locale esplicita, invio immediato/dopo brano/annullamento.

Scheduler locale a fine brano: priorità agli spot del locale, massimo uno sponsor per blocco, distanza proposta 20 minuti, nessun recupero in massa. Deroga manuale esplicita solo alla frequenza, mai a licenza, giorni, fasce, sospensione o destinazione. Gli obiettivi non garantiscono passaggi quando il player è spento. Un cambio di player mentre quello precedente è offline richiede attenzione: non si può revocare istantaneamente un dispositivo senza rete.

Report idempotenti in batch, risultato completato/interrotto/errore, conteggio dei soli completati e CSV su richiesta. Nessuna metrica di ascoltatori inventata. I report sono autorizzati soltanto al player del locale; quelli non ancora sincronizzati restano locali. Prima di cambiare o revocare il player, sincronizzarne i report pendenti.

## Limiti applicativi e costi

Default: 9 GB di storage, 25 GB di trasferimenti mensili conteggiati dall'app, 200.000 operazioni applicative, 2.000 file, 512 MiB/file. Limiti abbassabili tramite API manager `/limits`; dashboard su richiesta `/usage`. Non sono un contatore completo della fatturazione provider e non garantiscono un tetto fattura. Nessuna interrogazione D1 in idle: D1 non è usato. I WebSocket usano Hibernation, non timer cloud.

Cloudflare R2 Standard include, al momento della verifica, 10 GB-mese, 1 milione operazioni classe A e 10 milioni classe B; egress senza tariffa. Oltre le quote: $0,015/GB-mese, $4,50/milione classe A, $0,36/milione classe B, con arrotondamenti provider. R2 richiede una sottoscrizione/checkout e può fatturare l'eccedenza. Usare un account dedicato permette di valutare realmente le franchigie residue. Nessuna gratuità illimitata viene promessa.

Riferimenti ufficiali verificati il 01/12/2026:
- https://developers.cloudflare.com/r2/pricing/
- https://developers.cloudflare.com/r2/get-started/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/durable-objects/platform/pricing/
- https://developers.cloudflare.com/workers/runtime-apis/web-crypto/

## Test e rollback

`npm test` usa solo Node e non installa dipendenze. Sono stati eseguiti anche test sull'emulatore locale con R2, Durable Object, WebSocket e due browser indipendenti; upload soltanto sintetici. I provini sono stati importati esclusivamente nel browser locale e confrontati tramite hash. Nessun test con upload della musica commerciale dell'utente.

Per rollback ripubblicare i sorgenti della base 0.5.4 senza cancellare IndexedDB o localStorage; non ripristinare il database con un archivio vuoto. I dati extra `shared-meta` sono ignorati dalla versione precedente. Provini non autorizzati e sponsor sono salvati con tipi ignorati dal vecchio player, per evitare una messa in onda accidentale dopo rollback; prima di un rollback cloud scollegare il player e conservare i report pendenti. Il Service Worker nuovo aggiorna solo la shell della radio, non cache audio private o altri progetti.
