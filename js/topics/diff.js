'use strict';
/* =========================== Differentialrechnung (21–25) =========================== */
const DG = 'Differentialrechnung';
const dnum = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const d2num = (f, x, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const FPRE = {
  'x^2': 'x²', 'x^3 - 3*x': 'x³ − 3x', 'sin(x)': 'sin x', 'exp(x)': 'eˣ', 'ln(x)': 'ln x', 'abs(x)': '|x| (Knick)', 'cbrt(x)': '∛x (senkrechte Tangente)', 'x^2*sin(1/x)': 'x²·sin(1/x)', 'x*abs(x)': 'x·|x|',
};
function zerosOf(g, a, b, N = 4000) {
  const r = []; let px = a, pv = g(a);
  for (let i = 1; i <= N; i++) {
    const x = a + (b - a) * i / N, v = g(x);
    if (isFinite(pv) && isFinite(v) && pv * v <= 0 && Math.abs(pv - v) < 1) {
      let lo = px, hi = x;
      for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      const z = (lo + hi) / 2; if (!r.length || Math.abs(r[r.length - 1] - z) > 1e-6) r.push(z);
    }
    px = x; pv = v;
  }
  return r;
}

topic({
  id: 'differenzierbarkeit', nr: 21, group: DG, title: 'Differenzierbarkeit',
  teaser: 'Differenzenquotient, Tangente, Ableitungsregeln',
  theory: R`
<div class="box def"><b>Ableitung.</b> $f$ heißt in $x_0$ differenzierbar, wenn der Grenzwert
$$f'(x_0)=\lim_{h\to0}\frac{f(x_0+h)-f(x_0)}{h}=\lim_{x\to x_0}\frac{f(x)-f(x_0)}{x-x_0}$$
existiert. Geometrisch: Steigung der Sekanten → Steigung der Tangente $t(x)=f(x_0)+f'(x_0)(x-x_0)$.</div>
<div class="box satz"><b>Äquivalent – lineare Approximation:</b> $f(x_0+h)=f(x_0)+f'(x_0)\,h+r(h)$ mit $\frac{r(h)}{h}\to0$.<br>
<b>Differenzierbar ⇒ stetig.</b> Die Umkehrung ist falsch: $|x|$ ist in 0 stetig, aber nicht differenzierbar (links Steigung $-1$, rechts $+1$).</div>
<h3>Ableitungsregeln</h3>
<div class="cols">
<div class="box">Linearität: $(af+bg)'=af'+bg'$<br>Produktregel: $(fg)'=f'g+fg'$<br>Quotientenregel: $\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}$</div>
<div class="box">Kettenregel: $(g\circ f)'(x)=g'(f(x))\cdot f'(x)$<br>Umkehrfunktion: $(f^{-1})'(y)=\dfrac{1}{f'(f^{-1}(y))}$</div>
</div>
<div class="scroll"><table class="t">
<tr><th>$f$</th><td>$x^n$</td><td>$e^x$</td><td>$\ln x$</td><td>$\sin x$</td><td>$\cos x$</td><td>$\tan x$</td><td>$a^x$</td><td>$\arctan x$</td><td>$\arcsin x$</td><td>$\sqrt x$</td></tr>
<tr><th>$f'$</th><td>$nx^{n-1}$</td><td>$e^x$</td><td>$\frac1x$</td><td>$\cos x$</td><td>$-\sin x$</td><td>$1+\tan^2x$</td><td>$a^x\ln a$</td><td>$\frac1{1+x^2}$</td><td>$\frac1{\sqrt{1-x^2}}$</td><td>$\frac1{2\sqrt x}$</td></tr>
</table></div>
<div class="box tip"><b>Stückweise definierte Funktionen</b> an der Nahtstelle: erst Stetigkeit prüfen, dann den Differenzenquotienten links und rechts getrennt berechnen (nicht einfach die Ableitungsformeln einsetzen!). <br>Trick $f(x)^{g(x)}$: schreibe $e^{g(x)\ln f(x)}$.</div>`,
  widgets: [
    {
      title: 'Von der Sekante zur Tangente',
      html: `<div class="controls">${sel('pre', 'f(x) =', Object.entries(FPRE), 'x^3 - 3*x')} ${txt('f', '', 'x^3 - 3*x', 130)}</div>
        <div class="controls">${sl('x0', 'x₀ =', -3, 3, 0.05, 0.5)} ${sl('h', 'h =', -2, 2, 0.01, 1.2)} <button data-anim>h → 0 animieren</button></div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 4, height: 400 });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { return; }
          const x0 = V(el, 'x0'), h = V(el, 'h') || 1e-9, y0 = f(x0), y1 = f(x0 + h);
          const s = (y1 - y0) / h, dl = (f(x0) - f(x0 - 1e-6)) / 1e-6, dr = (f(x0 + 1e-6) - f(x0)) / 1e-6;
          const diffbar = Math.abs(dl - dr) < 1e-3 * Math.max(1, Math.abs(dl)) && isFinite(dl) && Math.abs(dl) < 1e5;
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes(); p.fn(f, P.c1, 3);
            if (isFinite(s)) p.line(x0, y0, 1, s, P.c2, 2);
            if (diffbar) p.line(x0, y0, 1, dl, P.c3, 2, [6, 4]);
            p.seg(x0, y0, x0 + h, y0, P.muted, 1, [3, 3]); p.seg(x0 + h, y0, x0 + h, y1, P.muted, 1, [3, 3]);
            p.dot(x0, y0, P.fg, 6); p.dot(x0 + h, y1, P.c2, 6);
          });
          $('.out', el).innerHTML = tex(R`\frac{f(x_0+h)-f(x_0)}{h} = \frac{${fmt(y1, 3)} - ${fmt(y0, 3)}}{${fmt(h, 2)}} = ${fmt(s, 4)}`) + ' &nbsp; ' +
            (diffbar ? tex(R`\xrightarrow{h\to0}\; f'(x_0) \approx ${fmt(dl, 4)}`) : `<span class="bad">nicht differenzierbar in x₀: linksseitig ≈ ${fmt(dl, 3)}, rechtsseitig ≈ ${fmt(dr, 3)}</span>`) +
            '<div class="legend"><span><i style="background:var(--c2)"></i>Sekante</span><span><i style="background:var(--c3)"></i>Tangente</span></div>';
        };
        $('[data-id="pre"]', el).addEventListener('change', () => { setV(el, 'f', V(el, 'pre')); if (['abs(x)', 'cbrt(x)', 'x^2*sin(1/x)', 'x*abs(x)'].includes(V(el, 'pre'))) setV(el, 'x0', 0); draw(); });
        $('[data-anim]', el).addEventListener('click', () => {
          let h = V(el, 'h') || 1.5; const sgn = Math.sign(h);
          const iv = setInterval(() => { h *= 0.93; setV(el, 'h', h.toFixed(2)); draw(); if (Math.abs(h) < 0.02 || !el.isConnected) { setV(el, 'h', (0.01 * sgn).toFixed(2)); draw(); clearInterval(iv); } }, 40);
        });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'f und f′ gemeinsam betrachten',
      html: `<div class="controls">${sel('pre', 'f(x) =', Object.entries(FPRE), 'x^3 - 3*x')} ${txt('f', '', 'x^3 - 3*x', 130)}</div><div class="pl"></div>
        <div class="legend"><span><i style="background:var(--c1)"></i>f</span><span><i style="background:var(--c2)"></i>f′ (numerisch)</span></div>
        <p class="hint">Wo f steigt, ist f′ &gt; 0; Hoch-/Tiefpunkte von f ↔ Nullstellen von f′. Bei |x| springt f′, bei x²·sin(1/x) existiert f′(0) = 0, aber f′ ist dort unstetig.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 4, height: 360 });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { return; }
          plot.onDraw(p => { p.clear(); p.axes(); p.fn(f, p.P.c1, 3); p.fn(x => { const d = dnum(f, x, 1e-6); return Math.abs(d) > 1e4 ? NaN : d; }, p.P.c2, 2.2, { samples: 2500 }); });
        };
        $('[data-id="pre"]', el).addEventListener('change', () => { setV(el, 'f', V(el, 'pre')); draw(); });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Ableitungs-Trainer',
      html: `<div class="out tr" style="font-size:17px"></div><div class="btns" style="margin-top:10px"><button class="primary" data-show>Lösung zeigen</button><button data-next>nächste Aufgabe →</button></div>`,
      init(el) {
        const T = [
          [R`x^3\sin x`, R`3x^2\sin x+x^3\cos x`, 'Produktregel'],
          [R`e^{2x}\cos x`, R`e^{2x}(2\cos x-\sin x)`, 'Produkt- und Kettenregel'],
          [R`\ln(x^2+1)`, R`\frac{2x}{x^2+1}`, 'Kettenregel'],
          [R`\sqrt{1+x^2}`, R`\frac{x}{\sqrt{1+x^2}}`, 'Kettenregel'],
          [R`\frac{x^2+1}{x-1}`, R`\frac{2x(x-1)-(x^2+1)}{(x-1)^2}=\frac{x^2-2x-1}{(x-1)^2}`, 'Quotientenregel'],
          [R`\sin(x^2)`, R`2x\cos(x^2)`, 'Kettenregel'],
          [R`x^x\ (x>0)`, R`\left(e^{x\ln x}\right)'=x^x(\ln x+1)`, 'umschreiben mit e und ln'],
          [R`\tan x`, R`\frac{\cos^2x+\sin^2x}{\cos^2x}=\frac1{\cos^2x}=1+\tan^2x`, 'Quotientenregel'],
          [R`\arctan(2x)`, R`\frac{2}{1+4x^2}`, 'Kettenregel'],
          [R`e^{\sin x}`, R`\cos x\,e^{\sin x}`, 'Kettenregel'],
          [R`x\ln x-x`, R`\ln x+1-1=\ln x`, 'Produktregel'],
          [R`\frac1{1+e^{-x}}`, R`\frac{e^{-x}}{(1+e^{-x})^2}`, 'Kettenregel'],
          [R`\cos^3x`, R`-3\cos^2x\sin x`, 'Kettenregel'],
          [R`\ln(\ln x)`, R`\frac{1}{x\ln x}`, 'Kettenregel'],
          [R`\frac{\sin x}{x}`, R`\frac{x\cos x-\sin x}{x^2}`, 'Quotientenregel'],
        ];
        let i = Math.floor(Math.random() * T.length);
        const show = sol => { const [f, d, r] = T[i]; $('.tr', el).innerHTML = tex(`f(x) = ${f}`, true) + (sol ? tex(`f'(x) = ${d}`, true) + `<p class="muted" style="font-size:14px">Werkzeug: ${r}</p>` : '<p class="muted" style="font-size:14px">Rechne auf Papier, dann vergleichen.</p>'); };
        $('[data-show]', el).addEventListener('click', () => show(true));
        $('[data-next]', el).addEventListener('click', () => { i = (i + 1) % T.length; show(false); });
        show(false);
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie mit der Definition: $f(x)=x^2$ hat $f'(x_0)=2x_0$.`, a: R`$\frac{(x_0+h)^2-x_0^2}{h}=\frac{2x_0h+h^2}{h}=2x_0+h\to2x_0$.` },
    { q: R`Ist $f(x)=x|x|$ in 0 differenzierbar?`, a: R`$\frac{f(h)-f(0)}{h}=\frac{h|h|}{h}=|h|\to0$. Ja, $f'(0)=0$.` },
    { q: R`Für welche $a,b$ ist $f(x)=\begin{cases}x^2 & x\le1\\ ax+b & x>1\end{cases}$ differenzierbar?`, a: R`Stetigkeit in 1: $1=a+b$. Gleiche einseitige Ableitungen: $2=a$. Also $a=2$, $b=-1$ (die Tangente an $x^2$ in 1).` },
    { q: R`Berechnen Sie $(\arcsin)'(y)$ mit der Umkehrregel.`, a: R`$(\arcsin)'(y)=\frac1{\sin'(\arcsin y)}=\frac{1}{\cos(\arcsin y)}=\frac1{\sqrt{1-\sin^2(\arcsin y)}}=\frac{1}{\sqrt{1-y^2}}$ für $|y|<1$ (dort ist $\cos>0$).` },
    { q: R`Ist $f(x)=\sqrt[3]{x}$ in 0 differenzierbar?`, a: R`$\frac{h^{1/3}}{h}=h^{-2/3}\to\infty$. Nein – senkrechte Tangente.` },
  ],
});

/* =========================== 22 Erste Anwendungen =========================== */
topic({
  id: 'diff-anwendungen', nr: 22, group: DG, title: 'Erste Anwendungen der Differenzierbarkeit',
  teaser: 'Extrema, Newton-Verfahren, Linearisierung',
  theory: R`
<div class="box satz"><b>Notwendige Bedingung für lokale Extrema.</b> Hat $f:(a,b)\to\mathbb R$ in einem <i>inneren</i> Punkt $x_0$ ein lokales Extremum und ist dort differenzierbar, so gilt $f'(x_0)=0$.</div>
<div class="box warn"><b>Nicht hinreichend:</b> $f(x)=x^3$ hat $f'(0)=0$, aber kein Extremum (Sattelpunkt). Und Extrema können auch am Rand oder an Knickstellen liegen ($|x|$ in 0).</div>
<div class="box tip"><b>Globale Extrema auf $[a,b]$ finden</b> (stetiges $f$, Existenz durch Weierstraß):
<ol><li>Kritische Punkte im Inneren: $f'(x)=0$.</li><li>Punkte, an denen $f$ nicht differenzierbar ist.</li><li>Randpunkte $a$, $b$.</li><li>Alle Kandidaten einsetzen und vergleichen.</li></ol></div>
<h3>Linearisierung und Tangente</h3>
<p>$f(x)\approx f(x_0)+f'(x_0)(x-x_0)$ für $x$ nahe $x_0$. Beispiel: $\sqrt{4{,}1}\approx2+\frac1{4}\cdot0{,}1=2{,}025$.</p>
<h3>Newton-Verfahren</h3>
<div class="box satz">Zur Nullstellensuche: Tangente in $x_n$ mit der $x$-Achse schneiden:
$$x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}.$$
Konvergiert bei gutem Startwert sehr schnell (quadratisch: Anzahl korrekter Stellen verdoppelt sich ungefähr), kann aber bei schlechtem Startwert oder $f'(x_n)\approx0$ versagen.</div>
<h3>Ableitung der Umkehrfunktion</h3>
<p>$(f^{-1})'(y)=\frac1{f'(x)}$ mit $y=f(x)$, falls $f'(x)\ne0$. So erhält man $\ln'(y)=\frac1{e^{\ln y}}=\frac1y$, $\arctan'(y)=\frac1{1+y^2}$, $(\sqrt{y})'=\frac1{2\sqrt y}$.</p>`,
  widgets: [
    {
      title: 'Newton-Verfahren',
      html: `<div class="controls">${txt('f', 'f(x) =', 'x^3 - 2*x - 2', 150)} ${sl('n', 'Schritte', 1, 10, 1, 4)}</div>
        <div class="btns" style="margin-bottom:8px"><button data-ex="x^3 - 2*x - 2|1">x³ − 2x − 2</button><button data-ex="x^2 - 2|3">√2</button><button data-ex="cos(x) - x|2">cos x = x</button><button data-ex="atan(x)|1.5">arctan (divergiert!)</button><button data-ex="x^3 - 2*x + 2|0">Zyklus</button></div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe den Startwert x₀ (orange).</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3, xmax: 3.5, ymin: -4, ymax: 6, height: 400 });
        const s = plot.drag({ x: 1, y: 0 }, { constrain: pt => { pt.y = 0; } });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { return; }
          const n = V(el, 'n'), xs = [s.x];
          for (let i = 0; i < n; i++) { const x = xs[i], d = dnum(f, x); if (!isFinite(d) || Math.abs(d) < 1e-12) break; xs.push(x - f(x) / d); }
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes(); p.fn(f, P.c1, 3);
            for (let i = 0; i < xs.length - 1; i++) {
              const x = xs[i], y = f(x);
              p.seg(x, 0, x, y, P.muted, 1, [3, 3]); p.seg(x, y, xs[i + 1], 0, P.c2, 1.8); p.dot(x, y, P.c2, 4); p.dot(xs[i + 1], 0, P.c4, 4);
              p.label('x' + '₀₁₂₃₄₅₆₇₈₉'[i], x, 0, P.muted, { dx: 0, dy: 14, align: 'center', base: 'top' });
            }
            p.dot(s.x, 0, P.c5, 7);
          });
          $('.out', el).innerHTML = '<div class="scroll"><table class="t"><tr><th>n</th><th>xₙ</th><th>f(xₙ)</th></tr>' + xs.map((x, i) => `<tr><td>${i}</td><td>${fmt(x, 12)}</td><td>${Math.abs(f(x)) < 1e-15 ? '0' : f(x).toExponential(2)}</td></tr>`).join('') + '</table></div>';
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { const [f, x] = b.dataset.ex.split('|'); setV(el, 'f', f); s.x = +x; draw(); }));
        plot.onDragFn = draw; el.addEventListener('input', draw); draw();
      },
    },
    {
      title: 'Globale Extrema auf [a, b] – Kandidaten prüfen',
      html: `<div class="controls">${txt('f', 'f(x) =', 'x^3 - 3*x', 150)} ${txt('a', 'a =', '-2', 50)} ${txt('b', 'b =', '3', 50)}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3, xmax: 3, ymin: -3, ymax: 3, height: 360 });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { return; }
          const a = parseFloat(V(el, 'a')), b = parseFloat(V(el, 'b'));
          if (!(a < b)) return;
          const crit = zerosOf(x => dnum(f, x), a, b).filter(x => x > a + 1e-6 && x < b - 1e-6);
          const cands = [{ x: a, k: 'Rand' }, ...crit.map(x => ({ x, k: "f′ = 0" })), { x: b, k: 'Rand' }].map(c => ({ ...c, y: f(c.x) }));
          const ymax = Math.max(...cands.map(c => c.y)), ymin = Math.min(...cands.map(c => c.y));
          const w = b - a; plot.setView(a - w * 0.1, b + w * 0.1, ymin - (ymax - ymin) * 0.15 - 0.2, ymax + (ymax - ymin) * 0.15 + 0.2);
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.vband(a, b, alpha(P.c1, .05)); p.axes(); p.fn(f, alpha(P.fg, .25), 1.5); p.fn(f, P.c1, 3, { from: a, to: b });
            cands.forEach(c => p.dot(c.x, c.y, Math.abs(c.y - ymax) < 1e-9 ? P.c3 : Math.abs(c.y - ymin) < 1e-9 ? P.c2 : P.muted, 6));
          });
          $('.out', el).innerHTML = '<div class="scroll"><table class="t"><tr><th>Kandidat</th><th>x</th><th>f(x)</th><th></th></tr>' + cands.map(c => `<tr><td>${c.k}</td><td>${fmt(c.x, 4)}</td><td>${fmt(c.y, 4)}</td><td>${Math.abs(c.y - ymax) < 1e-9 ? '<span class="good">globales Max</span>' : Math.abs(c.y - ymin) < 1e-9 ? '<span class="bad">globales Min</span>' : ''}</td></tr>`).join('') + '</table></div>';
        };
        el.addEventListener('input', draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Bestimmen Sie globales Maximum und Minimum von $f(x)=x^3-3x$ auf $[-2,3]$.`, a: R`$f'(x)=3x^2-3=0\Rightarrow x=\pm1$. Werte: $f(-2)=-2$, $f(-1)=2$, $f(1)=-2$, $f(3)=18$. Max $18$ bei $x=3$ (Rand!), Min $-2$ bei $x=-2$ und $x=1$.` },
    { q: R`Führen Sie zwei Newton-Schritte für $f(x)=x^2-2$ mit $x_0=1$ durch.`, a: R`$x_{n+1}=x_n-\frac{x_n^2-2}{2x_n}=\frac{x_n}2+\frac1{x_n}$. $x_1=1{,}5$, $x_2=\frac{17}{12}\approx1{,}41667$ ($\sqrt2\approx1{,}41421$).` },
    { q: R`Bestimmen Sie die Tangente an $f(x)=\ln x$ in $x_0=e$.`, a: R`$f(e)=1$, $f'(e)=\frac1e$: $t(x)=1+\frac1e(x-e)=\frac xe$. (Geht durch den Ursprung!)` },
    { q: R`Ein Rechteck mit Umfang 20 soll maximalen Flächeninhalt haben. Welche Maße?`, a: R`Seiten $x$ und $10-x$, $A(x)=x(10-x)$, $A'(x)=10-2x=0\Rightarrow x=5$. Randwerte $A(0)=A(10)=0$. Also Quadrat $5\times5$, $A=25$.` },
  ],
});

/* =========================== 23 Mittelwertsatz =========================== */
const LHO = {
  a: { f: x => Math.sin(x) / x, x0: 0, L: 1, t: R`\lim_{x\to0}\frac{\sin x}{x}`, s: R`\overset{0/0}{=}\lim_{x\to0}\frac{\cos x}{1}=1` },
  b: { f: x => (Math.exp(x) - 1 - x) / (x * x), x0: 0, L: 0.5, t: R`\lim_{x\to0}\frac{e^x-1-x}{x^2}`, s: R`\overset{0/0}{=}\lim\frac{e^x-1}{2x}\overset{0/0}{=}\lim\frac{e^x}{2}=\frac12` },
  c: { f: x => (1 - Math.cos(x)) / (x * x), x0: 0, L: 0.5, t: R`\lim_{x\to0}\frac{1-\cos x}{x^2}`, s: R`\overset{0/0}{=}\lim\frac{\sin x}{2x}\overset{0/0}{=}\lim\frac{\cos x}{2}=\frac12` },
  d: { f: x => (x - Math.sin(x)) / x ** 3, x0: 0, L: 1 / 6, t: R`\lim_{x\to0}\frac{x-\sin x}{x^3}`, s: R`\overset{0/0}{=}\lim\frac{1-\cos x}{3x^2}\overset{0/0}{=}\lim\frac{\sin x}{6x}=\frac16` },
  e: { f: x => x * Math.log(x), x0: 0, L: 0, t: R`\lim_{x\searrow0}x\ln x`, s: R`=\lim\frac{\ln x}{1/x}\overset{\infty/\infty}{=}\lim\frac{1/x}{-1/x^2}=\lim(-x)=0` },
  f: { f: x => Math.log(x) / x, x0: Infinity, L: 0, t: R`\lim_{x\to\infty}\frac{\ln x}{x}`, s: R`\overset{\infty/\infty}{=}\lim\frac{1/x}{1}=0` },
};
topic({
  id: 'mittelwertsatz', nr: 23, group: DG, title: 'Mittelwertsatz und Anwendungen',
  teaser: 'Rolle, MWS, Monotonie, Schrankensatz, l’Hospital',
  theory: R`
<div class="box satz"><b>Satz von Rolle.</b> $f:[a,b]\to\mathbb R$ stetig, auf $(a,b)$ differenzierbar, $f(a)=f(b)$ ⇒ es gibt $\xi\in(a,b)$ mit $f'(\xi)=0$.</div>
<div class="box satz"><b>Mittelwertsatz (MWS).</b> $f:[a,b]\to\mathbb R$ stetig, auf $(a,b)$ differenzierbar ⇒ es gibt $\xi\in(a,b)$ mit
$$f'(\xi)=\frac{f(b)-f(a)}{b-a}.$$
Irgendwo ist die Tangente parallel zur Sekante.</div>
<h3>Folgerungen</h3>
<ul>
<li>$f'=0$ auf einem Intervall ⇒ $f$ konstant. &nbsp; $f'=g'$ ⇒ $f=g+c$.</li>
<li><b>Monotoniekriterium:</b> $f'\ge0$ ⇒ monoton wachsend; $f'>0$ ⇒ streng monoton wachsend. (Umkehrung der zweiten Aussage falsch: $x^3$.)</li>
<li><b>Schrankensatz:</b> $|f'|\le L$ ⇒ $|f(x)-f(y)|\le L|x-y|$. Damit beweist man Ungleichungen wie $|\sin x-\sin y|\le|x-y|$.</li>
<li><b>Hinreichend für Extremum:</b> $f'(x_0)=0$ und $f'$ wechselt das Vorzeichen (oder $f''(x_0)\ne0$: $f''>0$ Min, $f''<0$ Max).</li>
<li><b>Konvexität:</b> $f''\ge0$ ⇒ konvex (Graph unterhalb jeder Sekante, oberhalb jeder Tangente). Wendepunkt: $f''$ wechselt das Vorzeichen.</li>
</ul>
<div class="box satz"><b>Regel von l'Hospital.</b> Gilt $\lim f=\lim g=0$ (oder $=\pm\infty$) für $x\to x_0$ (auch $x_0=\pm\infty$) und existiert $\lim\frac{f'(x)}{g'(x)}$, so ist
$$\lim_{x\to x_0}\frac{f(x)}{g(x)}=\lim_{x\to x_0}\frac{f'(x)}{g'(x)}.$$
Andere Formen umformen: $0\cdot\infty$ → $\frac{0}{1/\infty}$; $\infty-\infty$ → gleichnamig machen; $1^\infty,\,0^0,\,\infty^0$ → $e^{\ln(\dots)}$.</div>
<div class="box warn">Vor jeder Anwendung prüfen, ob wirklich „$\frac00$“ oder „$\frac\infty\infty$“ vorliegt! Zähler und Nenner <b>getrennt</b> ableiten – nicht die Quotientenregel.</div>`,
  widgets: [
    {
      title: 'Mittelwertsatz: Die Tangente parallel zur Sekante',
      html: `<div class="controls">${sel('f', 'f(x) =', [['x^3 - 3*x', 'x³ − 3x'], ['sin(x) + 0.3*x', 'sin x + 0,3x'], ['exp(x/2)', 'e^(x/2)'], ['sqrt(x+3)', '√(x+3)'], ['abs(x)', '|x| (nicht diffbar!)']], 'x^3 - 3*x')}</div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe a und b (rote Punkte auf der x-Achse).</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3.2, xmax: 3.2, ymin: -4, ymax: 4, height: 400 });
        const A = plot.drag({ x: -1.8, y: 0 }, { constrain: p => { p.y = 0; } }), B = plot.drag({ x: 2, y: 0 }, { constrain: p => { p.y = 0; } });
        const draw = () => plot.onDraw(p => {
          const P = p.P, f = compile(V(el, 'f'));
          const a = Math.min(A.x, B.x), b = Math.max(A.x, B.x), fa = f(a), fb = f(b), s = (fb - fa) / (b - a);
          const xis = zerosOf(x => dnum(f, x) - s, a + 1e-4, b - 1e-4, 2000);
          p.clear(); p.vband(a, b, alpha(P.c1, .05)); p.axes(); p.fn(f, P.c1, 3);
          p.line(a, fa, 1, s, P.c2, 1.6); p.seg(a, fa, b, fb, P.c2, 3);
          xis.forEach(x => { p.line(x, f(x), 1, s, P.c3, 1.8, [6, 4]); p.dot(x, f(x), P.c3, 6); p.label('ξ', x, f(x), P.c3); });
          p.dot(a, fa, P.c2, 5); p.dot(b, fb, P.c2, 5); p.dot(A.x, 0, P.c2, 6); p.dot(B.x, 0, P.c2, 6);
          $('.out', el).innerHTML = tex(R`\frac{f(b)-f(a)}{b-a} = \frac{${fmt(fb, 3)} - (${fmt(fa, 3)})}{${fmt(b, 2)} - (${fmt(a, 2)})} = ${fmt(s, 4)}`) + ' &nbsp; ' +
            (xis.length ? 'Stellen mit ' + tex(R`f'(\xi)=${fmt(s, 3)}`) + ': ' + xis.map(x => 'ξ ≈ ' + fmt(x, 4)).join(', ') : '<span class="bad">Kein ξ gefunden – die Voraussetzung „differenzierbar auf (a, b)“ ist verletzt.</span>');
        });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Monotonie und Krümmung aus f′ und f″ ablesen',
      html: `<div class="controls">${txt('f', 'f(x) =', 'x^4 - 4*x^2 + x', 170)} ${sel('m', 'färben nach:', [['1', "Vorzeichen von f′ (Monotonie)"], ['2', "Vorzeichen von f″ (Krümmung)"]], '1')}</div><div class="pl"></div>
        <div class="legend lg"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -3, xmax: 3, ymin: -6, ymax: 6, height: 360 });
        const draw = () => {
          let f; try { f = compile(V(el, 'f')); } catch (e) { return; }
          const m = V(el, 'm');
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            const g = m === '1' ? x => dnum(f, x) : x => d2num(f, x);
            const zs = zerosOf(g, p.xmin, p.xmax, 1500);
            const pts = [p.xmin, ...zs, p.xmax];
            for (let i = 0; i < pts.length - 1; i++) { const mid = (pts[i] + pts[i + 1]) / 2; p.fn(f, g(mid) > 0 ? P.c3 : P.c2, 3.5, { from: pts[i], to: pts[i + 1] }); }
            zs.forEach(z => p.dot(z, f(z), P.fg, 5));
          });
          $('.lg', el).innerHTML = m === '1' ? `<span><i style="background:var(--c3)"></i>f′ &gt; 0: wachsend</span><span><i style="background:var(--c2)"></i>f′ &lt; 0: fallend</span><span>● Extremstellen / Stellen mit f′ = 0</span>`
            : `<span><i style="background:var(--c3)"></i>f″ &gt; 0: konvex (Linkskurve)</span><span><i style="background:var(--c2)"></i>f″ &lt; 0: konkav (Rechtskurve)</span><span>● Wendepunkte</span>`;
        };
        onChange(el, draw); draw();
      },
    },
    {
      title: "Regel von l'Hospital",
      html: `<div class="controls">${sel('k', 'Grenzwert:', [['a', 'sin x / x'], ['b', '(eˣ − 1 − x) / x²'], ['c', '(1 − cos x) / x²'], ['d', '(x − sin x) / x³'], ['e', 'x ln x für x ↘ 0'], ['f', 'ln x / x für x → ∞']], 'a')}</div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const L = LHO[V(el, 'k')];
          let h = tex(L.t + L.s, true) + '<div class="scroll"><table class="t"><tr><th>x</th><th>f(x)/g(x)</th></tr>';
          const xs = L.x0 === Infinity ? [10, 100, 1e3, 1e4, 1e6] : [0.5, 0.1, 0.01, 0.001].map(t => L.x0 + t);
          xs.forEach(x => { h += `<tr><td>${x >= 1000 ? x.toExponential(0) : x}</td><td>${fmt(L.f(x), 6)}</td></tr>`; });
          h += `</table></div><p class="muted">Numerisch nähert sich der Quotient dem Wert ${fmt(L.L, 4)}.</p>`;
          $('.out', el).innerHTML = h;
        };
        onChange(el, go); go();
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie: $|\sin x-\sin y|\le|x-y|$ für alle $x,y$.`, a: R`MWS: $\sin x-\sin y=\cos(\xi)(x-y)$ für ein $\xi$ zwischen $x$ und $y$. Da $|\cos\xi|\le1$, folgt die Behauptung.` },
    { q: R`Zeigen Sie: $e^x\ge1+x$ für alle $x\in\mathbb R$.`, a: R`$g(x)=e^x-1-x$, $g'(x)=e^x-1$: $<0$ für $x<0$, $>0$ für $x>0$. Also ist $g$ auf $(-\infty,0]$ fallend und auf $[0,\infty)$ wachsend, globales Minimum $g(0)=0$. ⇒ $g\ge0$.` },
    { q: R`Berechnen Sie $\lim_{x\to0}\frac{e^x-e^{-x}}{\sin x}$ und $\lim_{x\searrow0}x^x$.`, a: R`Erstes: $\frac00$, l'Hospital: $\frac{e^x+e^{-x}}{\cos x}\to2$. Zweites: $x^x=e^{x\ln x}$, und $x\ln x\to0$ (siehe Widget), also $x^x\to e^0=1$.` },
    { q: R`Zeigen Sie: $f(x)=x^3+x$ ist streng monoton wachsend.`, a: R`$f'(x)=3x^2+1>0$ für alle $x$ ⇒ nach MWS streng monoton wachsend.` },
    { q: R`Zeigen Sie mit dem MWS: $\frac{x}{1+x}\le\ln(1+x)\le x$ für $x>0$.`, a: R`MWS für $\ln$ auf $[1,1+x]$: $\ln(1+x)-\ln 1=\frac1\xi\cdot x$ mit $1<\xi<1+x$. Da $\frac1{1+x}<\frac1\xi<1$, folgt $\frac x{1+x}\le\ln(1+x)\le x$.` },
  ],
});

/* =========================== 24 Taylor-Approximation =========================== */
function facN(n) { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }
function facB(n) { let r = 1n; for (let k = 2n; k <= BigInt(n); k++) r *= k; return r; }
const TAY = {
  exp: { f: Math.exp, t: 'e^x', d: (k, x) => Math.exp(x), d0: k => F1() },
  sin: { f: Math.sin, t: R`\sin x`, d: (k, x) => Math.sin(x + k * Math.PI / 2), d0: k => new Fr([0, 1, 0, -1][k % 4]) },
  cos: { f: Math.cos, t: R`\cos x`, d: (k, x) => Math.cos(x + k * Math.PI / 2), d0: k => new Fr([1, 0, -1, 0][k % 4]) },
  ln: { f: x => Math.log(1 + x), t: R`\ln(1+x)`, d: (k, x) => (k === 0 ? Math.log(1 + x) : (-1) ** (k - 1) * facN(k - 1) / (1 + x) ** k), d0: k => (k === 0 ? F0() : new Fr((k % 2 ? 1n : -1n) * facB(k - 1))), dom: [-1, Infinity] },
  geo: { f: x => 1 / (1 - x), t: R`\frac1{1-x}`, d: (k, x) => facN(k) / (1 - x) ** (k + 1), d0: k => new Fr(facB(k)) },
  sqrt: { f: x => Math.sqrt(1 + x), t: R`\sqrt{1+x}`, d: (k, x) => { let c = 1; for (let j = 0; j < k; j++) c *= 0.5 - j; return c * (1 + x) ** (0.5 - k); }, d0: k => { let c = F1(); for (let j = 0; j < k; j++) c = c.mul(new Fr(1 - 2 * j, 2)); return c; }, dom: [-1, Infinity] },
};
function taylorCoeffs(F, n, x0) {
  if (x0 === 0) return Array.from({ length: n + 1 }, (_, k) => F.d0(k).div(new Fr(facB(k))));
  return Array.from({ length: n + 1 }, (_, k) => F.d(k, x0) / facN(k));
}
topic({
  id: 'taylor', nr: 24, group: DG, title: 'Taylor-Approximation',
  teaser: 'Taylorpolynom, Restglied, Standardentwicklungen',
  theory: R`
<div class="box def"><b>Taylorpolynom</b> $n$-ten Grades von $f$ (n-mal differenzierbar) im Entwicklungspunkt $x_0$:
$$T_n(x)=\sum_{k=0}^{n}\frac{f^{(k)}(x_0)}{k!}(x-x_0)^k = f(x_0)+f'(x_0)(x-x_0)+\frac{f''(x_0)}2(x-x_0)^2+\dots$$
$T_n$ ist das einzige Polynom vom Grad $\le n$, dessen Ableitungen bis zur Ordnung $n$ in $x_0$ mit denen von $f$ übereinstimmen. $T_1$ = Tangente.</div>
<div class="box satz"><b>Satz von Taylor mit Lagrange-Restglied.</b> Ist $f$ $(n+1)$-mal differenzierbar, so gibt es $\xi$ zwischen $x_0$ und $x$ mit
$$f(x)=T_n(x)+R_n(x),\qquad R_n(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-x_0)^{n+1}.$$
Daraus: $|R_n(x)|\le\dfrac{M}{(n+1)!}|x-x_0|^{n+1}$, wenn $|f^{(n+1)}|\le M$ zwischen $x_0$ und $x$. Kurz: $f(x)=T_n(x)+o\big((x-x_0)^n\big)$.</div>
<h3>Standard-Entwicklungen um $x_0=0$</h3>
<div class="scroll"><table class="t">
<tr><td>$e^x$</td><td>$1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\dots=\sum\frac{x^k}{k!}$</td></tr>
<tr><td>$\sin x$</td><td>$x-\frac{x^3}{3!}+\frac{x^5}{5!}-\dots$ (nur ungerade Potenzen)</td></tr>
<tr><td>$\cos x$</td><td>$1-\frac{x^2}{2!}+\frac{x^4}{4!}-\dots$ (nur gerade Potenzen)</td></tr>
<tr><td>$\ln(1+x)$</td><td>$x-\frac{x^2}2+\frac{x^3}3-\dots$</td></tr>
<tr><td>$\frac1{1-x}$</td><td>$1+x+x^2+x^3+\dots$</td></tr>
<tr><td>$(1+x)^\alpha$</td><td>$1+\alpha x+\binom\alpha2x^2+\dots$, z.B. $\sqrt{1+x}=1+\frac x2-\frac{x^2}8+\dots$</td></tr>
</table></div>
<div class="box tip"><b>Trick:</b> Entwicklungen lassen sich einsetzen und multiplizieren: $e^{x^2}=1+x^2+\frac{x^4}2+\dots$, &nbsp; $x\sin x=x^2-\frac{x^4}6+\dots$ – viel schneller als Ableiten!</div>`,
  widgets: [
    {
      title: 'Taylorpolynome schmiegen sich an',
      html: `<div class="controls">${sel('f', 'f(x) =', [['exp', 'eˣ'], ['sin', 'sin x'], ['cos', 'cos x'], ['ln', 'ln(1+x)'], ['geo', '1/(1−x)'], ['sqrt', '√(1+x)']], 'sin')}
        ${sl('n', 'Grad n =', 0, 15, 1, 3)} ${sl('x0', 'x₀ =', -2, 2, 0.25, 0)} <button data-anim>n hochzählen ▶</button></div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -6.5, xmax: 6.5, ymin: -3, ymax: 3, height: 400 });
        const draw = () => {
          const F = TAY[V(el, 'f')], n = V(el, 'n');
          let x0 = V(el, 'x0');
          if (F.dom && x0 <= F.dom[0] + 0.1) x0 = F.dom[0] + 0.25;
          if (V(el, 'f') === 'geo' && Math.abs(x0 - 1) < 0.2) x0 = 0.5;
          const c = taylorCoeffs(F, n, x0), cn = c.map(x => (x instanceof Fr ? x.num() : x));
          const T = x => polyEval(cn, x - x0);
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            p.fn(F.f, P.c1, 3.5); p.fn(T, P.c2, 2.5); p.dot(x0, F.f(x0), P.fg, 6);
          });
          const v = x0 === 0 ? 'x' : R`(x ${x0 < 0 ? '+' : '-'} ${fmt(Math.abs(x0), 2)})`;
          $('.out', el).innerHTML = tex(R`T_{${n}}(x) = ${polyTex(c, v)}`, true) + '<div class="legend"><span><i style="background:var(--c1)"></i>' + tex('f(x) = ' + F.t) + '</span><span><i style="background:var(--c2)"></i>Taylorpolynom</span></div>' +
            (V(el, 'f') === 'ln' || V(el, 'f') === 'geo' ? '<p class="hint">Bei ln(1+x) und 1/(1−x) wird die Näherung für |x − x₀| größer als der Abstand zur Singularität nie gut – egal wie groß n ist (Konvergenzradius).</p>' : '');
        };
        $('[data-anim]', el).addEventListener('click', () => { let n = 0; setV(el, 'n', 0); draw(); const iv = setInterval(() => { n++; setV(el, 'n', n); draw(); if (n >= 15 || !el.isConnected) clearInterval(iv); }, 450); });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Wie groß ist der Fehler? |f(x) − Tₙ(x)|',
      html: `<div class="controls">${sel('f', 'f(x) =', [['exp', 'eˣ'], ['sin', 'sin x'], ['cos', 'cos x'], ['ln', 'ln(1+x)']], 'exp')} ${sl('x', 'an der Stelle x =', -0.9, 3, 0.05, 1)}</div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const F = TAY[V(el, 'f')], x = V(el, 'x');
          let h = '<div class="scroll"><table class="t"><tr><th>n</th><th>Tₙ(x)</th><th>wahrer Fehler</th><th>Lagrange-Schranke</th></tr>';
          for (let n = 0; n <= 10; n++) {
            const cn = taylorCoeffs(F, n, 0).map(q => q.num()), T = polyEval(cn, x), err = Math.abs(F.f(x) - T);
            let M;
            if (V(el, 'f') === 'exp') M = x > 0 ? 3 ** x : 1;
            else if (V(el, 'f') === 'ln') M = x >= 0 ? facN(n) : facN(n) / (1 + x) ** (n + 1);
            else M = 1;
            const bound = M * Math.abs(x) ** (n + 1) / facN(n + 1);
            h += `<tr><td>${n}</td><td>${fmt(T, 8)}</td><td>${err.toExponential(2)}</td><td>${bound.toExponential(2)}</td></tr>`;
          }
          h += `</table></div><p>Exakter Wert: f(${fmt(x, 2)}) = ${fmt(F.f(x), 10)}</p><p class="hint">Schranke: |Rₙ(x)| ≤ M·|x|ⁿ⁺¹/(n+1)! mit M ≥ |f⁽ⁿ⁺¹⁾(ξ)|. Für eˣ mit x &gt; 0 nutzt man e^ξ ≤ e^x &lt; 3^x; für sin, cos ist M = 1. Die Schranke liegt immer über dem wahren Fehler.</p>`;
          $('.out', el).innerHTML = h;
        };
        onChange(el, go); go();
      },
    },
  ],
  exercises: [
    { q: R`Bestimmen Sie $T_3$ von $f(x)=e^x\sin x$ in $x_0=0$.`, a: R`Produkt der Entwicklungen: $(1+x+\frac{x^2}2+\dots)(x-\frac{x^3}6+\dots)=x+x^2+\frac{x^3}{2}-\frac{x^3}6+\dots$, also $T_3(x)=x+x^2+\frac{x^3}3$.` },
    { q: R`Bestimmen Sie $T_2$ von $f(x)=\sqrt x$ in $x_0=4$ und schätzen Sie $\sqrt{4{,}1}$.`, a: R`$f(4)=2$, $f'(4)=\frac14$, $f''(4)=-\frac14\cdot4^{-3/2}=-\frac1{32}$. $T_2(x)=2+\frac{x-4}4-\frac{(x-4)^2}{64}$. $\sqrt{4{,}1}\approx2+0{,}025-0{,}00015625=2{,}02484$.` },
    { q: R`Bestimmen Sie $T_4$ von $\cos(x^2)$ und $\ln(1+x^2)$ in 0.`, a: R`$\cos(x^2)=1-\frac{x^4}{2}+\dots$, also $T_4=1-\frac{x^4}2$. $\ln(1+x^2)=x^2-\frac{x^4}2+\dots$, also $T_4=x^2-\frac{x^4}2$.` },
    { q: R`Wie lautet das Lagrange-Restglied von $T_2$ für $\sin$ in 0, und wie genau ist $\sin(0{,}1)\approx0{,}1$?`, a: R`$T_2(x)=x$ (der $x^2$-Koeffizient ist 0). $R_2(x)=\frac{-\cos\xi}{3!}x^3$, also $|R_2(0{,}1)|\le\frac{0{,}001}{6}<1{,}7\cdot10^{-4}$.` },
  ],
});

/* =========================== 25 Anwendungen der Taylor-Approximation =========================== */
const TLIM = {
  a: { f: x => (Math.sin(x) - x) / x ** 3, L: -1 / 6, t: R`\lim_{x\to0}\frac{\sin x-x}{x^3}`, s: R`=\lim\frac{\left(x-\frac{x^3}6+O(x^5)\right)-x}{x^3}=\lim\left(-\frac16+O(x^2)\right)=-\frac16` },
  b: { f: x => (Math.exp(x) - 1 - x) / (x * x), L: 0.5, t: R`\lim_{x\to0}\frac{e^x-1-x}{x^2}`, s: R`=\lim\frac{\frac{x^2}2+O(x^3)}{x^2}=\frac12` },
  c: { f: x => (Math.log(1 + x) - x) / (x * x), L: -0.5, t: R`\lim_{x\to0}\frac{\ln(1+x)-x}{x^2}`, s: R`=\lim\frac{-\frac{x^2}2+O(x^3)}{x^2}=-\frac12` },
  d: { f: x => (Math.exp(x * x) - Math.cos(x)) / (x * x), L: 1.5, t: R`\lim_{x\to0}\frac{e^{x^2}-\cos x}{x^2}`, s: R`=\lim\frac{(1+x^2)-(1-\frac{x^2}2)+O(x^4)}{x^2}=\frac32` },
  e: { f: x => (1 / x - 1 / Math.sin(x)), L: 0, t: R`\lim_{x\to0}\left(\frac1x-\frac1{\sin x}\right)`, s: R`=\lim\frac{\sin x-x}{x\sin x}=\lim\frac{-\frac{x^3}6+\dots}{x^2+\dots}=0` },
  f: { f: x => (x - Math.sin(x)) / (x * (1 - Math.cos(x))), L: 1 / 3, t: R`\lim_{x\to0}\frac{x-\sin x}{x(1-\cos x)}`, s: R`=\lim\frac{\frac{x^3}6+O(x^5)}{x\left(\frac{x^2}2+O(x^4)\right)}=\frac{1/6}{1/2}=\frac13` },
};
const EXT = {
  p2: { f: x => x * x, t: 'x^2', k: 2, s: 2, note: 'f″(0) = 2 > 0, Ordnung 2 (gerade) ⇒ lokales Minimum' },
  p3: { f: x => x ** 3, t: 'x^3', k: 3, s: 6, note: 'f‴(0) = 6 ≠ 0, Ordnung 3 (ungerade) ⇒ kein Extremum (Sattelpunkt)' },
  p4: { f: x => -(x ** 4), t: '-x^4', k: 4, s: -24, note: 'f⁽⁴⁾(0) = −24 < 0, Ordnung 4 (gerade) ⇒ lokales Maximum – obwohl f″(0) = 0!' },
  cs: { f: x => Math.cos(x) - 1 + x * x / 2, t: R`\cos x-1+\tfrac{x^2}2`, k: 4, s: 1, note: 'Taylor: = x⁴/24 + … ⇒ f⁽⁴⁾(0) = 1 > 0 ⇒ lokales Minimum' },
  sn: { f: x => Math.sin(x) - x, t: R`\sin x - x`, k: 3, s: -1, note: 'Taylor: = −x³/6 + … ⇒ Ordnung 3 ⇒ kein Extremum' },
  ex: { f: x => Math.exp(x) - 1 - x - x * x / 2, t: R`e^x-1-x-\tfrac{x^2}2`, k: 3, s: 1, note: 'Taylor: = x³/6 + … ⇒ kein Extremum' },
};
topic({
  id: 'taylor-anwendungen', nr: 25, group: DG, title: 'Anwendungen der Taylor-Approximation',
  teaser: 'Näherungswerte, Grenzwerte, Extremwerte höherer Ordnung',
  theory: R`
<h3>1. Näherungswerte mit Fehlerabschätzung</h3>
<p>Ziel z.B. „$e$ auf $10^{-4}$ genau“: Wähle $n$ so, dass die Restglied-Schranke $\frac{M}{(n+1)!}|x-x_0|^{n+1}<10^{-4}$. Für $e=e^1$ mit $M=3$: $\frac{3}{(n+1)!}<10^{-4}$ ⇒ $n=7$.</p>
<h3>2. Grenzwerte berechnen</h3>
<div class="box tip">Zähler und Nenner bis zur ersten nicht verschwindenden Ordnung entwickeln, dann kürzen. Oft schneller und sicherer als mehrfach l'Hospital.</div>
<h3>3. Extremstellen mit höheren Ableitungen</h3>
<div class="box satz">Sei $f'(x_0)=f''(x_0)=\dots=f^{(n-1)}(x_0)=0$ und $f^{(n)}(x_0)\ne0$.
<ul><li>$n$ <b>gerade</b>: lokales Extremum – Minimum bei $f^{(n)}(x_0)>0$, Maximum bei $f^{(n)}(x_0)<0$.</li>
<li>$n$ <b>ungerade</b>: kein Extremum (Sattel-/Terrassenpunkt).</li></ul>
Grund: Nahe $x_0$ verhält sich $f(x)-f(x_0)$ wie $\frac{f^{(n)}(x_0)}{n!}(x-x_0)^n$.</div>
<h3>4. Weitere Anwendungen</h3>
<ul><li><b>Ungleichungen:</b> Aus dem Vorzeichen des Restglieds, z.B. $\cos x\ge1-\frac{x^2}2$ für $|x|\le\frac\pi2$, da dort $R_3(x)=\frac{\cos\xi}{24}x^4\ge0$.</li>
<li><b>Taylorreihe:</b> Für $e^x,\sin,\cos$ gilt $R_n(x)\to0$ für alle $x$, also $f(x)=\sum_{k=0}^\infty\frac{f^{(k)}(0)}{k!}x^k$.</li></ul>`,
  widgets: [
    {
      title: 'Näherungsrechner: Welches n reicht?',
      html: `<div class="controls">${sel('f', 'f =', [['exp', 'eˣ'], ['sin', 'sin x'], ['cos', 'cos x'], ['ln', 'ln(1+x)']], 'exp')} ${txt('x', 'x =', '1', 60)} ${sel('tol', 'Genauigkeit', [[2, '10⁻²'], [4, '10⁻⁴'], [6, '10⁻⁶'], [8, '10⁻⁸'], [10, '10⁻¹⁰']], 4)}</div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const key = V(el, 'f'), F = TAY[key], x = parseFloat(V(el, 'x')), tol = 10 ** -V(el, 'tol');
          if (!isFinite(x) || (key === 'ln' && (x <= -1 || x > 1))) { $('.out', el).innerHTML = '<span class="bad">Für ln(1+x) bitte −1 &lt; x ≤ 1.</span>'; return; }
          let n = 0, bound, M, Mt;
          for (; n < 60; n++) {
            if (key === 'exp') { M = x > 0 ? 3 ** x : 1; Mt = x > 0 ? R`3^{${fmt(x, 3)}}` : '1'; }
            else if (key === 'ln') { M = x >= 0 ? facN(n) : facN(n) / (1 + x) ** (n + 1); Mt = x >= 0 ? `${n}!` : R`\frac{${n}!}{(1+x)^{${n + 1}}}`; }
            else { M = 1; Mt = '1'; }
            bound = M * Math.abs(x) ** (n + 1) / facN(n + 1);
            if (bound < tol) break;
          }
          const T = polyEval(taylorCoeffs(F, n, 0).map(q => q.num()), x);
          $('.out', el).innerHTML = tex(R`|R_{${n}}(${fmt(x, 3)})| \le \frac{${Mt}}{(${n}+1)!}\,|${fmt(x, 3)}|^{${n + 1}} \approx ${bound.toExponential(2)} < 10^{-${V(el, 'tol')}}`, true) +
            `<p>⇒ <b>n = ${n}</b> genügt: T<sub>${n}</sub>(${fmt(x, 3)}) = <b>${T.toFixed(Math.min(12, +V(el, 'tol') + 2))}</b>, exakt: ${F.f(x).toFixed(Math.min(12, +V(el, 'tol') + 2))}, wahrer Fehler ${Math.abs(F.f(x) - T).toExponential(2)}.</p>`;
        };
        el.addEventListener('input', go); el.addEventListener('change', go); go();
      },
    },
    {
      title: 'Extremum oder Sattel? Die erste nicht verschwindende Ableitung entscheidet',
      html: `<div class="controls">${sel('k', 'f(x) =', [['p2', 'x²'], ['p3', 'x³'], ['p4', '−x⁴'], ['cs', 'cos x − 1 + x²/2'], ['sn', 'sin x − x'], ['ex', 'eˣ − 1 − x − x²/2']], 'cs')} ${sl('z', 'Zoom', 0.2, 3, 0.1, 1.5)}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -1.5, xmax: 1.5, ymin: -1, ymax: 1, height: 320 });
        const draw = () => {
          const E = EXT[V(el, 'k')], z = V(el, 'z');
          const ys = Array.from({ length: 101 }, (_, i) => E.f(-z + 2 * z * i / 100));
          const m = Math.max(...ys.map(Math.abs), 1e-12);
          plot.setView(-z, z, -m * 1.2, m * 1.2);
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes(); p.fn(E.f, P.c1, 3);
            p.fn(x => E.s / facN(E.k) * x ** E.k, P.c2, 2, { dash: [6, 4] }); p.dot(0, 0, P.fg, 6);
          });
          $('.out', el).innerHTML = tex(R`f(x)=${E.t}:\quad f'(0)=\dots=f^{(${E.k - 1})}(0)=0,\ \ f^{(${E.k})}(0)=${E.s}`) + `<br>${E.note}.<div class="legend"><span><i style="background:var(--c2)"></i>führender Taylor-Term ${tex(R`\frac{f^{(${E.k})}(0)}{${E.k}!}x^{${E.k}}`)}</span></div>`;
        };
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Grenzwerte mit Taylor',
      html: `<div class="controls">${sel('k', 'Grenzwert:', [['a', '(sin x − x)/x³'], ['b', '(eˣ − 1 − x)/x²'], ['c', '(ln(1+x) − x)/x²'], ['d', '(e^(x²) − cos x)/x²'], ['e', '1/x − 1/sin x'], ['f', '(x − sin x)/(x(1 − cos x))']], 'a')}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -2, xmax: 2, ymin: -1, ymax: 1, height: 280 });
        const draw = () => {
          const L = TLIM[V(el, 'k')];
          plot.setView(-2, 2, L.L - 1, L.L + 1);
          plot.onDraw(p => { const P = p.P; p.clear(); p.axes(); p.seg(-2, L.L, 2, L.L, P.c3, 1.5, [6, 4]); p.fn(x => (Math.abs(x) < 1e-3 ? NaN : L.f(x)), P.c1, 3); p.dot(0, L.L, P.c3, 6, true); });
          $('.out', el).innerHTML = tex(L.t + L.s, true) + `<p class="muted">Der Graph nähert sich bei x → 0 dem gestrichelten Wert ${fmt(L.L, 4)} (in 0 selbst ist der Ausdruck nicht definiert).</p>`;
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Berechnen Sie $e$ auf $10^{-3}$ genau mit Taylor.`, a: R`$|R_n(1)|\le\frac{3}{(n+1)!}<10^{-3}\iff(n+1)!>3000$, also $n+1=7$, $n=6$. $T_6(1)=1+1+\frac12+\frac16+\frac1{24}+\frac1{120}+\frac1{720}\approx2{,}71806$.` },
    { q: R`Berechnen Sie $\lim_{x\to0}\frac{\cos x-1+\frac{x^2}2}{x^4}$.`, a: R`$\cos x=1-\frac{x^2}2+\frac{x^4}{24}-\dots$, also Zähler $=\frac{x^4}{24}+O(x^6)$, Grenzwert $\frac1{24}$.` },
    { q: R`Hat $f(x)=x\sin x$ in 0 ein lokales Extremum?`, a: R`$f(x)=x^2-\frac{x^4}6+\dots$ ⇒ $f'(0)=0$, $f''(0)=2>0$ ⇒ lokales Minimum.` },
    { q: R`Untersuchen Sie $f(x)=e^x-1-x-\frac{x^2}2$ in 0 auf Extrema.`, a: R`$f(x)=\frac{x^3}6+\dots$: $f'(0)=f''(0)=0$, $f'''(0)=1\ne0$, ungerade Ordnung ⇒ kein Extremum.` },
    { q: R`Zeigen Sie: $\sin x\le x$ für $x\ge0$.`, a: R`Taylor mit $n=1$ um 0: $\sin x=x+R_1(x)$, $R_1(x)=\frac{-\sin\xi}{2}x^2$. Für $0\le x\le\pi$ ist $\sin\xi\ge0$, also $R_1\le0$; für $x>\pi>1$ ist ohnehin $\sin x\le1<x$.` },
  ],
});
