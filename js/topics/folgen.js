'use strict';
/* ================= Folgen & Grenzwerte (17–18), Stetigkeit (19–20) ================= */

const SEQS = {
  inv: { f: n => 1 / n, a: 0, t: R`\frac1n`, conv: true },
  frac: { f: n => (n + 1) / n, a: 1, t: R`\frac{n+1}{n}`, conv: true },
  alt: { f: n => (-1) ** n / n, a: 0, t: R`\frac{(-1)^n}{n}`, conv: true },
  sinn: { f: n => Math.sin(n) / n, a: 0, t: R`\frac{\sin n}{n}`, conv: true },
  rat: { f: n => (2 * n * n + 1) / (n * n + 3), a: 2, t: R`\frac{2n^2+1}{n^2+3}`, conv: true },
  e: { f: n => (1 + 1 / n) ** n, a: Math.E, t: R`\left(1+\frac1n\right)^n`, conv: true },
  root: { f: n => n ** (1 / n), a: 1, t: R`\sqrt[n]{n}`, conv: true },
  sqrt: { f: n => Math.sqrt(n + 1) - Math.sqrt(n), a: 0, t: R`\sqrt{n+1}-\sqrt n`, conv: true },
  osc: { f: n => (-1) ** n, a: 1, t: R`(-1)^n`, conv: false },
  osc2: { f: n => (-1) ** n * (1 + 1 / n), a: 1, t: R`(-1)^n\left(1+\frac1n\right)`, conv: false },
};
function findN(f, a, eps, maxN = 3000) {
  let N = null;
  for (let n = maxN; n >= 1; n--) { if (!(Math.abs(f(n) - a) < eps)) { N = n + 1; break; } }
  if (N === null) N = 1;
  return N > maxN - 50 ? null : N; // Ausreißer bis kurz vor maxN: kein N
}

topic({
  id: 'konvergenz', nr: 17, group: 'Folgen & Grenzwerte', title: 'Konvergenz von Zahlenfolgen',
  teaser: 'ε-N-Definition, Beschränktheit, Monotonie, Teilfolgen',
  theory: R`
<div class="box def"><b>Konvergenz.</b> Eine Folge $(a_n)$ konvergiert gegen $a$, wenn
$$\forall\varepsilon>0\;\exists N\in\mathbb N\;\forall n\ge N:\ |a_n-a|<\varepsilon.$$
In Worten: In jedem noch so schmalen $\varepsilon$-Schlauch um $a$ liegen <i>ab einem Index $N$ alle</i> Folgenglieder. Schreibweise: $\lim_{n\to\infty}a_n=a$ bzw. $a_n\to a$. Grenzwert 0: <b>Nullfolge</b>.</div>
<div class="box tip"><b>So führt man einen ε-N-Beweis</b> (z.B. $\frac{n+1}{n}\to1$): Sei $\varepsilon>0$. Rechne rückwärts: $|a_n-a|=\frac1n<\varepsilon\iff n>\frac1\varepsilon$. Wähle nach Archimedes $N>\frac1\varepsilon$. Dann gilt für alle $n\ge N$: $|a_n-1|=\frac1n\le\frac1N<\varepsilon$. ∎ <br>Oft schätzt man $|a_n-a|$ erst grob nach oben ab (z.B. $\frac{3}{n^2+1}\le\frac3n$) – $N$ muss nicht optimal sein!</div>
<div class="box satz"><b>Grundlegende Sätze</b>
<ul><li>Der Grenzwert ist eindeutig.</li>
<li>Konvergente Folgen sind beschränkt. (Umkehrung falsch: $(-1)^n$.)</li>
<li><b>Monotoniekriterium:</b> Monoton wachsend und nach oben beschränkt ⇒ konvergent (gegen das Supremum). Analog fallend/unten.</li>
<li>Ist $a_n\to a$, so konvergiert jede <b>Teilfolge</b> $(a_{n_k})$ gegen $a$. ⇒ Zwei Teilfolgen mit verschiedenen Grenzwerten beweisen Divergenz.</li>
<li><b>Bolzano–Weierstraß:</b> Jede beschränkte Folge in $\mathbb R$ hat eine konvergente Teilfolge (einen Häufungspunkt).</li>
<li><b>Cauchy-Kriterium:</b> In $\mathbb R$ gilt: $(a_n)$ konvergent $\iff$ $\forall\varepsilon>0\,\exists N\,\forall m,n\ge N: |a_n-a_m|<\varepsilon$.</li></ul></div>
<p><b>Bestimmte Divergenz:</b> $a_n\to\infty$, falls $\forall K\,\exists N\,\forall n\ge N: a_n>K$. &nbsp; <b>Häufungspunkt</b> $h$: In jeder $\varepsilon$-Umgebung von $h$ liegen unendlich viele Glieder (= Grenzwert einer Teilfolge).</p>`,
  widgets: [
    {
      title: 'Der ε-Schlauch: Ab welchem N bleibt die Folge drin?',
      html: `<div class="controls">${sel('s', 'a_n =', Object.entries(SEQS).map(([k, v]) => [k, { inv: '1/n', frac: '(n+1)/n', alt: '(−1)ⁿ/n', sinn: 'sin(n)/n', rat: '(2n²+1)/(n²+3)', e: '(1+1/n)ⁿ', root: 'ⁿ√n', sqrt: '√(n+1) − √n', osc: '(−1)ⁿ (divergent)', osc2: '(−1)ⁿ(1+1/n) (divergent)' }[k]]), 'frac')}
        ${sl('eps', 'ε =', 0.01, 0.5, 0.005, 0.1)} ${sl('nmax', 'n bis', 20, 150, 5, 50)}</div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: 0, xmax: 50, ymin: -1, ymax: 2.5, height: 380 });
        const draw = () => {
          const S = SEQS[V(el, 's')], eps = V(el, 'eps'), nm = V(el, 'nmax');
          const vals = Array.from({ length: nm }, (_, i) => S.f(i + 1));
          const lo = Math.min(S.a - 0.3, ...vals), hi = Math.max(S.a + 0.3, ...vals);
          plot.setView(0, nm + 1, lo - (hi - lo) * 0.08, hi + (hi - lo) * 0.08);
          const N = findN(S.f, S.a, eps);
          plot.onDraw(p => {
            const P = p.P; p.clear();
            p.hband(S.a - eps, S.a + eps, alpha(P.c3, .16));
            if (N && N <= nm) p.vband(N - 0.5, nm + 1, alpha(P.c3, .07));
            p.axes();
            p.seg(0, S.a, nm + 1, S.a, P.c3, 1.5, [6, 4]);
            vals.forEach((v, i) => { const ok = Math.abs(v - S.a) < eps; p.dot(i + 1, v, ok ? P.c1 : P.c2, nm > 80 ? 2.5 : 4); });
            if (N && N <= nm) { p.seg(N, p.ymin, N, p.ymax, P.c4, 2, [4, 3]); p.label('N = ' + N, N, p.ymax, P.c4, { dy: 16 }); }
          });
          $('.out', el).innerHTML = tex(R`a_n = ${S.t},\qquad ${S.conv ? R`\lim_{n\to\infty} a_n = ${S.a === Math.E ? 'e' : fmt(S.a, 3)}` : R`\text{Kandidat } a = ${fmt(S.a, 0)}`}`) + '<br>' +
            (N ? `Für ε = ${eps}: alle Glieder ab <b>N = ${N}</b> liegen im Schlauch ${tex(R`(a-\varepsilon,\ a+\varepsilon)`)}.` + (N > nm ? ' (N liegt außerhalb des Bildes – vergrößere „n bis“.)' : '')
              : `<span class="bad">Es gibt kein solches N</span> – immer wieder springen Glieder aus dem Schlauch heraus. Die Folge konvergiert nicht gegen ${fmt(S.a, 0)}.`) +
            '<br><span class="muted" style="font-size:13.5px">Verkleinere ε: Bei einer konvergenten Folge wird N größer, existiert aber immer.</span>';
        };
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Teilfolgen und Häufungspunkte',
      html: `<div class="controls">${sel('s', 'a_n =', [['a', '(−1)ⁿ (1 + 1/n)'], ['b', 'cos(2πn/3) + 1/n'], ['c', '(−1)ⁿ + 1/n²'], ['d', 'n · (1 + (−1)ⁿ) / 2 + 1/n (unbeschränkt)']], 'a')}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: 0, xmax: 40, ymin: -2, ymax: 2.2, height: 340 });
        const S = {
          a: { f: n => (-1) ** n * (1 + 1 / n), k: 2, hp: [1, -1], t: R`a_{2k}\to1,\ a_{2k+1}\to-1` },
          b: { f: n => Math.cos(2 * Math.PI * n / 3) + 1 / n, k: 3, hp: [1, -0.5], t: R`a_{3k}\to1,\ a_{3k+1},a_{3k+2}\to-\tfrac12` },
          c: { f: n => (-1) ** n + 1 / (n * n), k: 2, hp: [1, -1], t: R`a_{2k}\to1,\ a_{2k+1}\to-1` },
          d: { f: n => n * (1 + (-1) ** n) / 2 + 1 / n, k: 2, hp: [0], t: R`a_{2k}\to\infty,\ a_{2k+1}\to0` },
        };
        const draw = () => {
          const s = S[V(el, 's')], cols = ['c1', 'c2', 'c5'];
          plot.setView(0, 41, s === S.d ? -1 : -2, s === S.d ? 12 : 2.2);
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            s.hp.forEach(h => p.seg(0, h, 41, h, P.muted, 1.5, [6, 4]));
            for (let n = 1; n <= 40; n++) p.dot(n, s.f(n), P[cols[n % s.k]], 4.5);
          });
          $('.out', el).innerHTML = `Farben = Teilfolgen nach Rest von n mod ${s.k}. ${tex(s.t)}. ` +
            (s === S.d ? 'Häufungspunkt 0 – aber die Folge ist unbeschränkt, also divergent.' : `Häufungspunkte: ${s.hp.map(x => fmt(x, 2)).join(' und ')}. Zwei verschiedene Teilfolgen-Grenzwerte ⇒ <b>divergent</b>, obwohl beschränkt (Bolzano–Weierstraß garantiert nur einen Häufungspunkt).`);
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie mit der Definition: $\lim\frac{2n+1}{n+3}=2$.`, a: R`$\left|\frac{2n+1}{n+3}-2\right|=\frac{5}{n+3}<\frac5n$. Sei $\varepsilon>0$, wähle $N>\frac5\varepsilon$. Für $n\ge N$: $|a_n-2|<\frac5n\le\frac5N<\varepsilon$. ∎` },
    { q: R`Zeigen Sie, dass $a_n=(-1)^n$ divergiert.`, a: R`$a_{2k}=1\to1$, $a_{2k+1}=-1\to-1$. Konvergierte $(a_n)$ gegen $a$, müssten alle Teilfolgen gegen $a$ konvergieren – Widerspruch. (Alternativ ε-Beweis mit $\varepsilon=1$: $|a_n-a|<1$ und $|a_{n+1}-a|<1$ ergäbe $2=|a_n-a_{n+1}|<2$.)` },
    { q: R`Sei $a_1=1$, $a_{n+1}=\sqrt{2+a_n}$. Zeigen Sie Konvergenz und bestimmen Sie den Grenzwert.`, a: R`Induktiv: $a_n<2$ (da $\sqrt{2+a_n}<\sqrt4$) und $a_{n+1}>a_n$ (da $2+a_n>a_n^2\iff(2-a_n)(1+a_n)>0$). Monoton und beschränkt ⇒ konvergent gegen $a$. Grenzübergang: $a=\sqrt{2+a}\Rightarrow a^2-a-2=0\Rightarrow a=2$ (da $a\ge1$).` },
    { q: R`Richtig oder falsch: Jede beschränkte Folge konvergiert. Jede monotone Folge konvergiert.`, a: R`Beides falsch: $(-1)^n$ ist beschränkt, aber divergent; $a_n=n$ ist monoton, aber unbeschränkt. Erst <b>beides zusammen</b> garantiert Konvergenz.` },
  ],
});

/* =========================== 18 Berechnung von Grenzwerten =========================== */
const COB = {
  sqrt: ['sqrt(2+x)', 0, R`a_{n+1}=\sqrt{2+a_n}`, 'monoton wachsend gegen den Fixpunkt 2'],
  heron: ['0.5*(x + 2/x)', 3, R`a_{n+1}=\tfrac12\left(a_n+\tfrac2{a_n}\right)`, 'Heron-Verfahren: konvergiert extrem schnell gegen √2'],
  lin: ['x/2 + 1', -2, R`a_{n+1}=\tfrac{a_n}2+1`, 'konvergiert gegen 2 (Kontraktion mit Faktor 1/2)'],
  gold: ['1 + 1/x', 1, R`a_{n+1}=1+\tfrac1{a_n}`, 'alternierend gegen den goldenen Schnitt (1+√5)/2'],
  logi: ['3.3*x*(1-x)', 0.2, R`a_{n+1}=3{,}3\,a_n(1-a_n)`, 'pendelt sich auf einen 2-Zyklus ein – divergent!'],
  sq: ['x^2', 1.05, R`a_{n+1}=a_n^2`, 'für a₀ > 1 divergent gegen ∞, für |a₀| < 1 gegen 0'],
};
topic({
  id: 'grenzwerte', nr: 18, group: 'Folgen & Grenzwerte', title: 'Berechnung von Grenzwerten',
  teaser: 'Grenzwertsätze, Sandwich, Standardfolgen, Rekursionen',
  theory: R`
<div class="box satz"><b>Grenzwertsätze:</b> Aus $a_n\to a$, $b_n\to b$ folgt $a_n\pm b_n\to a\pm b$, $a_nb_n\to ab$, $\frac{a_n}{b_n}\to\frac ab$ (falls $b\ne0$), $|a_n|\to|a|$, $\sqrt{a_n}\to\sqrt a$. Ungleichungen bleiben im Limes erhalten: $a_n\le b_n\Rightarrow a\le b$ (aber $<$ wird zu $\le$!).</div>
<div class="box satz"><b>Sandwich-Lemma:</b> $a_n\le c_n\le b_n$ und $a_n,b_n\to L$ ⇒ $c_n\to L$. &nbsp; Spezialfall: (Nullfolge) · (beschränkte Folge) → 0, z.B. $\frac{\sin n}n\to0$.</div>
<h3>Standard-Grenzwerte</h3>
<div class="scroll"><table class="t">
<tr><td>$\frac1{n^k}\to0\ (k>0)$</td><td>$q^n\to0$ für $|q|<1$</td><td>$\sqrt[n]a\to1\ (a>0)$</td><td>$\sqrt[n]n\to1$</td></tr>
<tr><td>$\left(1+\frac1n\right)^n\to e$</td><td>$\left(1+\frac xn\right)^n\to e^x$</td><td>$\frac{n^k}{q^n}\to0\ (q>1)$</td><td>$\frac{q^n}{n!}\to0$</td></tr>
</table></div>
<p><b>Wachstumshierarchie:</b> $\ln n \ll n^\alpha \ll q^n \ll n! \ll n^n$ (für $\alpha>0$, $q>1$).</p>
<h3>Tricks</h3>
<ul>
<li><b>Höchste Potenz ausklammern:</b> $\frac{3n^2-n}{5n^2+2}=\frac{3-\frac1n}{5+\frac2{n^2}}\to\frac35$. Allgemein: Zählergrad < Nennergrad → 0; gleich → Quotient der Leitkoeffizienten; größer → $\pm\infty$.</li>
<li><b>Wurzeldifferenz:</b> mit der Summe erweitern: $\sqrt{n+1}-\sqrt n=\frac{1}{\sqrt{n+1}+\sqrt n}\to0$.</li>
<li><b>e-Folgen:</b> $\left(1-\frac2n\right)^n\to e^{-2}$, $\left(\frac{n+1}{n}\right)^{2n}\to e^2$.</li>
<li><b>Rekursive Folgen:</b> Erst Konvergenz zeigen (Monotonie + Beschränktheit, Induktion), dann im Grenzwert $a=f(a)$ lösen. Ohne Konvergenznachweis ist der Fixpunkt nur ein Kandidat!</li>
</ul>`,
  widgets: [
    {
      title: 'Wer wächst schneller? (logarithmische Skala)',
      html: `<div class="controls">${['ln n', '√n', 'n', 'n²', 'n³', '2ⁿ', 'n!', 'nⁿ'].map((t, i) => chk('g' + i, t, true)).join(' ')}</div><div class="pl"></div>
        <p class="hint">y-Achse: log₁₀ des Folgenglieds. Jede Linie, die eine andere überholt, gewinnt für n → ∞ – der Quotient geht dann gegen ∞.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: 0, xmax: 30, ymin: -0.5, ymax: 20, height: 380 });
        const lf = n => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log10(k); return s; };
        const G = [n => Math.log10(Math.log(n)), n => 0.5 * Math.log10(n), n => Math.log10(n), n => 2 * Math.log10(n), n => 3 * Math.log10(n), n => n * Math.log10(2), lf, n => n * Math.log10(n)];
        const names = ['ln n', '√n', 'n', 'n²', 'n³', '2ⁿ', 'n!', 'nⁿ'];
        const draw = () => plot.onDraw(p => {
          const P = p.P, cols = [P.muted, P.c3, P.c1, P.c4, P.c5, P.c2, P.fg, P.c2];
          p.clear(); p.axes();
          G.forEach((g, i) => { if (!V(el, 'g' + i)) return; p.fn(x => (x >= 1.5 ? g(x <= 1 ? 1 : Math.floor(x)) : NaN), cols[i], 2.5, { dash: i === 7 ? [6, 4] : null }); p.label(names[i], 29, g(29), cols[i], { dx: -4, dy: -3, align: 'right' }); });
        });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Rekursive Folgen: Spinnennetz-Diagramm',
      html: `<div class="controls">${sel('pre', 'Beispiel:', Object.entries(COB).map(([k, v]) => [k, v[0].replace('*', '·')]), 'sqrt')} ${txt('f', 'f(x) =', 'sqrt(2+x)', 140)} ${sl('a0', 'a₀ =', -3, 4, 0.05, 0)} ${sl('N', 'Schritte', 1, 40, 1, 10)}</div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -1, xmax: 4, ymin: -1, ymax: 4, equal: true, height: 420 });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { $('.out', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
          const a0 = V(el, 'a0'), N = V(el, 'N');
          const seq = [a0]; for (let i = 0; i < N; i++) seq.push(f(seq[i]));
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            p.line(0, 0, 1, 1, P.muted, 1.2, [5, 4]); p.fn(f, P.c1, 2.5);
            for (let i = 0; i < N; i++) { const a = seq[i], b = seq[i + 1]; if (!isFinite(b) || Math.abs(b) > 1e3) break; p.seg(a, i === 0 ? 0 : a, a, b, P.c2, 1.6); p.seg(a, b, b, b, P.c2, 1.6); }
            p.dot(a0, 0, P.c5, 6);
          });
          const pre = Object.values(COB).find(c => c[0] === V(el, 'f'));
          $('.out', el).innerHTML = (pre ? tex(pre[2]) + ' – ' + pre[3] + '<br>' : '') + 'Folgenglieder: ' + seq.slice(0, 12).map(x => fmt(x, 5)).join(', ') + (seq.length > 12 ? ', …, ' + fmt(seq[seq.length - 1], 6) : '') +
            '<br><span class="muted" style="font-size:13.5px">Senkrecht zum Graphen (= f anwenden), waagerecht zur Diagonale (= Ergebnis wird neuer Startwert). Fixpunkte = Schnitt von Graph und Diagonale.</span>';
        };
        $('[data-id="pre"]', el).addEventListener('change', () => { const c = COB[V(el, 'pre')]; setV(el, 'f', c[0]); setV(el, 'a0', c[1]); draw(); });
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Berechnen Sie $\lim\frac{3n^3-2n+1}{2n^3+n^2}$ und $\lim\frac{n^2+1}{n^3-1}$.`, a: R`Durch $n^3$ teilen: $\frac{3-2/n^2+1/n^3}{2+1/n}\to\frac32$. Zweiter: Zählergrad < Nennergrad ⇒ $0$.` },
    { q: R`Berechnen Sie $\lim\left(\sqrt{n^2+n}-n\right)$.`, a: R`Erweitern: $\frac{n^2+n-n^2}{\sqrt{n^2+n}+n}=\frac{n}{n\left(\sqrt{1+1/n}+1\right)}\to\frac12$.` },
    { q: R`Berechnen Sie $\lim\left(1-\frac3n\right)^{2n}$.`, a: R`$\left(\left(1+\frac{-3}{n}\right)^n\right)^2\to(e^{-3})^2=e^{-6}$.` },
    { q: R`Berechnen Sie $\lim\sqrt[n]{3^n+5^n}$.`, a: R`Sandwich: $5=\sqrt[n]{5^n}\le\sqrt[n]{3^n+5^n}\le\sqrt[n]{2\cdot5^n}=5\sqrt[n]2\to5$. Also Grenzwert $5$.` },
    { q: R`Berechnen Sie $\lim\frac{n^2\cos(n!)}{n^3+1}$.`, a: R`$\left|\frac{n^2\cos(n!)}{n^3+1}\right|\le\frac{n^2}{n^3}=\frac1n\to0$. Nullfolge (Sandwich).` },
  ],
});

/* =========================== 19 Stetigkeit =========================== */
const CF = {
  sq: { f: x => x * x, x0: 1, t: 'x^2', cont: true, note: 'stetig überall' },
  sqrt: { f: x => (x >= 0 ? Math.sqrt(x) : NaN), x0: 0.5, t: R`\sqrt x`, cont: true, note: 'stetig auf [0,∞) – nahe 0 muss δ sehr klein werden' },
  inv: { f: x => 1 / x, x0: 0.5, t: R`\tfrac1x`, cont: true, note: 'stetig auf ℝ∖{0}; je näher x₀ an 0, desto kleiner δ' },
  sgn: { f: Math.sign, x0: 0, t: R`\operatorname{sgn}(x)`, cont: false, note: 'Sprung bei 0: unstetig' },
  jump: { f: x => (x < 1 ? x : x + 1), x0: 1, t: R`\begin{cases}x & x<1\\ x+1 & x\ge1\end{cases}`, cont: false, note: 'Sprungstelle bei 1' },
  hole: { f: x => (Math.abs(x - 1) < 1e-12 ? 3 : (x * x - 1) / (x - 1)), x0: 1, t: R`\begin{cases}\frac{x^2-1}{x-1} & x\ne1\\ 3 & x=1\end{cases}`, cont: false, note: 'Grenzwert 2 existiert, aber f(1)=3 ≠ 2 – „falsch“ definiert (hebbar)' },
  sin1: { f: x => (x === 0 ? 0 : Math.sin(1 / x)), x0: 0, t: R`\sin\tfrac1x,\ f(0)=0`, cont: false, note: 'oszilliert unendlich schnell bei 0: kein Grenzwert' },
  xsin1: { f: x => (x === 0 ? 0 : x * Math.sin(1 / x)), x0: 0, t: R`x\sin\tfrac1x,\ f(0)=0`, cont: true, note: 'stetig in 0, da |f(x)| ≤ |x|: δ = ε genügt' },
  floor: { f: Math.floor, x0: 2, t: R`\lfloor x\rfloor`, cont: false, note: 'Gaußklammer: unstetig an jeder ganzen Zahl' },
};
function deltaOk(f, x0, eps, d) {
  const y0 = f(x0);
  for (let i = 1; i <= 600; i++) {
    for (const s of [-1, 1]) {
      const x = x0 + s * d * (i / 600) ** 2;
      const y = f(x);
      if (isNaN(y)) continue;
      if (!(Math.abs(y - y0) < eps)) return false;
    }
  }
  return true;
}
topic({
  id: 'stetigkeit', nr: 19, group: 'Stetigkeit', title: 'Stetigkeit',
  teaser: 'ε-δ-Definition, Folgenkriterium, Unstetigkeitsstellen',
  theory: R`
<div class="box def"><b>ε-δ-Stetigkeit.</b> $f:D\to\mathbb R$ heißt stetig in $x_0\in D$, wenn
$$\forall\varepsilon>0\;\exists\delta>0\;\forall x\in D:\ |x-x_0|<\delta\Rightarrow|f(x)-f(x_0)|<\varepsilon.$$
„Kleine Änderung von $x$ ⇒ kleine Änderung von $f(x)$.“ $f$ heißt stetig, wenn es in jedem Punkt von $D$ stetig ist.</div>
<div class="box satz"><b>Folgenkriterium:</b> $f$ stetig in $x_0$ $\iff$ für <i>jede</i> Folge $x_n\to x_0$ (in $D$) gilt $f(x_n)\to f(x_0)$.<br>
Zum <b>Widerlegen</b> genügt also eine Folge $x_n\to x_0$ mit $f(x_n)\not\to f(x_0)$. Beispiel $\sin\frac1x$: $x_n=\frac1{\pi/2+2\pi n}\to0$, aber $f(x_n)=1$.</div>
<div class="box satz"><b>Rechenregeln:</b> Summen, Produkte, Quotienten (wo Nenner $\ne0$) und Verkettungen stetiger Funktionen sind stetig. Polynome, rationale Funktionen, $\exp$, $\ln$, $\sin$, $\cos$, $\sqrt{\cdot}$, $|\cdot|$ sind auf ihrem Definitionsbereich stetig.</div>
<h3>Grenzwerte von Funktionen</h3>
<p>$\lim_{x\to x_0}f(x)=c$, falls für jede Folge $x_n\to x_0$ ($x_n\ne x_0$) gilt $f(x_n)\to c$. Einseitig: $\lim_{x\searrow x_0}$, $\lim_{x\nearrow x_0}$. &nbsp; $f$ stetig in $x_0$ $\iff\lim_{x\to x_0}f(x)=f(x_0)$.</p>
<ul>
<li><b>Hebbare Unstetigkeit:</b> Grenzwert existiert, ist aber $\ne f(x_0)$ (oder $f(x_0)$ undefiniert) → <b>stetige Fortsetzung</b> möglich.</li>
<li><b>Sprungstelle:</b> beide einseitigen Grenzwerte existieren, sind aber verschieden.</li>
<li><b>Polstelle / Oszillation:</b> mindestens ein einseitiger Grenzwert existiert nicht.</li>
</ul>
<div class="box tip"><b>ε-δ-Beweis, Beispiel</b> $f(x)=x^2$ in $x_0$: $|x^2-x_0^2|=|x-x_0||x+x_0|$. Für $|x-x_0|<1$ ist $|x+x_0|\le 2|x_0|+1$. Wähle $\delta=\min\left(1,\frac{\varepsilon}{2|x_0|+1}\right)$.</div>`,
  widgets: [
    {
      title: 'ε-δ-Spiel: Findest du ein passendes δ?',
      html: `<div class="controls">${sel('f', 'f(x) =', [['sq', 'x²'], ['sqrt', '√x'], ['inv', '1/x'], ['xsin1', 'x·sin(1/x)'], ['sgn', 'sgn(x)'], ['jump', 'Sprungfunktion'], ['hole', 'hebbare Lücke, falsch definiert'], ['sin1', 'sin(1/x)'], ['floor', 'Gaußklammer ⌊x⌋']], 'sq')}
        ${sl('x0', 'x₀ =', -2, 3, 0.05, 1)}</div>
        <div class="controls">${sl('eps', 'ε =', 0.02, 1.5, 0.01, 0.5)} ${sl('d', 'dein δ =', 0.005, 1.5, 0.005, 0.2)} <button data-best>größtes δ finden</button></div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -2, xmax: 4, ymin: -2, ymax: 5, height: 420 });
        const best = () => {
          const F = CF[V(el, 'f')], x0 = V(el, 'x0'), eps = V(el, 'eps');
          if (!isFinite(F.f(x0))) return null;
          if (!deltaOk(F.f, x0, eps, 1e-6)) return 0;
          let lo = 1e-6, hi = 3; if (deltaOk(F.f, x0, eps, hi)) return hi;
          for (let i = 0; i < 40; i++) { const m = Math.sqrt(lo * hi); if (deltaOk(F.f, x0, eps, m)) lo = m; else hi = m; }
          return lo;
        };
        const draw = () => {
          const F = CF[V(el, 'f')], x0 = V(el, 'x0'), eps = V(el, 'eps'), d = V(el, 'd'), y0 = F.f(x0);
          const ok = isFinite(y0) && deltaOk(F.f, x0, eps, d);
          plot.setView(x0 - 2.5, x0 + 2.5, (isFinite(y0) ? y0 : 0) - 2.5, (isFinite(y0) ? y0 : 0) + 2.5);
          plot.onDraw(p => {
            const P = p.P; p.clear();
            if (isFinite(y0)) { p.hband(y0 - eps, y0 + eps, alpha(P.c3, .15)); p.vband(x0 - d, x0 + d, alpha(ok ? P.c1 : P.c2, .13)); }
            p.axes();
            p.fn(F.f, P.c1, 2.5, { samples: 3000 });
            if (isFinite(y0)) {
              p.fn(x => { const y = F.f(x); return Math.abs(y - y0) >= eps ? y : NaN; }, P.c2, 4, { from: x0 - d, to: x0 + d, samples: 2000 });
              p.dot(x0, y0, P.fg, 6);
              p.seg(x0 - d, y0 - eps, x0 - d, y0 + eps, ok ? P.c1 : P.c2, 1.5, [4, 3]); p.seg(x0 + d, y0 - eps, x0 + d, y0 + eps, ok ? P.c1 : P.c2, 1.5, [4, 3]);
            }
          });
          $('.out', el).innerHTML = tex(R`f(x) = ${F.t},\quad x_0 = ${fmt(x0, 2)},\quad f(x_0) = ${fmt(y0, 3)}`) + '<br>' +
            (!isFinite(y0) ? '<span class="bad">f ist in x₀ nicht definiert.</span>' : ok ? `<span class="good">✓ δ = ${d} funktioniert:</span> Für alle x mit |x − x₀| &lt; δ liegt f(x) im grünen ε-Streifen.` : `<span class="bad">✗ δ = ${d} ist zu groß:</span> rot markierte Graphenteile verlassen den ε-Streifen.`) +
            `<br><span class="muted" style="font-size:13.5px">${F.note}.</span><div class="best"></div>`;
        };
        $('[data-best]', el).addEventListener('click', () => {
          const b = best(); const out = $('.best', el);
          if (b === null) return;
          if (b === 0) { out.innerHTML = '<p class="bad">Für dieses ε gibt es <b>kein</b> δ &gt; 0 – f ist in x₀ unstetig (wähle ε kleiner als die Sprunghöhe).</p>'; return; }
          setV(el, 'd', Math.max(0.005, Math.floor(b * 0.98 / 0.005) * 0.005).toFixed(3)); draw();
          $('.best', el).innerHTML = `<p>Größtes funktionierendes δ ≈ <b>${fmt(b, 4)}</b> (numerisch).</p>`;
        });
        $('[data-id="f"]', el).addEventListener('change', () => { setV(el, 'x0', CF[V(el, 'f')].x0); draw(); });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Einseitige Grenzwerte numerisch annähern',
      html: `<div class="controls">${txt('f', 'f(x) =', 'sin(x)/x', 160)} ${txt('x0', 'x₀ =', '0', 60)}</div>
        <div class="btns" style="margin-bottom:8px"><button data-ex="sin(x)/x|0">sin(x)/x</button><button data-ex="(x^2-1)/(x-1)|1">(x²−1)/(x−1)</button><button data-ex="abs(x)/x|0">|x|/x</button><button data-ex="1/x|0">1/x</button><button data-ex="(exp(x)-1)/x|0">(eˣ−1)/x</button><button data-ex="x*sin(1/x)|0">x·sin(1/x)</button><button data-ex="sin(1/x)|0">sin(1/x)</button></div>
        <div class="out"></div>`,
      init(el) {
        const go = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { $('.out', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
          const x0 = parseFloat(V(el, 'x0')) || 0;
          let h = '<div class="scroll"><table class="t"><tr><th>h</th><th>f(x₀ − h)</th><th>f(x₀ + h)</th></tr>';
          for (let k = 1; k <= 7; k++) { const hh = 10 ** -k; h += `<tr><td>10<sup>−${k}</sup></td><td>${fmt(f(x0 - hh), 7)}</td><td>${fmt(f(x0 + hh), 7)}</td></tr>`; }
          h += `</table></div><p>f(x₀) = ${fmt(f(x0), 6)}</p><p class="hint">Stabilisieren sich beide Spalten beim selben Wert c, ist das ein starker Hinweis auf lim f(x) = c (kein Beweis!). Verschiedene Werte → Sprung; wachsende Beträge → Pol; kein Muster → Oszillation.</p>`;
          $('.out', el).innerHTML = h;
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { const [a, c] = b.dataset.ex.split('|'); setV(el, 'f', a); setV(el, 'x0', c); go(); }));
        el.addEventListener('input', go); go();
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie mit ε-δ, dass $f(x)=3x+2$ in jedem $x_0$ stetig ist.`, a: R`$|f(x)-f(x_0)|=3|x-x_0|$. Zu $\varepsilon>0$ wähle $\delta=\frac\varepsilon3$: aus $|x-x_0|<\delta$ folgt $|f(x)-f(x_0)|<3\delta=\varepsilon$.` },
    { q: R`Für welches $c$ ist $f(x)=\begin{cases}\frac{x^2-4}{x-2}&x\ne2\\c&x=2\end{cases}$ stetig?`, a: R`Für $x\ne2$: $f(x)=x+2\to4$. Also genau für $c=4$.` },
    { q: R`Zeigen Sie mit dem Folgenkriterium, dass $\operatorname{sgn}$ in 0 unstetig ist.`, a: R`$x_n=\frac1n\to0$, aber $\operatorname{sgn}(x_n)=1\not\to0=\operatorname{sgn}(0)$.` },
    { q: R`Ist $f(x)=x\sin\frac1x$ ($f(0)=0$) stetig in 0?`, a: R`Ja: $|f(x)-f(0)|=|x||\sin\frac1x|\le|x|$. Zu $\varepsilon$ wähle $\delta=\varepsilon$.` },
    { q: R`Bestimmen Sie $a,b$ so, dass $f(x)=\begin{cases}ax+1 & x<1\\ x^2+b & x\ge1\end{cases}$ stetig ist und $f(2)=7$.`, a: R`$f(2)=4+b=7\Rightarrow b=3$. Stetig in 1: $\lim_{x\nearrow1}=a+1$, $f(1)=1+b=4$ ⇒ $a=3$.` },
  ],
});

/* =========================== 20 Sätze über stetige Funktionen =========================== */
const EVT = {
  a: { f: x => x * x, a: -1, b: 2, lo: true, hi: true, t: R`x^2 \text{ auf } [-1,2]`, note: 'kompaktes Intervall: Max 4 (bei x = 2) und Min 0 (bei x = 0) werden angenommen.' },
  b: { f: x => 1 / x, a: 0, b: 1, lo: false, hi: true, t: R`\tfrac1x \text{ auf } (0,1]`, note: 'Intervall nicht abgeschlossen: unbeschränkt nach oben, kein Maximum. Minimum 1 bei x = 1.' },
  c: { f: x => x, a: 0, b: 1, lo: false, hi: false, t: R`x \text{ auf } (0,1)`, note: 'sup = 1 und inf = 0, aber beide werden nicht angenommen.' },
  d: { f: x => Math.sin(x), a: 0, b: 2 * Math.PI, lo: true, hi: true, t: R`\sin x \text{ auf } [0,2\pi]`, note: 'Max 1 bei π/2, Min −1 bei 3π/2.' },
  e: { f: x => x / (1 + x * x), a: -6, b: 6, lo: true, hi: true, t: R`\tfrac{x}{1+x^2}\text{ auf } [-6,6]`, note: 'Max 1/2 bei x = 1, Min −1/2 bei x = −1. (Auf ganz ℝ übrigens auch – Glück, kein Satz garantiert das.)' },
  f: { f: x => Math.atan(x), a: -6, b: 6, lo: false, hi: false, t: R`\arctan x \text{ auf } \mathbb R`, note: 'ℝ ist nicht beschränkt: sup = π/2 wird nie angenommen.' },
};
topic({
  id: 'saetze-stetig', nr: 20, group: 'Stetigkeit', title: 'Sätze über stetige Funktionen',
  teaser: 'Zwischenwertsatz, Bisektion, Extremwertsatz, Umkehrfunktion',
  theory: R`
<div class="box satz"><b>Zwischenwertsatz.</b> Ist $f:[a,b]\to\mathbb R$ stetig und $c$ eine Zahl zwischen $f(a)$ und $f(b)$, so gibt es $\xi\in[a,b]$ mit $f(\xi)=c$.<br>
<b>Nullstellensatz (Bolzano):</b> $f(a)<0<f(b)$ (oder umgekehrt) ⇒ es gibt eine Nullstelle in $(a,b)$.</div>
<div class="box tip"><b>Anwendung:</b> Existenz von Lösungen zeigen, z.B. „$x^5+x-1=0$ hat eine Lösung in $[0,1]$“: $g(0)=-1<0$, $g(1)=1>0$, $g$ stetig ⇒ ZWS. Für Gleichungen $f(x)=h(x)$ betrachte $g=f-h$. <br>
<b>Fixpunktsatz:</b> Jedes stetige $f:[a,b]\to[a,b]$ hat einen Fixpunkt (ZWS auf $g(x)=f(x)-x$).</div>
<div class="box satz"><b>Satz vom Maximum und Minimum (Weierstraß).</b> Jede stetige Funktion auf einem <b>kompakten</b> (abgeschlossenen und beschränkten) Intervall $[a,b]$ ist beschränkt und nimmt Maximum und Minimum an.</div>
<div class="box warn">Beide Voraussetzungen sind nötig: $\frac1x$ auf $(0,1]$ (nicht abgeschlossen), $x$ auf $\mathbb R$ (nicht beschränkt), Sprungfunktionen (nicht stetig).</div>
<div class="box satz"><b>Weitere Sätze</b>
<ul><li>Stetige Bilder von Intervallen sind Intervalle; $f([a,b])=[\min f,\max f]$.</li>
<li>Ist $f:I\to\mathbb R$ stetig und streng monoton, so ist $f:I\to f(I)$ bijektiv und $f^{-1}$ ist ebenfalls stetig und streng monoton.</li>
<li>Stetige injektive Funktionen auf Intervallen sind streng monoton.</li>
<li>Stetig auf $[a,b]$ ⇒ <b>gleichmäßig stetig</b> ($\delta$ hängt nur von $\varepsilon$ ab, nicht von $x_0$).</li></ul></div>
<h3>Bisektionsverfahren</h3>
<p>Aus $f(a)f(b)<0$: Mittelpunkt $m=\frac{a+b}2$; ist $f(a)f(m)\le0$, setze $b=m$, sonst $a=m$. Nach $n$ Schritten ist die Nullstelle bis auf $\frac{b-a}{2^n}$ genau eingeschlossen.</p>`,
  widgets: [
    {
      title: 'Bisektionsverfahren Schritt für Schritt',
      html: `<div class="controls">${txt('f', 'f(x) =', 'x^3 - x - 1', 150)} ${txt('a', 'a =', '1', 50)} ${txt('b', 'b =', '2', 50)} ${sl('n', 'Schritte', 0, 25, 1, 3)}</div>
        <div class="btns" style="margin-bottom:8px"><button data-ex="x^3 - x - 1|1|2">x³ − x − 1</button><button data-ex="cos(x) - x|0|1">cos x = x</button><button data-ex="x^2 - 2|0|2">√2</button><button data-ex="exp(x) - 3|0|2">ln 3</button><button data-ex="x^5 + x - 1|0|1">x⁵ + x − 1</button></div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: 0, xmax: 3, ymin: -3, ymax: 3, height: 340 });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { $('.out', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
          let a = parseFloat(V(el, 'a')), b = parseFloat(V(el, 'b'));
          const n = V(el, 'n'), A0 = a, B0 = b;
          if (!(a < b)) { $('.out', el).innerHTML = '<span class="bad">Bitte a &lt; b wählen.</span>'; return; }
          if (f(a) * f(b) > 0) { $('.out', el).innerHTML = '<span class="bad">f(a) und f(b) haben dasselbe Vorzeichen – der ZWS liefert keine Nullstelle.</span>'; }
          const rows = [];
          for (let i = 0; i < n && f(a) * f(b) <= 0; i++) { const m = (a + b) / 2, fm = f(m); rows.push([i + 1, a, b, m, fm]); if (f(a) * fm <= 0) b = m; else a = m; }
          const w = B0 - A0;
          plot.setView(A0 - w * 0.3, B0 + w * 0.3, -3, 3);
          const ys = []; for (let i = 0; i <= 50; i++) ys.push(f(A0 + w * i / 50)); const fin = ys.filter(isFinite);
          if (fin.length) { const lo = Math.min(...fin), hi = Math.max(...fin); plot.setView(A0 - w * 0.3, B0 + w * 0.3, lo - (hi - lo) * 0.2 - 0.1, hi + (hi - lo) * 0.2 + 0.1); }
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.vband(a, b, alpha(P.c3, .25)); p.axes(); p.fn(f, P.c1, 2.5);
            rows.forEach(r => p.dot(r[3], 0, alpha(P.c5, .7), 3.5));
            p.dot(a, f(a), P.c2, 5); p.dot(b, f(b), P.c2, 5);
          });
          if (f(A0) * f(B0) > 0) return;
          let h = '<div class="scroll"><table class="t"><tr><th>Schritt</th><th>a</th><th>b</th><th>m</th><th>f(m)</th></tr>' + rows.slice(-8).map(r => `<tr><td>${r[0]}</td><td>${fmt(r[1], 7)}</td><td>${fmt(r[2], 7)}</td><td>${fmt(r[3], 7)}</td><td class="${r[4] < 0 ? 'bad' : 'good'}">${fmt(r[4], 6)}</td></tr>`).join('') + '</table></div>';
          h += `Die Nullstelle liegt in [${fmt(a, 8)}, ${fmt(b, 8)}] – Intervallbreite ${tex(R`\frac{${fmt(w, 3)}}{2^{${rows.length}}} \approx ${(w / 2 ** rows.length).toExponential(2)}`)}.`;
          $('.out', el).innerHTML = h;
        };
        $$('[data-ex]', el).forEach(btn => btn.addEventListener('click', () => { const [f, a, b] = btn.dataset.ex.split('|'); setV(el, 'f', f); setV(el, 'a', a); setV(el, 'b', b); draw(); }));
        el.addEventListener('input', draw); draw();
      },
    },
    {
      title: 'Zwischenwertsatz: Jeder Wert dazwischen wird getroffen',
      html: `<div class="controls">${txt('f', 'f(x) =', 'x^3 - 3x + 1', 150)} ${sl('a', 'a =', -3, 3, 0.1, -2)} ${sl('b', 'b =', -3, 3, 0.1, 2)}</div><div class="pl"></div><div class="out"></div>
        <p class="hint">Ziehe den orangen Punkt auf der y-Achse (den Wert c).</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 4, height: 380 });
        const c = plot.drag({ x: 0, y: 0.5 }, { constrain: pt => { pt.x = 0; } });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { return; }
          const a = Math.min(V(el, 'a'), V(el, 'b')), b = Math.max(V(el, 'a'), V(el, 'b'));
          const fa = f(a), fb = f(b), between = (c.y - fa) * (c.y - fb) <= 0;
          const xs = []; const N = 3000; let pv = f(a) - c.y;
          for (let i = 1; i <= N; i++) { const x = a + (b - a) * i / N, v = f(x) - c.y; if (pv * v <= 0 && isFinite(v)) xs.push(x); pv = v; }
          plot.onDraw(p => {
            const P = p.P; p.clear();
            p.hband(Math.min(fa, fb), Math.max(fa, fb), alpha(P.c3, .12)); p.vband(a, b, alpha(P.c1, .06)); p.axes();
            p.fn(f, alpha(P.fg, .25), 1.5); p.fn(f, P.c1, 3, { from: a, to: b });
            p.seg(p.xmin, c.y, p.xmax, c.y, P.c5, 2, [6, 4]); p.dot(0, c.y, P.c5, 7);
            xs.forEach(x => { p.dot(x, c.y, P.c3, 6); p.seg(x, 0, x, c.y, P.c3, 1, [3, 3]); });
            p.dot(a, fa, P.c2, 5); p.dot(b, fb, P.c2, 5);
          });
          $('.out', el).innerHTML = `f(a) = ${fmt(fa, 3)}, f(b) = ${fmt(fb, 3)}, c = ${fmt(c.y, 2)}: ` +
            (between ? `<span class="good">c liegt zwischen f(a) und f(b) ⇒ ZWS garantiert ein ξ.</span> Gefunden: ${xs.map(x => 'ξ ≈ ' + fmt(x, 3)).join(', ')}` :
              `<span class="muted">c liegt nicht zwischen f(a) und f(b) – der ZWS sagt nichts (${xs.length ? 'es gibt trotzdem ' + xs.length + ' Lösung(en)' : 'hier gibt es auch keine Lösung'}).</span>`);
        };
        plot.onDragFn = draw; el.addEventListener('input', draw); draw();
      },
    },
    {
      title: 'Extremwertsatz: Wann werden Max und Min angenommen?',
      html: `<div class="controls">${sel('k', 'Funktion:', [['a', 'x² auf [−1, 2]'], ['b', '1/x auf (0, 1]'], ['c', 'x auf (0, 1)'], ['d', 'sin x auf [0, 2π]'], ['e', 'x/(1+x²) auf [−6, 6]'], ['f', 'arctan x auf ℝ']], 'a')}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -2, xmax: 3, ymin: -2, ymax: 5, height: 340 });
        const draw = () => {
          const E = EVT[V(el, 'k')], w = E.b - E.a;
          const xs = Array.from({ length: 2001 }, (_, i) => E.a + w * i / 2000).filter(x => isFinite(E.f(x)));
          const vals = xs.map(E.f).filter(v => Math.abs(v) < 50);
          const lo = Math.min(...vals), hi = Math.max(...vals);
          plot.setView(E.a - w * 0.15, E.b + w * 0.15, Math.min(lo, 0) - 0.4, Math.min(hi, 6) + 0.6);
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            p.fn(E.f, P.c1, 3, { from: E.a + (E.lo ? 0 : 1e-9), to: E.b });
            if (E.f !== EVT.f.f) { const ya = E.f(E.a), yb = E.f(E.b); if (isFinite(ya)) p.dot(E.a, ya, P.c1, 6, !E.lo); if (isFinite(yb)) p.dot(E.b, yb, P.c1, 6, !E.hi); }
            const imax = xs.findIndex(x => E.f(x) === hi), imin = xs.findIndex(x => E.f(x) === lo);
            if (V(el, 'k') === 'a' || V(el, 'k') === 'd' || V(el, 'k') === 'e') { p.dot(xs[imax], hi, P.c3, 7); p.dot(xs[imin], lo, P.c2, 7); p.label('Max', xs[imax], hi, P.c3); p.label('Min', xs[imin], lo, P.c2, { dy: 18 }); }
            if (V(el, 'k') === 'f') { p.seg(p.xmin, Math.PI / 2, p.xmax, Math.PI / 2, P.c2, 1.5, [5, 4]); p.seg(p.xmin, -Math.PI / 2, p.xmax, -Math.PI / 2, P.c2, 1.5, [5, 4]); }
          });
          $('.out', el).innerHTML = tex(E.t) + ': ' + E.note;
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie: $x^5+x-1=0$ hat genau eine reelle Lösung.`, a: R`Existenz: $g(x)=x^5+x-1$ stetig, $g(0)=-1<0$, $g(1)=1>0$ ⇒ ZWS. Eindeutigkeit: $g$ ist streng monoton wachsend (Summe streng wachsender Funktionen), also injektiv.` },
    { q: R`Zeigen Sie: $\cos x=x$ hat eine Lösung in $[0,\frac\pi2]$.`, a: R`$g(x)=\cos x-x$: $g(0)=1>0$, $g(\frac\pi2)=-\frac\pi2<0$, $g$ stetig ⇒ ZWS liefert $\xi$ mit $g(\xi)=0$.` },
    { q: R`Jedes Polynom ungeraden Grades hat eine reelle Nullstelle. Warum?`, a: R`O.B.d.A. Leitkoeffizient $>0$: $p(x)\to+\infty$ für $x\to\infty$ und $p(x)\to-\infty$ für $x\to-\infty$. Also gibt es $a$ mit $p(a)<0$ und $b$ mit $p(b)>0$; ZWS.` },
    { q: R`Nimmt $f(x)=\frac{1}{1+x^2}$ auf $\mathbb R$ ein Maximum und ein Minimum an?`, a: R`Maximum $1$ bei $x=0$: ja. Minimum: $\inf f=0$, wird aber nie angenommen. Kein Widerspruch zum Satz, da $\mathbb R$ nicht kompakt ist.` },
    { q: R`Wie viele Bisektionsschritte braucht man auf $[1,2]$ für eine Genauigkeit von $10^{-6}$?`, a: R`$\frac{1}{2^n}<10^{-6}\iff 2^n>10^6\iff n>6\log_2 10\approx19{,}9$, also $n=20$.` },
  ],
});
