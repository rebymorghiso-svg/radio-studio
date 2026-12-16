# Collegamento e icona 0.8.0

Il pannello di collegamento permette di cambiare l'indirizzo HTTPS privato del PC senza rifare l'associazione: verifica la risposta prima di salvare e mantiene token, identità del dispositivo e audio locale. Il pulsante indica esplicitamente che ricarica la pagina. Nessun aggiornamento automatico verso indirizzi non richiesti dall'utente. Riferimenti manifest e icone aggiornati; immagini originali MMS RADIO conservate.
# Selezione e pubblicità 0.7.9

La selezione musicale condivisa si salva nella configurazione già sincronizzata: pausa singola, selezione multipla, pausa/attivazione di tutto il catalogo. I file restano intatti. Non ci sono più priorità della cartella iniziale. Il ciclo locale esistente conserva i brani già avviati e vale per tutti i brani attivi, anche in random, dopo riapertura e riordino. I precaricamenti e gli errori di avvio non consumano nuovi brani. La riproduzione manuale rimane disponibile.

La Regia salva le modifiche condivise con il controllo di revisione esistente; i player le ricevono dalla sincronizzazione già presente. Offline continuano dall'ultima selezione ricevuta. Nessun servizio o polling aggiunto; lo storico resta sul dispositivo che trasmette. Un cambio di dispositivo trasmittente non trasferisce automaticamente lo storico.

Il pannello Pubblicità mostra tutti gli spot locali disponibili, nome attività, messaggio e durata quando il browser la rende disponibile. L'aggiunta di file riutilizza l'importazione locale/condivisa. I Play manuali sfumano la musica tramite Web Audio, mettono lo spot in primo piano e riprendono il brano interrotto. Programmazione, jingle e vincoli sponsor restano al motore esistente. Su iPhone/iPad rimangono i limiti di avvio e background del browser: i test browser non costituiscono verifica su hardware iOS.

Controlli mirati: ciclo unico e riapertura, pausa persistente senza cancellazione, brani nuovi/decenni senza priorità, errori che non consumano il giro, cache offline dei nuovi moduli; prova browser con configurazione condivisa, player indipendente e audio musica-spot-ripresa. Nessun nuovo spot o voce generato.

---
Versione 0.6.1: collegamento locale PC/iPad/iPhone, senza servizi cloud attivati. Vedi SHARED_LIBRARY.md. Kokoro rimosso; audio e impostazioni precedenti conservati.

# Candidato Shared Library 0.6.0

La versione pubblicata resta 0.5.4. Libreria privata, regia remota e sponsor sono sul ramo separato e richiedono configurazione cloud e autorizzazione prima della pubblicazione. Vedi [SHARED_LIBRARY.md](SHARED_LIBRARY.md). Nessun audio o segreto nel repository.

# MMS Radio Studio Mobile 0.5.1

Aggiornamento incrementale dalla versione 0.4.1. Nessuna dipendenza da installare, servizio vocale attivato o costo aggiuntivo. I file restano nell'archivio IndexedDB `MMSRadioStudio` e le impostazioni nelle chiavi locali già esistenti.

## Voce italiana

La voce di sistema è selezionata esplicitamente fra le voci **italiane locali**. Se non ce ne sono, l'app lo segnala e non usa voci inglesi. Aggiorna le voci dopo averne installata una nelle impostazioni del dispositivo. Il preset “Speaker giovane e vivace” usa velocità e intonazione moderate (1,05). Non può trasformare una voce installata scadente in una voce professionale: ascolta l'anteprima prima di andare in onda. Per qualità radiofonica affidabile puoi registrare o importare uno spot audio autorizzato.

La preparazione italiana legge prezzi, centesimi, orari e sigle comuni; si può disattivare e non riscrive il testo salvato. Web Speech non esporta un file audio. Il collegamento al laboratorio neurale preesistente si apre solo su richiesta: l'app non invia testo né chiavi e non esegue generazioni remote automatiche.

## Musica, spot e jingle

- Importa file compatibili e autorizzati; conserva gli originali. Limite di 200 MB per file e verifica tramite il salvataggio effettivo, senza bloccare l’importazione sulla stima dello spazio del browser.
- Riordina con ↑/↓; il brano in riproduzione conserva la propria identità e non riparte durante un riordino.
- Seleziona “Spot” o “Jingle” prima dell'importazione; “Tipo” cambia la categoria di un elemento esistente.
- La rotazione a minuti già esistente resta disponibile. In modalità “ogni N brani”, spot e jingle passano fra un brano completato e il successivo, in sequenza. Il tasto Prossimo annulla l'annuncio corrente, senza lasciare callback che saltino altri brani.
- Le anteprime degli spot vanno in onda se la radio è attiva. L'anteprima della voce richiede prima di fermare la radio. Gli annunci manuali e a minuti conservano l'abbassamento regolabile della musica.

## Scalette da liste esterne

Importa TXT (un titolo o nome file per riga), CSV (`artista;titolo` oppure `file`) o M3U/M3U8. Il testo è letto localmente, con massimo 1 MB e 2000 voci. Gli eventuali URL nel file sono soltanto riferimenti per abbinare i titoli: non sono scaricati o riprodotti.

L'anteprima distingue abbinati, mancanti, ambigui e ripetizioni. “Applica ordine proposto” richiede conferma, riordina i file già presenti, conserva gli altri in fondo e disattiva il casuale. Ogni file compare una volta; le ripetizioni della lista sono segnalate. Non scarica una diretta radiofonica, non rimuove spot pubblicitari da uno stream e non copia brani da piattaforme esterne. Usa elenchi e file che puoi utilizzare.

## Offline e iPhone/iPad

Cache app versionata `mms-radio-mobile-051`, con aggiornamento delle sole cache Radio Studio. File audio importati in IndexedDB; nessuna promessa offline per sorgenti remote. L'app può funzionare anche offline dopo il primo caricamento riuscito. Lo spazio del browser può essere eliminato dal sistema o dall'utente: conserva sempre i file originali.

Avvia l'audio con un gesto sul dispositivo. Media Session gestisce ripresa, pausa e prossimo ove disponibile. Su iOS/iPadOS sintesi vocale e cambi automatici di sorgente possono interrompersi con blocco schermo o in background. Non è garantita continuità non collaudata. Per una lunga diffusione a schermo bloccato, un singolo file audio già montato riduce i cambi di sorgente, ma va comunque provato sul dispositivo. Il pulsante schermo acceso usa soltanto Wake Lock, se supportato.

## Verifiche e ripristino

Test senza dipendenze: `node --test`. I test controllano voce italiana assente/presente, pronuncia, rotazione, eventi duplicati, errori, riordino, vecchie impostazioni, palinsesto e cache. I browser test locali usano WAV sintetici realmente riprodotti e una simulazione della voce; non misurano la naturalezza del timbro. iPhone/iPad fisici non collaudati.

Backup di base: commit `13f5d742dfcabb6077da5d9045f05f44b623bd9c`, tag locale `backup/zip07-20261130-041` e bundle completo. Il rollback del codice va fatto con un nuovo commit di ripristino, senza reset forzati o cancellazioni di IndexedDB/localStorage. Per tornare all'app precedente anche offline occorre ripristinare i suoi asset e rilasciare un nuovo identificativo cache: non cancellare l'archivio audio.

Pubblicazione sul GitHub Pages già esistente, dal ramo `main`, solo dopo autorizzazione. Nessuna modifica a MMS Mood Music o ad altri progetti.

## Correzione 0.5.1 — Aggiungi brani

Rimosso il blocco preventivo su storage.estimate: una stima errata o che non risponde non impedisce più l’importazione. La transazione IndexedDB verifica il salvataggio reale. Conteggi e avvisi sono visibili accanto al pulsante, distinguendo file salvati, temporanei e non importati; la selezione viene reimpostata anche in caso di errore. Le raccolte esistenti non vengono cancellate. Il selettore nativo Chromium è collaudato con file WAV reali, stima piena e stima bloccata, inclusa riapertura e verifica dei file persistiti.


## 0.5.2 — avvio e uscita audio

Avvia senza brani apre il selettore e mostra cosa fare. Gli archivi sono locali al dispositivo: PC, iPhone e iPad non si scambiano automaticamente i file. Lettore audio visibile per riproduzione autorizzata dal tocco e messaggi in caso di formato o permesso non supportato.

Casse / uscita audio usa il selettore disponibile nel browser, AirPlay in Safari quando esposto, oppure le uscite già abbinate su Windows. Non effettua scansioni Bluetooth audio né richiede permessi microfono per identificare le casse. Per abbinare un nuovo dispositivo usare le impostazioni Bluetooth del sistema. Voci sintetiche di sistema seguono l’uscita predefinita del sistema. Nessun servizio aggiunto, nessun dato locale cancellato. Safari/iPhone fisico e casse reali richiedono collaudo sul dispositivo.
