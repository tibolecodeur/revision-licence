/* Recherche par mot-clé dans tout le site : cours (par partie), « En clair », quiz, flashcards, exercices */
(() => {
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const txt = h => (h || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let IDX = null;

  function build() {
    IDX = [];
    const add = (o) => { o.n = norm(o.titre + ' ' + o.texte); o.nt = norm(o.titre); IDX.push(o); };
    for (const [ue, d] of Object.entries(window.UES || {})) {
      const ueName = (window.UE_LIST || []).find(u => u.id === ue)?.titre || ue;
      const chapT = {};
      for (const c of d.chapitres || []) {
        chapT[c.id] = c.titre;
        const base = `ue/${ue}/cours/${c.id}`;
        const sim = window.SIMPLE?.[ue]?.[c.id];
        add({ type: '📘 Cours', ue: ueName, titre: c.titre, texte: c.resume + ' ' + (sim ? txt(Object.values(sim).flat().join(' ')) : ''), href: base });
        const parts = c.html.split(/(?=<h2>)/);
        for (const p of parts) {
          const m = p.match(/^<h2>([\s\S]*?)<\/h2>/); if (!m) continue;
          const h = txt(m[1]), g = window.GROS?.[c.id] && Object.entries(window.GROS[c.id]).find(([k]) => h.startsWith(k));
          add({ type: '📘 Cours', ue: ueName, titre: `${c.titre} › ${h}`, texte: txt(p) + ' ' + (g ? txt(g[1].join(' ')) : ''), href: base, cible: h });
        }
      }
      (d.quiz || []).forEach(q => add({ type: '❓ Quiz', ue: ueName, titre: q.q, texte: (q.choix?.[q.rep] || '') + ' ' + txt(q.expl), href: `ue/${ue}/cours/${q.chap}`, sous: chapT[q.chap] }));
      (d.flash || []).forEach(f => add({ type: '🃏 Flashcard', ue: ueName, titre: txt(f.recto), texte: txt(f.verso), href: `ue/${ue}/cours/${f.chap}`, sous: chapT[f.chap] }));
      (d.cas || []).forEach(c => add({ type: '📂 Exercice', ue: ueName, titre: c.titre, texte: c.pitch + ' ' + txt(c.regles), href: `ue/${ue}/cas/${c.id}` }));
    }
  }

  function chercher(q) {
    if (!IDX) build();
    const mots = norm(q).split(/\s+/).filter(m => m.length > 1);
    if (!mots.length) return [];
    return IDX.map(o => {
      if (!mots.every(m => o.n.includes(m))) return null;
      let s = 0; for (const m of mots) { if (o.nt.includes(m)) s += 10; s += Math.min(5, o.n.split(m).length - 1); }
      if (o.type === '📘 Cours') s += 3;
      return [s, o];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 25).map(x => x[1]);
  }

  function extrait(o, q) {
    const brut = o.titre + ' — ' + o.texte, nb = norm(brut), m = norm(q).split(/\s+/).filter(x => x.length > 1)[0] || '';
    const i = Math.max(0, nb.indexOf(m, o.titre.length) - 60);
    let s = (i > 0 ? '…' : '') + brut.slice(i, i + 170) + '…';
    s = esc(s.replace(o.titre + ' — ', ''));
    for (const w of norm(q).split(/\s+/).filter(x => x.length > 1)) {
      const n = norm(s); let out = '', last = 0, k;
      while ((k = n.indexOf(w, last)) !== -1) { out += s.slice(last, k) + '<mark>' + s.slice(k, k + w.length) + '</mark>'; last = k + w.length; }
      s = out + s.slice(last);
    }
    return s;
  }

  /* surligne le mot cherché sur la page ouverte et y descend */
  function surligner(q, cible) {
    const app = document.getElementById('app'); if (!app) return;
    const mots = norm(q).split(/\s+/).filter(x => x.length > 1);
    const h2 = cible ? [...app.querySelectorAll('h2')].find(h => h.textContent.trim().startsWith(cible)) : null;
    const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,script,style,textarea,mark,input') ? 2 : 1 });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    const marks = [];
    for (const n of nodes) {
      const nn = norm(n.nodeValue); const m = mots.find(x => nn.includes(x)); if (!m) continue;
      const k = nn.indexOf(m), r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + m.length);
      const mk = document.createElement('mark'); mk.className = 'hit';
      try { r.surroundContents(mk); marks.push(mk); } catch {}
    }
    const t = (h2 && marks.find(mk => h2.compareDocumentPosition(mk) & 4)) || h2 || marks[0];
    if (t) { t.closest('details')?.setAttribute('open', ''); setTimeout(() => t.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80); }
  }

  function ui() {
    const bar = document.querySelector('.crumbs'); if (!bar || document.getElementById('srch')) return;
    const box = document.createElement('div'); box.className = 'srch';
    box.innerHTML = `<input id="srch" type="search" placeholder="🔍 Rechercher (ex. sémaphore, CIF, TLB…)" autocomplete="off"><div class="srch-res" hidden></div>`;
    bar.after(box);
    const inp = box.querySelector('input'), res = box.querySelector('.srch-res');
    let liste = [], sel = 0;
    const rendre = () => {
      const q = inp.value.trim(); liste = q.length > 1 ? chercher(q) : []; sel = 0;
      if (q.length < 2) { res.hidden = true; return; }
      res.hidden = false;
      res.innerHTML = liste.length ? liste.map((o, i) => `<a href="#/${o.href}" data-i="${i}" class="${i === 0 ? 'on' : ''}"><div class="srch-t"><span class="srch-type">${o.type}</span> ${esc(o.titre)}</div><div class="srch-x">${extrait(o, q)}</div><div class="srch-ue">${esc(o.ue)}${o.sous ? ' · ' + esc(o.sous) : ''}</div></a>`).join('')
        : `<div class="srch-vide">Rien trouvé pour « ${esc(q)} ». Essaie un autre mot.</div>`;
    };
    const ouvrir = i => { const o = liste[i]; if (!o) return; const q = inp.value.trim(); res.hidden = true; inp.blur();
      const apres = () => setTimeout(() => surligner(q, o.cible), 120);
      if (location.hash === '#/' + o.href) { window.dispatchEvent(new HashChangeEvent('hashchange')); apres(); }
      else { addEventListener('hashchange', apres, { once: true }); location.hash = '#/' + o.href; } };
    inp.addEventListener('input', rendre);
    inp.addEventListener('focus', rendre);
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + liste.length) % Math.max(1, liste.length);
        res.querySelectorAll('a').forEach((a, i) => a.classList.toggle('on', i === sel)); res.querySelector('a.on')?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); ouvrir(sel); }
      else if (e.key === 'Escape') { res.hidden = true; inp.blur(); }
    });
    res.addEventListener('click', e => { const a = e.target.closest('a[data-i]'); if (a) { e.preventDefault(); ouvrir(+a.dataset.i); } });
    document.addEventListener('click', e => { if (!box.contains(e.target)) res.hidden = true; });
    document.addEventListener('keydown', e => { if ((e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); inp.select(); } });
  }
  window.REV_SEARCH = { chercher };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
})();
