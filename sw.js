/* In Tempo: funziona anche senza internet.
   I file dell'app vengono presi prima dalla rete (così vedi sempre l'ultima versione)
   e, se manca la connessione, dalla copia salvata. */
const CACHE = 'quaderno-v5';
const CORE = ['./', 'index.html', 'privacy.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/favicon-64.png',
  'vendor/fonts/fonts.css', 'vendor/fonts/instrument-sans-latin.woff2', 'vendor/fonts/instrument-sans-latin-ext.woff2',
  'vendor/fonts/sora-latin.woff2', 'vendor/fonts/sora-latin-ext.woff2', 'vendor/pdfjs/pdf.min.js', 'vendor/pdfjs/pdf.worker.min.js',
  'citta/torino.json', 'citta/roma.json', 'citta/firenze.json', 'citta/milano.json', 'citta/venezia.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  /* i file dell'app chiedono sempre al sito se c'è una versione nuova (niente copie vecchie di 10 minuti) */
  const url = new URL(req.url), same = url.origin === self.location.origin;
  /* la pagina dell'app: la cartella principale o index.html (non le altre pagine del sito) */
  const scope = new URL(self.registration.scope).pathname;
  const isApp = same && (url.pathname === scope || url.pathname === scope + 'index.html');
  /* copia salvata: la pagina esatta o, per l'app, index.html */
  const saved = () => caches.match(req, { ignoreSearch: true })
    .then(r => r || (req.mode === 'navigate' && isApp ? caches.match('index.html') : null));
  e.respondWith(
    fetch(req, same ? { cache: 'no-cache' } : undefined)
      .then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          /* la copia di riserva dell'app resta sempre quella dell'ultima apertura */
          const appCopy = isApp && req.mode === 'navigate' ? res.clone() : null;
          caches.open(CACHE).then(c => {
            c.put(req, copy);
            if (appCopy) c.put('index.html', appCopy);
          });
          return res;
        }
        /* il sito risponde con un errore (pagina sparita, sito spento, problemi di GitHub):
           meglio l'ultima versione salvata che una pagina d'errore */
        /* una pagina che non esiste (404) resta «non trovata»: mai la vecchia copia dell'app */
        if (res && res.status === 404 && !isApp) return res;
        return saved().then(r => r || res);
      })
      .catch(() => saved().then(r => r || Response.error()))
  );
});
