/* Nuno Labs – R6 „Raster“: Prognose-Diagramm mit echten Daten (window.NUNO_M1 aus m1-beispiel.js).
   Ein Park, ein Tag: gemessene Leistung und die M1-Prognose, die zum jeweiligen Zeitpunkt ausgeliefert wurde (5 bis 110 min voraus).
   Die Zeit läuft durch den Tag; was später gemessen wurde, steht gepunktet daneben. Werte in % der Anlagenleistung. */
(function () {
  /* Datenquelle je Diagramm: data-variante="live" am Element (oder ?variante=… in der Adresse) lädt assets/m1-beispiel-<variante>.js,
     sonst gelten die Standarddaten aus m1-beispiel.js. Die Dateien werden nacheinander geladen, weil jede window.NUNO_M1 setzt. */
  const URLV = new URLSearchParams(location.search).get('variante'), ME = document.currentScript, BASE = ME ? ME.src.replace(/r6chart\.js.*$/, '') : 'assets/';
  const DEF = window.NUNO_M1, cache = {};
  const load = v => cache[v] || (cache[v] = new Promise(res => { const s = document.createElement('script'); s.src = BASE + 'm1-beispiel-' + v + '.js';
    s.onload = () => { const d = window.NUNO_M1; window.NUNO_M1 = DEF; res(d); }; s.onerror = () => res(null); document.head.appendChild(s); }));
  (async () => { for (const el of document.querySelectorAll('[data-r6chart]')) {
    const v = el.dataset.variante || URLV, D = v && /^[a-z]+$/.test(v) ? await load(v) : DEF; if (D) run(D, el); } })();
  function run(D, EL) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Takt und Achsen kommen aus den Daten: Messung alle D.step min ab D.t0, Prognose alle D.istep min ab D.issue0, Vorläufe D.leads */
  const T0 = D.t0 ?? 7 * 60, N = (D.meas.length - 1) * D.step, YM = D.ym || 60;
  const ISS0 = D.issue0 ?? 55, ISTEP = D.istep || 15, COLS = D.cols || [[20, 1], [50, 3], [80, 5], [110, 7]];
  const EN = (document.documentElement.lang || 'de').startsWith('en');
  const TX = EN ? { now: 'Now', fc: 'Nuno forecast', meas: 'Measured', in: 'in', aria: 'Real data from a solar park: measured output and Nuno forecast up to two hours ahead, through the day' }
                : { now: 'Jetzt', fc: 'Nuno-Prognose', meas: 'Gemessen', in: 'in', aria: 'Echte Daten eines Solarparks: gemessene Leistung und Nuno-Prognose bis zwei Stunden voraus, im Tagesverlauf' };
  const de = (v, d = 1) => EN ? v.toFixed(d) : v.toFixed(d).replace('.', ',');
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
  /* glatte Linie durch Punkte (Catmull-Rom als Bézier) */
  const smooth = pts => { let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }
    return d; };

  function chart(el) {
    const NARROW = el.clientWidth < 620;
    const W = NARROW ? 440 : 820, H = NARROW ? 300 : 330, L = NARROW ? 30 : 40, R = NARROW ? 10 : 104, T = 26, B = 30;
    const X = m => L + (W - L - R) * m / N, Y = v => T + (H - T - B) * (1 - v / YM);
    let g = '';
    for (let v = 0; v <= YM; v += 10) {
      if (v) g += `<line class="k-guide" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>`;
      g += `<line class="k-axis" x1="${L - 5}" x2="${L}" y1="${Y(v)}" y2="${Y(v)}"/><text class="k-lab" x="${L - 9}" y="${Y(v) + 3.5}" text-anchor="end">${v}</text>`;
    }
    g += `<text class="k-lab" x="${L - 9}" y="${T - 12}" text-anchor="end">%</text>`;
    g += `<line class="k-axis" x1="${L}" x2="${L}" y1="${T - 4}" y2="${H - B}"/><line class="k-axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    for (let m = (30 - T0 % 30) % 30; m <= N; m += 30) {
      const major = (T0 + m) % (NARROW ? 120 : 60) === 0;
      g += `<line class="k-axis" x1="${X(m)}" x2="${X(m)}" y1="${H - B}" y2="${H - B + (major ? 6 : 3)}"/>`;
      if (major) g += `<text class="k-lab" x="${X(m)}" y="${H - B + 19}" text-anchor="middle">${hhmm(T0 + m)}</text>`;
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${TX.aria}">
      ${g}<path class="k-later"/><path class="k-act"/><path class="k-fc"/><g class="k-fcp"></g>
      <line class="k-now" y1="${T - 4}" y2="${H - B}"/><text class="k-nowlab" y="${T - 12}"></text><circle class="k-mark" r="4"/>
      <g class="k-ann"><line class="k-lead"/><text class="k-annt"></text></g>
      <text class="k-end k-end-f">${TX.fc}</text><text class="k-end k-end-a" text-anchor="end">${TX.meas}</text></svg>`;
    const q = s => el.querySelector(s), wrap = el.closest('[data-chart-wrap]') || el;
    const set = (k, t) => { const o = wrap.querySelector('[data-out="' + k + '"]'); if (o && o.textContent !== t) o.textContent = t; };
    /* Beschriftungen, die von den Daten abhängen (Datum, Vorläufe der Tabelle, Bildunterschrift) */
    const lang = EN ? 'en' : 'de', top = wrap.querySelector('.i-top span');
    if (D.head && top) top.textContent = D.head[lang];
    if (D.collab) wrap.querySelectorAll('.i-ro th').forEach((th, i) => { if (i >= 1 && i <= D.collab.length) th.textContent = D.collab[i - 1]; if (D.ramplab && i === 5) th.textContent = D.ramplab[lang]; });
    const note = wrap.nextElementSibling; if (D.cap && note && note.classList.contains('note')) note.textContent = D.cap[lang];
    const MP = D.meas.map((v, i) => [i * D.step, v]);
    q('.k-later').setAttribute('d', smooth(MP.map(([m, v]) => [X(m), Y(v)])));
    /* Prognose an festen Uhrzeiten: Jeder Wert gehört zu einem Zeitpunkt T, nicht zu einem Vorlauf. Zwischen zwei Ausgaben
       wird für dasselbe T überblendet, so bleiben die Punkte stehen, rechts kommen neue hinzu, links verschwinden sie. */
    const KMAX = D.fc.length - 1, LMAX = D.leads[D.leads.length - 1];
    const measAt = t => { const i = Math.max(0, Math.min(MP.length - 2, Math.floor(t / D.step))), f = t / D.step - i; return MP[i][1] * (1 - f) + MP[i + 1][1] * f; };
    const fcIssue = (i, T) => { const iss = ISS0 + i * ISTEP, L = T - iss, r = D.fc[i], ls = D.leads;
      if (L < 0 || L > LMAX + 1e-9) return null;
      if (L < ls[0]) return measAt(iss) + (r[0] - measAt(iss)) * L / ls[0];
      let j = 0; while (j < ls.length - 2 && ls[j + 1] < L) j++;
      const f = Math.min(1, (L - ls[j]) / (ls[j + 1] - ls[j])); return r[j] * (1 - f) + r[j + 1] * f; };
    const predT = (k, T) => { const i0 = Math.floor(k), i1 = Math.min(KMAX, i0 + 1), f = k - i0, a = fcIssue(i0, T), b = fcIssue(i1, T);
      return a == null ? b : b == null ? a : a * (1 - f) + b * f; };
    const pred = (k, j) => predT(k, ISS0 + k * ISTEP + D.leads[j]);
    const GRID = D.step;                                                  // Stützstellen alle 5 min auf der Uhr

    function frame(k) {
      const n = ISS0 + k * ISTEP;                                         // Ausgabezeitpunkt der Prognose
      /* Messung wächst kontinuierlich bis „jetzt“ mit: letzter Punkt zwischen zwei Viertelstunden interpoliert */
      const i0 = Math.min(MP.length - 2, Math.floor(n / D.step)), f0 = n / D.step - i0, now = MP[i0][1] * (1 - f0) + MP[i0 + 1][1] * f0;
      const past = MP.slice(0, i0 + 1).concat(f0 > .02 ? [[n, now]] : []), last = [n, now];
      q('.k-act').setAttribute('d', smooth(past.map(([m, v]) => [X(m), Y(v)])));
      const fp = [[X(n), Y(now)]], dots = [];
      for (let T = Math.floor(n / GRID + 1e-6) * GRID + GRID; T < n + LMAX - 1e-6; T += GRID) {
        const v = predT(k, T); if (v == null) continue; fp.push([X(T), Y(v)]); if (T % 15 === 0) dots.push([X(T), Y(v)]); }
      fp.push([X(n + LMAX), Y(predT(k, n + LMAX))]);
      q('.k-fc').setAttribute('d', smooth(fp));
      q('.k-fcp').innerHTML = dots.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2"/>`).join('');
      const nx = X(n);
      q('.k-now').setAttribute('x1', nx); q('.k-now').setAttribute('x2', nx);
      const nl = q('.k-nowlab'); nl.textContent = TX.now + ' ' + hhmm(T0 + n); const lw = nl.getComputedTextLength ? nl.getComputedTextLength() : 0; nl.setAttribute('text-anchor', 'start'); nl.setAttribute('x', Math.max(L + 2, Math.min(W - R + (NARROW ? 6 : 60) - lw, nx - lw / 2)).toFixed(1));
      q('.k-mark').setAttribute('cx', X(last[0])); q('.k-mark').setAttribute('cy', Y(now));
      /* größter vorhergesagter Einbruch, direkt am Diagramm vermerkt */
      let low = { v: now, j: -1 }; D.leads.forEach((l, j) => { if (l < 15) return; const v = pred(k, j); if (v < low.v) low = { v, j }; });
      const drop = (low.v - now) / now * 100, ann = q('.k-ann');
      if (drop < -15 && low.j >= 0) {
        const lx = X(n + D.leads[low.j]), ly = Math.min(H - B - 8, Y(low.v) + 30);
        q('.k-lead').setAttribute('x1', lx); q('.k-lead').setAttribute('x2', lx); q('.k-lead').setAttribute('y1', Y(low.v) + 5); q('.k-lead').setAttribute('y2', ly);
        const t = q('.k-annt'); t.textContent = '−' + Math.abs(drop).toFixed(0) + ' % ' + TX.in + ' ' + D.leads[low.j] + ' min';
        const right = lx < W - R - 110; t.setAttribute('x', right ? lx + 6 : lx - 6); t.setAttribute('y', ly + 4); t.setAttribute('text-anchor', right ? 'start' : 'end');
        ann.style.opacity = 1;
      } else ann.style.opacity = 0;
      const ef = q('.k-end-f'), ea = q('.k-end-a');
      if (!NARROW) {
        const e = fp[fp.length - 1]; ef.setAttribute('x', e[0] + 8); ef.setAttribute('y', e[1] + 4);
        ea.setAttribute('x', X(last[0]) - 10); ea.setAttribute('y', Math.max(T + 8, Math.min(...past.slice(-3).map(([, v]) => Y(v))) - 12));
        ea.style.opacity = past.length > 6 ? 1 : 0;
      } else ef.style.display = ea.style.display = 'none';
      /* Ablesetabelle */
      set('time', hhmm(T0 + n)); set('now', de(now) + ' %');
      COLS.forEach(([l, j]) => set('p' + l, de(pred(k, j)) + ' %'));
      const r20 = (pred(k, D.rampj ?? Math.max(0, D.leads.indexOf(15))) - now) / now * 100;
      set('ramp', (r20 >= 0 ? '+' : '−') + Math.abs(r20).toFixed(0) + ' %');
    }
    let k = 2; frame(RM ? (D.rm ?? 16) : k);
    if (RM) return;
    let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(el);
    /* gleichmäßig durch den Tag: eine Viertelstunde in 2,4 s; am Ende kurz stehen bleiben, dann von vorn */
    const SPEED = 1 / (2400 * ISTEP / 15); let prev = 0, rest = 0;
    (function loop(ts) { const dt = prev ? Math.min(64, ts - prev) : 0; prev = ts;
      if (vis) { if (rest > 0) { rest -= dt; if (rest <= 0) k = 0; } else { k += dt * SPEED; if (k >= KMAX) { k = KMAX; rest = 2500; } } frame(k); }
      requestAnimationFrame(loop); })(0);
  }
  chart(EL);
  }
})();
