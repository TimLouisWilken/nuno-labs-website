/* Nuno Labs – R6 „Raster“: Prognose-Diagramm als Messschrieb (Beispieldaten).
   Keine Karte, keine Kacheln: Achsen mit Strichen, Prognose als glatte Kurve, Unsicherheit als Quantilbänder 50 / 80 %,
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
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Beispiel: gemessene Leistung, Wettermodell und Nuno-Prognose bis zwei Stunden voraus">
      ${g}<path class="k-nwp" d="${nwpPath}"/>
      <path class="k-b1"/><path class="k-b2"/><path class="k-act"/><path class="k-fc"/>
      <line class="k-now" y1="${T - 4}" y2="${H - B}"/><text class="k-nowlab" y="${T - 12}"></text><circle class="k-mark" r="4"/>
      <g class="k-ann"><line class="k-lead"/><text class="k-annt"></text></g>
      <text class="k-end k-end-n">Wettermodell</text><text class="k-end k-end-f">Nuno-Prognose</text><text class="k-end k-end-a" text-anchor="end">Gemessen</text></svg>`;
    const q = s => el.querySelector(s), wrap = el.closest('[data-chart-wrap]') || el;
    const out = k => wrap.querySelector('[data-out="' + k + '"]');
    const set = (k, t) => { const o = out(k); if (o && o.textContent !== t) o.textContent = t; };

    function frame(n) {
      let a = '';
      for (let i = 0; i <= n; i++) a += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(act(i)).toFixed(1);
      const now = act(n); a += 'L' + X(n).toFixed(1) + ' ' + Y(now).toFixed(1);
      /* Prognose als glatte Kurve bis zwei Stunden voraus, Band wird mit dem Horizont breiter */
      const end = Math.min(N, n + 120);
      let f = 'M' + X(n).toFixed(1) + ' ' + Y(now).toFixed(1), u9 = [[X(n), Y(now)]], l1 = [[X(n), Y(now)]], u7 = [[X(n), Y(now)]], l2 = [[X(n), Y(now)]], low = { v: now, j: n };
      for (let j = Math.ceil(n); j <= end; j++) {
        const v = fc(n, j), bw = .8 + 6.5 * Math.min(1, (j - n) / 120);
        f += 'L' + X(j).toFixed(1) + ' ' + Y(v).toFixed(1);
        /* Quantile: nach unten breiter als nach oben, weil neue Wolken nur Leistung kosten können */
        u9.push([X(j), Y(v + bw * .75)]); l1.push([X(j), Y(Math.max(0, v - bw * 1.35))]); u7.push([X(j), Y(v + bw * .35)]); l2.push([X(j), Y(Math.max(0, v - bw * .6))]);
        if (v < low.v) low = { v, j };
      }
      const pp = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
      q('.k-act').setAttribute('d', a); q('.k-fc').setAttribute('d', f);
      q('.k-b1').setAttribute('d', pp(u9) + pp(l1.reverse()).replace('M', 'L') + 'Z'); q('.k-b2').setAttribute('d', pp(u7) + pp(l2.reverse()).replace('M', 'L') + 'Z');
      const nx = X(n);
      q('.k-now').setAttribute('x1', nx); q('.k-now').setAttribute('x2', nx);
      const nl = q('.k-nowlab'); nl.textContent = 'Jetzt ' + hhmm(T0 + n); nl.setAttribute('x', nx); nl.setAttribute('text-anchor', n > N * .82 ? 'end' : 'middle');
      q('.k-mark').setAttribute('cx', nx); q('.k-mark').setAttribute('cy', Y(now));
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
