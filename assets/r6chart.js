/* Nuno Labs – R6 „Raster“: Prognose-Diagramm als Messschrieb (Beispieldaten).
   Keine Karte, keine Kacheln: Achsen mit Strichen, Prognose als 15-Minuten-Treppe, Unsicherheit als Punktraster,
   Beschriftung direkt an den Linien, Ablesetabelle darunter. */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 240, YM = 50, T0 = 600;                       // 10:00 bis 14:00, Minuten
  const clear = i => 30 + 14 * Math.sin(Math.PI * (0.18 + 0.64 * i / N));
  const dips = [[62, .5, 8], [118, .3, 5], [150, .62, 11], [204, .28, 6]];
  const kidx = i => { let v = 1; for (const [d, a, w] of dips) v -= a * Math.exp(-((i - d) ** 2) / (2 * w * w)); return v + .012 * Math.sin(i * 1.7) + .01 * Math.sin(i * .63); };
  const act = i => clear(i) * kidx(i);
  const nwp = i => clear(i) * .8 + 1.2 * Math.sin(i / 38);
  const fc = (n, j) => {
    const h = Math.min(1, (j - n) / 120), win = Math.round(1 + 6 * h);
    let s = 0, c = 0; for (let q = j - win; q <= j + win; q++) { s += act(Math.max(0, Math.min(N, q))); c++; }
    const w = .55 * h * h; return (s / c) * (1 - w) + nwp(j) * w;
  };
  const de = (v, d = 1) => v.toFixed(d).replace('.', ',');
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
  let uid = 0;

  function chart(el) {
    const NARROW = el.clientWidth < 620;
    const W = NARROW ? 440 : 820, H = NARROW ? 300 : 330, L = NARROW ? 30 : 40, R = NARROW ? 10 : 118, T = 26, B = 30;
    const X = i => L + (W - L - R) * i / N, Y = v => T + (H - T - B) * (1 - v / YM);
    const id = 'r6c' + (++uid);
    let g = '';
    for (let v = 0; v <= YM; v += 10) {
      if (v) g += `<line class="k-guide" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>`;
      g += `<line class="k-axis" x1="${L - 5}" x2="${L}" y1="${Y(v)}" y2="${Y(v)}"/><text class="k-lab" x="${L - 9}" y="${Y(v) + 3.5}" text-anchor="end">${v}</text>`;
    }
    g += `<text class="k-lab" x="${L - 9}" y="${T - 12}" text-anchor="end">MW</text>`;
    g += `<line class="k-axis" x1="${L}" x2="${L}" y1="${T - 4}" y2="${H - B}"/><line class="k-axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    for (let i = 0; i <= N; i += 15) {
      const major = i % (NARROW ? 60 : 30) === 0;
      g += `<line class="k-axis" x1="${X(i)}" x2="${X(i)}" y1="${H - B}" y2="${H - B + (major ? 6 : 3)}"/>`;
      if (major) g += `<text class="k-lab" x="${X(i)}" y="${H - B + 19}" text-anchor="middle">${hhmm(T0 + i)}</text>`;
    }
    const nwpPath = Array.from({ length: N + 1 }, (_, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(nwp(i)).toFixed(1)).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Beispiel: gemessene Leistung, Wettermodell und Nuno-Prognose in Viertelstunden bis zwei Stunden voraus">
      <defs><pattern id="${id}p" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.05" class="k-dotfill"/></pattern></defs>
      ${g}<path class="k-nwp" d="${nwpPath}"/>
      <path class="k-band" fill="url(#${id}p)"/><path class="k-act"/><path class="k-fc"/>
      <line class="k-now" y1="${T - 4}" y2="${H - B}"/><text class="k-nowlab" y="${T - 12}"></text><rect class="k-mark" width="7" height="7"/>
      <g class="k-ann"><line class="k-lead"/><text class="k-annt"></text></g>
      <text class="k-end k-end-n">Wettermodell</text><text class="k-end k-end-f">Nuno, 15 min</text><text class="k-end k-end-a" text-anchor="end">Gemessen</text></svg>`;
    const q = s => el.querySelector(s), wrap = el.closest('[data-chart-wrap]') || el;
    const out = k => wrap.querySelector('[data-out="' + k + '"]');
    const set = (k, t) => { const o = out(k); if (o && o.textContent !== t) o.textContent = t; };

    function frame(n) {
      let a = '';
      for (let i = 0; i <= n; i++) a += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(act(i)).toFixed(1);
      const now = act(n); a += 'L' + X(n).toFixed(1) + ' ' + Y(now).toFixed(1);
      /* Prognose in Viertelstunden: Stufe gilt von Viertelstunde zu Viertelstunde, ab der laufenden */
      const end = Math.min(N, n + 120);
      let f = 'M' + X(n).toFixed(1) + ' ' + Y(now).toFixed(1), up = [], lo = [], low = { v: now, j: n };
      for (let s = Math.floor(n / 15) * 15; s < end; s += 15) {
        const a0 = Math.max(n, s), a1 = Math.min(end, s + 15), mid = (a0 + a1) / 2, v = [0, .25, .5, .75, 1].reduce((s, k) => s + fc(n, a0 + (a1 - a0) * k), 0) / 5, bw = .6 + 5.5 * Math.min(1, (mid - n) / 120);
        f += 'L' + X(a0).toFixed(1) + ' ' + Y(v).toFixed(1) + 'L' + X(a1).toFixed(1) + ' ' + Y(v).toFixed(1);
        up.push([X(a0), Y(v + bw)], [X(a1), Y(v + bw)]); lo.push([X(a0), Y(Math.max(0, v - bw))], [X(a1), Y(Math.max(0, v - bw))]);
        if (v < low.v) low = { v, j: mid };
      }
      const pp = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
      q('.k-act').setAttribute('d', a); q('.k-fc').setAttribute('d', f);
      q('.k-band').setAttribute('d', up.length ? pp(up) + pp(lo.reverse()).replace('M', 'L') + 'Z' : '');
      const nx = X(n);
      q('.k-now').setAttribute('x1', nx); q('.k-now').setAttribute('x2', nx);
      const nl = q('.k-nowlab'); nl.textContent = 'Jetzt ' + hhmm(T0 + n); nl.setAttribute('x', nx); nl.setAttribute('text-anchor', n > N * .82 ? 'end' : 'middle');
      q('.k-mark').setAttribute('x', nx - 3.5); q('.k-mark').setAttribute('y', Y(now) - 3.5);
      /* größter vorhergesagter Einbruch, direkt am Diagramm vermerkt */
      const drop = (low.v - now) / now * 100, ann = q('.k-ann');
      if (drop < -8 && low.j - n > 8) {
        const lx = X(low.j), ly = Y(Math.max(0, low.v - 6.2)) + 6;
        q('.k-lead').setAttribute('x1', lx); q('.k-lead').setAttribute('x2', lx); q('.k-lead').setAttribute('y1', Y(low.v) + 4); q('.k-lead').setAttribute('y2', ly);
        const t = q('.k-annt'); t.textContent = '−' + Math.abs(drop).toFixed(0) + ' % in ' + Math.round(low.j - n) + ' min';
        const right = lx < W - R - 120; t.setAttribute('x', right ? lx + 6 : lx - 6); t.setAttribute('y', ly + 4); t.setAttribute('text-anchor', right ? 'start' : 'end');
        ann.style.opacity = 1;
      } else ann.style.opacity = 0;
      /* Endbeschriftungen */
      const en = q('.k-end-n'), ef = q('.k-end-f'), ea = q('.k-end-a');
      if (!NARROW) {
        let yn = Y(nwp(N)) + 4, yf = Y(fc(n, end)) + 4;
        if (end < N) yf = Math.max(T, Y(fc(n, end)) - 10);
        if (Math.abs(yn - yf) < 14) { if (yf < yn) yf = yn - 14; else yf = yn + 14; }
        en.setAttribute('x', W - R + 10); en.setAttribute('y', yn);
        ef.setAttribute('x', end < N ? X(end) + 6 : W - R + 10); ef.setAttribute('y', yf);
        ea.setAttribute('x', nx - 10); ea.setAttribute('y', Math.max(T + 8, Y(Math.max(...[0, 5, 10].map(k => act(Math.max(0, n - k))))) - 10));
        ea.style.opacity = n > 40 ? 1 : 0;
      } else { en.style.display = ef.style.display = ea.style.display = 'none'; }
      /* Ablesetabelle */
      set('time', hhmm(T0 + n)); set('now', de(now));
      [15, 30, 60, 120].forEach(k => set('p' + k, n + k <= N ? de(fc(n, n + k)) : '–'));
      const r15 = (fc(n, Math.min(N, n + 15)) - now) / now * 100;
      set('ramp', (r15 >= 0 ? '+' : '−') + Math.abs(r15).toFixed(0) + ' %');
    }
    let n = 44; frame(RM ? 138 : n);
    if (RM) return;
    let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(el);
    (function loop() { if (vis) { n += .11; if (n > 214) n = 24; frame(n); } requestAnimationFrame(loop); })();
  }
  document.querySelectorAll('[data-r6chart]').forEach(chart);
})();
