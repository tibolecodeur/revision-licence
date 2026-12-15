/* Labo SQL : SQLite dans le navigateur (sql.js, build asm.js embarqué → marche aussi en ouvrant index.html en local) */
(() => {
const { esc, prog, save } = window.REV;
let SQLp = null;
const loadSQL = () => SQLp ??= new Promise((ok, ko) => {
  const s = document.createElement('script'); s.src = 'assets/vendor/sql-asm.js';
  s.onload = () => initSqlJs().then(ok, ko); s.onerror = () => ko(new Error('Impossible de charger sql.js')); document.head.appendChild(s);
});

const table = r => {
  if (!r) return '<p class="muted" style="padding:10px">Requête exécutée (aucun résultat à afficher).</p>';
  return `<table><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.values.slice(0, 300).map(v => `<tr>${v.map(x => `<td>${x === null ? '<i class="muted">NULL</i>' : esc(x)}</td>`).join('')}</tr>`).join('')}</table>
    ${r.values.length > 300 ? `<p class="muted">… ${r.values.length - 300} lignes de plus</p>` : ''}<p class="muted" style="padding:4px 10px;margin:0">${r.values.length} ligne(s)</p>`;
};
const norm = x => x === null ? 'NULL' : typeof x === 'number' ? String(Math.round(x * 100) / 100) : String(x);
// le résultat de l'élève est juste s'il a autant de lignes et si chaque ligne attendue retrouve toutes ses valeurs (colonnes en plus tolérées)
function compare(exp, got, ordered) {
  if (!exp) exp = { values: [] }; if (!got) got = { values: [] };
  if (exp.values.length !== got.values.length) return `Nombre de lignes différent : ${got.values.length} au lieu de ${exp.values.length}.`;
  const has = (row, need) => { const pool = row.map(norm); return need.every(v => { const i = pool.indexOf(norm(v)); if (i < 0) return false; pool.splice(i, 1); return true; }); };
  if (ordered) { for (let i = 0; i < exp.values.length; i++) if (!has(got.values[i], exp.values[i])) return `La ligne ${i + 1} ne correspond pas (vérifie les valeurs et l'ordre du tri).`; return null; }
  const used = new Set();
  for (const e of exp.values) { const j = got.values.findIndex((g, k) => !used.has(k) && has(g, e)); if (j < 0) return `Il manque au moins une ligne attendue : ${e.map(norm).join(' | ')}`; used.add(j); }
  return null;
}

ROUTE(/^ue\/(\w+)\/sql$/, ue => {
  const lab = SQL_LAB[ue], p = prog(ue);
  const html = `<h1>🧪 Labo SQL</h1>
    <p class="muted">Base <code>france.db</code> simplifiée (${lab.setup.match(/\(\d+,'/g).length} lignes, valeurs approximatives). SQLite tourne directement dans ton navigateur. <kbd>Ctrl</kbd>+<kbd>Entrée</kbd> pour exécuter.</p>
    <div class="row" style="margin:10px 0 16px"><button class="btn small" data-m="ex">Exercices</button><button class="btn small ghost" data-m="libre">Requêtes libres sur france.db</button><button class="btn small ghost" data-m="crea">Ex. 4 · Création de base</button></div>
    <div class="sql-wrap"><div><div class="card" style="padding:12px"><div id="exl" class="ex-list"></div></div>
      <div class="card schema" style="margin-top:12px;padding:12px"><b>Schéma</b>${Object.entries(lab.schema).map(([t, cs]) => `<div class="t">${t}</div>${cs.map(c => `<div class="c"><b>${c.split(' ')[0]}</b> ${c.split(' ').slice(1).join(' ')}</div>`).join('')}`).join('')}</div></div>
    <div id="zone"><p class="muted">Chargement de SQLite…</p></div></div>`;
  window.__shell(ue, 'sql', html, [['Labo SQL']]);
  let mode = 'ex', cur = 0;
  const zone = () => document.getElementById('zone');
  const exl = document.getElementById('exl');

  loadSQL().then(SQL => {
    const fresh = withData => { const db = new SQL.Database(); if (withData) db.exec(lab.setup); return db; };
    const run = (sql, withData = true) => { const db = fresh(withData); try { const r = db.exec(sql); return { r: r.at(-1) || null }; } catch (e) { return { err: e.message }; } finally { db.close(); } };

    const list = () => {
      if (mode !== 'ex') { exl.innerHTML = '<p class="muted" style="margin:4px">' + (mode === 'libre' ? 'Écris n\'importe quelle requête sur la base.' : 'Base vide : écris tes CREATE TABLE, INSERT et SELECT.') + '</p>'; return; }
      let g = '';
      exl.innerHTML = lab.exos.map((x, i) => (x.g !== g ? `<div class="muted" style="font-size:.78em;margin:8px 4px 2px;text-transform:uppercase">${esc(g = x.g)}</div>` : '') +
        `<button data-i="${i}" class="${i === cur ? 'on' : ''}"><span class="${p.sql[i] ? 'done' : 'muted'}">${p.sql[i] ? '✔' : (i + 1)}</span>${esc(x.t)}</button>`).join('');
      exl.querySelectorAll('button').forEach(b => b.onclick = () => { cur = +b.dataset.i; list(); show(); });
    };
    const editor = (val, btns) => `<textarea class="sql" id="ed" spellcheck="false">${esc(val)}</textarea>
      <div class="row" style="margin-top:8px">${btns}</div><div id="out"></div>`;
    const show = () => {
      const z = zone();
      if (mode === 'ex') {
        const x = lab.exos[cur], key = `revlic:sql:${ue}:${cur}`;
        let saved = ''; try { saved = localStorage.getItem(key) || ''; } catch {}
        z.innerHTML = `<div class="card"><span class="tag blue">${esc(x.g)}</span><h3>${cur + 1}. ${esc(x.t)}</h3><p style="color:var(--ink)">${esc(x.e)}</p></div>
          ${editor(saved || 'SELECT ', '<button class="btn" id="go">▶ Exécuter</button><button class="btn ghost" id="chk">✔ Vérifier</button><button class="btn small ghost" id="hint">Indice</button><button class="btn small ghost" id="sol">Solution</button>')}`;
        const ed = document.getElementById('ed'), out = document.getElementById('out');
        ed.oninput = () => { try { localStorage.setItem(key, ed.value); } catch {} };
        const exec = () => { const { r, err } = run(ed.value); out.innerHTML = err ? `<div class="box ko"><b>Erreur SQL</b><p>${esc(err)}</p></div>` : `<div class="res">${table(r)}</div>`; return { r, err }; };
        document.getElementById('go').onclick = exec;
        document.getElementById('chk').onclick = () => {
          const { r, err } = exec(); if (err) return;
          const exp = run(x.s).r, msg = compare(exp, r, x.o);
          out.insertAdjacentHTML('afterbegin', msg ? `<div class="box ko"><b>Pas encore</b><p>${esc(msg)}</p></div>` : '<div class="box ok"><b>Correct ! 🎉</b><p>Ton résultat correspond à celui attendu.</p></div>');
          if (!msg) { if (!p.sql[cur]) REV.xp(25); p.sql[cur] = 1; save(); list(); }
        };
        document.getElementById('hint').onclick = () => out.innerHTML = `<div class="box"><b>Indice</b><p>${esc(x.h)}</p></div>`;
        document.getElementById('sol').onclick = () => { out.innerHTML = `<div class="box warn"><b>Une solution possible</b></div><pre><code>${esc(x.s)}</code></pre>`; };
        ed.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } };
      } else {
        const crea = mode === 'crea';
        z.innerHTML = (crea ? `<div class="card"><span class="tag blue">${lab.creation.titre}</span><p style="color:var(--ink)">${lab.creation.enonce}</p><p class="muted">Commence par lister tes tables sur papier (MLD), puis écris le script. Plusieurs solutions sont justes.</p></div>` : '') +
          editor(crea ? '-- Ton script ici\nCREATE TABLE ' : 'SELECT * FROM departement LIMIT 5;', `<button class="btn" id="go">▶ Exécuter</button>${crea ? '<button class="btn small ghost" id="sol">Voir une correction</button>' : ''}`);
        const ed = document.getElementById('ed'), out = document.getElementById('out');
        const exec = () => { const { r, err } = run(ed.value, !crea); out.innerHTML = err ? `<div class="box ko"><b>Erreur SQL</b><p>${esc(err)}</p></div>` : `<div class="res">${table(r)}</div>`; };
        document.getElementById('go').onclick = exec;
        ed.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } };
        if (crea) document.getElementById('sol').onclick = () => { out.innerHTML = `<div class="box warn"><b>Correction possible</b><p>Tu peux la coller dans l'éditeur et l'exécuter.</p></div><pre><code>${esc(lab.creation.correction)}</code></pre>`; };
      }
    };
    document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      mode = b.dataset.m; document.querySelectorAll('[data-m]').forEach(o => o.classList.toggle('ghost', o !== b)); list(); show();
    });
    list(); show();
  }).catch(e => { zone().innerHTML = `<div class="box ko"><b>SQLite n'a pas pu se charger</b><p>${esc(e.message)}</p></div>`; });
});
})();
