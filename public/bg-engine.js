// מנוע שש־בש: חוקים מלאים + יריב מחשב. בלי תלות בממשק, כדי שאפשר יהיה להעביר אותו לשרת.
// שחקן 0 נע מ-24 אל 1. שחקן 1 נע מ-1 אל 24. pts[i] חיובי = אבני שחקן 0, שלילי = שחקן 1.
(function (root) {
  const start = () => {
    const pts = Array(25).fill(0);
    pts[24] = 2; pts[13] = 5; pts[8] = 3; pts[6] = 5;
    pts[1] = -2; pts[12] = -5; pts[17] = -3; pts[19] = -5;
    return { pts, bar: [0, 0], off: [0, 0] };
  };
  const clone = s => ({ pts: s.pts.slice(), bar: s.bar.slice(), off: s.off.slice() });
  const sgn = p => (p ? -1 : 1);
  const own = (s, p, i) => Math.max(0, s.pts[i] * sgn(p));
  const dist = (p, i) => (p ? 25 - i : i); // מרחק עד ההוצאה

  function allHome(s, p) {
    if (s.bar[p]) return false;
    for (let i = 1; i <= 24; i++) if (own(s, p, i) && dist(p, i) > 6) return false;
    return true;
  }
  function moveFor(s, p, from, die) {
    const d = from === 'bar' ? 25 : dist(p, from);
    const nd = d - die;
    if (nd > 0) {
      const to = p ? 25 - nd : nd;
      return s.pts[to] * sgn(p) <= -2 ? null : { from, to, die };
    }
    if (from === 'bar' || !allHome(s, p)) return null;
    if (nd < 0) for (let k = d + 1; k <= 6; k++) if (own(s, p, p ? 25 - k : k)) return null;
    return { from, to: 'off', die };
  }
  function raw(s, p, die) {
    if (s.bar[p]) { const m = moveFor(s, p, 'bar', die); return m ? [m] : []; }
    const r = [];
    for (let i = 1; i <= 24; i++) if (own(s, p, i)) { const m = moveFor(s, p, i, die); if (m) r.push(m); }
    return r;
  }
  function apply(s, p, m) {
    const n = clone(s), g = sgn(p);
    if (m.from === 'bar') n.bar[p]--; else n.pts[m.from] -= g;
    if (m.to === 'off') n.off[p]++;
    else {
      if (n.pts[m.to] * g === -1) { n.pts[m.to] = 0; n.bar[1 - p]++; }
      n.pts[m.to] += g;
    }
    return n;
  }
  const without = (dice, d) => { const r = dice.slice(); r.splice(r.indexOf(d), 1); return r; };
  function maxLen(s, p, dice) {
    let best = 0;
    for (const d of new Set(dice)) for (const m of raw(s, p, d)) {
      const l = 1 + (dice.length > 1 ? maxLen(apply(s, p, m), p, without(dice, d)) : 0);
      if (l > best) best = l;
      if (best === dice.length) return best;
    }
    return best;
  }
  // מהלכים חוקיים: חובה לנצל את מרב הקוביות, ואם אפשר רק אחת, את הגבוהה
  function legal(s, p, dice) {
    const mx = maxLen(s, p, dice);
    if (!mx) return [];
    let out = [];
    for (const d of new Set(dice)) for (const m of raw(s, p, d))
      if (1 + (dice.length > 1 ? maxLen(apply(s, p, m), p, without(dice, d)) : 0) === mx) out.push(m);
    if (mx === 1 && dice.length === 2 && dice[0] !== dice[1]) {
      const hi = Math.max(...dice), h = out.filter(m => m.die === hi);
      if (h.length) out = h;
    }
    return out;
  }
  const pips = (s, p) => { let t = s.bar[p] * 25; for (let i = 1; i <= 24; i++) t += own(s, p, i) * dist(p, i); return t; };
  // 0 = לא נגמר, 1 = רגיל, 2 = מארס, 3 = מארס טורקי
  function result(s, p) {
    if (s.off[p] < 15) return 0;
    const l = 1 - p;
    if (s.off[l]) return 1;
    if (s.bar[l]) return 3;
    for (let i = 1; i <= 24; i++) if (own(s, l, i) && dist(p, i) <= 6) return 3;
    return 2;
  }
  function score(s, p) {
    const o = 1 - p;
    let v = (pips(s, o) - pips(s, p)) * 0.12 + s.off[p] * 2.5 + s.bar[o] * 2.2;
    let maxOpp = s.bar[o] ? 25 : 0;
    for (let i = 1; i <= 24; i++) if (own(s, o, i)) maxOpp = Math.max(maxOpp, dist(o, i));
    let run = 0;
    for (let k = 1; k <= 24; k++) {
      const i = p ? 25 - k : k, n = own(s, p, i);
      if (n >= 2) { v += k <= 6 ? 1.5 : 0.7; run++; if (run > 2) v += 0.7; } else run = 0;
      if (n > 4) v -= (n - 4) * 0.35;
      const oppDist = 25 - k;
      if (n === 1 && maxOpp > oppDist) {
        let shots = 0;
        for (let q = 1; q <= 24; q++) { const g = q - oppDist; if (own(s, o, o ? 25 - q : q) && g > 0 && g <= 12) shots += g <= 6 ? 1 : 0.3; }
        if (s.bar[o] && k > 18) shots += 1;
        v -= Math.min(shots, 2) * (0.5 + (25 - k) * 0.09);
      }
    }
    return v;
  }
  function think(s, p, dice, level) {
    let seqs = [{ s, d: dice, m: [] }], done = [];
    const seen = new Set();
    while (seqs.length) {
      const nx = [];
      for (const q of seqs) {
        const L = q.d.length ? legal(q.s, p, q.d) : [];
        if (!L.length) { done.push(q); continue; }
        for (const m of L) {
          const n = apply(q.s, p, m), d = without(q.d, m.die);
          const k = n.pts.join() + '|' + n.bar + '|' + n.off + '|' + d;
          if (seen.has(k)) continue;
          seen.add(k); nx.push({ s: n, d, m: q.m.concat(m) });
        }
      }
      seqs = nx;
    }
    if (level === 'easy' && Math.random() < 0.55) return done[Math.floor(Math.random() * done.length)].m;
    let best = done[0], bv = -1e9;
    for (const q of done) { const v = score(q.s, p); if (v > bv) { bv = v; best = q; } }
    return best.m;
  }
  function die() { // הגרלה אחידה, ללא הטיית שארית
    const a = new Uint8Array(1);
    do { (root.crypto || globalThis.crypto).getRandomValues(a); } while (a[0] >= 252);
    return (a[0] % 6) + 1;
  }
  root.BG = { start, clone, legal, apply, without, pips, result, think, die, own, allHome };
})(typeof window === 'undefined' ? globalThis : window);
