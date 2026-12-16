/* Laboratoires interactifs de l'UE Systèmes d'exploitation : ordonnancement et mémoire */
(() => {
const { esc, prog, save, shuffle } = window.REV;
const $ = (s, r = document) => r.querySelector(s);
const COLORS = ['#4f7df0', '#f0a33c', '#3cb371', '#e0607e', '#9b6be0', '#2bb3c0', '#c98b2e', '#7a8b99'];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const ALGOS = { fifo: 'FIFO / FCFS', sjf: 'SJF (non préemptif)', srt: 'SRT (préemptif)', rr: 'Tourniquet (RR)', prio: 'Priorité non préemptive', 'prio-p': 'Priorité préemptive' };

/* ================== ORDONNANCEMENT ================== */
const PRESETS = [
  { t: 'Cours — FCFS (P1, P2, P3)', algo: 'fifo', p: [['P1', 0, 24], ['P2', 0, 3], ['P3', 0, 3]] },
  { t: 'Cours — FCFS ordre P2, P3, P1', algo: 'fifo', p: [['P2', 0, 3], ['P3', 0, 3], ['P1', 0, 24]] },
  { t: 'Cours — Tourniquet q = 4', algo: 'rr', q: 4, p: [['P1', 0, 20], ['P2', 0, 3], ['P3', 0, 7]] },
  { t: 'Cours — Priorité sans préemption (4 = plus forte)', algo: 'prio', petit: false, p: [['P1', 5, 5, 3], ['P2', 3, 1, 1], ['P3', 2, 2, 3], ['P4', 1, 1, 4], ['P5', 0, 8, 2]] },
  { t: 'Cours — Priorité avec préemption (4 = plus forte)', algo: 'prio-p', petit: false, p: [['P1', 5, 5, 3], ['P2', 3, 1, 1], ['P3', 2, 2, 3], ['P4', 1, 1, 4], ['P5', 0, 8, 2]] },
  { t: 'ED1 Ex. 2 Q1 — FIFO', algo: 'fifo', p: [['A', 0, 10, 3], ['B', 0, 6, 5], ['C', 0, 2, 2], ['D', 0, 4, 1], ['E', 0, 8, 4]] },
  { t: 'ED1 Ex. 2 Q1 — Priorité', algo: 'prio', p: [['A', 0, 10, 3], ['B', 0, 6, 5], ['C', 0, 2, 2], ['D', 0, 4, 1], ['E', 0, 8, 4]] },
  { t: 'ED1 Ex. 2 Q1 — Tourniquet q = 2', algo: 'rr', q: 2, p: [['A', 0, 10, 3], ['B', 0, 6, 5], ['C', 0, 2, 2], ['D', 0, 4, 1], ['E', 0, 8, 4]] },
  { t: 'ED1 Ex. 2 Q2 — Priorité non préemptive', algo: 'prio', p: [['B', 0, 6, 5], ['A', 2, 10, 3], ['E', 3, 8, 4], ['C', 5, 2, 2], ['D', 5, 4, 1]] },
  { t: 'ED1 Ex. 2 Q2 — Priorité préemptive', algo: 'prio-p', p: [['B', 0, 6, 5], ['A', 2, 10, 3], ['E', 3, 8, 4], ['C', 5, 2, 2], ['D', 5, 4, 1]] },
  { t: 'ED1 Ex. 3 — Priorité', algo: 'prio', p: [['P1', 0, 8, 4], ['P2', 0, 8, 3], ['P3', 0, 10, 1], ['P4', 0, 4, 2]] },
  { t: 'ED1 Ex. 3 — Tourniquet q = 2', algo: 'rr', q: 2, p: [['P1', 0, 8, 4], ['P2', 0, 8, 3], ['P3', 0, 10, 1], ['P4', 0, 4, 2]] },
  { t: 'SJF vs SRT (arrivées décalées)', algo: 'srt', p: [['P1', 0, 7], ['P2', 2, 4], ['P3', 4, 1], ['P4', 5, 4]] }
];
const gantt = (res, names) => {
  const T = Math.max(...res.segs.map(s => s.e)), col = n => COLORS[names.indexOf(n) % COLORS.length];
  const ticks = [...new Set([0, ...res.segs.map(s => s.e)])];
  return `<div style="position:relative;margin:16px 0 34px"><div style="display:flex;height:42px;border-radius:8px;overflow:hidden;border:1px solid var(--line)">
    ${(() => { let out = '', t = 0; res.segs.forEach(s => { if (s.s > t) out += `<div style="flex:${s.s - t};background:repeating-linear-gradient(45deg,var(--surface-2),var(--surface-2) 4px,transparent 4px,transparent 8px)" title="CPU inactif"></div>`;
      out += `<div style="flex:${s.e - s.s};background:${col(s.n)};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.85em;border-right:1px solid rgba(255,255,255,.5)" title="${esc(s.n)} [${s.s}–${s.e}]">${esc(s.n)}</div>`; t = s.e; }); return out; })()}</div>
    ${ticks.map(t => `<span style="position:absolute;top:46px;left:calc(${t / T * 100}% - 8px);font-size:.75em;color:var(--muted);font-family:var(--mono)">${t}</span>`).join('')}</div>`;
};
const statsTable = res => `<table><tr><th>Processus</th><th>Arrivée</th><th>CPU</th><th>Fin</th><th>Séjour (fin − arrivée)</th><th>Attente (séjour − CPU)</th></tr>
  ${res.stats.map(s => `<tr><td><b>${esc(s.n)}</b></td><td>${s.a}</td><td>${s.d}</td><td>${s.fin}</td><td>${s.sejour}</td><td>${s.attente}</td></tr>`).join('')}
  <tr><th colspan="4">Moyennes</th><th>${String(res.moySejour).replace('.', ',')}</th><th>${String(res.moyAttente).replace('.', ',')}</th></tr></table>`;

ROUTE(/^ue\/(\w+)\/ordo$/, ue => {
  const pane = window.__shell(ue, 'lab-ordo', `<h1>⏱️ Simulateur d'ordonnancement</h1>
    <p class="muted">Saisis tes processus, choisis la politique : le chronogramme et les temps sont calculés comme dans le cours (séjour = fin − arrivée, attente = séjour − CPU, à priorité égale le premier arrivé). En tourniquet, un processus qui arrive pendant un quantum passe avant celui dont le quantum expire.</p>
    <div class="row" style="margin:10px 0 16px"><button class="btn small" data-m="sim">Simulateur</button><button class="btn small ghost" data-m="train">Mode entraînement</button></div><div id="oz"></div>`, [['Simulateur d\'ordonnancement']]);
  let procs = PRESETS[0].p.map(x => [...x]), algo = 'fifo', q = 2, petit = true;
  const sim = () => {
    $('#oz').innerHTML = `<div class="card"><div class="row"><label>Exemple : <select id="pre" class="icon-btn"><option value="">— choisir —</option>${PRESETS.map((p, i) => `<option value="${i}">${esc(p.t)}</option>`).join('')}</select></label></div>
      <div class="row" style="margin-top:12px"><label>Politique <select id="al" class="icon-btn">${Object.entries(ALGOS).map(([k, v]) => `<option value="${k}" ${k === algo ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label id="ql">Quantum <input id="q" type="number" min="1" value="${q}" class="icon-btn" style="width:70px"></label>
      <label id="pl">Priorité la plus forte <select id="pc" class="icon-btn"><option value="1" ${petit ? 'selected' : ''}>plus petit chiffre</option><option value="0" ${petit ? '' : 'selected'}>plus grand chiffre</option></select></label></div>
      <table style="margin-top:12px"><tr><th>Nom</th><th>Arrivée</th><th>Durée CPU</th><th>Priorité</th><th></th></tr>${procs.map((p, i) => `<tr>
        <td><input data-i="${i}" data-k="0" value="${esc(p[0])}" class="icon-btn" style="width:70px"></td>${[1, 2, 3].map(k => `<td><input data-i="${i}" data-k="${k}" type="number" min="${k === 2 ? 1 : 0}" value="${p[k] ?? ''}" class="icon-btn" style="width:80px"></td>`).join('')}
        <td><button class="icon-btn" data-del="${i}" title="Supprimer">✕</button></td></tr>`).join('')}</table>
      <div class="row"><button class="btn small ghost" id="add">+ Processus</button><button class="btn" id="go">Calculer</button></div></div><div id="out"></div>`;
    const sync = () => { algo = $('#al').value; q = +$('#q').value || 1; petit = $('#pc').value === '1'; $('#ql').style.display = algo === 'rr' ? '' : 'none'; $('#pl').style.display = algo.startsWith('prio') ? '' : 'none'; };
    $('#oz').querySelectorAll('input[data-i]').forEach(inp => inp.oninput = () => { const v = inp.dataset.k === '0' ? inp.value : (inp.value === '' ? undefined : +inp.value); procs[+inp.dataset.i][+inp.dataset.k] = v; });
    $('#oz').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { procs.splice(+b.dataset.del, 1); sim(); });
    $('#add').onclick = () => { procs.push(['P' + (procs.length + 1), 0, 1, 1]); sim(); };
    $('#pre').onchange = e => { const p = PRESETS[e.target.value]; if (!p) return; procs = p.p.map(x => [...x]); algo = p.algo; q = p.q || 2; petit = p.petit !== false; sim(); run(); };
    ['al', 'q', 'pc'].forEach(id => $('#' + id).onchange = sync); sync();
    const run = () => {
      sync();
      const ps = procs.filter(p => p[0] && p[2] > 0).map(p => ({ n: String(p[0]), a: +p[1] || 0, d: +p[2], p: +(p[3] ?? 0) }));
      if (!ps.length) return;
      const res = OS.sched(ps, algo, { q, petit }), names = ps.map(p => p.n);
      $('#out').innerHTML = `<h2>${ALGOS[algo]}${algo === 'rr' ? ` — q = ${q}` : ''}</h2>${gantt(res, names)}
        <div class="mld">${res.segs.map(s => `${esc(s.n)} [${s.s}–${s.e}]`).join('&nbsp;&nbsp;')}</div>${statsTable(res)}<div id="pb"></div>`;
      window.PLAYBACK?.($('#pb'), res, names);
    };
    $('#go').onclick = run; run();
  };
  const train = () => {
    const algos = ['fifo', 'sjf', 'srt', 'rr', 'prio', 'prio-p'], al = algos[rnd(0, 5)], n = rnd(3, 5), qq = rnd(2, 4), pt = Math.random() < .5;
    const ps = Array.from({ length: n }, (_, i) => ({ n: 'P' + (i + 1), a: i === 0 ? 0 : rnd(0, 8), d: rnd(1, 9), p: rnd(1, 5) })).sort((x, y) => x.a - y.a).map((p, i) => ({ ...p, n: 'P' + (i + 1) }));
    const res = OS.sched(ps, al, { q: qq, petit: pt });
    $('#oz').innerHTML = `<div class="card"><h3>${ALGOS[al]}${al === 'rr' ? ` — quantum ${qq}` : ''}${al.startsWith('prio') ? ` — ${pt ? 'plus petit' : 'plus grand'} chiffre = plus prioritaire` : ''}</h3>
      <table><tr><th>Processus</th><th>Arrivée</th><th>Durée</th>${al.startsWith('prio') ? '<th>Priorité</th>' : ''}<th>Ta date de fin</th></tr>
      ${ps.map((p, i) => `<tr><td><b>${p.n}</b></td><td>${p.a}</td><td>${p.d}</td>${al.startsWith('prio') ? `<td>${p.p}</td>` : ''}<td><input data-f="${i}" type="number" class="icon-btn" style="width:80px"></td></tr>`).join('')}</table>
      <div class="row"><label>Attente moyenne <input id="am" type="text" class="icon-btn" style="width:90px" placeholder="ex. 4,5"></label></div>
      <p class="muted">Fais le chronogramme sur papier, puis saisis les dates de fin et l'attente moyenne.</p>
      <div class="row"><button class="btn" id="chk">Vérifier</button><button class="btn small ghost" id="sol">Voir la solution</button><button class="btn small ghost" id="new">Nouvel exercice</button></div></div><div id="out"></div>`;
    const show = () => { $('#out').innerHTML = gantt(res, ps.map(p => p.n)) + statsTable(res); };
    $('#chk').onclick = () => {
      let ok = 0; ps.forEach((p, i) => { const inp = $(`[data-f="${i}"]`), good = +inp.value === res.stats[i].fin && inp.value !== ''; inp.style.borderColor = good ? 'var(--ok)' : 'var(--ko)'; ok += good; });
      const am = parseFloat($('#am').value.replace(',', '.')), amOk = Math.abs(am - res.moyAttente) < 0.011;
      $('#am').style.borderColor = amOk ? 'var(--ok)' : 'var(--ko)';
      const all = ok === ps.length && amOk;
      if (all) { const p = prog(ue); p.ordo = (p.ordo || 0) + 1; save(); REV.xp(25); }
      $('#out').innerHTML = `<div class="box ${all ? 'ok' : 'ko'}"><b>${all ? 'Tout est juste 🎉' : `${ok}/${ps.length} dates de fin justes${amOk ? ', moyenne juste' : ', moyenne à revoir'}`}</b><p>${all ? 'Passe au suivant.' : 'Corrige puis revérifie, ou affiche la solution.'}</p></div>`;
    };
    $('#sol').onclick = show; $('#new').onclick = train;
  };
  pane.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { pane.querySelectorAll('[data-m]').forEach(o => o.classList.toggle('ghost', o !== b)); b.dataset.m === 'sim' ? sim() : train(); });
  sim();
});

/* ================== MÉMOIRE ================== */
const ALG_P = { fifo: 'FIFO', lru: 'LRU (complément)', opt: 'Optimal (complément)' };
const pageTable = (res, n) => `<div class="res" style="max-height:none"><table style="text-align:center"><tr><th>Réf.</th>${res.steps.map(s => `<th>${s.r}</th>`).join('')}</tr>
  ${Array.from({ length: n }, (_, k) => `<tr><th>Cadre ${k}</th>${res.steps.map(s => `<td style="${s.faute && s.frames[k] === s.r ? 'background:var(--accent-soft);font-weight:700' : ''}">${s.frames[k] ?? ''}</td>`).join('')}</tr>`).join('')}
  <tr><th>Défaut</th>${res.steps.map(s => `<td style="color:var(--ko);font-weight:700">${s.faute ? 'F' : ''}</td>`).join('')}</tr>
  <tr><th>Victime</th>${res.steps.map(s => `<td class="muted">${s.victime ?? ''}</td>`).join('')}</tr>
  ${res.steps[0].file ? `<tr><th>File (tête↓)</th>${res.steps.map(s => `<td style="font-size:.75em;line-height:1.2">${s.file.join('<br>')}</td>`).join('')}</tr>` : ''}
  <tr><th>Cumul</th>${(() => { let c = 0; return res.steps.map(s => `<td class="muted">${s.faute ? ++c : c}</td>`).join(''); })()}</tr></table></div>`;

ROUTE(/^ue\/(\w+)\/pagination$/, ue => {
  const pane = window.__shell(ue, 'lab-pagination', `<h1>🧠 Simulateur mémoire</h1>
    <div class="row" style="margin:10px 0 16px"><button class="btn small" data-m="rep">Remplacement de pages</button><button class="btn small ghost" data-m="trad">Traduction d'adresses</button><button class="btn small ghost" data-m="trainp">Entraînement remplacement</button></div><div id="mz"></div>`, [['Simulateur mémoire']]);
  const rep = () => {
    $('#mz').innerHTML = `<div class="card"><div class="row"><label>Chaîne de références <input id="refs" class="icon-btn" style="width:340px" value="7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1"></label>
      <label>Cadres <input id="nf" type="number" min="1" max="8" value="3" class="icon-btn" style="width:60px"></label>
      <label>Algorithme <select id="ap" class="icon-btn">${Object.entries(ALG_P).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div>
      <div class="row" style="margin-top:10px"><button class="btn" id="go">Simuler</button><button class="btn small ghost" id="cours">Chaîne du cours</button><button class="btn small ghost" id="bel">Anomalie de Belady</button></div></div><div id="out"></div>`;
    const run = () => {
      const refs = $('#refs').value.split(/[\s,;]+/).filter(Boolean).map(Number), n = +$('#nf').value, a = $('#ap').value;
      const res = OS.pages(refs, n, a);
      let extra = '';
      if (a === 'fifo') { const other = OS.pages(refs, n + 1, 'fifo').fautes; if (other > res.fautes) extra = `<div class="box ko"><b>Anomalie de Belady !</b><p>Avec ${n + 1} cadres, FIFO fait ${other} défauts, plus qu'avec ${n}.</p></div>`; }
      const cmp = Object.keys(ALG_P).map(k => `${ALG_P[k].split(' ')[0]} : <b>${OS.pages(refs, n, k).fautes}</b>`).join(' · ');
      $('#out').innerHTML = `<h2>${res.fautes} défauts de page</h2>${pageTable(res, n)}<p class="muted">Comparaison avec ${n} cadres : ${cmp}</p>${extra}`;
    };
    $('#go').onclick = run; $('#cours').onclick = () => { $('#refs').value = '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1'; $('#nf').value = 3; $('#ap').value = 'fifo'; run(); };
    $('#bel').onclick = () => { $('#refs').value = '1 2 3 4 1 2 5 1 2 3 4 5'; $('#nf').value = 3; $('#ap').value = 'fifo'; run(); };
    run();
  };
  const trad = () => {
    const c = [4, 8, 16, 64, 256, 512, 1024, 2048, 4096][rnd(0, 8)], np = rnd(4, 6), cadres = shuffle([...Array(10).keys()]).slice(0, np), absent = rnd(0, np - 1);
    const L = rnd(0, np * c - 1), p = Math.floor(L / c), d = L % c, faute = p === absent, phys = cadres[p] * c + d;
    $('#mz').innerHTML = `<div class="card"><h3>Pages de ${c} octets — adresse logique <code>${L}</code></h3>
      <table style="max-width:320px"><tr><th>Page</th><th>Cadre</th></tr>${cadres.map((f, i) => `<tr><td>${i}</td><td>${i === absent ? '<i>absente</i>' : f}</td></tr>`).join('')}</table>
      <div class="row"><label>p <input id="ip" type="number" class="icon-btn" style="width:80px"></label><label>d <input id="id" type="number" class="icon-btn" style="width:90px"></label>
      <label>Adresse physique <input id="ia" class="icon-btn" style="width:120px" placeholder="nombre ou « défaut »"></label></div>
      <div class="row" style="margin-top:10px"><button class="btn" id="chk">Vérifier</button><button class="btn small ghost" id="new">Autre adresse</button></div></div><div id="out"></div>`;
    $('#chk').onclick = () => {
      const okp = +$('#ip').value === p && $('#ip').value !== '', okd = +$('#id').value === d && $('#id').value !== '', va = $('#ia').value.trim().toLowerCase();
      const oka = faute ? /d[ée]faut/.test(va) : +va === phys && va !== '';
      [['#ip', okp], ['#id', okd], ['#ia', oka]].forEach(([s, g]) => $(s).style.borderColor = g ? 'var(--ok)' : 'var(--ko)');
      $('#out').innerHTML = `<div class="box ${okp && okd && oka ? 'ok' : 'ko'}"><b>${okp && okd && oka ? 'Exact' : 'Correction'}</b>
        <p>p = ${L} div ${c} = <b>${p}</b> ; d = ${L} mod ${c} = <b>${d}</b>.</p>
        <p>${faute ? `La page ${p} est absente : <b>défaut de page</b> (déroutement vers le SE, qui charge la page).` : `Page ${p} → cadre ${cadres[p]} : ${cadres[p]} × ${c} + ${d} = <b>${phys}</b>.`}</p></div>`;
    };
    $('#new').onclick = trad;
  };
  const trainp = () => {
    const refs = Array.from({ length: rnd(10, 14) }, () => rnd(0, 5)), n = rnd(3, 4), a = Math.random() < .7 ? 'fifo' : 'lru', res = OS.pages(refs, n, a);
    $('#mz').innerHTML = `<div class="card"><h3>${ALG_P[a]}, ${n} cadres</h3><p style="font-family:var(--mono);font-size:1.1em">${refs.join(' ')}</p>
      <div class="row"><label>Nombre de défauts de page <input id="nb" type="number" class="icon-btn" style="width:80px"></label><button class="btn" id="chk">Vérifier</button><button class="btn small ghost" id="new">Autre chaîne</button></div></div><div id="out"></div>`;
    $('#chk').onclick = () => { const g = +$('#nb').value === res.fautes; $('#out').innerHTML = `<div class="box ${g ? 'ok' : 'ko'}"><b>${g ? 'Exact 🎉' : `Non : ${res.fautes} défauts`}</b></div>${pageTable(res, n)}`; };
    $('#new').onclick = trainp;
  };
  pane.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { pane.querySelectorAll('[data-m]').forEach(o => o.classList.toggle('ghost', o !== b)); ({ rep, trad, trainp })[b.dataset.m](); });
  rep();
});
})();
