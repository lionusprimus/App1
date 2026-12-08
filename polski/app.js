/* Polski – App-Logik */
{
const P = window.POLSKI;
const WEB = 'https://lionusprimus.github.io/App1/polski/';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const IN_FRAME = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const U = '<use href="#fl" x="-50" y="-50" width="100" height="100"/>';
const FL = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${U}</svg>`;
const SPK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/* ---------- Datum ---------- */
const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return day(d); };
const daysUntil = s => { const [y, m, dd] = s.split('-').map(Number); const t = new Date(); t.setHours(0,0,0,0); return Math.round((new Date(y, m - 1, dd) - t) / 864e5); };

/* ---------- Speicher ---------- */
const KEY = 'polski-app-v1';
let S = {xp:0, c:{}, days:[], xpd:{}, goal:30, cat:'hallo', tab:'heute', sub:'cards', gsub:'conj', rev:false, tr:true, own:[], f:{dlg:{}}, badges:[], remind:'19:00'};
try {
  const r = JSON.parse(localStorage.getItem(KEY));
  if (r && typeof r === 'object') {
    if (r.lv && !r.c) { r.c = {}; for (const k in r.lv) r.c[k] = {b: r.lv[k], due: day(), n: 1}; delete r.lv; }
    S = Object.assign(S, r); S.f = Object.assign({dlg:{}}, S.f);
  }
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- Wörter ---------- */
let ALL = [];
const cats = () => P.cats.concat(S.own.length ? [{id:'own', n:'Eigene Wörter'}] : []);
function build() { ALL = P.cats.flatMap(c => c.w.map(([pl, de]) => ({pl, de, c:c.id}))).concat(S.own.map(([pl, de]) => ({pl, de, c:'own'}))); if (!cats().some(c => c.id === S.cat) && S.cat !== 'all') S.cat = 'hallo'; }
build();
const pool = () => S.cat === 'all' ? ALL : ALL.filter(w => w.c === S.cat);

/* ---------- Verteilte Wiederholung (Leitner-Boxen) ---------- */
const IV = [0, 1, 2, 4, 8, 16, 32, 64];
const box = w => S.c[w.pl] ? S.c[w.pl].b : 0;
const isNew = w => !S.c[w.pl];
const isDue = w => !!S.c[w.pl] && S.c[w.pl].due <= day();
const known = w => box(w) >= 3;
function grade(w, ok) {
  const c = S.c[w.pl] || {b:0, due:day(), n:0};
  c.n++;
  if (ok) { c.b = Math.min(7, c.b + 1); c.due = addDays(IV[c.b]); }
  else { c.b = Math.max(0, c.b - 2); c.due = day(); }
  S.c[w.pl] = c; save();
}
function order(ws) { // fällige zuerst, dann neue, dann Rest nach Box
  const rank = w => isDue(w) ? 0 : isNew(w) ? 1 : 2;
  return shuffle(ws).sort((a, b) => rank(a) - rank(b) || box(a) - box(b));
}
const stage = w => { if (isNew(w)) return ['Neu', 'n']; if (isDue(w)) return ['Fällig', 'd']; if (known(w)) return ['Sitzt', 'k']; return ['Lernt', '']; };

/* ---------- XP, Level, Serie ---------- */
const xpToday = () => S.xpd[day()] || 0;
const lvStart = n => 25 * (n - 1) * n;
const level = xp => { let n = 1; while (lvStart(n + 1) <= xp) n++; return n; };
function streak() { const set = new Set(S.days); const d = new Date(); let n = 0; if (!set.has(day(d))) d.setDate(d.getDate() - 1); while (set.has(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function addXp(n) {
  const before = level(S.xp), goalBefore = xpToday() >= S.goal;
  S.xp += n; const t = day(); S.xpd[t] = (S.xpd[t] || 0) + n;
  if (!S.days.includes(t)) { S.days.push(t); S.days = S.days.slice(-400); }
  const keys = Object.keys(S.xpd).sort(); if (keys.length > 60) for (const k of keys.slice(0, keys.length - 60)) delete S.xpd[k];
  save(); stats();
  if (level(S.xp) > before) toast(`Level ${level(S.xp)} erreicht!`);
  else if (!goalBefore && xpToday() >= S.goal) toast('Tagesziel geschafft!');
  badgeCheck();
}
function stats() {
  $('#sLv').textContent = level(S.xp);
  $('#sStreak').textContent = streak();
  $('#sToday').textContent = xpToday() + ' / ' + S.goal;
}

/* ---------- Abzeichen ---------- */
const kc = () => ALL.filter(known).length;
const BADGES = [
  ['first','Erstes Wort','Dein erstes Wort gelernt',() => Object.keys(S.c).length > 0],
  ['w10','10 Wörter','10 Wörter sitzen',() => kc() >= 10],
  ['w50','50 Wörter','50 Wörter sitzen',() => kc() >= 50],
  ['w100','100 Wörter','100 Wörter sitzen',() => kc() >= 100],
  ['w250','250 Wörter','250 Wörter sitzen',() => kc() >= 250],
  ['s3','Dranbleiber','3 Tage am Stück',() => streak() >= 3],
  ['s7','Eine Woche','7 Tage am Stück',() => streak() >= 7],
  ['s30','Ein Monat','30 Tage am Stück',() => streak() >= 30],
  ['goal','Ziel erreicht','Tagesziel geschafft',() => xpToday() >= S.goal],
  ['quiz','Fehlerfrei','Ein Quiz ohne Fehler',() => !!S.f.perfect],
  ['dlg1','Erstes Gespräch','Einen Dialog geschafft',() => Object.keys(S.f.dlg).length >= 1],
  ['dlgall','Smalltalk-Profi','Alle Dialoge geschafft',() => P.dialogs.every(d => S.f.dlg[d.id])],
  ['gram','Grammatik-Fan','25 Grammatikaufgaben richtig',() => (S.f.gram || 0) >= 25],
  ['ear','Gutes Ohr','20 Wörter nach Gehör richtig',() => (S.f.ear || 0) >= 20],
  ['voice','Sprachtalent','10 Wörter richtig ausgesprochen',() => (S.f.voice || 0) >= 10],
  ['l5','Level 5','Level 5 erreicht',() => level(S.xp) >= 5],
  ['l10','Level 10','Level 10 erreicht',() => level(S.xp) >= 10]
];
function badgeCheck() {
  for (const [id, n, , test] of BADGES) if (!S.badges.includes(id) && test()) { S.badges.push(id); save(); setTimeout(() => toast('Neues Abzeichen: ' + n), 900); }
}

/* ---------- Toast ---------- */
let toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

/* ---------- Sprachausgabe ---------- */
const TTS = 'speechSynthesis' in window;
if (!TTS) document.body.classList.add('nott');
let voice = null, warned = false;
const pickV = () => { try { voice = speechSynthesis.getVoices().find(v => /^pl/i.test(v.lang)) || null; } catch (e) {} };
if (TTS) { pickV(); try { speechSynthesis.onvoiceschanged = pickV; } catch (e) {} }
function say(t, rate = .85) {
  if (!TTS) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/…/g, '')); u.lang = 'pl-PL'; if (voice) u.voice = voice; u.rate = rate;
    speechSynthesis.speak(u);
    if (!voice && !warned) setTimeout(() => { if (!voice && !warned) { warned = true; toast('Keine polnische Stimme gefunden. In den Systemeinstellungen kannst du Polnisch nachinstallieren.'); } }, 500);
  } catch (e) { toast('Audio klappt in diesem Browser leider nicht'); }
}
const sayBtn = (t, cls = 'btn ghost slim', label = 'Anhören') => `<button class="${cls} say" data-say="${esc(t)}">${SPK}<span>${label}</span></button>`;

/* ---------- Spracherkennung ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

/* ---------- Vergleich ---------- */
const norm = s => s.toLowerCase().replace(/[…?!.,;:„“"]/g, '').replace(/\s+/g, ' ').trim();
const plain = s => s.replace(/[ąćęłńóśźż]/g, c => ({ą:'a',ć:'c',ę:'e',ł:'l',ń:'n',ó:'o',ś:'s',ź:'z',ż:'z'}[c]));
function compare(input, target) { const v = norm(input), t = norm(target); if (v === t) return 'ok'; if (plain(v) === plain(t)) return 'near'; return 'bad'; }

/* ---------- Bausteine ---------- */
const head = (label, i, n, right = '') => `<div class="meta"><span>${label} ${Math.min(i + 1, n)} von ${n}</span>${right}</div><div class="prog"><i style="width:${i / n * 100}%"></i></div>`;
let again = null;
function done(t, sub, fn, extra = '') {
  again = fn;
  $('#stage').innerHTML = `<div class="done">${FL}<h2>${esc(t)}</h2><p>${esc(sub)}</p><div class="acts"><button class="btn pri" id="restart">Nochmal</button>${extra || '<button class="btn ghost" id="nextcat">Nächste Kategorie</button>'}</div></div>`;
}
const keys = dis => `<div class="keys" aria-label="Polnische Buchstaben">${'ąćęłńóśźż'.split('').map(c => `<button class="key" data-k="${c}"${dis ? ' disabled' : ''}>${c}</button>`).join('')}</div>`;
const fbHtml = (r, target, extra = '') => !r ? '' : r === 'ok' ? `<div class="fb ok">Perfekt! ${esc(target)}${extra}</div>` : r === 'near' ? `<div class="fb near">Fast! Richtig geschrieben: <b>${esc(target)}</b>. Achte auf die polnischen Buchstaben.${extra}</div>` : `<div class="fb bad">Richtig wäre: <b>${esc(target)}</b>${extra}</div>`;
const webLink = `<a href="${WEB}" target="_blank" rel="noopener">Web-Version</a>`;

/* ================= HEUTE ================= */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S.tab === 'heute') heute(); });
function heute() {
  const due = ALL.filter(isDue).length, fresh = ALL.filter(isNew).length;
  const xt = xpToday(), pct = Math.min(1, xt / S.goal), C = 2 * Math.PI * 38;
  const lv = level(S.xp), a = lvStart(lv), b = lvStart(lv + 1);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches;
  $('#stage').innerHTML = `
  <div class="hgrid">
    <div class="tile"><span class="lab">Tagesziel</span><div class="ringw"><svg class="ring" viewBox="0 0 84 84"><circle class="bgc" cx="42" cy="42" r="38"/><circle class="fgc" cx="42" cy="42" r="38" style="stroke-dasharray:${(pct * C).toFixed(1)} ${C.toFixed(1)}"/></svg><div><div class="big">${xt}</div><p class="small">von ${S.goal} XP heute</p></div></div></div>
    <div class="tile"><span class="lab">Level ${lv}</span><div class="big">${S.xp} <span style="font-size:16px;font-weight:700;color:var(--mute)">XP</span></div><div class="lvbar"><i style="width:${(S.xp - a) / (b - a) * 100}%"></i></div><p class="small">Noch ${b - S.xp} XP bis Level ${lv + 1} · ${streak()} ${streak() === 1 ? 'Tag' : 'Tage'} am Stück</p></div>
    <div class="tile due"><span class="lab">Wiederholung</span><div class="big">${due}</div><p class="small">${due === 1 ? 'Wort ist' : 'Wörter sind'} heute fällig · ${fresh} noch neu · ${kc()} sitzen</p><button class="btn pri" id="review" style="margin-top:auto">${due ? 'Jetzt wiederholen' : 'Neue Wörter lernen'}</button></div>
  </div>
  <div class="sec"><h3>Abzeichen <span class="small" style="font-weight:600">${S.badges.length} von ${BADGES.length}</span></h3>
  <div class="badges">${BADGES.map(([id, n, d]) => `<div class="bdg${S.badges.includes(id) ? '' : ' off'}">${FL}<b>${esc(n)}</b><span>${esc(d)}</span></div>`).join('')}</div></div>
  <div class="sec"><h3>Einstellungen</h3><div class="set">
    <div class="row"><div><b>Tagesziel</b><p class="small">So viele XP willst du pro Tag sammeln.</p></div><div class="ctl">${[20, 30, 50, 100].map(g => `<button class="sp" data-goal="${g}" aria-pressed="${S.goal === g}">${g} XP</button>`).join('')}</div></div>
    <div class="row"><div><b>Tägliche Erinnerung</b><p class="small">Trägt einen täglichen Termin in deinen Kalender ein, der dich ans Üben erinnert.</p></div><div class="ctl"><input class="tinp" type="time" id="rtime" value="${esc(S.remind)}" aria-label="Uhrzeit"><button class="btn ghost" id="ics">In Kalender eintragen</button></div>${IN_FRAME ? `<p class="note" style="flex-basis:100%">Der Kalender-Download klappt nur in der ${webLink}.</p>` : ''}</div>
    <div class="row"><div><b>Auf allen Geräten lernen</b><p class="small">Kopiere den Sync-Code hier und füge ihn auf dem anderen Gerät ein. Der Fortschritt wird zusammengeführt, es geht nichts verloren.</p></div><div class="ctl"><button class="btn ghost" id="sync">Sync-Code kopieren</button></div>
      <textarea class="tinp" id="synctxt" placeholder="Sync-Code vom anderen Gerät hier einfügen …" aria-label="Sync-Code"></textarea><div class="ctl"><button class="btn pri" id="syncin">Code übernehmen</button>${IN_FRAME ? '' : '<button class="btn ghost" id="bak">Backup-Datei speichern</button>'}<label class="btn ghost" style="cursor:pointer">Backup laden<input type="file" id="bakin" accept=".json,application/json" hidden></label></div></div>
    <div class="row"><div><b>Als App installieren</b><p class="small">${standalone ? 'Läuft schon als App.' : ios ? 'In Safari: Teilen-Symbol → „Zum Home-Bildschirm“. Danach funktioniert Polski auch offline.' : 'Polski kommt als App auf deinen Homescreen und funktioniert auch offline.'}</p></div><div class="ctl">${installEvt ? '<button class="btn pri" id="install">Installieren</button>' : IN_FRAME ? `<a class="btn ghost" href="${WEB}" target="_blank" rel="noopener">Web-Version öffnen</a>` : ''}</div></div>
    <div class="row"><div><b>Neu anfangen</b><p class="small">Löscht XP, Serie, Abzeichen und Lernstand auf diesem Gerät.</p></div><div class="ctl"><button class="btn ghost" id="reset">Fortschritt löschen</button></div></div>
  </div></div>`;
}
function startReview() {
  const due = order(ALL.filter(isDue)).slice(0, 50);
  const inCat = ALL.filter(w => isNew(w) && (S.cat === 'all' || w.c === S.cat));
  const fresh = inCat.concat(ALL.filter(w => isNew(w) && !inCat.includes(w))).slice(0, 10);
  const deck = due.concat(fresh);
  if (!deck.length) { toast('Alles gelernt und nichts fällig. Stark!'); return; }
  S.tab = 'ueben'; S.sub = 'cards'; save(); nav(false);
  startCards(deck, 'Wiederholung');
}

/* ================= KARTEIKARTEN ================= */
let D = {};
function startCards(deck, label) {
  if (!deck) deck = order(pool()).slice(0, 20);
  D = {deck, i:0, flip:false, known:0, total:deck.length, label:label || ''};
  cards();
}
function cards() {
  if (D.i >= D.deck.length) return done(D.label ? 'Wiederholung geschafft!' : 'Stapel geschafft!', `${D.known} von ${D.total} Karten wusstest du direkt. +${D.known * 2} XP`, () => D.label ? startReview() : startCards());
  const w = D.deck[D.i], f = S.rev ? w.de : w.pl, b = S.rev ? w.pl : w.de, [st, sc] = stage(w);
  $('#stage').innerHTML = head('Karte', D.i, D.deck.length, `<span><span class="tag ${sc}">${st}</span> <button class="link" id="rev">${S.rev ? 'DE → PL' : 'PL → DE'}</button></span>`) + `
  <div class="flip${D.flip ? ' on' : ''}" id="fc" role="button" tabindex="0" aria-label="Karte umdrehen">
   <div class="flip-in"><div class="face front">${FL}<span class="h">${S.rev ? 'Deutsch' : 'Polnisch'}</span><span class="w">${esc(f)}</span><span class="h">Tippen oder Leertaste zum Umdrehen</span></div>
   <div class="face back">${FL}<span class="h">${S.rev ? 'Polnisch' : 'Deutsch'}</span><span class="w">${esc(b)}</span><span class="h">${esc(f)}</span></div></div></div>
  <div class="acts">${sayBtn(w.pl, 'btn ghost')}</div>
  <div class="acts"><button class="btn no" id="again">Nochmal<kbd>1</kbd></button><button class="btn yes" id="know">Kann ich<kbd>2</kbd></button></div>`;
}
function cardAns(ok) {
  const w = D.deck[D.i]; grade(w, ok);
  if (ok) { D.known++; addXp(2); } else if (D.deck.length < D.total * 3) D.deck.push(w);
  D.i++; D.flip = false; cards();
}

/* ================= QUIZ ================= */
let Q = {};
function startQuiz() {
  const p = pool(), src = p.length >= 4 ? p : ALL;
  if (!p.length) return empty();
  Q = {qs: order(p).slice(0, 10).map(w => ({w, rev: Math.random() < .5, opts: shuffle([w, ...shuffle(src.filter(x => x !== w && x.de !== w.de)).slice(0, 3)])})), i:0, score:0, ans:null};
  quiz();
}
function quiz() {
  if (Q.i >= Q.qs.length) { if (Q.score === Q.qs.length && Q.qs.length >= 5) { S.f.perfect = true; save(); badgeCheck(); } return done(Q.score >= Q.qs.length * .8 ? 'Super gemacht!' : 'Quiz fertig', `${Q.score} von ${Q.qs.length} richtig. +${Q.score * 5} XP`, startQuiz); }
  const q = Q.qs[Q.i], a = Q.ans;
  const fb = a == null ? '' : (q.opts[a] === q.w ? `<div class="fb ok">Richtig! ${esc(q.w.pl)} = ${esc(q.w.de)}</div>` : `<div class="fb bad">Leider nicht. ${esc(q.w.pl)} heißt „${esc(q.w.de)}“.</div><div class="acts"><button class="btn pri" id="next">Weiter</button></div>`);
  $('#stage').innerHTML = head('Frage', Q.i, Q.qs.length, `<span>${Q.score} richtig</span>`) + `
  <div class="qhead"><div><p class="qsub">${q.rev ? 'Wie sagt man das auf Polnisch?' : 'Was heißt das auf Deutsch?'}</p><div class="q">${esc(q.rev ? q.w.de : q.w.pl)}</div></div>${q.rev ? '' : sayBtn(q.w.pl)}</div>
  <div class="opts">${q.opts.map((o, k) => { let c = ''; if (a != null) { if (o === q.w) c = ' ok'; else if (k === a) c = ' bad'; } return `<button class="opt${c}" data-o="${k}"${a != null ? ' disabled' : ''}><span>${esc(q.rev ? o.pl : o.de)}</span><kbd>${k + 1}</kbd></button>`; }).join('')}</div>${fb}`;
  if (a != null && q.opts[a] !== q.w) $('#next').focus();
}
function quizAns(k) {
  if (Q.ans != null) return;
  const q = Q.qs[Q.i]; Q.ans = k; const ok = q.opts[k] === q.w;
  grade(q.w, ok); if (ok) { Q.score++; addXp(5); }
  say(q.w.pl); quiz();
  if (ok) { const id = Q.i; setTimeout(() => { if (S.tab === 'ueben' && S.sub === 'quiz' && Q.i === id) { Q.i++; Q.ans = null; quiz(); } }, 1000); }
}

/* ================= SCHREIBEN & HÖREN ================= */
let W = {};
function startWrite(mode) {
  if (mode === 'listen' && !TTS) { $('#stage').innerHTML = `<p class="note">Dein Browser kann leider keine Sprachausgabe. Probier Chrome oder Safari.</p>`; return; }
  const p = pool(); if (!p.length) return empty();
  W = {mode, qs: order(p).slice(0, 10), i:0, score:0, res:null, val:'', hint:false};
  write();
}
function write() {
  const L = W.mode === 'listen';
  if (W.i >= W.qs.length) return done(L ? 'Hörrunde fertig' : 'Schreibrunde fertig', `${W.score} von ${W.qs.length} perfekt.`, () => startWrite(W.mode));
  const w = W.qs[W.i], r = W.res;
  const prompt = L ? `<p class="qsub">Hör zu und schreib, was du hörst:</p><div class="acts" style="margin:8px 0 16px">${sayBtn(w.pl, 'btn pri slim', 'Abspielen')}<button class="btn ghost slim say" data-slow="${esc(w.pl)}">Langsam</button><button class="btn ghost slim" id="hint">${W.hint || r ? esc(w.de) : 'Tipp: Bedeutung'}</button></div>` : `<p class="qsub">Schreib das auf Polnisch:</p><div class="q" style="margin-bottom:16px">${esc(w.de)}</div>`;
  $('#stage').innerHTML = head('Wort', W.i, W.qs.length, `<span>${W.score} perfekt</span>`) + prompt + `
  <form id="wf"><input class="inp" id="wi" autocomplete="off" autocapitalize="off" spellcheck="false" lang="pl" placeholder="po polsku …" aria-label="Deine Antwort auf Polnisch" value="${esc(W.val)}"${r ? ' readonly' : ''}></form>
  ${keys(r)}${fbHtml(r, w.pl, L && r ? ` · ${esc(w.de)}` : '')}
  <div class="acts">${r ? `${L ? '' : sayBtn(w.pl, 'btn ghost')}<button class="btn pri" id="next">Weiter</button>` : `<button class="btn ghost" id="giveup">Weiß ich nicht</button><button class="btn pri" id="check">Prüfen</button>`}</div>`;
  if (r) $('#next').focus(); else { $('#wi').focus({preventScroll:true}); }
  if (L && !r && !W.played) { W.played = true; setTimeout(() => say(w.pl), 250); }
}
function check() {
  const w = W.qs[W.i], raw = $('#wi').value; if (!norm(raw)) { toast('Erst etwas eintippen'); return; }
  W.val = raw; W.res = compare(raw, w.pl);
  if (W.res === 'ok') { W.score++; grade(w, true); addXp(W.mode === 'listen' ? 6 : 8); if (W.mode === 'listen') S.f.ear = (S.f.ear || 0) + 1; save(); badgeCheck(); }
  else if (W.res === 'near') addXp(3);
  else grade(w, false);
  if (W.mode !== 'listen') say(w.pl);
  write();
}
const nextW = () => { W.i++; W.res = null; W.val = ''; W.hint = false; W.played = false; write(); };

/* ================= SPRECHEN ================= */
let SP = {};
function startSpeak() {
  if (!SR) { $('#stage').innerHTML = `<div class="center">${FL.replace('<svg', '<svg style="width:90px;height:90px;color:var(--red)"')}<h2 style="margin:10px 0">Sprechen üben</h2><p class="small" style="max-width:46ch;margin:0 auto">Dein Browser hat keine Spracherkennung. Am besten klappt es in Chrome (Android, Windows, Mac) oder Safari (iPhone).</p></div>`; return; }
  const p = pool(); if (!p.length) return empty();
  SP = {qs: order(p).slice(0, 10), i:0, score:0, res:null, heard:'', rec:false};
  speak();
}
function speak() {
  if (SP.i >= SP.qs.length) return done('Sprechrunde fertig', `${SP.score} von ${SP.qs.length} Wörtern richtig ausgesprochen.`, startSpeak);
  const w = SP.qs[SP.i], r = SP.res;
  $('#stage').innerHTML = head('Wort', SP.i, SP.qs.length, `<span>${SP.score} richtig</span>`) + `
  <div class="center"><p class="qsub">Sprich dieses Wort aus:</p><div class="q">${esc(w.pl)}</div><p class="small">${esc(w.de)}</p>
  <button class="mic${SP.rec ? ' on' : ''}" id="mic" aria-label="${SP.rec ? 'Hört zu' : 'Aufnahme starten'}">${MIC}</button>
  <p class="small">${SP.rec ? 'Ich höre zu …' : r ? '' : 'Tippen und deutlich sprechen'}</p></div>
  ${r === 'ok' ? `<div class="fb ok">Super ausgesprochen! Erkannt: „${esc(SP.heard)}“</div>` : r === 'bad' ? `<div class="fb bad">Erkannt: „${esc(SP.heard || '–')}“. Hör es dir an und versuch es nochmal.</div>` : r === 'err' ? `<div class="note">${esc(SP.heard)}${IN_FRAME ? ` Im Chat-Fenster ist das Mikrofon gesperrt, öffne dafür die ${webLink}.` : ''}</div>` : ''}
  <div class="acts">${sayBtn(w.pl, 'btn ghost', 'Vorsprechen lassen')}<button class="btn ${r === 'ok' ? 'pri' : 'ghost'}" id="next">${r === 'ok' ? 'Weiter' : 'Überspringen'}</button></div>`;
}
function listenMic() {
  if (SP.rec) return;
  const w = SP.qs[SP.i];
  let rec; try { rec = new SR(); } catch (e) { SP.res = 'err'; SP.heard = 'Spracherkennung konnte nicht starten.'; return speak(); }
  rec.lang = 'pl-PL'; rec.interimResults = false; rec.maxAlternatives = 5;
  let got = false;
  rec.onresult = e => {
    got = true; const alts = Array.from(e.results[0]).map(a => a.transcript);
    const t = plain(norm(w.pl)); const hit = alts.find(a => { const x = plain(norm(a)); return x === t || x.split(' ').includes(t) || x.includes(t); });
    SP.heard = hit || alts[0] || '';
    if (hit) { SP.res = 'ok'; SP.score++; grade(w, true); S.f.voice = (S.f.voice || 0) + 1; addXp(6); } else SP.res = 'bad';
  };
  rec.onerror = e => { got = true; SP.res = e.error === 'no-speech' ? 'bad' : 'err'; SP.heard = e.error === 'no-speech' ? '' : e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Kein Zugriff aufs Mikrofon. Erlaube es in den Browser-Einstellungen.' : 'Spracherkennung hat nicht geklappt (' + e.error + ').'; };
  rec.onend = () => { SP.rec = false; if (!got) { SP.res = 'bad'; SP.heard = ''; } if (S.sub === 'speak' && S.tab === 'ueben') speak(); };
  try { rec.start(); SP.rec = true; SP.res = null; speak(); } catch (e) { SP.res = 'err'; SP.heard = 'Spracherkennung konnte nicht starten.'; speak(); }
}

/* ================= GRAMMATIK ================= */
let G = {};
function startConj() {
  G = {kind:'conj', qs: Array.from({length:12}, () => ({v: P.verbs[Math.floor(Math.random() * P.verbs.length)], p: Math.floor(Math.random() * 6)})), i:0, score:0, res:null, val:''};
  conj();
}
function conj() {
  if (G.i >= G.qs.length) return done('Konjugation geschafft', `${G.score} von ${G.qs.length} Formen richtig.`, startConj, '<button class="btn ghost" id="tocases">Weiter mit den Fällen</button>');
  const {v, p} = G.qs[G.i], r = G.res, ans = v[2][p];
  $('#stage').innerHTML = head('Aufgabe', G.i, G.qs.length, `<span>${G.score} richtig</span>`) + `
  <p class="qsub">Setz das Verb in die richtige Form (Gegenwart):</p>
  <div class="q" style="margin-bottom:4px">${esc(P.persons[p])} + ${esc(v[0])}</div><p class="small" style="margin-bottom:16px">${esc(P.personsDe[p])} + ${esc(v[1])}</p>
  <form id="wf"><input class="inp" id="wi" autocomplete="off" autocapitalize="off" spellcheck="false" lang="pl" placeholder="${esc(P.persons[p].split(' ')[0])} …" aria-label="Verbform" value="${esc(G.val)}"${r ? ' readonly' : ''}></form>
  ${keys(r)}${fbHtml(r, ans)}
  ${r ? `<div class="conj">${v[2].map((f, k) => `<div class="${k === p ? 'hi' : ''}"><span>${esc(P.persons[k])}</span>${esc(f)}</div>`).join('')}</div>` : ''}
  <div class="acts">${r ? `${sayBtn(P.persons[p].split(' ')[0] + ' ' + ans, 'btn ghost')}<button class="btn pri" id="next">Weiter</button>` : `<button class="btn ghost" id="giveup">Weiß ich nicht</button><button class="btn pri" id="check">Prüfen</button>`}</div>`;
  if (r) $('#next').focus(); else $('#wi').focus({preventScroll:true});
}
function conjCheck(give) {
  const {v, p} = G.qs[G.i], ans = v[2][p];
  if (give) { G.res = 'bad'; G.val = $('#wi').value; return conj(); }
  const raw = $('#wi').value; if (!norm(raw)) { toast('Erst etwas eintippen'); return; }
  G.val = raw; G.res = compare(raw.replace(/^(ja|ty|on|ona|my|wy|oni|one)\s+/i, ''), ans);
  if (G.res === 'ok') { G.score++; S.f.gram = (S.f.gram || 0) + 1; addXp(4); } else if (G.res === 'near') addXp(2);
  conj();
}
function startCases() {
  G = {kind:'cases', qs: shuffle(P.caseQs).slice(0, 10).map(q => { const forms = [...new Set(P.nouns[q[1]])]; const wrong = shuffle(forms.filter(f => f.toLowerCase() !== q[2].toLowerCase())).slice(0, 3); return {q, opts: shuffle([q[2], ...wrong])}; }), i:0, score:0, ans:null};
  cases();
}
const cheat = open => `<details class="cheat"${open ? ' open' : ''}><summary>Spickzettel: die 7 Fälle</summary><table class="ctab stack"><thead><tr><th>Fall</th><th>Deutsch</th><th>Frage</th><th>Beispiel</th></tr></thead><tbody>${P.cases.map(c => `<tr><td>${esc(c[0])}</td><td>${esc(c[1])}</td><td>${esc(c[2])}</td><td>${esc(c[3])}</td></tr>`).join('')}</tbody></table></details>`;
function cases() {
  if (G.i >= G.qs.length) return done('Fälle geübt', `${G.score} von ${G.qs.length} richtig.`, startCases, '<button class="btn ghost" id="toconj">Weiter mit Konjugation</button>');
  const {q, opts} = G.qs[G.i], a = G.ans, startBlank = q[0].startsWith('___');
  const show = f => startBlank ? cap(f) : f;
  const full = q[0].replace('___', show(q[2]));
  const ok = a != null && opts[a] === q[2];
  $('#stage').innerHTML = cheat(G.i === 0 && a == null) + head('Satz', G.i, G.qs.length, `<span>${G.score} richtig</span>`) + `
  <p class="qsub">Welche Form passt? Grundform: <b>${esc(q[1])}</b></p>
  <div class="q" style="margin-bottom:4px">${esc(q[0]).replace('___', `<span class="gap">${a != null ? esc(show(q[2])) : '?'}</span>`)}</div><p class="small" style="margin-bottom:16px">${esc(q[5])}</p>
  <div class="opts">${opts.map((o, k) => { let c = ''; if (a != null) { if (o === q[2]) c = ' ok'; else if (k === a) c = ' bad'; } return `<button class="opt${c}" data-o="${k}"${a != null ? ' disabled' : ''}><span>${esc(show(o))}</span><kbd>${k + 1}</kbd></button>`; }).join('')}</div>
  ${a == null ? '' : `<div class="fb ${ok ? 'ok' : 'bad'}">${ok ? 'Richtig!' : 'Nicht ganz.'} <span class="case">${esc(P.cases[q[3]][0])} · ${esc(P.cases[q[3]][1])}</span>${q[4] ? ` – ${esc(q[4])}` : ''}</div><div class="acts">${sayBtn(full, 'btn ghost')}<button class="btn pri" id="next">Weiter</button></div>`}`;
}
function caseAns(k) {
  if (G.ans != null) return; const {q, opts} = G.qs[G.i]; G.ans = k;
  if (opts[k] === q[2]) { G.score++; S.f.gram = (S.f.gram || 0) + 1; addXp(4); }
  cases(); say(q[0].replace('___', q[2]));
  $('#next') && $('#next').focus();
}

/* ================= DIALOGE ================= */
let DL = null, dlT = 0;
const allDu = () => P.dialogs.flatMap(d => d.lines.filter(l => l[0] === 'du').map(l => l[1]));
function dialogs() {
  DL = null;
  $('#stage').innerHTML = `<p class="small" style="margin-bottom:14px">Spiel echte Alltagsgespräche durch: Lies oder hör, was dein Gegenüber sagt, und wähl die passende Antwort.</p>
  <div class="dl">${P.dialogs.map(d => `<button class="dcard" data-d="${d.id}"><b>${esc(d.t)}</b><span>${esc(d.pl)} · mit ${esc(d.who)}</span><span class="st">${S.f.dlg[d.id] ? 'Geschafft' : ''}</span></button>`).join('')}</div>`;
}
function startDialog(id) {
  const d = P.dialogs.find(x => x.id === id); if (!d) return;
  DL = {d, i:0, shown:[], opts:null, errs:0}; dlT++; dlStep();
}
function dlStep() {
  const {d} = DL; const tok = dlT;
  if (DL.i >= d.lines.length) {
    const first = !S.f.dlg[d.id]; S.f.dlg[d.id] = true; save(); addXp(first ? 15 : 8);
    return dlRender(true);
  }
  const l = d.lines[DL.i];
  if (l[0] === 'sie') {
    DL.opts = null; DL.shown.push(l); DL.i++; dlRender(); say(l[1], .9);
    setTimeout(() => { if (tok === dlT && DL) dlStep(); }, Math.min(2600, 900 + l[1].length * 35));
  } else {
    const wrong = shuffle([...new Set(allDu())].filter(x => x !== l[1])).slice(0, 2);
    DL.opts = shuffle([l[1], ...wrong]); dlRender();
  }
}
function dlRender(fin) {
  const {d} = DL;
  $('#stage').innerHTML = `<div class="meta"><span><b style="color:var(--ink)">${esc(d.t)}</b> · ${esc(d.pl)}</span><span><button class="link" id="tr">Übersetzung ${S.tr ? 'aus' : 'an'}</button> <button class="link" id="dback">Alle Dialoge</button></span></div>
  <div class="chat">${DL.shown.map(l => `<div class="who${l[0] === 'du' ? ' r' : ''}">${l[0] === 'du' ? 'Du' : esc(d.who)}</div><div class="bub ${l[0]}" data-say="${esc(l[1])}">${esc(l[1])}${S.tr ? `<small>${esc(l[2])}</small>` : ''}</div>`).join('')}</div>
  ${fin ? `<div class="fb ok">Gespräch geschafft${DL.errs ? ` mit ${DL.errs} ${DL.errs === 1 ? 'Fehler' : 'Fehlern'}` : ' ohne Fehler'}!</div><div class="acts"><button class="btn ghost" data-d="${d.id}">Nochmal</button><button class="btn pri" id="dback">Nächster Dialog</button></div>`
  : DL.opts ? `<p class="qsub" style="margin-bottom:10px">Deine Antwort:</p><div class="opts" style="grid-template-columns:minmax(0,1fr)">${DL.opts.map((o, k) => `<button class="opt" data-a="${k}"><span>${esc(o)}</span><kbd>${k + 1}</kbd></button>`).join('')}</div>` : '<p class="small">…</p>'}`;
  const c = $('.chat'); if (c && c.lastElementChild) c.lastElementChild.scrollIntoView({block:'nearest', behavior:'smooth'});
}
function dlAns(k, btn) {
  const l = DL.d.lines[DL.i];
  if (DL.opts[k] === l[1]) { DL.shown.push(l); DL.i++; DL.opts = null; addXp(3); say(l[1], .9); dlT++; const tok = dlT; dlRender(); setTimeout(() => { if (tok === dlT && DL) dlStep(); }, 900); }
  else { DL.errs++; btn.classList.add('bad', 'shake'); btn.disabled = true; toast('Passt hier nicht. Lies nochmal, was gesagt wurde.'); }
}

/* ================= AUSSPRACHE ================= */
function laute() {
  $('#stage').innerHTML = `<p class="tip"><b>Betonung:</b> fast immer auf der vorletzten Silbe: dzię-<b>KU</b>-ję, prze-<b>PRA</b>-szam. Tipp auf einen Laut, um das Beispielwort zu hören.</p>
  <div class="abc">${P.letters.map(([l, d, ex, de]) => `<button class="lt" data-say="${esc(ex)}"><b>${esc(l)}</b><span>${esc(d)}</span><span><em>${esc(ex)}</em> · ${esc(de)}</span></button>`).join('')}</div>
  ${TTS ? '' : '<p class="note">Dein Browser kann leider keine Sprachausgabe. Die Erklärungen helfen trotzdem.</p>'}`;
}

/* ================= WÖRTER ================= */
function woerter() {
  const p = pool();
  $('#stage').innerHTML = `<form class="add" id="addf"><input class="tinp" id="apl" placeholder="Polnisch, z. B. pomarańcza" lang="pl" aria-label="Polnisches Wort" autocomplete="off"><input class="tinp" id="ade" placeholder="Deutsch, z. B. Orange" aria-label="Deutsche Bedeutung" autocomplete="off"><button class="btn pri" type="submit">Eigenes Wort hinzufügen</button></form>
  <div class="meta"><span>${p.length} Wörter · ${p.filter(known).length} sitzen · ${p.filter(isDue).length} fällig</span><span>Die App wiederholt jedes Wort in wachsenden Abständen.</span></div>
  ${p.length ? `<table class="stack"><thead><tr><th>Polnisch</th><th>Deutsch</th><th>Stand</th><th>Nächste Wiederholung</th><th></th></tr></thead><tbody>${p.map(w => { const [st, sc] = stage(w); const c = S.c[w.pl]; const nd = !c ? '–' : daysUntil(c.due) <= 0 ? 'heute' : daysUntil(c.due) === 1 ? 'morgen' : `in ${daysUntil(c.due)} Tagen`; return `<tr><td class="pl">${esc(w.pl)}</td><td>${esc(w.de)}</td><td><span class="tag ${sc}">${st}</span></td><td>${nd}</td><td>${TTS ? `<button class="ico" data-say="${esc(w.pl)}" aria-label="${esc(w.pl)} anhören">${SPK}</button>` : ''}${w.c === 'own' ? `<button class="del" data-del="${esc(w.pl)}" aria-label="${esc(w.pl)} löschen">×</button>` : ''}</td></tr>`; }).join('')}</tbody></table>` : '<p class="small">Noch keine Wörter hier.</p>'}`;
}
function empty() { $('#stage').innerHTML = '<p class="small">In dieser Kategorie sind noch keine Wörter. Wähl oben eine andere aus.</p>'; }

/* ================= Sync & Backup ================= */
const pack = () => 'PL1.' + btoa(unescape(encodeURIComponent(JSON.stringify({xp:S.xp, c:S.c, days:S.days, xpd:S.xpd, goal:S.goal, own:S.own, f:S.f, badges:S.badges}))));
function unpack(t) { t = t.trim(); if (t.startsWith('PL1.')) t = decodeURIComponent(escape(atob(t.slice(4)))); const o = JSON.parse(t); if (!o || typeof o !== 'object' || typeof o.c !== 'object') throw 0; return o; }
function merge(o) {
  S.xp = Math.max(S.xp, +o.xp || 0);
  for (const k in o.c || {}) { const a = S.c[k], b = o.c[k]; if (b && typeof b.b === 'number' && (!a || (b.n || 0) > (a.n || 0))) S.c[k] = {b: b.b, due: String(b.due), n: b.n || 0}; }
  S.days = [...new Set(S.days.concat(Array.isArray(o.days) ? o.days.map(String) : []))].sort();
  for (const k in o.xpd || {}) S.xpd[k] = Math.max(S.xpd[k] || 0, +o.xpd[k] || 0);
  S.badges = [...new Set(S.badges.concat(Array.isArray(o.badges) ? o.badges.map(String) : []))];
  const f = o.f || {}; S.f.gram = Math.max(S.f.gram || 0, +f.gram || 0); S.f.ear = Math.max(S.f.ear || 0, +f.ear || 0); S.f.voice = Math.max(S.f.voice || 0, +f.voice || 0); S.f.perfect = S.f.perfect || !!f.perfect; Object.assign(S.f.dlg, f.dlg || {});
  for (const w of Array.isArray(o.own) ? o.own : []) if (Array.isArray(w) && w.length === 2 && !S.own.some(x => x[0] === w[0])) S.own.push([String(w[0]), String(w[1])]);
  save(); build(); stats(); badgeCheck();
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
function ics() {
  const t = ($('#rtime').value || '19:00').split(':'); S.remind = $('#rtime').value || '19:00'; save();
  const d = new Date(); d.setHours(+t[0], +t[1], 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1);
  const f = n => String(n).padStart(2, '0');
  const dt = `${d.getFullYear()}${f(d.getMonth() + 1)}${f(d.getDate())}T${f(d.getHours())}${f(d.getMinutes())}00`;
  const n = new Date(), st = `${n.getUTCFullYear()}${f(n.getUTCMonth() + 1)}${f(n.getUTCDate())}T${f(n.getUTCHours())}${f(n.getUTCMinutes())}00Z`;
  download('polski-erinnerung.ics', ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Polski//Polnisch lernen//DE','BEGIN:VEVENT',`UID:polski-${Date.now()}@polski`,`DTSTAMP:${st}`,`DTSTART:${dt}`,'DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:Polnisch üben (Polski)',`DESCRIPTION:Zeit für deine Polnisch-Runde: ${WEB}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Zeit für Polnisch','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n'), 'text/calendar');
  toast('Kalenderdatei erstellt. Öffne sie, um den Termin einzutragen.');
}

/* ================= Navigation ================= */
const SUBS = {ueben:[['cards','Karteikarten'],['quiz','Quiz'],['write','Schreiben'],['listen','Hören'],['speak','Sprechen']], gram:[['conj','Konjugation'],['cases','Die 7 Fälle']]};
function chips() {
  const show = S.tab === 'ueben' || S.tab === 'woerter';
  $('#cats').innerHTML = !show ? '' : [{id:'all', n:'Alle'}, ...cats()].map(c => { const ws = c.id === 'all' ? ALL : ALL.filter(w => w.c === c.id); const due = ws.filter(isDue).length; return `<button class="chip gl" data-c="${c.id}" aria-pressed="${S.cat === c.id}">${esc(c.n)}<small>${due ? due + ' fällig' : ws.filter(known).length + '/' + ws.length}</small></button>`; }).join('');
}
function subs() {
  const list = SUBS[S.tab]; const cur = S.tab === 'gram' ? S.gsub : S.sub;
  $('#subs').innerHTML = list ? list.map(([id, n]) => `<button class="sp" data-s="${id}" aria-pressed="${cur === id}">${n}</button>`).join('') : '';
}
function nav(run = true) {
  if (TTS) try { speechSynthesis.cancel(); } catch (e) {}
  dlT++;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.t === S.tab));
  subs(); chips(); stats();
  if (!run) return;
  ({heute, ueben: () => ({cards: () => startCards(), quiz: startQuiz, write: () => startWrite('write'), listen: () => startWrite('listen'), speak: startSpeak})[S.sub](), gram: () => S.gsub === 'cases' ? startCases() : startConj(), dlg: dialogs, laute, woerter})[S.tab]();
}

/* ================= Ereignisse ================= */
$('#tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (!t) return; S.tab = t.dataset.t; save(); nav(); window.scrollTo({top:0, behavior:'smooth'}); });
$('#subs').addEventListener('click', e => { const b = e.target.closest('.sp'); if (!b) return; if (S.tab === 'gram') S.gsub = b.dataset.s; else S.sub = b.dataset.s; save(); nav(); });
$('#cats').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; S.cat = c.dataset.c; save(); nav(); });
const st = $('#stage');
st.addEventListener('click', e => {
  const g = s => e.target.closest(s); let b;
  if (b = g('[data-slow]')) return say(b.dataset.slow, .55);
  if (b = g('[data-say]')) return say(b.dataset.say);
  if (g('#review')) return startReview();
  if (g('#fc')) { D.flip = !D.flip; $('#fc').classList.toggle('on', D.flip); return; }
  if (g('#again')) return cardAns(false);
  if (g('#know')) return cardAns(true);
  if (g('#rev')) { S.rev = !S.rev; save(); D.flip = false; return cards(); }
  if (g('#mic')) return listenMic();
  if (g('#hint')) { W.hint = true; return write(); }
  if (b = g('.opt[data-o]')) return S.tab === 'gram' ? caseAns(+b.dataset.o) : quizAns(+b.dataset.o);
  if (b = g('.opt[data-a]')) return dlAns(+b.dataset.a, b);
  if (b = g('[data-d]')) return startDialog(b.dataset.d);
  if (g('#dback')) return dialogs();
  if (g('#tr')) { S.tr = !S.tr; save(); return dlRender(DL.i >= DL.d.lines.length); }
  if (g('#next')) {
    if (S.tab === 'gram') { G.i++; G.res = null; G.ans = null; G.val = ''; return G.kind === 'conj' ? conj() : cases(); }
    if (S.sub === 'quiz') { Q.i++; Q.ans = null; return quiz(); }
    if (S.sub === 'speak') { SP.i++; SP.res = null; SP.heard = ''; return speak(); }
    return nextW();
  }
  if (g('#check')) return S.tab === 'gram' ? conjCheck(false) : check();
  if (g('#giveup')) { if (S.tab === 'gram') return conjCheck(true); const w = W.qs[W.i]; W.val = $('#wi').value; W.res = 'bad'; grade(w, false); return write(); }
  if (b = g('.key')) { const i = $('#wi'); if (!i) return; const s = i.selectionStart ?? i.value.length, en = i.selectionEnd ?? s; i.value = i.value.slice(0, s) + b.dataset.k + i.value.slice(en); i.focus(); i.setSelectionRange(s + 1, s + 1); if (S.tab === 'gram') G.val = i.value; else W.val = i.value; return; }
  if (g('#restart')) return again && again();
  if (g('#nextcat')) { const ids = cats().map(c => c.id); S.cat = ids[(ids.indexOf(S.cat) + 1) % ids.length]; save(); return nav(); }
  if (g('#tocases')) { S.gsub = 'cases'; save(); return nav(); }
  if (g('#toconj')) { S.gsub = 'conj'; save(); return nav(); }
  if (b = g('[data-goal]')) { S.goal = +b.dataset.goal; save(); stats(); badgeCheck(); return heute(); }
  if (g('#ics')) return ics();
  if (g('#sync')) { const code = pack(); const ta = $('#synctxt'); try { navigator.clipboard.writeText(code).then(() => toast('Sync-Code kopiert'), () => { ta.value = code; ta.select(); toast('Code steht im Feld, bitte selbst kopieren'); }); } catch (x) { ta.value = code; ta.select(); toast('Code steht im Feld, bitte selbst kopieren'); } return; }
  if (g('#syncin')) { const v = $('#synctxt').value; if (!v.trim()) return toast('Erst einen Code einfügen'); if (v.trim() === pack()) return toast('Das ist der Code von diesem Gerät'); try { merge(unpack(v)); toast('Fortschritt zusammengeführt'); heute(); } catch (x) { toast('Der Code ist ungültig'); } return; }
  if (g('#bak')) return download(`polski-backup-${day()}.json`, JSON.stringify(S), 'application/json');
  if (g('#install')) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; heute(); }); return; }
  if (b = g('#reset')) { if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Wirklich? Nochmal tippen'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Fortschritt löschen'; } }, 3000); return; } S.xp = 0; S.c = {}; S.days = []; S.xpd = {}; S.badges = []; S.f = {dlg:{}}; save(); stats(); toast('Fortschritt gelöscht'); return heute(); }
  if (b = g('[data-del]')) { S.own = S.own.filter(w => w[0] !== b.dataset.del); delete S.c[b.dataset.del]; save(); build(); chips(); return woerter(); }
});
st.addEventListener('change', e => {
  if (e.target.id === 'rtime') { S.remind = e.target.value; save(); }
  if (e.target.id === 'bakin' && e.target.files[0]) { e.target.files[0].text().then(t => { merge(unpack(t)); toast('Backup geladen'); heute(); }).catch(() => toast('Die Datei passt nicht')); }
});
st.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'addf') { const pl = $('#apl').value.trim(), de = $('#ade').value.trim(); if (!pl || !de) return toast('Bitte beide Felder ausfüllen'); if (ALL.some(w => w.pl.toLowerCase() === pl.toLowerCase())) return toast('Das Wort gibt es schon'); S.own.push([pl, de]); S.cat = 'own'; save(); build(); chips(); toast('Wort hinzugefügt'); return woerter(); }
  if (S.tab === 'gram') return G.res ? (G.i++, G.res = null, G.val = '', conj()) : conjCheck(false);
  if (W.res) nextW(); else check();
});
st.addEventListener('input', e => { if (e.target.id === 'wi') { if (S.tab === 'gram') G.val = e.target.value; else W.val = e.target.value; } });
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (S.tab === 'ueben' && S.sub === 'cards' && $('#fc')) {
    if (e.key === ' ' || (e.key === 'Enter' && e.target.id === 'fc')) { e.preventDefault(); D.flip = !D.flip; $('#fc').classList.toggle('on', D.flip); }
    else if (e.key === '1') cardAns(false); else if (e.key === '2') cardAns(true);
  } else if (/^[1-4]$/.test(e.key)) {
    const o = document.querySelector(`.opt[data-o="${+e.key - 1}"]:not(:disabled), .opt[data-a="${+e.key - 1}"]:not(:disabled)`); if (o) o.click();
  }
});

/* Tabellen-Beschriftung fürs Handy */
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.body, {childList:true, subtree:true});

/* Offline-Unterstützung */
if ('serviceWorker' in navigator && !IN_FRAME && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

$('#note').textContent = `${ALL.length} Wörter in ${cats().length} Kategorien, ${P.verbs.length} Verben, 7 Fälle, ${P.dialogs.length} Dialoge. Dein Fortschritt bleibt in diesem Browser, mit dem Sync-Code nimmst du ihn mit.`;
if (!['heute','ueben','gram','dlg','laute','woerter'].includes(S.tab)) S.tab = 'heute';
if (!SUBS.ueben.some(s => s[0] === S.sub)) S.sub = 'cards';
badgeCheck(); nav();
}
