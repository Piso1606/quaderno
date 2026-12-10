# Quaderno di studio

App di pianificazione dello studio, indipendente da Claude. Rispondi sempre in **italiano**.

## File
- `index.html`: tutta l'app (HTML + CSS + JS in un solo file, script racchiuso in un blocco `{ … }`).
- `manifest.webmanifest`, `sw.js`, `icons/`: servono per installarla come app (Safari › File › Aggiungi al Dock) e per farla funzionare senza internet. `sw.js` prende prima i file dalla rete, quindi le modifiche arrivano senza cambiare la versione della cache. La copia di riserva `index.html` si aggiorna a ogni apertura dell'app; un indirizzo che non esiste (404) resta «non trovato» e non mostra mai la copia dell'app (`isApp`).
- `archivio/versione-claude.html`: la vecchia versione pubblicata come artifact su claude.ai (solo riferimento, non va pubblicata).

## Dati
- Funziona su Mac, iPhone/iPad, Android e Windows. `DEV`, `DEVN`, `MOBILE`, `IOS`, `SAFARI` adattano i testi, l'installazione, il backup (su telefono si salva dal foglio di condivisione) e il visore PDF (su telefono usa pdf.js, pagina per pagina). Sotto i 700px il menu sta in basso.
- Tutto resta sul dispositivo: `localStorage` (chiave `quaderno-studio-v1`) e PDF in IndexedDB (`quaderno-pdf`, una voce per ogni id di materiale).
- Pulsante «Backup»: esporta o importa JSON `{app:'quaderno-di-studio',v:1,at,data:{core,plan,logs}}`. Il promemoria compare dopo 7 giorni senza backup (chiave `quaderno-ultimo-backup`).
- Nessuna chiamata a servizi esterni: caratteri in `vendor/fonts`, pdf.js 3.11.174 in `vendor/pdfjs` (verificato con lo SRI di cdnjs), licenze accanto. `privacy.html` è la pagina privacy e termini, linkata in fondo all'app: se cambia il modo in cui l'app tratta i dati, aggiornala.

## Regole del piano scelte dall'utente
- Le scadenze («finire X entro il giorno Y») sono la data esatta di fine, non prima.
- Nessun limite di ore giornaliere: il carico si distribuisce in base a esami e obiettivi.
- Tema nero e rosso di base; colore principale a scelta tra 5 temi (Rosso, Blu, Verde, Viola, Arancio) dal pallino accanto a «Backup» (`THEMES`, `applyTheme`, `themeMenu`). Si salva in `settings.theme` (quindi nel backup) e in localStorage `quaderno-tema` (letto nell'`<head>` per non avere il lampo rosso). I colori del tema sono variabili CSS (`--hl`, `--brand`, `--blue`, `--rgb`, `--rgb2`, `--dark`, `--g1..3`): non scrivere rossi a mano. Verde/arancio/rosso degli stati e i colori degli esami non cambiano col tema. I colori degli esami sono 10 (`COLS`/`COLN`): si scelgono cliccando il pallino della materia in Piano (`exColorMenu`) o in «Modifica».
- Una materia si può mettere in pausa (regola `kind:'hold'`: `from`, `to`, `phase` facoltativa `studio`/`ripasso`, `wd` facoltativo per «ogni sabato»). L'elenco delle frasi capite è in `askHelp()`: se aggiungi frasi nuove in `parseLocal`, aggiorna anche quello.

- Guida al primo avvio: `GUIDE` / `openGuide()`, si apre da sola una volta (chiave `quaderno-guida-vista`) se non ci sono esami; link «Guida» in fondo. «Prova con un esempio» (`loadDemo`/`clearDemo`) usa id che iniziano con `demo_`: se cambi le funzioni principali, aggiorna anche testi e mini-anteprime della guida.

- Ripasso a intervalli: `chapters(f)` divide ogni materiale in capitoli (indice del PDF, oppure blocchi da 20 pagine); lo stato di ogni capitolo è in `core.srs[chiave]` (`lvl`, `q`, `n`, `due`, `unclear`), la chiave è `idFile:paginaIniziale`. Intervalli `INT` = 1, 3, 7, 14, 30, 60 giorni. Nel piano i compiti `type:'richiamo'` («ripasso breve») sono facoltativi: non tolgono tempo allo studio, non contano per «fatto»/«in parte» e si mostrano in una colonna a parte (`optBox`, `mainT`/`optT`); si aprono con `openReview`; togliere la spunta rimette lo stato precedente (`undoReview`). Impostazioni `srsOn`/`srsMax`.
- Domande per capitolo: `core.questions` (`fileId`, `ck` = chiave del capitolo, `q`, `a`, `res`, `ok`, `ko`, `last`); allenamento con `quizBox`/`openQuiz`, gestione con `openQuestions`.
- La pagina Flashcard (con la creazione delle carte dal PDF) è stata tolta il 2026-12-09 su richiesta dell'utente: per ora il discorso è abbandonato. Restano le domande per capitolo (`openQuestions`, allenamento con `openQuiz`); `rateCard`/`cardDue` servono ancora all'allenamento. Il codice completo è nel commit `112111f` se un giorno si vuole riprendere.
- Versione prima di ripassi brevi e domande: tag git `prima-del-ripasso` (per tornare indietro: `git checkout prima-del-ripasso -- index.html sw.js`, poi commit e push).

- Errori: `showErr` mostra «Qualcosa non ha funzionato» con «Copia i dettagli» (ultimi 20 in localStorage `quaderno-errori`); `render()` è protetto da try/catch.
- Avviso Safari (`safWarn`): chi usa l'app da una pagina di Safari senza installarla rischia la cancellazione dei dati dopo 7 giorni; «Più tardi» lo nasconde per 3 giorni (`quaderno-avviso-safari`).
- Oggi: il riquadro rosso ha tre colonne uguali (`.hero.h3`, `.h3c`; figure tutte alte `--h`, etichette allineate): a sinistra le pagine da fare oggi, al centro la percentuale (`ring`), a destra «Inizia» che diventa il cronometro con Ho finito/Annulla (`startBox`). Nei giorni senza compiti resta il vecchio riquadro «Ora» (`nowBox`) con Inizia/Ho finito; il cronometro ricorda il compito (`timer.taskId`), `stopTimer()` apre la registrazione già compilata. È l'unico cronometro della pagina (niente riquadro «Sessione»); senza compiti c'è «Avvia cronometro» (`data-freego`) e «Registra a mano» (`#logb`). Lo stato «in linea/avanti/indietro» di «A che punto sei» usa `examStats` come Andamento, così i numeri coincidono; colori: verde se non ci sono pagine arretrate, arancio da −1 a −4 («in linea · −N pagine»), rosso da −5 in giù o «a rischio». I compiti dei giorni futuri non si spuntano.

- Cambio di giorno con l'app aperta: `dayCheck` (ogni minuto, al ritorno sulla finestra) rifà copia, piano e promemoria backup; aspetta se c'è una finestra aperta o si sta scrivendo. Cronometro oltre 5 ore: i minuti si scrivono a mano (avviso in «Registra sessione»), il compito è quello del giorno in cui si è premuto «Inizia». «Annulla» sparisce appena si salva un'altra modifica (`undoLive`).
- Copie automatiche (`cpDaily`, `cpSave`, `cpView`): IndexedDB `quaderno-copie`, una al giorno (chiave `g-data`, le ultime 7) e una prima di importare un backup (`i-…`) o di ripristinare (`r-…`, le ultime 5). Si ripristinano da Backup › Copie automatiche.
- Oggi, chiarezza: «Rispetto a ieri» (`planWhy` salva in `plan.why` cosa prevedeva il piano dell'ultima apertura, `whyLine` lo spiega), «A che punto sei» (`examProg`/`progBox`: pagine lette e avanti/indietro rispetto al piano), «Giornate pesanti» oltre 6 ore (`heavyBox`, `HEAVY`; «Massimo 5 ore» mette `hoursOverride`), anche nel dettaglio del Calendario.
- Nomi: «compito» (riga da spuntare), «sessione» (quello che si registra), «ripasso veloce» (ex «2° giro rapido», tipo interno ancora `rapido`). Spiegazioni in `GLOSS`/`openGloss` e come suggerimento sulle etichette.
- Eliminare non chiede conferma: `withUndo` elimina subito e mostra «Annulla» per 8 secondi (`toastAct`). I PDF dei materiali eliminati si cancellano solo alla riapertura (`pdfClean`).

- Impaginazione: `.grid.eq` dà la stessa altezza ai riquadri di una fila, `.stack.grow` allunga l'ultimo riquadro di una colonna, `.tiles` è la fila di riquadri a tutta larghezza (in Oggi: A che punto sei, Giornate pesanti, serie e cronometro).

- Metodo: colonna sinistra «Come studi» (tre parti numerate `.msec`: quando e quanto, tecniche, difficoltà) e sotto «Le tue note» (`memView`); a destra «Cosa dicono i tuoi dati» e «Analisi del metodo». Il vecchio campo «Altro da sapere» (`profile.notes`) non c'è più: il testo si sposta da solo in «Le tue note».
- Piano: «Impostazioni del piano» e «Aggiungi un materiale» sono riquadri da aprire; `KEEP` ricorda quali sono aperti quando la pagina si ridisegna (`data-keep`).
- Piano, materie: chiuse su una riga (nome, data, barra), si aprono cliccando la riga o la freccia (`data-exopen`, chiave `ex-<id>` in `KEEP`); restano sempre aperte quelle senza materiali o in «Modifica». Il modulo del nuovo esame si apre con «+ Nuovo esame» (`data-newex`, chiave `newex`), aperto da solo se non ci sono esami.
- «Ci sta?» (`fitCheck`): dopo il ricalcolo dice per ogni esame ci sta / ci sta ma stretto (giornate oltre `HEAVY`) / non ci sta (c'è un avviso del piano per quell'esame). Frase intera nella materia aperta, etichetta in quella chiusa, avviso dopo aver aggiunto un materiale o cambiato l'esame (`fitMsg`, che nomina anche gli altri esami che non ci stanno più). Nel modulo del nuovo esame `fitPreview` mostra i giorni di studio e il carico già presente.

## Test
- Prove automatiche del piano, senza browser: `osascript -l JavaScript tests/piano.js` (dalla cartella del progetto). Devono dire «TUTTO OK» prima di ogni pubblicazione; se cambi il piano o le frasi, aggiungi lì i casi nuovi.
Avvia un server locale (`python3 -m http.server 8765`) e apri `http://localhost:8765/`. Per leggere le variabili interne nei test, usa una copia `_test.html` con `window.__ev=c=>eval(c);` inserito prima della `}` finale dello script. Cancella la copia alla fine.

## Pubblicazione
- Online su GitHub Pages: https://piso1606.github.io/quaderno/ (repository `Piso1606/quaderno`, ramo `main`, cartella principale).
- Prima di ogni pubblicazione aggiorna `APPV` in `index.html` (data + numero, es. `2026-12-09.2`): compare in fondo all'app e nei dettagli degli errori, così si sa su che versione sono i tester.
- Per pubblicare una modifica: commit e `git push`. GitHub Pages la mette online in circa un minuto e l'app nel Dock la riceve alla prossima apertura.
- Lo strumento `gh` è in `~/.local/bin/gh` (non nel PATH). L'accesso a GitHub è già fatto.
