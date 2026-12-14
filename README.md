# Quaderno di studio

Un'app per pianificare lo studio universitario. Dice ogni giorno quante pagine fare per ogni esame, prepara i ripassi e ricalcola il calendario se resti indietro. Funziona senza internet e senza servizi esterni.

**App:** https://piso1606.github.io/quaderno/
**Accesso:** l'app è in prova privata. Per usarla serve un codice personale, che si chiede scrivendo a piso.richi@gmail.com.

Questo repository contiene **solo il codice dell'app**, senza dati personali. Esami, progressi e PDF restano sul dispositivo di chi la usa e si spostano con il pulsante **Backup**.

## Cosa c'è qui

| File o cartella | A cosa serve |
|---|---|
| `index.html` | Tutta l'app: pagine, grafica e calcolo del piano in un solo file |
| `anteprima/` | La stessa app con la **nuova grafica**, in prova (vedi sotto) |
| `privacy.html` | Privacy e termini d'uso, linkati in fondo all'app |
| `sw.js` | Fa funzionare l'app anche senza internet e la aggiorna da sola |
| `manifest.webmanifest` | Nome, colori e icona quando l'app viene installata |
| `icons/` | Le icone dell'app (Dock, schermata Home) |
| `vendor/fonts/` | I caratteri Instrument Sans e Sora, con le loro licenze |
| `vendor/pdfjs/` | Il lettore PDF (pdf.js di Mozilla), con la sua licenza |
| `LICENSE` | Diritti d'autore |

I file restano tutti nella cartella principale perché i loro indirizzi sono quelli usati dall'app già installata: spostarli la renderebbe irraggiungibile per chi la usa.

## Le due grafiche

L'app ha per ora due grafiche, con gli stessi dati e le stesse funzioni:
- **la grafica di sempre**, all'indirizzo principale;
- **la nuova grafica**, in `anteprima/`.

In fondo all'app c'è il link «Prova la nuova grafica». Nell'anteprima, «Torna alla grafica precedente» è in alto e in fondo alla pagina.

## Installarla

Apri l'indirizzo dell'app, inserisci il codice e installala:
- **Mac:** in Safari, menu **File › Aggiungi al Dock…**
- **iPhone e iPad:** in Safari, **Condividi › Aggiungi alla schermata Home**
- **Android:** in Chrome, menu **⋮ › Installa app**
- **Windows e Linux:** in Chrome o Edge, icona **Installa** nella barra dell'indirizzo

Il pulsante **Installa** in alto nell'app mostra le istruzioni giuste per il dispositivo. Ogni dispositivo ha i suoi dati: per spostarli si usa **Backup**.

## Se perdi l'app o i dati

### Reinstallare l'app
- **Se il sito è online:** aprilo e installala di nuovo come spiegato sopra.
- **Se il sito non c'è più:** il codice è in questo repository e nella cartella *Documenti › Quaderno di studio* del Mac. Per rimetterlo online:
  1. su GitHub apri il repository, poi **Settings › Pages**;
  2. come «Source» scegli **Deploy from a branch**, ramo **main**, cartella **/ (root)**, e salva;
  3. dopo circa un minuto il sito torna all'indirizzo qui sopra.
- **Se hai perso anche il repository:** scarica questo repository come ZIP (**Code › Download ZIP**) o prendi la copia della cartella. Crea un nuovo repository su GitHub, carica i file e attiva Pages come al punto 2.

### Recuperare i dati
Apri l'app, premi **Backup** e importa l'ultimo file `quaderno-backup-AAAA-MM-GG.json`. Poi, in **Piano**, ricarica i PDF con «allega il PDF».

Senza un file di backup i dati non si possono recuperare, perché esistono solo sul dispositivo. Quando sul pulsante **Backup** compare il pallino colorato, scarica un nuovo backup e salvalo in un posto sicuro, per esempio iCloud Drive.

## Versioni salvate

Alcuni momenti importanti sono segnati con un segnalibro (tag), da cui si può sempre ripartire:

| Segnalibro | Cosa contiene |
|---|---|
| `due-grafiche` | L'app con il passaggio tra grafica di sempre e nuova grafica |
| `grafica-originale` | L'app prima della nuova grafica |
| `prima-del-ripasso` | L'app prima dei ripassi brevi e delle domande |
| `prima-delle-flashcard` | L'app prima della pagina Flashcard |

## Licenza
Tutti i diritti riservati: vedi [LICENSE](LICENSE). Il repository è visibile, ma il codice non può essere copiato o riusato senza permesso.
