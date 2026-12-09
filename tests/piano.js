/* Prove automatiche del piano di studio.
   Si avviano dal Terminale, senza browser né internet:
     osascript -l JavaScript tests/piano.js
   Caricano lo script di index.html in un ambiente finto (niente pagina vera),
   costruiscono situazioni tipo e controllano che il piano rispetti le regole.
   Scrivono «TUTTO OK» oppure l'elenco dei problemi. */
ObjC.import('Foundation');

function run(argv) {
  const here = $.NSString.stringWithString($.NSProcessInfo.processInfo.environment.objectForKey('PWD')).js;
  const path = argv[0] || here + '/index.html';
  const html = $.NSString.stringWithContentsOfFileEncodingError(path, 4, null).js;
  if (!html) return 'Non trovo index.html: avvia la prova dalla cartella del progetto';
  const a = html.lastIndexOf('<script>\n{'), b = html.lastIndexOf('}\n</script>');
  const code = html.slice(a + 8, b) + 'globalThis.__api={S,today,addD,diffD,wdi,regen,buildPlan,chapters,readInfo,readOn,doneByFile,parseLocal,applyActions,rateChapter,loadDemo,clearDemo,isDemo,migrate,mainT,optT,availMin,COLS,NOLIM,whyLine,examProg,withUndo};\n}';

  /* ---------- ambiente finto: una pagina che accetta tutto e non fa niente ---------- */
  const dummy = () => {
    const f = function () { return P; };
    const P = new Proxy(f, {
      get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} :
        k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'style' ? {} : k === 'dataset' ? {} :
        k === 'textContent' || k === 'innerHTML' || k === 'value' ? '' : P,
      set: () => true, apply: () => P
    });
    return P;
  };
  const D = dummy(), store = {};
  globalThis.document = { querySelector: () => D, querySelectorAll: () => [], getElementById: () => D, createElement: () => D,
    addEventListener() {}, removeEventListener() {}, body: D, head: D, documentElement: D, activeElement: null };
  globalThis.window = globalThis;
  globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
  globalThis.navigator = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', maxTouchPoints: 0, storage: {} };
  globalThis.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, clear: () => { for (const k in store) delete store[k]; } };
  globalThis.location = { hash: '', protocol: 'file:', href: 'file:///test', origin: 'file://', reload() {} };
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
  globalThis.innerWidth = 1280; globalThis.innerHeight = 800; globalThis.devicePixelRatio = 2;
  globalThis.setTimeout = () => 0; globalThis.clearTimeout = () => {}; globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
  globalThis.requestAnimationFrame = () => 0;
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
  globalThis.structuredClone = globalThis.structuredClone || (v => v === undefined ? v : JSON.parse(JSON.stringify(v)));
  globalThis.confirm = () => true; globalThis.scrollTo = () => {};
  globalThis.console = globalThis.console || { log() {}, error() {} };

  try { (0, eval)(code); } catch (e) { return 'ERRORE nel caricare lo script: ' + e + '\n' + (e.stack || ''); }
  const api = globalThis.__api;
  if (!api) return 'ERRORE: funzioni dell\'app non trovate';
  const { S, today, addD, diffD, wdi } = api;
  const fails = [], notes = [];
  let checks = 0;
  const ok = (cond, msg) => { checks++; if (!cond) fails.push(msg); };

  const reset = () => {
    S.core = JSON.parse(JSON.stringify({ exams: [], files: [], settings: { hours: [null, null, null, null, null, null, null], hv: 2, cv: 2, pph: 8, start: today(), maxSubj: 2, pause: [], revSpeed: 2, fastSpeed: 5, hoursOverride: {}, srsOn: true, srsMax: 4 },
      profile: { tech: [], best: '', sess: 45, reviews: '2', diff: '', notes: '' }, insights: null, strategy: null, timer: null, memory: [], rules: [], aiLast: null, srs: {}, questions: [] }));
    S.plan = { plan: null }; S.logs = { logs: [] };
  };
  const T = today();
  const ex = (id, name, days, extra = {}) => ({ id, name, date: addD(T, days), color: '#ff2d44', pph: null, ...extra });
  const file = (id, examId, pages, pre = 0, extra = {}) => ({ id, examId, name: 'Mat ' + id, pages, pre, outline: [], diff: 2, ...extra });
  const tasksOf = () => S.plan.plan.days.flatMap(d => d.tasks.map(k => ({ ...k, date: d.date })));

  /* controlli validi per ogni piano */
  function invariants(tag) {
    const P = S.plan.plan, all = tasksOf(), dbf = api.doneByFile(), st = S.core.settings;
    ok(P && Array.isArray(P.days), `${tag}: piano mancante`);
    ok(P.days.every((d, i, a) => !i || a[i - 1].date < d.date), `${tag}: giorni non in ordine o doppi`);
    for (const k of all) {
      const e = S.core.exams.find(x => x.id === k.examId);
      ok(!!e, `${tag}: compito di un esame che non esiste`);
      if (!e) continue;
      if (k.date >= T) {
        ok(k.date < e.date, `${tag}: compito di ${e.name} il ${k.date}, a esame già fatto (${e.date})`);
        ok(!(st.pause || []).includes(k.date), `${tag}: compito in un giorno di pausa (${k.date})`);
        ok(!S.core.exams.some(x => x.date === k.date), `${tag}: compito in un giorno d'esame (${k.date})`);
        ok(!e.start || k.date >= e.start, `${tag}: ${e.name} studiato il ${k.date} prima della data di inizio ${e.start}`);
      }
      if (k.type !== 'simulazione') {
        const f = S.core.files.find(x => x.id === k.fileId);
        ok(!!f, `${tag}: compito di un materiale che non esiste`);
        if (f) ok(k.from >= 1 && k.to <= f.pages && k.from <= k.to, `${tag}: pagine fuori dal materiale (${k.from}-${k.to} di ${f.pages})`);
      }
      ok(k.min > 0 && k.min < 13 * 60, `${tag}: durata strana (${k.min} min)`);
    }
    /* prima lettura: dalle pagine già fatte fino alla fine, senza buchi né sovrapposizioni */
    for (const f of S.core.files) {
      const e = S.core.exams.find(x => x.id === f.examId);
      if (!e || e.date <= T) continue;
      const st2 = all.filter(k => k.fileId === f.id && k.type === 'studio' && k.date >= T && !k.done).sort((a, b) => a.from - b.from);
      let next = (dbf[f.id] || 0) + 1;
      for (const k of st2) { ok(k.from === next, `${tag}: ${f.name} prima lettura salta o ripete pagine (atteso ${next}, trovato ${k.from})`); next = k.to + 1; }
      const warned = (P.warns || []).some(w => w.startsWith(e.name));
      if (!warned && st2.length) ok(next - 1 === f.pages, `${tag}: ${f.name} prima lettura non arriva alla fine (${next - 1} di ${f.pages}) senza avviso`);
      /* le fasi non si scavalcano: il ripasso dello stesso materiale viene dopo la prima lettura */
      const lastStudy = st2.length ? st2[st2.length - 1].date : null;
      const firstRev = all.filter(k => k.fileId === f.id && k.type === 'ripasso' && k.date >= T).map(k => k.date).sort()[0];
      if (lastStudy && firstRev) ok(firstRev >= lastStudy, `${tag}: ${f.name} ripasso (${firstRev}) prima della fine della prima lettura (${lastStudy})`);
    }
    /* limiti di ore: i compiti obbligatori non li superano */
    for (const d of P.days) if (d.date >= T) {
      const lim = api.availMin(d.date);
      if (lim < api.NOLIM) { const m = api.mainT(d.tasks).reduce((a, k) => a + k.min, 0); ok(m <= lim + 20, `${tag}: ${d.date} supera il limite di ore (${m} min su ${lim})`); }
      ok(api.optT(d.tasks).length <= (+st.srsMax || 4), `${tag}: ${d.date} troppi ripassi brevi`);
    }
    /* ripassi brevi: solo capitoli già letti (prima di quel giorno) */
    for (const k of all.filter(k => k.type === 'richiamo' && k.date >= T)) {
      const f = S.core.files.find(x => x.id === k.fileId);
      const readBefore = (dbf[f.id] || 0) >= k.to || all.some(s => s.fileId === f.id && s.type === 'studio' && s.date < k.date && s.to >= k.to);
      ok(readBefore, `${tag}: ripasso breve di pagine ${k.from}-${k.to} il ${k.date} prima di averle lette`);
    }
  }

  /* ---------- 1. un esame, pagine già studiate ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 40)]; S.core.files = [file('f1', 'F', 400, 280)];
  api.regen(); invariants('1 un esame');
  ok(tasksOf().some(k => k.type === 'simulazione'), '1: manca il giorno di domande d\'esame');
  ok(tasksOf().filter(k => k.type === 'studio')[0]?.from === 281, '1: la prima lettura non riparte da pagina 281');

  /* ---------- 2. due esami, scadenza, pause, limite di ore ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 30), ex('G', 'Genetica', 50)];
  S.core.files = [file('f1', 'F', 300, 100), file('g1', 'G', 250, 0)];
  S.core.rules = [{ id: 'r1', kind: 'deadline', examId: 'F', phase: 'studio', by: addD(T, 14) }];
  S.core.settings.pause = [addD(T, 3), addD(T, 4)];
  S.core.settings.hours[wdi(addD(T, 5))] = 2;
  api.regen(); invariants('2 scadenza e pause');
  {
    const lastF = tasksOf().filter(k => k.examId === 'F' && k.type === 'studio').map(k => k.date).sort().pop();
    const warned = (S.plan.plan.warns || []).some(w => w.includes('entro il'));
    ok(warned || lastF <= addD(T, 14), `2: Fisiologia finisce la prima lettura il ${lastF}, dopo la scadenza`);
  }

  /* ---------- 2b. scadenza in ogni giorno della settimana, senza limiti: si finisce sempre ---------- */
  for (let o = 20; o < 27; o++) {
    reset();
    S.core.exams = [ex('F', 'Fisiologia', 40)]; S.core.files = [file('f1', 'F', 420, 60)];
    S.core.rules = [{ id: 'r1', kind: 'deadline', examId: 'F', phase: 'studio', by: addD(T, o) }];
    api.regen(); invariants('2b scadenza +' + o);
    ok(!(S.plan.plan.warns || []).length, `2b: scadenza il ${addD(T, o)} (giorno ${wdi(addD(T, o))}) senza limiti, ma il piano dice: ${(S.plan.plan.warns || [])[0]}`);
  }

  /* ---------- 3. materia in pausa, anche solo il sabato ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 35), ex('G', 'Genetica', 45)];
  S.core.files = [file('f1', 'F', 200, 0), file('g1', 'G', 200, 0)];
  S.core.rules = [{ id: 'h1', kind: 'hold', examId: 'G', from: addD(T, 2), to: addD(T, 9) }, { id: 'h2', kind: 'hold', examId: 'F', from: T, to: addD(T, 30), wd: 6 }];
  api.regen(); invariants('3 pause di materia');
  ok(!tasksOf().some(k => k.examId === 'G' && k.date >= addD(T, 2) && k.date <= addD(T, 9)), '3: Genetica ha compiti durante la pausa');
  ok(!tasksOf().some(k => k.examId === 'F' && wdi(k.date) === 6 && k.date <= addD(T, 30)), '3: Fisiologia ha compiti di sabato');

  /* ---------- 4. esame che si inizia più avanti ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 30), ex('A', 'Anatomia', 60, { start: addD(T, 20) })];
  S.core.files = [file('f1', 'F', 150, 0), file('a1', 'A', 300, 0)];
  api.regen(); invariants('4 data di inizio');

  /* ---------- 5. troppo poco tempo: deve avvisare, non rompersi ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 4)]; S.core.files = [file('f1', 'F', 900, 0)];
  S.core.settings.hours = [2, 2, 2, 2, 2, 2, 2];
  api.regen(); invariants('5 poco tempo');
  ok((S.plan.plan.warns || []).length > 0, '5: con 900 pagine in 4 giorni e 2 ore al giorno manca l\'avviso');

  /* ---------- 6. oggi fatto in parte: le pagine restanti si spostano, le spunte restano ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 30), ex('G', 'Genetica', 40)];
  S.core.files = [file('f1', 'F', 300, 0), file('g1', 'G', 200, 0)];
  api.regen();
  {
    const td = S.plan.plan.days.find(d => d.date === T), k = td && api.mainT(td.tasks).find(x => x.type === 'studio');
    ok(!!k, '6: nessun compito oggi');
    if (k) {
      const half = Math.max(1, Math.floor((k.to - k.from + 1) / 2));
      S.logs.logs.push({ id: 'l1', date: T, type: 'studio', fileId: k.fileId, pages: half, from: k.from, to: k.from + half - 1, min: 30, focus: 3, comp: 3, hour: 10, taskId: k.id });
      k.done = true;
      api.regen(addD(T, 1)); invariants('6 dopo una sessione parziale');
      const still = S.plan.plan.days.find(d => d.date === T)?.tasks.find(x => x.id === k.id);
      ok(still && still.done, '6: la spunta di oggi è sparita');
      api.regen(); invariants('6 ricalcolo da oggi');
      ok(S.plan.plan.days.find(d => d.date === T)?.tasks.some(x => x.id === k.id && x.done), '6: rifacendo il piano da oggi la spunta di oggi è sparita');
    }
  }

  /* ---------- 7. capitoli dall'indice, ripassi brevi e valutazione ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 45)];
  S.core.files = [file('f1', 'F', 300, 120, { outline: [{ t: 'Cellula', p: 1 }, { t: '— Membrana', p: 5 }, { t: 'Muscolo', p: 41 }, { t: 'Cuore', p: 90 }, { t: 'Circolo', p: 160 }, { t: 'Rene', p: 230 }] })];
  {
    const cs = api.chapters(S.core.files[0]);
    ok(cs.length >= 5 && cs[0].a === 1 && cs[cs.length - 1].b === 300, '7: capitoli dall\'indice sbagliati');
    ok(cs.every((c, i) => !i || c.a === cs[i - 1].b + 1), '7: i capitoli hanno buchi o si sovrappongono');
    ok(cs.every(c => c.b - c.a + 1 <= 46), '7: capitoli lunghi non divisi');
    api.regen(); invariants('7 ripassi brevi');
    ok(tasksOf().some(k => k.type === 'richiamo' && k.date === T), '7: nessun ripasso breve oggi pur avendo capitoli già letti');
    const k0 = cs[0].k, r = api.rateChapter(k0, 2, false, T);
    ok(S.core.srs[k0].due === addD(T, 7) && r.iv === 7, '7: «bene» al primo ripasso non porta a 7 giorni');
    api.rateChapter(k0, 0, false, T);
    ok(S.core.srs[k0].due === addD(T, 1) && S.core.srs[k0].lvl === 0, '7: «poco» non riporta a domani');
    api.regen(addD(T, 1)); invariants('7 dopo valutazione');
    S.core.settings.srsOn = false; api.regen();
    ok(!tasksOf().some(k => k.type === 'richiamo' && k.date >= T && !k.done), '7: ripassi brevi spenti ma ancora nel piano');
  }

  /* ---------- 8. esempio: si crea e si cancella senza toccare i dati veri ---------- */
  reset();
  api.loadDemo(); ok(api.isDemo(), '8: l\'esempio non si crea'); invariants('8 esempio');
  S.core.exams.push(ex('V', 'Vera', 50)); S.core.files.push(file('v1', 'V', 100, 0));
  api.clearDemo();
  ok(!api.isDemo() && S.core.exams.length === 1 && S.core.exams[0].id === 'V', '8: cancellando l\'esempio sparisce anche l\'esame vero');
  ok(!(S.core.questions || []).some(q => String(q.fileId).startsWith('demo_')), '8: restano domande dell\'esempio');

  /* ---------- 9. frasi per «Dillo al calendario» ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 40), ex('G', 'Genetica', 50)];
  S.core.files = [file('f1', 'F', 300, 0), file('g1', 'G', 200, 0)];
  const phrase = (q, type) => { const r = api.parseLocal(q); ok(r.actions.some(a => a.type === type), `9: «${q}» non capita (atteso ${type}, trovato ${r.actions.map(a => a.type).join(',') || 'niente'})`); return r; };
  phrase('Dal 24 al 26 non studio', 'pause');
  phrase('Niente Genetica per una settimana', 'hold');
  phrase('Riprendo Genetica', 'resume');
  phrase('Voglio finire Fisiologia entro il ' + +addD(T, 20).slice(8) + ' ' + ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'][+addD(T, 20).slice(5, 7) - 1], 'deadline');
  phrase('Il sabato niente Genetica', 'hold');
  {
    const r = api.parseLocal('Niente Genetica per una settimana');
    api.applyActions(r.actions); api.regen(); invariants('9 dopo una frase');
  }

  /* ---------- 10. dati vecchi o rovinati: migrate non si rompe ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 40)]; S.core.files = [file('f1', 'F', 100, 0), file('x', 'NON_ESISTE', 50, 0)];
  S.core.rules = null; S.core.memory = null; S.core.srs = null; S.core.questions = [{ id: 'q', fileId: 'sparito', q: 'x' }];
  try { api.migrate(); api.regen(); invariants('10 dati vecchi'); } catch (e) { ok(false, '10: migrate o piano si rompono con dati vecchi: ' + e); }
  ok(!S.core.questions.length, '10: restano domande di materiali eliminati');

  /* ---------- 12. casi limite: esame domani, oggi, passato; tante materie con una al giorno ---------- */
  reset();
  S.core.exams = [ex('A', 'Domani', 1), ex('B', 'Oggi', 0), ex('C', 'Passato', -5), ex('D', 'Lontano', 90)];
  S.core.files = [file('a1', 'A', 50, 0), file('b1', 'B', 50, 0), file('c1', 'C', 50, 0), file('d1', 'D', 500, 0)];
  S.core.settings.maxSubj = 1;
  try { api.regen(); invariants('12 casi limite'); } catch (e) { ok(false, '12: il piano si rompe con esami oggi, domani o passati: ' + e); }
  ok(S.plan.plan.days.every(d => d.date < T || new Set(api.mainT(d.tasks).filter(k => k.type !== 'simulazione').map(k => k.examId)).size <= 1), '12: «una materia al giorno» non rispettato');

  /* ---------- 13. «Rispetto a ieri» e «A che punto sei» ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 30)]; S.core.files = [file('f1', 'F', 300, 0)];
  api.regen();
  {
    /* faccio finta che il piano sia di ieri: ieri 20 pagine previste, fatte solo 5 */
    const Y = addD(T, -1), P = S.plan.plan;
    P.genOn = Y; P.days.unshift({ date: Y, tasks: [{ id: 'y1', type: 'studio', examId: 'F', fileId: 'f1', from: 1, to: 20, min: 150 }] });
    const td = P.days.find(d => d.date === T); for (const k of td.tasks) if (k.type === 'studio') { k.from += 20; k.to += 20; }
    S.logs.logs.push({ id: 'l', date: Y, type: 'studio', fileId: 'f1', pages: 5, from: 1, to: 5, min: 40 });
    api.regen(); invariants('13 giorno nuovo');
    const W = S.plan.plan.why;
    ok(W && W.date === T && W.pl.F === 20 && W.dn.F === 5, '13: il confronto con ieri non trova 20 pagine previste e 5 fatte');
    const now = S.plan.plan.days.find(d => d.date === T).tasks.filter(k => k.type === 'studio').reduce((a, k) => a + k.to - k.from + 1, 0);
    const line = api.whyLine('F', now);
    ok(now === (W.was.F || 0) || line.includes('5 su 20'), '13: la riga «rispetto a ieri» non spiega le 5 pagine su 20: ' + line);
    api.regen(); ok(S.plan.plan.why && S.plan.plan.why.pl.F === 20, '13: rifacendo il piano in giornata il confronto con ieri si perde');
    const pr = api.examProg(S.core.exams[0]);
    ok(pr.st[1] === 'indietro di 15 pagine', '13: «A che punto sei» non dice indietro di 15 pagine (dice: ' + pr.st[1] + ')');
  }

  /* lo scarto piccolo si vede anche in Oggi, con lo stesso numero di Andamento */
  reset();
  S.core.exams = [ex('G', 'Genetica', 30)]; S.core.files = [file('g1', 'G', 300, 0)]; api.regen();
  {
    const Y = addD(T, -1), P = S.plan.plan;
    P.days.unshift({ date: Y, tasks: [{ id: 'y1', type: 'studio', examId: 'G', fileId: 'g1', from: 1, to: 10, min: 60 }] });
    S.logs.logs.push({ id: 'l', date: Y, type: 'studio', fileId: 'g1', pages: 6, from: 1, to: 6, min: 40 });
    const pr = api.examProg(S.core.exams[0]);
    ok(pr.st[0] === 'part', '13b: con poche pagine arretrate il colore non è arancio');
    ok(pr.st[1] === 'in linea · −4 pagine', '13b: con 4 pagine indietro Oggi non mostra «in linea · −4 pagine» (dice: ' + pr.st[1] + ')');
  }

  /* ---------- 14. eliminare con «Annulla» ---------- */
  reset();
  S.core.exams = [ex('F', 'Fisiologia', 30)]; S.core.files = [file('f1', 'F', 300, 0)]; api.regen();
  {
    let undo = null; const t = globalThis.document.querySelector('#toast');
    api.withUndo('x', () => { S.core.exams = []; S.core.files = []; api.regen(); });
    ok(!S.core.exams.length, '14: l\'eliminazione non avviene');
  }

  return fails.length ? `PROBLEMI (${fails.length} su ${checks} controlli):\n- ` + [...new Set(fails)].slice(0, 40).join('\n- ') : `TUTTO OK: ${checks} controlli superati`;
}
