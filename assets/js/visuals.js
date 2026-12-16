/* Visualisations interactives : UML cas d'utilisation, convertisseur MCD→MLD, graphe d'états, sémaphores, adresses paginées, rejeu d'ordonnancement */
(() => {
const { esc, xp } = window.REV;
const W = window.WIDGETS = {};
const COLORS = ['#4f7df0', '#f0a33c', '#3cb371', '#e0607e', '#9b6be0', '#2bb3c0', '#c98b2e', '#7a8b99'];

/* ================= UML : diagramme de cas d'utilisation ================= */
// spec : { sys, w, h, actors:[{id,n,x,y,stereo}], cases:[{id,n,x,y}], links:[[actor,case]], rels:[{from,to,t:'include'|'extend'|'gen', cond}], box:[x,y,w,h] }
window.UCD = spec => {
  const A = {}, Cs = {};
  spec.actors.forEach(a => A[a.id] = a); spec.cases.forEach(c => Cs[c.id] = { ...c, rx: Math.max(62, c.n.length * 3.7 + 18), ry: 24 });
  const pt = id => A[id] ? { x: A[id].x, y: A[id].y, r: 22 } : Cs[id];
  // point au bord d'une ellipse ou d'un acteur, dans la direction de (tx,ty)
  const edge = (o, tx, ty) => { const dx = tx - o.x, dy = ty - o.y, L = Math.hypot(dx, dy) || 1;
    if (o.rx) { const k = 1 / Math.sqrt((dx * dx) / (o.rx * o.rx) + (dy * dy) / (o.ry * o.ry)); return [o.x + dx * k, o.y + dy * k]; }
    return [o.x + dx / L * 26, o.y + dy / L * 30]; };
  let s = '';
  const [bx, by, bw, bh] = spec.box;
  s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" style="fill:var(--surface-2);stroke:var(--muted);stroke-width:1.5"/><text x="${bx + bw / 2}" y="${by + 22}" text-anchor="middle" font-weight="700" font-size="13">${esc(spec.sys)}</text>`;
  spec.links.forEach(([a, c]) => { const o1 = pt(a), o2 = pt(c), [x1, y1] = edge(o1, o2.x, o2.y), [x2, y2] = edge(o2, o1.x, o1.y); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--ink);stroke-width:1.4"/>`; });
  (spec.rels || []).forEach(r => {
    const o1 = pt(r.from), o2 = pt(r.to), [x1, y1] = edge(o1, o2.x, o2.y), [x2, y2] = edge(o2, o1.x, o1.y);
    const gen = r.t === 'gen';
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${gen ? 'var(--ink)' : 'var(--accent)'};stroke-width:1.5;${gen ? '' : 'stroke-dasharray:6 4'}" marker-end="url(#${gen ? 'ucg' : 'uca'})"/>`;
    const Lr = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / Lr * 14, ny = (x2 - x1) / Lr * 14;
    if (!gen) s += `<text x="${(x1 + x2) / 2 + (ny < 0 ? -nx : nx)}" y="${(y1 + y2) / 2 + (ny < 0 ? -ny : ny) + 4}" text-anchor="middle" style="paint-order:stroke;stroke:var(--surface-2);stroke-width:4px" font-size="11" fill="currentColor" font-weight="700" class="uclab">«${r.t}»${r.cond ? ` [${esc(r.cond)}]` : ''}</text>`;
  });
  spec.cases.forEach(c0 => { const c = Cs[c0.id]; s += `<ellipse cx="${c.x}" cy="${c.y}" rx="${c.rx}" ry="${c.ry}" style="fill:var(--asso);stroke:var(--asso-line);stroke-width:1.5"/><text x="${c.x}" y="${c.y + 4}" text-anchor="middle" font-size="11.5" font-weight="600">${esc(c.n)}</text>`; });
  spec.actors.forEach(a => {
    const { x, y } = a;
    if (a.stereo) s += `<rect x="${x - 34}" y="${y - 22}" width="68" height="40" rx="4" style="fill:var(--surface);stroke:var(--ink)"/><text x="${x}" y="${y - 6}" text-anchor="middle" font-size="9.5">«système»</text><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="11" font-weight="700">${esc(a.n)}</text>`;
    else s += `<g style="stroke:var(--ink);stroke-width:1.8;fill:none"><circle cx="${x}" cy="${y - 22}" r="8"/><line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y + 6}"/><line x1="${x - 13}" y1="${y - 6}" x2="${x + 13}" y2="${y - 6}"/><line x1="${x}" y1="${y + 6}" x2="${x - 10}" y2="${y + 22}"/><line x1="${x}" y1="${y + 6}" x2="${x + 10}" y2="${y + 22}"/></g><text x="${x}" y="${y + 38}" text-anchor="middle" font-size="12" font-weight="700">${esc(a.n)}</text>`;
  });
  return `<div class="mcd-box"><svg viewBox="0 0 ${spec.w} ${spec.h}" width="${spec.w}" role="img" aria-label="Diagramme de cas d'utilisation : ${esc(spec.sys)}"><defs>
    <marker id="uca" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10" style="fill:none;stroke:var(--accent);stroke-width:1.5"/></marker>
    <marker id="ucg" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M0,0L12,6L0,12z" style="fill:var(--surface);stroke:var(--ink)"/></marker></defs>${s}</svg></div>`;
};

/* ================= Convertisseur MCD → MLD ================= */
function mcd2mld(spec) {
  const fict = n => n.startsWith('(');
  const E = spec.E || {}, T = {}, rules = [];
  const pkOf = e => (E[e].a || []).filter(x => x.startsWith('_')).map(x => x.slice(1));
  // pk effective (incl. FK ajoutées par (R) ou héritage) : calcul en 2 passes
  for (const [n, e] of Object.entries(E)) if (!fict(n)) { T[n] = { n, cols: (e.a || []).map(a => ({ c: a.replace(/^_/, ''), pk: a.startsWith('_'), fk: false, src: n })), src: n }; rules.push({ src: n, t: `<b>Règle 1</b> : l'entité <b>${esc(n)}</b> devient une table${pkOf(n).length ? `, clé primaire <u>${pkOf(n).join(', ')}</u>` : ''}.` }); }
  (spec.H || []).forEach(h => { const pk = T[h.mere].cols.filter(c => c.pk).map(c => c.c);
    h.filles.forEach(f => { T[f].cols.unshift(...pk.map(c => ({ c, pk: true, fk: true, src: f }))); });
    rules.push({ src: h.mere, t: `<b>Héritage</b> : ${h.filles.map(esc).join(', ')} reçoivent la clé de <b>${esc(h.mere)}</b> comme clé primaire <i>et</i> étrangère (#).` }); });
  const keys = e => T[e] ? T[e].cols.filter(c => c.pk).map(c => c.c) : pkOf(e);
  const asso = [...(spec.A || [])];
  // traiter d'abord les identifiants relatifs (ils modifient des clés primaires)
  asso.sort((x, y) => (y.l.some(l => l[1].includes('(R)')) ? 1 : 0) - (x.l.some(l => l[1].includes('(R)')) ? 1 : 0));
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  for (const a of asso) {
    const L = a.l.map(([e, card, role]) => ({ e, card, role, max1: /^\d,1/.test(card), R: card.includes('(R)') }));
    const attrs = (a.a || []).map(x => x.replace(/^_/, ''));
    const reflex = new Set(L.map(l => l.e)).size < L.length;
    if (L.length === 2 && L.some(l => l.max1) && !L.some(l => fict(l.e))) {
      const child = L.find(l => l.R) || L.find(l => l.card.startsWith('1,1')) || L.find(l => l.max1), parent = L.find(l => l !== child);
      const ks = keys(parent.e), names = ks.map(k => reflex ? k + cap(parent.role || 'Lie') : k);
      T[child.e].cols.push(...names.map(c => ({ c, pk: child.R, fk: true, src: a.n })), ...attrs.map(c => ({ c, pk: false, fk: false, src: a.n })));
      const both = L.every(l => l.max1);
      rules.push({ src: a.n, t: child.R ? `<b>Identifiant relatif</b> : <b>${esc(a.n)}</b> (1,1(R)) → <b>#${names.join(', #')}</b> entre dans la <b>clé primaire</b> de ${esc(child.e)}.`
        : `<b>Règle 2</b> : <b>${esc(a.n)}</b> (${esc(child.card)} côté ${esc(child.e)}) → pas de table, clé étrangère <b>#${names.join(', #')}</b> dans <b>${esc(child.e)}</b>${child.card.startsWith('0') ? ' (peut être NULL)' : ' (NOT NULL)'}${both ? ' — association 1–1 : FK d\'un seul côté, avec UNIQUE' : ''}${reflex ? ' — réflexive : colonne renommée selon le rôle' : ''}.` });
    } else {
      const cif = (spec.C || []).find(c => c.t === 'CIF' && c.l.includes(a.n));
      const target = cif ? cif.l.find(x => x !== a.n && E[x]) : null;
      const cols = [], seen = {};
      L.forEach((l, i) => {
        if (fict(l.e)) { pkOf(l.e).forEach(k => cols.push({ c: k, pk: true, fk: false, src: a.n })); return; }
        seen[l.e] = (seen[l.e] || 0) + 1;
        keys(l.e).forEach(k => cols.push({ c: reflex ? k + (l.role ? cap(l.role) : '_' + seen[l.e]) : k, pk: l.e !== target, fk: true, src: a.n }));
      });
      cols.push(...attrs.map(c => ({ c, pk: false, fk: false, src: a.n })));
      T[a.n] = { n: a.n, cols, src: a.n, assoc: true };
      const kind = L.length > 2 ? 'Ternaire' : reflex ? 'Réflexive n,n' : 'Règle 3';
      rules.push({ src: a.n, t: `<b>${kind}</b> : <b>${esc(a.n)}</b> (${L.map(l => esc(l.card)).join(' / ')}) → nouvelle table dont la clé primaire regroupe les clés des entités${L.some(l => fict(l.e)) ? ' (l\'entité fictive ne donne pas de table : sa date entre dans la clé)' : ''}${target ? ` ; <b>CIF</b> : #${keys(target).join(', #')} (cible ${esc(target)}) sort de la clé primaire` : ''}.` });
    }
  }
  const cons = (spec.C || []).filter(c => c.t !== 'CIF');
  if (cons.length) rules.push({ src: '', t: `<b>À programmer à la main</b> (triggers, CHECK) : ${cons.map(c => `contrainte ${esc(c.t)} entre ${c.l.map(esc).join(', ')}`).join(' ; ')}.` });
  return { tables: Object.values(T), rules };
}
window.MCD2MLD = mcd2mld;
const allSchemas = ue => Object.entries(ue.schemas || {});
W.mcd2mld = (el, ue, key) => {
  const list = allSchemas(ue);
  const label = { animalEspece: 'Animal / Espèce', clientCommande: 'Client / Commande', joueurPartie: 'Joueur / Partie (n,n)', ternaire: 'Ternaire Observation', double: 'Double association', relatif: 'Identifiant relatif', fictive: 'Entité fictive (Date)', reflexSym: 'Réflexive symétrique', reflexAsym: 'Réflexive asymétrique', cif: 'Ternaire + CIF', inclusion: 'Inclusion', partition: 'Partition XT', heritage: 'Héritage', naturaliste: 'Naturaliste (cours)', permis: 'Permis de conduire', resto: 'TD Restaurateur', loca: 'TD LocaMontagne', media: 'Médiathèque', perso: 'Les personnels', aero: 'Compagnie aérienne', agro: 'AgroClic', sigean: 'SigeanSud', hopital: 'Centre hospitalier', hand: 'Ligue de handball', forma: 'Organisme de formation' };
  const render = k => {
    const spec = ue.schemas[k], { tables, rules } = mcd2mld(spec);
    el.innerHTML = `<div class="wdg"><h3>🔁 Convertisseur MCD → MLD</h3><p class="sub">Survole une règle, une table ou un élément du schéma : ce qui se correspond s'allume.</p>
      <select class="icon-btn" style="margin-bottom:8px">${list.map(([n]) => `<option value="${n}" ${n === k ? 'selected' : ''}>${esc(label[n] || n)}</option>`).join('')}</select>
      ${window.MCD(spec)}
      <h3 style="margin-top:12px">MLD généré</h3><div class="tbls">${tables.map(t => `<div class="tblc" data-src="${esc(t.src)}"><div class="h">${t.assoc ? '🔗 ' : '📋 '}${esc(t.n)}</div>${t.cols.map(c => `<div class="c" data-src="${esc(c.src)}">${c.pk ? '🔑 ' : ''}${c.fk ? '#' : ''}${c.pk ? `<u>${esc(c.c)}</u>` : esc(c.c)}</div>`).join('')}</div>`).join('')}</div>
      <div class="mld" style="margin:8px 0">${tables.map(t => `${esc(t.n)}(${t.cols.map(c => (c.fk ? '#' : '') + (c.pk ? `<u>${esc(c.c)}</u>` : esc(c.c))).join(', ')})`).join('<br>')}</div>
      <h3>Règles appliquées</h3>${rules.map(r => `<div class="rule" data-src="${esc(r.src)}">${r.t}</div>`).join('')}
      <p class="muted" style="font-size:.82em;margin-top:8px">MLD déduit automatiquement des règles du cours : pour les études de cas, compare avec la correction (certains choix — nommage, côté de la FK en 1–1 — peuvent différer).</p></div>`;
    el.querySelector('select').onchange = e => render(e.target.value);
    const hl = (src, on) => { if (!src) return; el.querySelectorAll(`[data-src="${CSS.escape(src)}"], g[data-n="${CSS.escape(src)}"]`).forEach(x => x.classList.toggle('hl', on)); };
    el.querySelectorAll('[data-src], g[data-n]').forEach(x => { const s = x.dataset.src ?? x.dataset.n; x.onmouseenter = () => hl(s, true); x.onmouseleave = () => hl(s, false); });
  };
  render(key && ue.schemas[key] ? key : list[0][0]);
};

/* ================= Graphe d'états d'un processus (5 états) ================= */
W.etats = el => {
  const S = { N: ['Nouveau', 60, 60], P: ['Prêt', 230, 60], E: ['Élu', 410, 60], T: ['Terminé', 580, 60], B: ['Bloqué', 320, 190] };
  const TR = [['N', 'P', 'admission', 'Le SE admet le processus dans la file des prêts.'], ['P', 'E', 'élection', 'L\'ordonnanceur lui attribue le processeur.'], ['E', 'P', 'préemption', 'Quantum écoulé ou processus plus prioritaire : le CPU est réquisitionné.'],
    ['E', 'B', 'blocage', 'Il lance une E/S ou attend une ressource / un événement.'], ['B', 'P', 'réveil', 'L\'événement attendu est arrivé : il redevient prêt (pas élu directement !).'], ['E', 'T', 'fin', 'Il a fini (exit) : ses données restent pour la comptabilité.']];
  let cur = 'N', log = [], mode = 'libre', target = null, score = 0, total = 0;
  const scenarios = [['Le processus lance une lecture disque', 'blocage'], ['Son quantum expire', 'préemption'], ['La lecture disque se termine', 'réveil'], ['L\'ordonnanceur le choisit', 'élection'], ['Il appelle exit()', 'fin'], ['Un processus plus prioritaire arrive (préemptif)', 'préemption'], ['Le processus vient d\'être créé et admis', 'admission'], ['Il attend la réponse d\'un autre processus (pipe)', 'blocage']];
  const draw = () => {
    const pos = S[cur];
    el.innerHTML = `<div class="wdg"><h3>🎛️ Fais vivre un processus</h3><p class="sub">${mode === 'libre' ? 'Clique sur une transition possible : le jeton se déplace.' : 'Mode défi : quel événement correspond à la situation ?'}</p>
      <div class="row" style="margin-bottom:8px"><button class="btn small ${mode === 'libre' ? '' : 'ghost'}" data-m="libre">Libre</button><button class="btn small ${mode === 'defi' ? '' : 'ghost'}" data-m="defi">Défi</button>${mode === 'defi' ? `<span class="muted">Score ${score}/${total}</span>` : ''}</div>
      <div class="mcd-box"><svg viewBox="0 0 660 250" width="660"><defs><marker id="ea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
      ${TR.map(([a, b, n], i) => { const [, x1, y1] = S[a], [, x2, y2] = S[b], off = a === 'E' && b === 'P' ? 14 : a === 'P' && b === 'E' ? -14 : 0;
        const can = a === cur && mode === 'libre';
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const sx = x1 + ux * 55, sy = y1 + uy * 24 + off, ex = x2 - ux * 58, ey = y2 - uy * 24 + off;
        return `<g data-t="${i}" style="cursor:${can ? 'pointer' : 'default'};opacity:${mode === 'defi' || can ? 1 : .35}"><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" style="stroke:transparent;stroke-width:18"/><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" style="stroke:${can ? 'var(--accent)' : 'currentColor'};stroke-width:${can ? 3 : 1.6}" marker-end="url(#ea)"/>
        <text x="${(sx + ex) / 2 + (uy ? 30 * Math.sign(-dx || 1) : 0)}" y="${(sy + ey) / 2 + (off ? off * 1.2 : -6)}" text-anchor="middle" font-size="11.5" font-weight="700" style="fill:${can ? 'var(--accent)' : 'var(--muted)'}">${n}</text></g>`; }).join('')}
      ${Object.entries(S).map(([k, [n, x, y]]) => `<g><rect x="${x - 52}" y="${y - 22}" width="104" height="44" rx="22" style="fill:${k === cur ? '#e0607e' : 'var(--ent)'};stroke:var(--ent-line);stroke-width:1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="700" font-size="13" style="fill:${k === cur ? '#fff' : 'var(--ink)'}">${n}</text></g>`).join('')}
      </svg></div>
      ${mode === 'defi' ? `<div class="box"><b>${esc(target[0])}</b><div class="row" style="margin-top:6px">${[...new Set(TR.map(t => t[2]))].map(n => `<button class="btn small ghost" data-a="${n}">${n}</button>`).join('')}</div></div>`
        : `<div class="muted" style="font-size:.9em">${log.length ? log.slice(-4).map(esc).join('<br>') : 'Le processus vient d\'être créé.'}</div>${cur === 'T' ? '<button class="btn small" id="rs">Recommencer</button>' : ''}`}</div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; if (mode === 'defi') target = scenarios[Math.random() * scenarios.length | 0]; draw(); });
    el.querySelectorAll('g[data-t]').forEach(g => g.onclick = () => { const t = TR[+g.dataset.t]; if (mode !== 'libre' || t[0] !== cur) return; cur = t[1]; log.push(`${t[2]} → ${S[cur][0]} : ${t[3]}`); draw(); });
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { total++; const ok = b.dataset.a === target[1]; if (ok) { score++; xp(5); }
      b.classList.add(ok ? 'good' : 'bad'); b.style.background = ok ? 'var(--ok)' : 'var(--ko)'; b.style.color = '#fff';
      setTimeout(() => { target = scenarios[Math.random() * scenarios.length | 0]; draw(); }, ok ? 500 : 1400);
      if (!ok) b.insertAdjacentHTML('afterend', `<span class="muted">→ c'était : <b>${target[1]}</b></span>`); });
    el.querySelector('#rs')?.addEventListener('click', () => { cur = 'N'; log = []; draw(); });
  };
  draw();
};

/* ================= Animateur de sémaphores ================= */
const SEMA = {
  prodcons: { titre: 'Producteur / consommateur (tampon de 3 cases)', N: 3, sems: { VIDE: 3, PLEIN: 0, S: 1 },
    procs: [{ n: 'Producteur', c: COLORS[0], code: [['act', 'produire v', 'prod'], ['wait', 'VIDE'], ['wait', 'S'], ['act', 'append(v)  // b[in], in++', 'put'], ['signal', 'S'], ['signal', 'PLEIN']] },
      { n: 'Consommateur', c: COLORS[3], code: [['wait', 'PLEIN'], ['wait', 'S'], ['act', 'w = take() // b[out], out++', 'take'], ['signal', 'S'], ['signal', 'VIDE'], ['act', 'consommer w', 'cons']] }] },
  mutex: { titre: 'Exclusion mutuelle à 3 processus (mutex = 1)', sems: { mutex: 1 },
    procs: ['P1', 'P2', 'P3'].map((n, i) => ({ n, c: COLORS[i], code: [['act', 'section restante'], ['wait', 'mutex'], ['act', 'SECTION CRITIQUE', 'sc'], ['signal', 'mutex']] })) },
  hiho: { titre: 'Alternance forcée HI / HO (S1 = 1, S2 = 0)', sems: { S1: 1, S2: 0 }, out: true,
    procs: [{ n: 'HI', c: COLORS[0], code: [['wait', 'S1'], ['act', 'printf("HI")', 'HI'], ['signal', 'S2']] }, { n: 'HO', c: COLORS[2], code: [['wait', 'S2'], ['act', 'printf("HO")', 'HO'], ['signal', 'S1']] }] },
  lr: { titre: 'Lecteurs / rédacteurs (exm = 1, wrt = 1, n_lec = 0)', sems: { exm: 1, wrt: 1 }, vars: { n_lec: 0 },
    procs: [...['Lecteur 1', 'Lecteur 2'].map((n, i) => ({ n, c: COLORS[i], code: [['wait', 'exm'], ['act', 'n_lec++', 'inc'], ['if', 'if (n_lec == 1) wait(wrt)', 'n_lec==1', 'wrt'], ['signal', 'exm'], ['act', 'LECTURE', 'sc'], ['wait', 'exm'], ['act', 'n_lec--', 'dec'], ['ifs', 'if (n_lec == 0) signal(wrt)', 'n_lec==0', 'wrt'], ['signal', 'exm']] })),
      { n: 'Rédacteur', c: COLORS[3], code: [['wait', 'wrt'], ['act', 'ÉCRITURE', 'sc'], ['signal', 'wrt']] }] }
};
W.sema = (el, ue, key) => {
  const D = SEMA[key || 'prodcons'];
  let st;
  const reset = () => { st = { sems: { ...D.sems }, q: Object.fromEntries(Object.keys(D.sems).map(k => [k, []])), vars: { ...(D.vars || {}) }, pc: D.procs.map(() => 0), blk: D.procs.map(() => null), buf: Array(D.N || 0).fill(null), inn: 0, out: 0, made: 0, log: [], printed: '' }; };
  reset();
  const doWait = (i, s) => { if (st.sems[s] > 0) { st.sems[s]--; return true; } st.blk[i] = s; st.q[s].push(i); st.log.push(`⛔ ${D.procs[i].n} bloqué sur wait(${s})`); return false; };
  const doSignal = (i, s) => { if (st.q[s].length) { const j = st.q[s].shift(); st.blk[j] = null; st.pc[j] = (st.pc[j] + 1) % D.procs[j].code.length; st.log.push(`🔓 signal(${s}) réveille ${D.procs[j].n}`); } else st.sems[s]++; };
  const step = i => {
    if (st.blk[i]) return;
    const p = D.procs[i], ins = p.code[st.pc[i]];
    let adv = true;
    if (ins[0] === 'wait') adv = doWait(i, ins[1]);
    else if (ins[0] === 'signal') doSignal(i, ins[1]);
    else if (ins[0] === 'if') { if (st.vars.n_lec === 1) adv = doWait(i, ins[3]); }
    else if (ins[0] === 'ifs') { if (st.vars.n_lec === 0) doSignal(i, ins[3]); }
    else {
      const k = ins[2];
      if (k === 'prod') st.made++;
      if (k === 'put') { st.buf[st.inn] = 'm' + st.made; st.inn = (st.inn + 1) % D.N; }
      if (k === 'take') { st.log.push(`📦 retire ${st.buf[st.out]}`); st.buf[st.out] = null; st.out = (st.out + 1) % D.N; }
      if (k === 'inc') st.vars.n_lec++; if (k === 'dec') st.vars.n_lec--;
      if (k === 'HI' || k === 'HO') st.printed += k + ' ';
      if (k === 'sc') { const inside = D.procs.filter((_, j) => j !== i && D.procs[j].code[st.pc[j]][2] === 'sc' && !st.blk[j]).map(q => q.n); st.log.push(`✅ ${p.n} : ${ins[1]}`); }
    }
    if (adv) st.pc[i] = (st.pc[i] + 1) % p.code.length;
    draw();
  };
  const draw = () => {
    el.innerHTML = `<div class="wdg"><h3>🚦 ${esc(D.titre)}</h3><p class="sub">Clique sur « Pas » pour exécuter la ligne surlignée d'un processus. Essaie de provoquer un blocage, puis de le débloquer.</p>
      <div class="row" style="gap:14px;margin-bottom:12px">${Object.entries(st.sems).map(([k, v]) => `<div class="sema"><span class="muted" style="font-size:.8em">${k}</span><span class="v">${v}</span><span style="font-size:.75em" class="muted">${st.q[k].length ? 'file : ' + st.q[k].map(j => D.procs[j].n).join(', ') : 'file vide'}</span></div>`).join('')}
      ${Object.entries(st.vars).map(([k, v]) => `<div class="sema" style="border-style:dashed"><span class="muted" style="font-size:.8em">${k}</span><span class="v">${v}</span><span style="font-size:.75em" class="muted">variable</span></div>`).join('')}</div>
      ${D.N ? `<div class="row" style="margin-bottom:12px">${st.buf.map((b, k) => `<div class="cell ${b ? 'full' : ''}">${b || ''}${k === st.inn ? '<span class="ptr" style="top:-16px;color:var(--accent)">in</span>' : ''}${k === st.out ? '<span class="ptr" style="bottom:-16px;color:var(--ko)">out</span>' : ''}</div>`).join('')}</div>` : ''}
      ${D.out ? `<div class="mld" style="margin-bottom:10px">Sortie : ${esc(st.printed) || '—'}</div>` : ''}
      <div class="tbls">${D.procs.map((p, i) => `<div class="tblc" style="border-color:${p.c}"><div class="h" style="background:${p.c};color:#fff">${esc(p.n)} ${st.blk[i] ? '⛔ bloqué' : ''}</div>
        ${p.code.map((c, k) => `<div class="codeln ${k === st.pc[i] ? 'pc' : ''} ${k === st.pc[i] && st.blk[i] ? 'blk' : ''}">${esc(c[0] === 'wait' || c[0] === 'signal' ? `${c[0]}(${c[1]});` : c[1])}</div>`).join('')}
        <div style="padding:8px"><button class="btn small" data-s="${i}" ${st.blk[i] ? 'disabled' : ''}>Pas ▶</button></div></div>`).join('')}</div>
      <div class="muted" style="font-size:.85em">${st.log.slice(-4).join('<br>') || '&nbsp;'}</div><button class="btn small ghost" id="rz" style="margin-top:8px">Réinitialiser</button></div>`;
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => step(+b.dataset.s));
    el.querySelector('#rz').onclick = () => { reset(); draw(); };
  };
  draw();
};

/* ================= Décodeur d'adresse paginée ================= */
W.traduction = el => {
  let L = 12292, bitsPage = 12, table = { 0: 5, 1: 6, 2: null, 3: 2, 4: 7 };
  const draw = () => {
    const c = 2 ** bitsPage, p = Math.floor(L / c), d = L % c, nb = Math.max(bitsPage + 3, Math.ceil(Math.log2(L + 1)));
    const bin = L.toString(2).padStart(nb, '0'), hi = bin.slice(0, nb - bitsPage), lo = bin.slice(nb - bitsPage);
    const f = table[p], phys = f == null ? null : f * c + d;
    el.innerHTML = `<div class="wdg"><h3>🔍 Décodeur d'adresse paginée</h3><p class="sub">La taille de page est une puissance de 2 : les bits de poids faible donnent le déplacement, les autres le numéro de page.</p>
      <div class="row"><label>Adresse logique <input id="la" type="number" min="0" value="${L}" class="icon-btn" style="width:110px"></label>
      <label>Taille de page <select id="ps" class="icon-btn">${[2, 3, 4, 8, 10, 11, 12].map(b => `<option value="${b}" ${b === bitsPage ? 'selected' : ''}>${2 ** b} o (2^${b})</option>`).join('')}</select></label></div>
      <p class="bits" style="margin:14px 0"><span class="p">${hi}</span><span class="d">${lo}</span></p>
      <div class="two"><div><p><span class="chip" style="background:#4f7df0">p = ${L} div ${c} = ${p}</span><span class="chip" style="background:#f0a33c">d = ${L} mod ${c} = ${d}</span></p>
      <table style="max-width:260px"><tr><th>Page</th><th>Cadre</th></tr>${Object.entries(table).map(([k, v]) => `<tr style="${+k === p ? 'background:var(--accent-soft);font-weight:700' : ''}"><td>${k}</td><td>${v ?? '<i>absente</i>'}</td></tr>`).join('')}</table></div>
      <div>${phys == null ? `<div class="box ko"><b>Défaut de page !</b><p>${p in table ? `La page ${p} n'est pas en mémoire` : `La page ${p} n'existe pas dans la table`} : déroutement vers le SE, qui charge la page puis relance l'instruction.</p></div>`
        : `<div class="box ok"><b>Adresse physique = ${f} × ${c} + ${d} = ${phys}</b><p class="bits"><span class="p">${f.toString(2).padStart(nb - bitsPage, '0')}</span><span class="d">${lo}</span></p><p>Le déplacement est recopié tel quel ; seul le numéro de page est remplacé par le numéro de cadre.</p></div>`}</div></div>
      <div class="row"><button class="btn small ghost" id="ex1">Exemple du cours (12292 → 8196)</button><button class="btn small ghost" id="ex2">Adresse 8200 (page 2)</button></div></div>`;
    el.querySelector('#la').onchange = e => { L = Math.max(0, +e.target.value | 0); draw(); };
    el.querySelector('#ps').onchange = e => { bitsPage = +e.target.value; draw(); };
    el.querySelector('#ex1').onclick = () => { L = 12292; bitsPage = 12; draw(); };
    el.querySelector('#ex2').onclick = () => { L = 8200; bitsPage = 12; draw(); };
  };
  draw();
};

/* ================= Rejeu pas à pas d'un ordonnancement ================= */
window.PLAYBACK = (box, res, names) => {
  const tr = res.trace, Tm = tr.length, col = n => COLORS[names.indexOf(n) % COLORS.length];
  let t = 0, timer = null;
  const chip = (n, extra = '') => `<span class="chip" style="background:${col(n)}">${esc(n)}${extra}</span>`;
  const draw = () => {
    const s = tr[t], ended = s.done;
    box.innerHTML = `<div class="wdg"><h3>🎬 Rejeu pas à pas</h3><p class="sub">À chaque unité de temps : qui a le CPU, qui attend dans la file des prêts (dans l'ordre), qui a fini.</p>
      <div class="row"><button class="btn small" id="pl">${timer ? '⏸ Pause' : '▶ Lecture'}</button><button class="btn small ghost" id="pv">◀</button><button class="btn small ghost" id="nx">▶</button>
      <input id="sl" type="range" min="0" max="${Tm - 1}" value="${t}" style="flex:1;min-width:160px"><b style="font-family:var(--mono)">t = ${t} → ${t + 1}</b></div>
      <div style="display:flex;height:22px;border-radius:6px;overflow:hidden;margin:12px 0;border:1px solid var(--line)">${tr.map((x, k) => `<div style="flex:1;background:${x.run ? col(x.run) : 'var(--surface-2)'};opacity:${k <= t ? 1 : .2};${k === t ? 'outline:2px solid var(--ink);z-index:1' : ''}"></div>`).join('')}</div>
      <div class="two"><div class="card" style="padding:12px"><p class="muted">💻 Processeur</p><div style="font-size:1.3em">${s.run ? chip(s.run, ` · reste ${s.rest[names.indexOf(s.run)]}`) : '<i class="muted">inactif</i>'}</div></div>
      <div class="card" style="padding:12px"><p class="muted">⏳ File des prêts (tête → queue)</p><div>${s.ready.length ? s.ready.map(n => chip(n)).join(' → ') : '<i class="muted">vide</i>'}</div></div></div>
      <p class="muted" style="margin-top:8px">✅ Terminés : ${ended.length ? ended.map(n => chip(n)).join(' ') : '—'}</p></div>`;
    box.querySelector('#sl').oninput = e => { t = +e.target.value; draw(); };
    box.querySelector('#pv').onclick = () => { t = Math.max(0, t - 1); draw(); };
    box.querySelector('#nx').onclick = () => { t = Math.min(Tm - 1, t + 1); draw(); };
    box.querySelector('#pl').onclick = () => { if (timer) { clearInterval(timer); timer = null; draw(); } else { if (t >= Tm - 1) t = 0; timer = setInterval(() => { if (!document.body.contains(box)) return clearInterval(timer); if (t >= Tm - 1) { clearInterval(timer); timer = null; } else t++; draw(); }, 700); draw(); } };
  };
  draw();
};


/* ================= Tableau FIFO pas à pas (format du document du cours) ================= */
W.fifoTable = el => {
  const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], res = OS.pages(refs, 3, 'fifo');
  let k = refs.length;
  const draw = () => {
    let cum = 0;
    const rows = res.steps.map((s, i) => { if (s.faute) cum++; return { s, i, cum }; });
    el.innerHTML = `<div class="wdg"><h3>📋 Tableau FIFO complet (20 références, 3 cadres)</h3><p class="sub">Avance référence par référence : les cases bleues sont les pages nouvellement chargées.</p>
      <div class="row" style="margin-bottom:8px"><button class="btn small ghost" id="f0">⏮</button><button class="btn small ghost" id="fp">◀</button><button class="btn small" id="fn">▶ Étape suivante</button><button class="btn small ghost" id="fa">Tout afficher</button><span class="muted">Étape ${k}/${refs.length}</span></div>
      <div class="res" style="max-height:none"><table><tr><th>Étape</th><th>Page</th><th>Cadre 0</th><th>Cadre 1</th><th>Cadre 2</th><th>Retirée</th><th>File FIFO (tête → queue)</th><th>Faute</th><th>Cumul</th></tr>
      ${rows.slice(0, k).map(({ s, i, cum }) => `<tr${i === k - 1 ? ' style="outline:2px solid #e0607e"' : ''}><td>${i + 1}</td><td><b>${s.r}</b></td>${[0, 1, 2].map(c => `<td style="${s.faute && s.frames[c] === s.r ? 'background:#4f7df0;color:#fff;font-weight:700' : ''}">${s.frames[c] ?? '—'}</td>`).join('')}
        <td>${s.victime ?? '—'}</td><td style="font-family:var(--mono)">${s.file.join(' → ')}</td><td style="font-weight:700;color:${s.faute ? 'var(--ko)' : 'var(--ok)'}">${s.faute ? 'F' : 'OK'}</td><td>${cum}</td></tr>`).join('')}</table></div>
      ${k < refs.length ? '' : '<p><b>Résultat : 15 fautes, 5 accès sans faute</b> — conforme au cours.</p>'}</div>`;
    const set = v => { k = Math.max(1, Math.min(refs.length, v)); draw(); };
    el.querySelector('#f0').onclick = () => set(1); el.querySelector('#fp').onclick = () => set(k - 1);
    el.querySelector('#fn').onclick = () => set(k + 1); el.querySelector('#fa').onclick = () => set(refs.length);
  };
  draw();
};

/* ================= Simulateur MMU + TLB (organigramme du cours) ================= */
W.mmu = el => {
  const C = 4096, NF = 3, NT = 2;
  const SEQ = [[20600, 'R'], [20700, 'R'], [4100, 'R'], [12300, 'W'], [8200, 'R'], [4200, 'W'], [20600, 'R'], [8300, 'R']];
  let st, i, path, msg, stats;
  const rights = p => p === 3 ? 'r-x' : 'rw-';
  const reset = () => { st = { frames: Array(NF).fill(null), fifo: [], pt: {}, tlb: [] }; for (let p = 0; p < 8; p++) st.pt[p] = { pres: 0, cadre: null, M: 0, R: 0, prot: rights(p) }; i = 0; path = []; msg = 'Clique sur « Accès suivant » (ou saisis ta propre adresse).'; stats = { hit: 0, miss: 0, pf: 0, rep: 0, prot: 0 }; };
  reset();
  const access = (L, mode) => {
    const p = Math.floor(L / C), d = L % C, lines = [];
    path = ['av'];
    if (p > 7) { path.push('pt', 'inv'); msg = `Page ${p} hors de l'espace d'adressage : adresse invalide (erreur, pas de chargement).`; draw(); return; }
    let cadre, e = st.pt[p];
    const t = st.tlb.find(x => x.p === p);
    if (t) { path.push('tlb', 'hit'); stats.hit++; cadre = t.cadre; lines.push(`TLB <b>hit</b> : page ${p} → cadre ${cadre} sans passer par la table.`); }
    else {
      path.push('tlb', 'miss', 'pt'); stats.miss++; lines.push(`TLB <b>miss</b> : la traduction de la page ${p} n'est pas en cache → table des pages.`);
      if (!e.pres) {
        path.push('pf'); stats.pf++;
        let f = st.frames.indexOf(null);
        if (f >= 0) { path.push('libre'); lines.push(`Bit de présence = 0 → <b>défaut de page</b>. Un cadre est libre (cadre ${f}) : chargement sans éviction.`); }
        else {
          const v = st.fifo.shift(), ve = st.pt[v]; f = ve.cadre; path.push('victime'); stats.rep++;
          lines.push(`Bit de présence = 0 → <b>défaut de page</b>, RAM pleine. Victime FIFO = page ${v} (tête de file)${ve.M ? ', <b>modifiée (M = 1) → réécrite sur disque</b>' : ', non modifiée → simplement retirée'}. Entrée TLB de la page ${v} invalidée.`);
          ve.pres = 0; ve.cadre = null; ve.M = 0; st.tlb = st.tlb.filter(x => x.p !== v);
        }
        st.frames[f] = p; st.fifo.push(p); e.pres = 1; e.cadre = f; path.push('charge');
      } else { path.push('present'); lines.push(`Bit de présence = 1 : page ${p} déjà en RAM, cadre ${e.cadre}. Pas de défaut de page !`); }
      cadre = e.cadre; path.push('majtlb');
      if (st.tlb.length >= NT) { const out = st.tlb.shift(); lines.push(`TLB pleine : l'entrée de la page ${out.p} est évincée (la page reste en RAM).`); }
      st.tlb.push({ p, cadre });
    }
    path.push('prot');
    if (mode === 'W' && !e.prot.includes('w')) { path.push('protko'); stats.prot++; lines.push(`Écriture demandée, mais la page ${p} est en <code>${e.prot}</code> → <b>défaut de protection</b> (exception, l'accès est refusé).`); }
    else { e.R = 1; if (mode === 'W') e.M = 1; path.push('ap'); lines.push(`Droits <code>${e.prot}</code> OK. <b>Adresse physique = ${cadre} × ${C} + ${d} = ${cadre * C + d}</b> (déplacement ${d} conservé).`); }
    msg = `<b>${mode === 'W' ? 'Écriture' : 'Lecture'} à l'adresse ${L}</b> → p = ${p}, d = ${d}<br>` + lines.join('<br>');
    draw();
  };
  const N = { av: [300, 30, 'Adresse virtuelle (p, d)'], tlb: [300, 95, 'Page dans la TLB ?'], hit: [520, 95, 'TLB hit'], miss: [300, 160, 'TLB miss'], pt: [300, 225, 'Table des pages : présente ?'],
    present: [520, 225, 'Oui : cadre connu'], pf: [100, 225, 'Non : DÉFAUT DE PAGE'], libre: [100, 290, 'Cadre libre → charger'], victime: [100, 355, 'RAM pleine → victime FIFO'], charge: [100, 420, 'Charger, MAJ table, invalider TLB'],
    majtlb: [520, 300, 'Mettre à jour la TLB'], prot: [520, 365, 'Droits R/W/X conformes ?'], ap: [520, 430, 'Adresse physique = cadre·c + d'], protko: [740, 365, 'Défaut de protection'], inv: [740, 160, 'Adresse invalide'] };
  const E = [['av', 'tlb'], ['tlb', 'hit'], ['tlb', 'miss'], ['miss', 'pt'], ['pt', 'present'], ['pt', 'pf'], ['pf', 'libre'], ['pf', 'victime'], ['libre', 'charge'], ['victime', 'charge'], ['charge', 'majtlb'], ['present', 'majtlb'], ['majtlb', 'prot'], ['hit', 'prot'], ['prot', 'ap'], ['prot', 'protko'], ['pt', 'inv']];
  const draw = () => {
    const on = new Set(path), last = path.at(-1);
    const svg = `<div class="mcd-box"><svg viewBox="0 0 860 460" width="860"><defs><marker id="mm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
      ${E.map(([a, b]) => { const [x1, y1] = N[a], [x2, y2] = N[b], lit = on.has(a) && on.has(b);
        const dx = x2 - x1, dy = y2 - y1, ex = x2 - Math.sign(dx) * (dy ? 0 : 92), ey = y2 - Math.sign(dy) * 18, sx = x1 + Math.sign(dx) * (dy ? 0 : 92), sy = y1 + Math.sign(dy) * 18;
        return `<line x1="${sx}" y1="${sy}" x2="${dx && dy ? x2 : ex}" y2="${dx && dy ? y2 - Math.sign(dy) * 18 : ey}" style="stroke:${lit ? '#e0607e' : 'var(--line)'};stroke-width:${lit ? 3 : 1.5}" marker-end="url(#mm)" color="${lit ? '#e0607e' : 'var(--muted)'}"/>`; }).join('')}
      ${Object.entries(N).map(([k, [x, y, t]]) => { const lit = on.has(k), bad = ['pf', 'protko', 'inv', 'victime'].includes(k);
        return `<rect x="${x - 92}" y="${y - 17}" width="184" height="34" rx="9" style="fill:${lit ? (bad ? '#e0607e' : '#4f7df0') : 'var(--surface-2)'};stroke:${k === last ? 'var(--ink)' : 'var(--line)'};stroke-width:${k === last ? 2.5 : 1}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" style="fill:${lit ? '#fff' : 'var(--muted)'}">${t}</text>`; }).join('')}</svg></div>`;
    el.innerHTML = `<div class="wdg"><h3>🧭 Simulateur MMU + TLB</h3><p class="sub">Pages de 4 096 o, 8 pages virtuelles, <b>3 cadres</b> en RAM (remplacement FIFO), TLB de <b>2 entrées</b>. La page 3 est en <code>r-x</code> (lecture seule). Le chemin suivi dans l'organigramme s'allume.</p>
      <div class="row" style="margin-bottom:8px"><button class="btn" id="nx" ${i >= SEQ.length ? 'disabled' : ''}>Accès suivant ${i < SEQ.length ? `(${SEQ[i][1] === 'W' ? 'écriture' : 'lecture'} ${SEQ[i][0]})` : ''}</button>
      <input id="ad" type="number" min="0" placeholder="adresse" class="icon-btn" style="width:110px"><select id="md" class="icon-btn"><option value="R">lecture</option><option value="W">écriture</option></select><button class="btn small ghost" id="go">Accéder</button><button class="btn small ghost" id="rz">Réinitialiser</button></div>
      <div class="box" style="margin:8px 0">${msg}</div>${svg}
      <div class="tbls">
        <div class="tblc"><div class="h">⚡ TLB (${NT} entrées)</div>${st.tlb.length ? st.tlb.map(x => `<div class="c">page ${x.p} → cadre ${x.cadre}</div>`).join('') : '<div class="c muted">vide</div>'}</div>
        <div class="tblc"><div class="h">📄 Table des pages</div><div class="c" style="font-weight:700">p | prés. | cadre | M | droits</div>${Object.entries(st.pt).map(([p, e]) => `<div class="c" style="${e.pres ? 'background:var(--accent-soft)' : ''}">${p} | ${e.pres} | ${e.cadre ?? '—'} | ${e.M} | ${e.prot}</div>`).join('')}</div>
        <div class="tblc"><div class="h">🧠 RAM (cadres)</div>${st.frames.map((f, k) => `<div class="c">cadre ${k} : ${f === null ? '<i>libre</i>' : 'page ' + f}</div>`).join('')}<div class="c">file FIFO : ${st.fifo.join(' → ') || '—'}</div></div>
        <div class="tblc"><div class="h">📊 Compteurs</div><div class="c">TLB hits : ${stats.hit}</div><div class="c">TLB miss : ${stats.miss}</div><div class="c">défauts de page : ${stats.pf}</div><div class="c">remplacements : ${stats.rep}</div><div class="c">défauts de protection : ${stats.prot}</div></div></div></div>`;
    el.querySelector('#nx').onclick = () => { const [L, m] = SEQ[i++]; access(L, m); };
    el.querySelector('#go').onclick = () => { const v = el.querySelector('#ad').value; if (v !== '') access(+v, el.querySelector('#md').value); };
    el.querySelector('#rz').onclick = () => { reset(); draw(); };
  };
  draw();
};

/* page dédiée du convertisseur */
ROUTE(/^ue\/(\w+)\/mld$/, ue => { window.__shell(ue, 'lab-mld', `<h1>🔁 Convertisseur MCD → MLD</h1><p class="muted">Choisis n'importe quel MCD du site (exemples du cours et études de cas) : le MLD est déduit avec les règles du cours, et tu vois quelle règle produit quoi.</p><div data-widget="mcd2mld"></div>`, [['Convertisseur MCD → MLD']]); });
})();
