/* Nuno Labs – Diagramm „herkömmliche Prognose gegen Messung“ (nachgebaut aus dem Pitch-Deck, Folie 10).
   Werte in % der Tagesspitze, 15-Minuten-Stufen ab 08:15. Die Fläche zwischen beiden Linien ist die Abweichung, die als Ausgleichsenergie bezahlt wird. */
(function () {
  const A = [6.5,14.1,15.2,8.7,2.8,2.2,3.3,5.4,7.0,6.1,10.4,12.0,16.7,25.0,19.6,15.7,28.7,21.3,25.4,31.5,100.0,90.2,68.0,28.3,18.5,3.9,17.8,67.4,44.1,68.9,38.5,13.5,13.5,7.0,9.3,29.3,28.9,33.3,25.7,25.0,12.6,6.5,3.7,2.2,1.1,0.4];
  const F = [4.3,7.6,11.3,16.3,20.7,23.9,26.5,29.8,32.6,34.8,37.0,38.7,40.9,43.0,45.2,47.4,48.9,50.0,50.4,50.4,50.4,50.0,49.3,48.5,47.4,46.7,46.3,46.1,45.7,44.6,43.0,40.9,38.5,35.9,32.2,28.3,25.0,21.3,17.8,14.1,10.9,7.0,4.3,2.2,1.1,0.4];
  const EN = (document.documentElement.lang || 'de').startsWith('en');
  const TX = EN ? { a: 'Measured', f: 'Conventional forecast', g: 'Imbalance', aria: 'A cloudy day at a solar park: measured output jumps with every cloud, a conventional forecast draws a smooth curve through it' }
                : { a: 'Gemessen', f: 'Herkömmliche Prognose', g: 'Abweichung', aria: 'Ein wolkiger Tag an einem Solarpark: Die gemessene Leistung springt mit jeder Wolke, eine herkömmliche Prognose zieht eine glatte Kurve hindurch' };
  const T0 = 8 * 60 + 15, ST = 15, N = A.length * ST, YM = 100;
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  function chart(el) {
    const NARROW = el.clientWidth < 620, W = NARROW ? 440 : 820, H = NARROW ? 280 : 320, L = NARROW ? 30 : 40, R = NARROW ? 10 : 150, T = 22, B = 30;
    const X = m => L + (W - L - R) * m / N, Y = v => T + (H - T - B) * (1 - v / YM);
    const step = s => s.map((v, i) => (i ? 'L' : 'M') + X(i * ST).toFixed(1) + ' ' + Y(v).toFixed(1) + 'L' + X((i + 1) * ST).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    let g = '';
    for (let v = 0; v <= YM; v += 25) { if (v) g += `<line class="k-guide" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>`; g += `<line class="k-axis" x1="${L - 5}" x2="${L}" y1="${Y(v)}" y2="${Y(v)}"/><text class="k-lab" x="${L - 9}" y="${Y(v) + 3.5}" text-anchor="end">${v}</text>`; }
    g += `<text class="k-lab" x="${L - 9}" y="${T - 10}" text-anchor="end">%</text><line class="k-axis" x1="${L}" x2="${L}" y1="${T - 4}" y2="${H - B}"/><line class="k-axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    for (let m = 45; m <= N; m += 60) { const big = (T0 + m) % 180 === 0 || !NARROW; g += `<line class="k-axis" x1="${X(m)}" x2="${X(m)}" y1="${H - B}" y2="${H - B + 5}"/>` + (big ? `<text class="k-lab" x="${X(m)}" y="${H - B + 19}" text-anchor="middle">${hhmm(T0 + m)}</text>` : ''); }
    /* Fläche zwischen Messung und Prognose, je Viertelstunde ein Rechteck */
    let gap = ''; A.forEach((a, i) => { const y0 = Y(Math.max(a, F[i])), y1 = Y(Math.min(a, F[i])); gap += `<rect class="g-gap" x="${X(i * ST).toFixed(1)}" y="${y0.toFixed(1)}" width="${(X(ST) - X(0)).toFixed(1)}" height="${(y1 - y0).toFixed(1)}"/>`; });
    const ip = 20, end = A.length - 1;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${TX.aria}">${g}${gap}
      <path class="g-f" d="${step(F)}"/><path class="g-a" d="${step(A)}"/>
      ${NARROW ? '' : `<text class="k-end" x="${X(ip * ST) + 10}" y="${Y(A[ip]) + 10}">${TX.a}</text>
      <text class="k-end g-fl" x="${X(17 * ST)}" y="${Y(F[17]) - 10}" text-anchor="middle">${TX.f}</text>
      <line class="k-lead" x1="${X(24.5 * ST)}" x2="${X(24.5 * ST)}" y1="${Y(F[24]) + 6}" y2="${Y(A[25]) - 4}"/><text class="k-annt" x="${X(24.5 * ST) + 7}" y="${(Y(F[24]) + Y(A[25])) / 2 + 4}">${TX.g}</text>`}</svg>`;
  }
  document.querySelectorAll('[data-r6gap]').forEach(chart);
})();
