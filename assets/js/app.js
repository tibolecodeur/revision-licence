/* Révisions Licence — moteur du site (routeur, quiz, flashcards, MCD, progression) */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- progression (localStorage) ---------- */
const KEY = 'revlic:v1';
const P = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const prog = ue => (P[ue] ??= { quiz: {}, flash: {}, sql: {}, cas: {}, card: 0 });
/* XP et série de jours */
const LEVELS = [[0, 'Débutant'], [100, 'Curieux'], [300, 'Appliqué'], [700, 'Solide'], [1300, 'Expert'], [2200, 'Maître'], [3500, 'Légende']];
const today = () => new Date().toISOString().slice(0, 10);
function xp(n) {
  const g = P._g ??= { xp: 0, streak: 0, last: null }, d = today();
  if (g.last !== d) { const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); g.streak = g.last === y ? g.streak + 1 : 1; g.last = d; }
  const before = LEVELS.filter(l => g.xp >= l[0]).length;
  g.xp += n; save(); renderXP();
  const after = LEVELS.filter(l => g.xp >= l[0]).length;
  const t = document.getElementById('toast');
  if (t) { t.textContent = after > before ? `🎉 Niveau ${after} : ${LEVELS[after - 1][1]} !` : `+${n} XP`; t.className = 'toast on' + (after > before ? ' big' : ''); clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', after > before ? 2600 : 900); }
}
function renderXP() {
  const g = P._g || { xp: 0, streak: 0 }, el = document.getElementById('xp'); if (!el) return;
  const lv = LEVELS.filter(l => g.xp >= l[0]).length, next = LEVELS[lv]?.[0], cur = LEVELS[lv - 1][0];
  el.innerHTML = `<span title="Niveau ${lv} : ${LEVELS[lv - 1][1]}">⭐ <b>${g.xp}</b> XP · niv. ${lv}</span><span class="xpbar"><i style="width:${next ? (g.xp - cur) / (next - cur) * 100 : 100}%"></i></span>${g.streak ? `<span title="Jours de révision consécutifs">🔥 ${g.streak} j</span>` : ''}`;
}
window.REV = { prog, save, esc, shuffle, xp, renderXP };

/* ---------- thème ---------- */
const setTheme = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem('revlic:theme', t); } catch {} };
setTheme((() => { try { return localStorage.getItem('revlic:theme'); } catch {} })() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

/* ---------- rendu MCD (SVG) ---------- */
// spec : { E:{Nom:{p:[col,row], a:['_id','attr']}}, A:[{n,p,a,l:[[Ent,'0,n','rôle?']]}], C:[{t,p,l:[noms]}], H:[{t,p,mere,filles}] }
function mcd(spec, opt = {}) {
  const W = opt.w || 210, H = opt.h || 150, pad = 95;
  const pos = p => [pad + p[0] * W, pad + p[1] * H];
  const ents = {}, assos = {};
  let maxX = 0, maxY = 0;
  const grow = (x, y, w, h) => { maxX = Math.max(maxX, x + w / 2); maxY = Math.max(maxY, y + h / 2); };
  let out = '';
  for (const [name, e] of Object.entries(spec.E || {})) {
    const [x, y] = pos(e.p), w = Math.max(120, Math.max(name.length * 8.5, ...(e.a || []).map(a => a.length * 6.6)) + 22), h = 28 + (e.a || []).length * 15 + 6;
    ents[name] = { x, y, w, h }; grow(x, y, w, h);
  }
  for (const a of spec.A || []) {
    const [x, y] = pos(a.p), w = Math.max(a.n.length * 7.6, ...(a.a || []).map(t => t.length * 6.4)) + 30, h = 30 + (a.a || []).length * 14;
    assos[a.n] = { x, y, w, h }; grow(x, y, w, h);
  }
  const clip = (r, x1, y1) => { // point sur le bord du rectangle r vers (x1,y1)
    const dx = x1 - r.x, dy = y1 - r.y; if (!dx && !dy) return [r.x, r.y];
    const s = Math.min(Math.abs((r.w / 2) / (dx || 1e-9)), Math.abs((r.h / 2) / (dy || 1e-9)));
    return [r.x + dx * s, r.y + dy * s];
  };
  // liens
  for (const a of spec.A || []) {
    const A = assos[a.n], cnt = {};
    a.l.forEach(([e]) => cnt[e] = (cnt[e] || 0) + 1);
    const seen = {};
    for (const [e, card, role] of a.l) {
      const E = ents[e]; if (!E) continue;
      const k = (seen[e] = (seen[e] || 0) + 1) - 1, n = cnt[e];
      const len = Math.hypot(E.x - A.x, E.y - A.y) || 1, nx = -(E.y - A.y) / len, ny = (E.x - A.x) / len;
      const off = (k - (n - 1) / 2) * 26;
      const ax = A.x + nx * off, ay = A.y + ny * off, ex = E.x + nx * off, ey = E.y + ny * off;
      const [px, py] = clip({ ...E, x: ex, y: ey }, ax, ay);
      out += `<line class="mcd-link" x1="${ax}" y1="${ay}" x2="${px}" y2="${py}"/>`;
      const ux = (ax - px) / len, uy = (ay - py) / len;
      const txt = card + (role ? ' ' + role : ''), dd = 16 + txt.length * 3.3, sg = off >= 0 ? 1 : -1;
      const lx = px + ux * dd + nx * 10 * sg, ly = py + uy * dd + ny * 10 * sg + 4;
      out += `<text class="mcd-card" x="${lx}" y="${ly}" text-anchor="middle">${esc(card)}${role ? ' ' + esc(role) : ''}</text>`;
    }
  }
  // contraintes
  for (const c of spec.C || []) {
    const [x, y] = pos(c.p); grow(x, y, 40, 40);
    let s = '';
    for (const t of c.l) { const o = assos[t] || ents[t]; if (o) s += `<line x1="${x}" y1="${y}" x2="${o.x}" y2="${o.y}"/>`; }
    const r = c.t.length > 2 ? 17 : 13;
    out = s.replace(/<line/g, '<line class="mcd-cst-l"') + out;
    out += `<g class="mcd-cst"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" style="fill:#3b3300">${esc(c.t)}</text></g>`;
  }
  // héritage
  for (const h of spec.H || []) {
    const [x, y] = pos(h.p), M = ents[h.mere]; grow(x, y, 40, 40);
    out += `<line class="mcd-link" x1="${x}" y1="${y - 12}" x2="${clip(M, x, y)[0]}" y2="${clip(M, x, y)[1]}" marker-end="url(#arr)"/>`;
    for (const f of h.filles) { const F = ents[f]; const [qx, qy] = clip(F, x, y); out += `<line class="mcd-link" x1="${x}" y1="${y + 10}" x2="${qx}" y2="${qy}"/>`; }
    out += `<g class="mcd-cst"><polygon points="${x},${y - 14} ${x - 16},${y + 12} ${x + 16},${y + 12}" style="fill:#e8d34a;stroke:#8a7a10"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="10" font-weight="700" style="fill:#3b3300">${esc(h.t || '')}</text></g>`;
  }
  // boîtes
  for (const a of spec.A || []) {
    const A = assos[a.n];
    out += `<g class="mcd-asso" data-n="${esc(a.n)}"><rect x="${A.x - A.w / 2}" y="${A.y - A.h / 2}" width="${A.w}" height="${A.h}" rx="${Math.min(A.h / 2, 18)}"/>
      <text x="${A.x}" y="${A.y - A.h / 2 + 19}" text-anchor="middle" font-size="12.5" font-weight="700">${esc(a.n)}</text>
      ${(a.a || []).map((t, i) => `<text x="${A.x}" y="${A.y - A.h / 2 + 34 + i * 14}" text-anchor="middle" font-size="11">${esc(t)}</text>`).join('')}</g>`;
  }
  for (const [name, e] of Object.entries(spec.E || {})) {
    const E = ents[name], x0 = E.x - E.w / 2, y0 = E.y - E.h / 2;
    out += `<g class="mcd-ent" data-n="${esc(name)}"><rect class="b" x="${x0}" y="${y0}" width="${E.w}" height="${E.h}" rx="4"/>
      <text x="${E.x}" y="${y0 + 18}" text-anchor="middle" font-size="13" font-weight="700">${esc(name)}</text>
      <line x1="${x0}" y1="${y0 + 25}" x2="${x0 + E.w}" y2="${y0 + 25}"/>
      ${(e.a || []).map((t, i) => { const id = t.startsWith('_'), tt = id ? t.slice(1) : t;
        return `<text x="${x0 + 9}" y="${y0 + 40 + i * 15}" font-size="11.5" ${id ? 'font-weight="700" text-decoration="underline"' : ''}>${esc(tt)}</text>`; }).join('')}</g>`;
  }
  const vw = maxX + 30, vh = maxY + 30;
  return `<div class="mcd-box"><svg viewBox="0 0 ${vw} ${vh}" width="${vw}" role="img" aria-label="${esc(opt.label || 'Schéma MCD')}">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
    <style>.mcd-cst-l{stroke:#8a7a10;stroke-dasharray:4 3;stroke-width:1.2}</style>${out}</svg></div>`;
}
window.MCD = mcd;
// remplace les <div data-mcd="clé"> dans un conteneur
function hydrate(root, ue) {
  root.querySelectorAll('[data-widget]').forEach(el => { const [w, arg] = el.dataset.widget.split(':'); window.WIDGETS?.[w]?.(el, ue, arg); el.removeAttribute('data-widget'); });
  root.querySelectorAll('[data-uc]').forEach(d => { const s = ue.uc?.[d.dataset.uc]; if (s && window.UCD) d.outerHTML = window.UCD(s); });
  root.querySelectorAll('[data-mcd]').forEach(d => { const s = ue.schemas?.[d.dataset.mcd]; if (s) d.outerHTML = mcd(s, { label: d.dataset.mcd }); });
}

/* ---------- routeur ---------- */
const routes = [];
const route = (re, fn) => routes.push([re, fn]);
window.ROUTE = route;
function go() {
  const h = decodeURIComponent(location.hash.slice(2) || '');
  window.scrollTo(0, 0);
  for (const [re, fn] of routes) { const m = h.match(re); if (m) { fn(...m.slice(1)); app.classList.remove('fade'); void app.offsetWidth; app.classList.add('fade'); return; } }
  home();
}
addEventListener('hashchange', go);
const crumbs = list => { $('#crumbs').innerHTML = list.map(([t, h]) => h ? `<a href="#/${h}">${esc(t)}</a>` : esc(t)).join(' / '); document.title = (list.at(-1)?.[0] ? list.at(-1)[0] + ' · ' : '') + 'Révisions Licence'; };
const UE = id => window.UES?.[id];

/* ---------- accueil ---------- */
function home() {
  crumbs([]);
  const list = window.UE_LIST || [];
  app.innerHTML = `<div class="hero"><div><h1>Révisions — Licence Informatique</h1>
    <p>Fiches de cours, quiz, flashcards, labo SQL et études de cas, construits à partir des cours de chaque UE. Ta progression est enregistrée dans ce navigateur.</p></div></div>
    <div class="grid">${list.map(u => { const d = UE(u.id);
      return `<a class="card ${d ? '' : 'off'}" href="${d ? '#/ue/' + u.id : 'javascript:void 0'}"><div class="emoji">${u.emoji}</div><h3>${esc(u.titre)}</h3><p>${d ? esc(u.desc) : 'Contenu à venir — dépose les cours dans le dossier de l\'UE.'}</p>
      <div style="margin-top:10px">${d ? `<span class="tag ok">Disponible</span>${u.examen ? `<span class="tag warn">Examen : ${esc(u.examen)}</span>` : ''}` : '<span class="tag">Bientôt</span>'}</div></a>`; }).join('')}</div>`;
}

/* ---------- squelette UE ---------- */
function gros(ue, id, h) {
  const g = window.GROS?.[id]; if (ue !== 'se' || !g) return h;
  return h.replace(/<h2>([^<]*)<\/h2>/g, (m, t) => {
    const k = Object.keys(g).find(k => t.startsWith(k));
    return k ? `${m}<div class="gros"><p><b>🗣️ En gros</b> : ${g[k][0]}</p><p><b>🌍 Dans la vraie vie</b> : ${g[k][1]}</p></div>` : m;
  });
}
function shell(ue, active, html, extra = []) {
  const d = UE(ue);
  crumbs([[d.court, 'ue/' + ue], ...extra]);
  const l = (h, t, k) => `<a href="#/ue/${ue}/${h}" class="${active === k ? 'on' : ''}">${t}</a>`;
  app.innerHTML = `<div class="with-side"><nav class="side">
    <a href="#/ue/${ue}" class="${active === 'dash' ? 'on' : ''}">🏠 Tableau de bord</a>
    <div class="lbl">Cours</div>${(() => { let g = ''; return d.chapitres.map(c => (c.seq && c.seq !== g ? `<div class="lbl" style="text-transform:none;letter-spacing:0;margin-top:8px">${esc(g = c.seq)}</div>` : '') + l('cours/' + c.id, c.icone + ' ' + c.titre, 'c-' + c.id)).join(''); })()}
    <div class="lbl">S'entraîner</div>
    ${l('quiz/all', '❓ Quiz', 'quiz')}${l('flash/all', '🃏 Flashcards', 'flash')}${d.cardinalites?.length ? l('cardinalites', '🔢 Cardinalités', 'card') : ''}
    ${d.sql ? l('sql', '🧪 Labo SQL', 'sql') : ''}${(d.labs || []).map(x => l(x.route, x.label, 'lab-' + x.route)).join('')}${l('cas', '📂 ' + (d.casLabel || 'Études de cas'), 'cas')}${l('examen', '⏱️ Examen blanc', 'exam')}
    </nav><div id="pane">${html}</div></div>`;
  hydrate($('#pane'), d);
  return $('#pane');
}

window.__shell = shell;

/* ---------- tableau de bord UE ---------- */
route(/^ue\/(\w+)$/, ue => {
  const d = UE(ue); if (!d) return home();
  const p = prog(ue);
  const qDone = d.chapitres.filter(c => p.quiz[c.id]).length;
  const best = Object.values(p.quiz).map(x => x.best || 0);
  const avg = best.length ? Math.round(best.reduce((a, b) => a + b, 0) / best.length) : 0;
  const known = Object.values(p.flash).filter(Boolean).length;
  const sqlDone = Object.keys(p.sql).length, sqlTot = d.sql ? window.SQL_LAB?.[ue]?.exos.length || 0 : 0;
  const casDone = Object.keys(p.cas).length;
  shell(ue, 'dash', `<div class="hero"><div><span class="tag blue">${esc(d.prof || '')}</span><h1>${esc(d.titre)}</h1><p>${d.intro}</p></div>
    <a class="btn" href="#/ue/${ue}/examen">⏱️ Lancer un examen blanc</a></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">
      <div class="card"><p>Quiz moyens</p><div class="stat">${avg}%</div><p>${qDone}/${d.chapitres.length} chapitres testés</p></div>
      <div class="card"><p>Flashcards maîtrisées</p><div class="stat">${known}/${d.flash.length}</div><div class="bar"><i style="width:${known / d.flash.length * 100}%"></i></div></div>
      ${d.sql ? `<div class="card"><p>Exercices SQL</p><div class="stat">${sqlDone}/${sqlTot}</div><div class="bar"><i style="width:${sqlTot ? sqlDone / sqlTot * 100 : 0}%"></i></div></div>` : ''}
      <div class="card"><p>${d.casLabel || 'Études de cas'} faits</p><div class="stat">${casDone}/${d.cas.length}</div><div class="bar"><i style="width:${casDone / d.cas.length * 100}%"></i></div></div>
    </div>
    ${(() => { const tools = [...(d.labs || []).map(x => [x.route, x.label]), ...(d.sql ? [['sql', '🧪 Labo SQL']] : []), ...(d.cardinalites?.length ? [['cardinalites', '🔢 Cardinalités']] : [])];
      return tools.length ? `<h2>Outils interactifs</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${tools.map(([r, t]) => `<a class="card" href="#/ue/${ue}/${r}" style="padding:14px"><h3 style="margin:0">${t}</h3></a>`).join('')}</div>` : ''; })()}
    <h2>Chapitres</h2><div class="grid">${d.chapitres.map(c => { const q = p.quiz[c.id];
      return `<div class="card"><div class="emoji">${c.icone}</div><h3>${esc(c.titre)}</h3><p>${esc(c.resume)}</p>
      <div class="row" style="margin-top:12px"><a class="btn small" href="#/ue/${ue}/cours/${c.id}">Fiche</a>
      <a class="btn small ghost" href="#/ue/${ue}/quiz/${c.id}">Quiz${q ? ` · ${q.best}%` : ''}</a>
      <a class="btn small ghost" href="#/ue/${ue}/flash/${c.id}">Cartes</a></div></div>`; }).join('')}</div>
    <h2>Méthode conseillée</h2>
    <ol class="cours">${d.methode.map(m => `<li>${m}</li>`).join('')}</ol>
    <div class="row" style="margin-top:20px"><button class="btn small ghost" id="reset">Réinitialiser ma progression</button></div>`);
  $('#reset').onclick = () => { if (confirm('Effacer toute ta progression pour cette UE ?')) { delete P[ue]; save(); go(); } };
});

/* ---------- fiche de cours ---------- */
route(/^ue\/(\w+)\/cours\/([\w-]+)$/, (ue, id) => {
  const d = UE(ue), i = d.chapitres.findIndex(c => c.id === id), c = d.chapitres[i]; if (!c) return go();
  const prev = d.chapitres[i - 1], next = d.chapitres[i + 1];
  shell(ue, 'c-' + id, `<article class="cours"><span class="tag blue">Chapitre ${i + 1}</span><h1>${c.icone} ${esc(c.titre)}</h1>
    <p class="muted">${esc(c.resume)}</p>${(() => { const x = window.SIMPLE?.[ue]?.[id]; return x ? `<div class="clair"><div class="clair-h">💡 En clair</div><p>${x.idee}</p><div class="two"><p><b>🖼️ Pour imaginer</b><br>${x.image}</p><p><b>✏️ Exemple</b><br>${x.exemple}</p></div>${x.encore ? `<p><b>🌍 D'autres exemples de la vie réelle</b></p><ul style="margin-top:0">${x.encore.map(e => `<li>${e}</li>`).join('')}</ul>` : ''}<p class="clair-p"><b>⚠️ Le piège</b> : ${x.piege}</p></div><h2 style="border:0;font-size:1rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em">Le cours en détail</h2>` : ''; })()}${gros(ue, id, c.html)}
    <div class="box ok"><b>Tu as lu la fiche ?</b><p>Vérifie que c'est acquis :</p>
    <div class="row"><a class="btn small" href="#/ue/${ue}/quiz/${id}">Quiz du chapitre</a><a class="btn small ghost" href="#/ue/${ue}/flash/${id}">Flashcards</a></div></div>
    <div class="row" style="justify-content:space-between;margin-top:30px">
      ${prev ? `<a href="#/ue/${ue}/cours/${prev.id}">← ${esc(prev.titre)}</a>` : '<span></span>'}
      ${next ? `<a href="#/ue/${ue}/cours/${next.id}">${esc(next.titre)} →</a>` : ''}</div></article>`, [[c.titre]]);
});

/* ---------- moteur de quiz ---------- */
function runQuiz(root, qs, { onEnd, exam = false, timer = 0 } = {}) {
  let i = 0, score = 0, t0 = Date.now(), tick;
  const answers = [];
  qs = qs.map(q => { const order = shuffle(q.choix.map((_, k) => k)); return { ...q, order }; });
  const end = () => {
    clearInterval(tick);
    const pct = Math.round(score / qs.length * 100);
    onEnd?.(pct);
    const wrong = answers.filter(a => !a.ok);
    root.innerHTML = `<div class="q"><h1>${pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📚'} ${score}/${qs.length} — ${pct}%</h1>
      <p class="muted">${pct >= 80 ? 'Très solide.' : pct >= 50 ? 'Pas mal, revois les points ratés ci-dessous.' : 'Reprends la fiche puis refais le quiz.'} · ${Math.round((Date.now() - t0) / 1000)} s</p>
      <div class="row"><button class="btn" id="again">Recommencer</button></div>
      ${wrong.length ? `<h2>À revoir (${wrong.length})</h2>` + wrong.map(a => `<div class="box ko"><b>${esc(a.q.q)}</b>
        <p>Ta réponse : ${esc(a.q.choix[a.pick] ?? '— (pas de réponse)')}</p><p>Bonne réponse : <b style="display:inline">${esc(a.q.choix[a.q.rep])}</b></p><p class="muted">${a.q.expl || ''}</p></div>`).join('') : ''}</div>`;
    $('#again', root).onclick = () => runQuiz(root, shuffle(qs), { onEnd, exam, timer });
  };
  const show = () => {
    if (i >= qs.length) return end();
    const q = qs[i];
    root.innerHTML = `<div class="q"><div class="q-head"><span>Question ${i + 1}/${qs.length}${q.chapTitre ? ' · ' + esc(q.chapTitre) : ''}</span>
      <span>${timer ? '⏱️ <span class="timer" id="tm"></span> · ' : ''}Score ${score}</span></div>
      <div class="bar"><i style="width:${i / qs.length * 100}%"></i></div>
      <div class="q-text">${esc(q.q)}</div>${q.code ? `<pre><code>${esc(q.code)}</code></pre>` : ''}
      <div class="choices">${q.order.map((k, n) => `<button class="choice" data-k="${k}"><span class="k">${'ABCDEF'[n]}</span><span>${esc(q.choix[k])}</span></button>`).join('')}</div>
      <div id="fb"></div><p class="kbd-hint">Raccourcis : A/B/C/D puis Entrée pour continuer</p></div>`;
    const pick = k => {
      if (root.dataset.locked) return;
      root.dataset.locked = 1;
      const ok = k === q.rep; if (ok) { score++; REV.xp(10); }
      answers.push({ q, pick: k, ok });
      if (exam) { delete root.dataset.locked; i++; return show(); }
      root.querySelectorAll('.choice').forEach(b => { b.disabled = true; const kk = +b.dataset.k; if (kk === q.rep) b.classList.add('good'); else if (kk === k) b.classList.add('bad'); });
      $('#fb', root).innerHTML = `<div class="box ${ok ? 'ok' : 'ko'}"><b>${ok ? 'Bonne réponse' : 'Raté'}</b><p>${q.expl || ''}</p></div><button class="btn" id="nx">Suivant →</button>`;
      $('#nx', root).onclick = () => { delete root.dataset.locked; i++; show(); };
      $('#nx', root).focus();
    };
    root.querySelectorAll('.choice').forEach(b => b.onclick = () => pick(+b.dataset.k));
    root.onkeydown = null;
    document.onkeydown = e => {
      if (!document.body.contains(root)) return (document.onkeydown = null);
      const n = 'abcdef'.indexOf(e.key.toLowerCase());
      if (n >= 0 && n < q.order.length && !root.dataset.locked) pick(q.order[n]);
    };
  };
  if (timer) {
    const stop = t0 + timer * 1000;
    tick = setInterval(() => { const r = Math.max(0, stop - Date.now()), el = $('#tm', root); if (el) el.textContent = `${r / 60000 | 0}:${String((r / 1000 | 0) % 60).padStart(2, '0')}`; if (!r) { while (answers.length < qs.length) { answers.push({ q: qs[answers.length], pick: null, ok: false }); } i = qs.length; delete root.dataset.locked; end(); } }, 250);
  }
  delete root.dataset.locked;
  show();
}
window.RUN_QUIZ = runQuiz;

route(/^ue\/(\w+)\/quiz\/([\w-]+)$/, (ue, id) => {
  const d = UE(ue), p = prog(ue);
  const chap = id === 'all' ? null : d.chapitres.find(c => c.id === id);
  const titre = c => d.chapitres.find(x => x.id === c)?.titre;
  const pool = d.quiz.filter(q => !chap || q.chap === id).map(q => ({ ...q, chapTitre: chap ? '' : titre(q.chap) }));
  const pane = shell(ue, 'quiz', `<h1>❓ Quiz${chap ? ' — ' + esc(chap.titre) : ''}</h1>
    <div class="row" style="margin-bottom:16px"><select id="qc" class="icon-btn"><option value="all">Tous les chapitres (${d.quiz.length})</option>
    ${d.chapitres.map(c => `<option value="${c.id}" ${c.id === id ? 'selected' : ''}>${esc(c.titre)} (${d.quiz.filter(q => q.chap === c.id).length})</option>`).join('')}</select>
    ${id === 'all' ? '<span class="muted">20 questions tirées au hasard</span>' : ''}</div><div id="qz"></div>`, [['Quiz']]);
  $('#qc').onchange = e => location.hash = `#/ue/${ue}/quiz/${e.target.value}`;
  const qs = shuffle(pool).slice(0, id === 'all' ? 20 : 999);
  runQuiz($('#qz', pane), qs, { onEnd: pct => { if (chap) { const r = p.quiz[id] || { best: 0 }; p.quiz[id] = { best: Math.max(r.best, pct), last: pct }; save(); } } });
});

/* ---------- flashcards ---------- */
route(/^ue\/(\w+)\/flash\/([\w-]+)$/, (ue, id) => {
  const d = UE(ue), p = prog(ue);
  let only = false;
  const pane = shell(ue, 'flash', `<h1>🃏 Flashcards</h1>
    <div class="row"><select id="fc" class="icon-btn"><option value="all">Tous les chapitres</option>
    ${d.chapitres.map(c => `<option value="${c.id}" ${c.id === id ? 'selected' : ''}>${esc(c.titre)}</option>`).join('')}</select>
    <label class="muted"><input type="checkbox" id="only"> Seulement celles à revoir</label></div><div id="fz"></div>`, [['Flashcards']]);
  $('#fc').onchange = e => location.hash = `#/ue/${ue}/flash/${e.target.value}`;
  const keyOf = f => f.recto.slice(0, 60);
  const start = () => {
    let deck = shuffle(d.flash.filter(f => id === 'all' || f.chap === id).filter(f => !only || !p.flash[keyOf(f)]));
    let i = 0;
    const z = $('#fz');
    const show = () => {
      if (!deck.length) return z.innerHTML = '<div class="box ok"><b>Rien à revoir ici 🎉</b><p>Toutes les cartes de cette sélection sont marquées comme sues.</p></div>';
      if (i >= deck.length) return z.innerHTML = `<div class="box ok"><b>Paquet terminé</b><p>${deck.filter(f => p.flash[keyOf(f)]).length}/${deck.length} sues.</p></div><button class="btn" id="re">Recommencer</button>`, $('#re').onclick = start;
      const f = deck[i];
      z.innerHTML = `<p class="muted">Carte ${i + 1}/${deck.length} ${p.flash[keyOf(f)] ? '<span class="tag ok">sue</span>' : ''}</p>
        <div class="flash" id="fl"><div class="flash-in"><div class="face"><span class="lab">Question</span><div class="main">${f.recto}</div></div>
        <div class="face back"><span class="lab">Réponse</span><div class="main">${f.verso}</div></div></div></div>
        <div class="row"><button class="btn ghost" id="no">À revoir</button><button class="btn" id="yes">Je savais ✓</button><span class="kbd-hint">Espace : retourner · ← à revoir · → je savais</span></div>`;
      const fl = $('#fl'); fl.onclick = () => fl.classList.toggle('flip');
      const mark = v => { if (v && !p.flash[keyOf(f)]) REV.xp(3); p.flash[keyOf(f)] = v; save(); i++; show(); };
      $('#yes').onclick = () => mark(true); $('#no').onclick = () => mark(false);
      document.onkeydown = e => { if (!document.body.contains(z)) return (document.onkeydown = null);
        if (e.code === 'Space') { e.preventDefault(); fl.classList.toggle('flip'); } if (e.key === 'ArrowRight') mark(true); if (e.key === 'ArrowLeft') mark(false); };
    };
    show();
  };
  $('#only').onchange = e => { only = e.target.checked; start(); };
  start();
});

/* ---------- entraînement cardinalités ---------- */
route(/^ue\/(\w+)\/cardinalites$/, ue => {
  const d = UE(ue), p = prog(ue);
  const opts = ['0,1', '1,1', '0,n', '1,n'];
  const sel = n => `<select data-s="${n}"><option value="">?</option>${opts.map(o => `<option>${o}</option>`).join('')}</select>`;
  const pane = shell(ue, 'card', `<h1>🔢 Entraînement aux cardinalités</h1>
    <div class="box"><b>Rappel</b><p>La cardinalité écrite <b>à côté d'une entité</b> répond à : « pour <b>une</b> occurrence de cette entité, combien de fois (min, max) participe-t-elle à l'association ? ».</p></div><div id="cz"></div>`, [['Cardinalités']]);
  const deck = shuffle(d.cardinalites); let i = 0, sc = 0;
  const show = () => {
    const z = $('#cz', pane);
    if (i >= deck.length) { p.card = Math.max(p.card || 0, Math.round(sc / deck.length * 100)); save(); return z.innerHTML = `<h2>${sc}/${deck.length} associations justes</h2><button class="btn" id="re">Recommencer</button>`, $('#re').onclick = () => { i = 0; sc = 0; deck.sort(() => Math.random() - .5); show(); }; }
    const c = deck[i];
    z.innerHTML = `<p class="muted">${i + 1}/${deck.length}</p><div class="card"><p style="color:var(--ink);font-size:1.05em">${c.phrase}</p>
      <div class="card-ex"><div style="text-align:right"><span class="pill"><b>${esc(c.A)}</b></span> ${sel('a')}</div><span class="pill" style="background:var(--asso)">${esc(c.asso)}</span><div>${sel('b')} <span class="pill"><b>${esc(c.B)}</b></span></div></div>
      <div class="row"><button class="btn" id="ok">Vérifier</button></div><div id="fb"></div></div>`;
    $('#ok').onclick = () => {
      const a = $('[data-s=a]').value, b = $('[data-s=b]').value, good = a === c.a && b === c.b; if (good) sc++;
      $('#fb').innerHTML = `<div class="box ${good ? 'ok' : 'ko'}"><b>${good ? 'Exact' : `Réponse : ${c.A} ${c.a} — ${c.asso} — ${c.b} ${c.B}`}</b><p>${c.expl}</p></div><button class="btn" id="nx">Suivant →</button>`;
      $('#ok').disabled = true; $('#nx').onclick = () => { i++; show(); };
    };
  };
  show();
});

/* ---------- études de cas ---------- */
route(/^ue\/(\w+)\/cas$/, ue => {
  const d = UE(ue), p = prog(ue);
  shell(ue, 'cas', `<h1>📂 ${d.casLabel || 'Études de cas'}</h1><p class="muted">${d.casIntro || 'Lis les règles de gestion, fais ton MCD sur papier ou Looping, puis débloque les indices et la correction.'}</p>
    ${d.groupesCas.map(g => `<h2>${esc(g)}</h2><div class="grid">${d.cas.filter(c => c.groupe === g).map(c => `<a class="card" href="#/ue/${ue}/cas/${c.id}">
      <h3>${esc(c.titre)} ${p.cas[c.id] ? '✅' : ''}</h3><p>${esc(c.pitch)}</p><div style="margin-top:8px"><span class="tag">${'★'.repeat(c.niveau)}${'☆'.repeat(3 - c.niveau)}</span>
      ${c.officielle === null ? '' : c.officielle ? '<span class="tag ok">Correction du prof</span>' : '<span class="tag warn">Proposition de correction</span>'}</div></a>`).join('')}</div>`).join('')}`, [['Études de cas']]);
});
route(/^ue\/(\w+)\/cas\/([\w-]+)$/, (ue, id) => {
  const d = UE(ue), p = prog(ue), c = d.cas.find(x => x.id === id); if (!c) return go();
  const pane = shell(ue, 'cas', `<article class="cours"><a href="#/ue/${ue}/cas">← Toutes les études de cas</a>
    <h1>${esc(c.titre)}</h1><div><span class="tag">${'★'.repeat(c.niveau)}${'☆'.repeat(3 - c.niveau)}</span><span class="tag">${esc(c.source)}</span></div>
    <h2>${d.casRegles || 'Règles de gestion'}</h2><div id="rg">${c.regles}</div>
    <h2>Indices</h2>${c.indices.map((t, k) => `<details><summary>Indice ${k + 1}</summary>${t}</details>`).join('')}
    <h2>Correction</h2>
    ${c.officielle === null ? '' : c.officielle ? '<div class="box ok"><b>Correction du cours</b><p>Reprise de la correction fournie par l\'enseignant.</p></div>' : '<div class="box warn"><b>Proposition de correction</b><p>Pas de corrigé officiel dans tes documents : c\'est une solution possible, à confronter avec celle vue en cours. Plusieurs MCD peuvent être justes.</p></div>'}
    <details id="cor"><summary>Afficher la correction</summary>${c.correction}</details>
    ${(() => { const m = c.correction.match(/data-mcd="(\w+)"/); return m && d.schemas?.[m[1]] && !/data-mcd="\w+"[\s\S]*data-mcd=/.test(c.correction) ? `<details><summary>🔁 Voir le passage MCD → MLD animé</summary><div data-widget="mcd2mld:${m[1]}"></div></details>` : ''; })()}
    <label class="row" style="margin-top:16px"><input type="checkbox" id="dn" ${p.cas[id] ? 'checked' : ''}> J'ai fait ce cas</label></article>`, [['Études de cas', 'ue/' + ue + '/cas'], [c.titre]]);
  $('#dn').onchange = e => { if (e.target.checked) { if (!p.cas[id]) REV.xp(40); p.cas[id] = 1; } else delete p.cas[id]; save(); };
  /* zones de réponse : une par question (ol > li), sinon une grande zone */
  const rep = p.rep ??= {}, key = k => id + ':' + k;
  const zone = (k, big) => { const t = document.createElement('textarea'); t.className = 'rep' + (big ? ' big' : '');
    t.placeholder = big ? 'Ta réponse (entités, associations, cardinalités, MLD…)' : 'Ta réponse…'; t.value = rep[key(k)] || '';
    t.oninput = () => { rep[key(k)] = t.value; save(); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }; return t; };
  const lis = [...pane.querySelectorAll('#rg ol > li')];
  lis.forEach((li, k) => li.append(zone(k)));
  if (!lis.length) { const h = document.createElement('h2'); h.textContent = '✍️ Ta réponse'; pane.querySelector('#rg').after(h, zone('all', true)); }
  pane.querySelectorAll('textarea.rep').forEach(t => { if (t.value) requestAnimationFrame(() => { t.style.height = t.scrollHeight + 'px'; }); });
  hydrate(pane, d);
});

/* ---------- examen blanc ---------- */
route(/^ue\/(\w+)\/examen$/, ue => {
  const d = UE(ue);
  const pane = shell(ue, 'exam', `<h1>⏱️ Examen blanc</h1>
    <div class="card"><p style="color:var(--ink)">${Math.min(30, d.quiz.length)} questions tirées dans tous les chapitres, <b>${Math.round(Math.min(30, d.quiz.length) * 50 / 60)} minutes</b>, pas de correction avant la fin. Les questions ratées sont détaillées à la fin.</p>
    <div class="row" style="margin-top:12px"><button class="btn" id="go">Commencer</button></div></div>
    ${d.examNote || ''}<div id="ez"></div>`, [['Examen blanc']]);
  $('#go').onclick = () => {
    const titre = c => d.chapitres.find(x => x.id === c)?.titre;
    const qs = shuffle(d.quiz).slice(0, 30).map(q => ({ ...q, chapTitre: titre(q.chap) }));
    pane.innerHTML = '<div id="ez"></div>';
    runQuiz($('#ez', pane), qs, { exam: true, timer: qs.length * 50 });
  };
});

addEventListener('DOMContentLoaded', () => { renderXP(); go(); });
})();
