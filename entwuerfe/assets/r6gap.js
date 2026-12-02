/* Nuno Labs – Diagramm „Messung, herkömmliche Prognose, Nuno“ (nachgebaut aus dem Pitch-Deck, Solarpark am 06.05.2026).
   Werte als Anteil der Anlagenleistung in %, 15-Minuten-Stufen ab 04:00. Aus der Deck-Grafik abgelesen. */
(function () {
  const A = [1,1.5,2,5.5,7,8,13,20,35.5,31,41,20,23.5,37,54,37,55,50,33,38.5,36,32.5,45.5,36.5,40,62,67.5,65.5,71,70.5,70,50,36,47,50,68,61,75,44,56.5,39,64.5,56,34,31,25,32,30,38,33,27,22,14,13,9.5,5,3,1,0.5];
  const BM = [0.5,1.5,3.5,6,8.5,11,14,16.5,20,23.5,27,33,37,40,44,51,55.5,60,63.5,67,65.5,67.5,68.5,69,70,71,71.8,72.5,73.5,72.8,72.5,71.8,70.5,69,67.2,64.5,51,48,43,39,36.5,34,31.5,29,26,23,20,16.5,13.5,11,9,7,5,3.5,2.5,1.5,0.8,0.4,0.2];
  const N = [null,2.5,3.5,5.5,10,11,14,17.5,25.5,20.5,27,24.5,29,31,45,55,50,41,34,33.5,39.5,41,40.5,43.5,58.5,64.5,59.5,58.5,60.5,60.5,60.5,42.5,35,46.5,57,52,64,41.5,45,48,40.5,46,40,28.5,30.5,24.5,33.5,32.5,34,27.5,19,14,9,6.5,4,2.5,1,0.5,0.3];
  const EN = (document.documentElement.lang || 'de').startsWith('en');
  const TX = EN ? { aria: 'A cloudy day at a solar park: measured output jumps with every cloud. A conventional forecast draws a smooth arc through it, the Nuno forecast follows the clouds.' }
                : { aria: 'Ein wolkiger Tag an einem Solarpark: Die gemessene Leistung springt mit jeder Wolke. Eine herkömmliche Prognose zieht einen glatten Bogen hindurch, die Nuno-Prognose folgt den Wolken.' };
  const T0 = 4 * 60, ST = 15, LEN = (A.length - 1) * ST, YM = 80;
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  function chart(el) {
    const NARROW = el.clientWidth < 620, W = NARROW ? 440 : 820, H = NARROW ? 280 : 330, L = NARROW ? 30 : 40, R = NARROW ? 10 : 24, T = 22, B = 30;
    const X = m => L + (W - L - R) * m / LEN, Y = v => T + (H - T - B) * (1 - v / YM);
    const line = s => s.map((v, i) => v == null ? '' : ((i && s[i - 1] != null) ? 'L' : 'M') + X(i * ST).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    let g = '';
    for (let v = 0; v <= YM; v += 20) { if (v) g += `<line class="k-guide" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>`; g += `<line class="k-axis" x1="${L - 5}" x2="${L}" y1="${Y(v)}" y2="${Y(v)}"/><text class="k-lab" x="${L - 9}" y="${Y(v) + 3.5}" text-anchor="end">${v}</text>`; }
    g += `<text class="k-lab" x="${L - 9}" y="${T - 10}" text-anchor="end">%</text><line class="k-axis" x1="${L}" x2="${L}" y1="${T - 4}" y2="${H - B}"/><line class="k-axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    for (let m = 120; m <= LEN; m += 120) { const big = !NARROW || (T0 + m) % 240 === 0; g += `<line class="k-axis" x1="${X(m)}" x2="${X(m)}" y1="${H - B}" y2="${H - B + 5}"/>` + (big ? `<text class="k-lab" x="${X(m)}" y="${H - B + 19}" text-anchor="middle">${hhmm(T0 + m)}</text>` : ''); }
    const area = line(A) + `L${X(LEN).toFixed(1)} ${Y(0)}L${X(0)} ${Y(0)}Z`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${TX.aria}">${g}
      <path class="g-m" d="${area}"/><path class="g-ml" d="${line(A)}"/>
      <path class="g-f" d="${line(BM)}"/><path class="g-n" d="${line(N)}"/></svg>`;
  }
  document.querySelectorAll('[data-r6gap]').forEach(chart);
})();
