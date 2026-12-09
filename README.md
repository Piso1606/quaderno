# Quaderno di studio

Un'app per pianificare lo studio: esami, pagine al giorno, ripassi, calendario e un assistente che funziona senza internet e senza intelligenza artificiale esterna.

Questo repository contiene **solo il codice dell'app**, senza dati personali. Esami, progressi e PDF restano sul dispositivo di chi la usa e si spostano con il pulsante **Backup**.

## Usarla
Apri **https://piso1606.github.io/quaderno/** e installala:
- **Mac:** in Safari, menu **File › Aggiungi al Dock…**;
- **iPhone / iPad:** in Safari, **Condividi › Aggiungi alla schermata Home**;
- **Android:** in Chrome, menu **⋮ › Installa app**;
- **Windows / Linux:** in Chrome o Edge, icona **Installa** nella barra dell'indirizzo.

Il pulsante **Installa** in alto nell'app mostra le istruzioni giuste per il dispositivo. Ogni dispositivo ha i suoi dati: per spostarli si usa **Backup**.

## Se perdi l'app o i dati

### 1. Reinstallare l'app
- **Se il sito è online:** aprilo e installala di nuovo come spiegato sopra.
- **Se il sito non c'è più:** il codice è in questo repository (github.com/Piso1606/quaderno) e nella cartella *Documenti › Quaderno di studio*. Per rimetterlo online:
  1. su GitHub apri il repository, poi **Settings › Pages**;
  2. come «Source» scegli **Deploy from a branch**, ramo **main**, cartella **/ (root)**, e salva;
  3. dopo circa un minuto il sito torna all'indirizzo qui sopra.
- **Se hai perso anche il repository:** scarica questo repository come ZIP (**Code › Download ZIP**) o prendi la copia della cartella, crea un nuovo repository su GitHub, carica i file e attiva Pages come al punto 2.

### 2. Recuperare i dati
Apri l'app, premi **Backup** e importa l'ultimo file `quaderno-backup-AAAA-MM-GG.json`. Poi, in **Piano**, ricarica i PDF con «allega il PDF».

Senza un file di backup i dati non si possono recuperare, perché esistono solo sul Mac. Quando sul pulsante **Backup** compare il pallino rosso, scarica un nuovo backup e salvalo in un posto sicuro, per esempio iCloud Drive.

## File
| File | A cosa serve |
|---|---|
| `index.html` | Tutta l'app |
| `manifest.webmanifest`, `icons/` | Nome e icona dell'app nel Dock |
| `sw.js` | Fa funzionare l'app anche senza internet |
| `CLAUDE.md` | Note per modificare l'app con Claude |

## Licenza
Tutti i diritti riservati: vedi [LICENSE](LICENSE). Il repository è visibile ma il codice non può essere copiato o riusato senza permesso.

## Prove automatiche

Dalla cartella del progetto: `osascript -l JavaScript tests/piano.js`. Controlla il piano in molte situazioni tipo (pause, scadenze, esami vicini, sessioni a metà, ripassi brevi, frasi del calendario) e scrive «TUTTO OK» o l'elenco dei problemi.
