/* Moteurs de simulation : ordonnancement de processus et remplacement de pages (sans DOM, testables avec node) */
(function (root) {
'use strict';
// procs : [{n, a (arrivée), d (durée CPU), p (priorité)}] ; algo : fifo | sjf | srt | rr | prio | prio-p
// opt : { q (quantum RR), petit (true = plus petit chiffre = plus forte priorité) }
function sched(procs, algo, opt = {}) {
  const q = opt.q || 2, petit = opt.petit !== false;
  const P = procs.map((x, i) => ({ ...x, i, r: x.d, fin: null }));
  const segs = [], trace = [];
  let t = 0, cur = null, qLeft = 0;
  const ready = [];               // file des prêts (ordre d'arrivée / FIFO)
  const arrived = new Set();
  const better = (x, y) => petit ? x.p < y.p : x.p > y.p;   // x strictement plus prioritaire que y
  const pick = () => {
    if (!ready.length) return null;
    let k = 0;
    for (let j = 1; j < ready.length; j++) {
      const a = ready[j], b = ready[k];
      if ((algo === 'sjf' && a.d < b.d) || (algo === 'srt' && a.r < b.r) || ((algo === 'prio' || algo === 'prio-p') && better(a, b))) k = j;
    }
    return algo === 'fifo' || algo === 'rr' ? ready.shift() : ready.splice(k, 1)[0];
  };
  const push = (x, end) => { if (segs.length && segs.at(-1).n === x && segs.at(-1).e === end - 1) segs.at(-1).e = end; };
  const total = P.reduce((s, x) => s + x.d, 0);
  let guard = 0;
  while (P.some(x => x.fin === null) && guard++ < 100000) {
    // arrivées à l'instant t (dans l'ordre de soumission)
    P.filter(x => x.a === t && !arrived.has(x.i)).forEach(x => { arrived.add(x.i); ready.push(x); });
    // préemption éventuelle
    if (cur) {
      if (algo === 'rr' && qLeft === 0) { ready.push(cur); cur = null; }
      else if (algo === 'srt' && ready.some(x => x.r < cur.r)) { ready.push(cur); cur = null; }
      else if (algo === 'prio-p' && ready.some(x => better(x, cur))) { ready.push(cur); cur = null; }
    }
    if (!cur) { cur = pick(); qLeft = q; }
    trace.push({ t, run: cur ? cur.n : null, ready: ready.map(x => x.n), rest: P.map(x => x.fin === null && arrived.has(x.i) ? x.r : null), done: P.filter(x => x.fin !== null).map(x => x.n) });
    if (!cur) { t++; if (t > 100000) break; continue; }
    // exécuter une unité de temps
    const last = segs.at(-1);
    if (last && last.n === cur.n && last.e === t) last.e = t + 1; else segs.push({ n: cur.n, s: t, e: t + 1 });
    cur.r--; qLeft--; t++;
    if (cur.r === 0) { cur.fin = t; cur = null; }
  }
  const stats = P.map(x => ({ n: x.n, a: x.a, d: x.d, p: x.p, fin: x.fin, sejour: x.fin - x.a, attente: x.fin - x.a - x.d }));
  const moy = k => Math.round(stats.reduce((s, x) => s + x[k], 0) / stats.length * 100) / 100;
  return { segs, trace, stats, moySejour: moy('sejour'), moyAttente: moy('attente'), total, ordre: segs.map(s => s.n) };
}

// remplacement de pages : refs [int], cadres n, algo fifo | lru | opt
function pages(refs, n, algo) {
  const frames = [], steps = [];
  let fautes = 0;
  const lastUse = {}, loaded = {};
  refs.forEach((r, i) => {
    let faute = false, victime = null;
    if (!frames.includes(r)) {
      faute = true; fautes++;
      if (frames.length < n) frames.push(r);
      else {
        let k;
        if (algo === 'fifo') k = frames.reduce((b, x, j) => loaded[x] < loaded[frames[b]] ? j : b, 0);
        else if (algo === 'lru') k = frames.reduce((b, x, j) => lastUse[x] < lastUse[frames[b]] ? j : b, 0);
        else { // optimal : la page utilisée le plus tard (ou jamais)
          const next = x => { const j = refs.indexOf(x, i + 1); return j < 0 ? Infinity : j; };
          k = frames.reduce((b, x, j) => next(x) > next(frames[b]) ? j : b, 0);
        }
        victime = frames[k]; frames[k] = r;
      }
      loaded[r] = i;
    }
    lastUse[r] = i;
    const file = algo === 'fifo' ? [...frames].sort((x, y) => loaded[x] - loaded[y]) : algo === 'lru' ? [...frames].sort((x, y) => lastUse[x] - lastUse[y]) : null;
    steps.push({ r, frames: [...frames], faute, victime, file });
  });
  return { steps, fautes };
}
const OS = { sched, pages };
if (typeof module !== 'undefined') module.exports = OS; else root.OS = OS;
})(this);
