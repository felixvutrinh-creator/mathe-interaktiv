'use strict';
/* ================= Funktionen & komplexe Zahlen (6–9) ================= */
const G = 'Funktionen & komplexe Zahlen';

const ELEM = {
  sq: { f: x => x * x, t: 'x^2', prop: R`$D=\mathbb R$, $W=[0,\infty)$, gerade, nicht injektiv auf $\mathbb R$.` },
  cube: { f: x => x ** 3, t: 'x^3', prop: R`$D=W=\mathbb R$, ungerade, streng monoton wachsend.` },
  sqrt: { f: Math.sqrt, t: R`\sqrt x`, prop: R`$D=W=[0,\infty)$, streng monoton wachsend, Umkehrfunktion von $x^2$ auf $[0,\infty)$.` },
  inv: { f: x => 1 / x, t: R`\tfrac1x`, prop: R`$D=W=\mathbb R\setminus\{0\}$, ungerade, Polstelle bei 0, auf $(0,\infty)$ und $(-\infty,0)$ jeweils fallend – aber <b>nicht</b> auf ganz $D$ monoton!` },
  abs: { f: Math.abs, t: '|x|', prop: R`$D=\mathbb R$, $W=[0,\infty)$, gerade, Knick bei 0.` },
  exp: { f: Math.exp, t: 'e^x', prop: R`$D=\mathbb R$, $W=(0,\infty)$, streng wachsend, $e^{x+y}=e^xe^y$, $e^0=1$.` },
  ln: { f: Math.log, t: R`\ln x`, prop: R`$D=(0,\infty)$, $W=\mathbb R$, streng wachsend, $\ln(xy)=\ln x+\ln y$, $\ln 1=0$, Umkehrfunktion von $e^x$.` },
  sin: { f: Math.sin, t: R`\sin x`, prop: R`$D=\mathbb R$, $W=[-1,1]$, ungerade, $2\pi$-periodisch, Nullstellen $k\pi$.` },
  cos: { f: Math.cos, t: R`\cos x`, prop: R`$D=\mathbb R$, $W=[-1,1]$, gerade, $2\pi$-periodisch, Nullstellen $\frac\pi2+k\pi$.` },
  tan: { f: Math.tan, t: R`\tan x`, prop: R`$D=\mathbb R\setminus\{\frac\pi2+k\pi\}$, $W=\mathbb R$, ungerade, $\pi$-periodisch.` },
  sinh: { f: Math.sinh, t: R`\sinh x`, prop: R`$\sinh x=\frac{e^x-e^{-x}}2$, ungerade, streng wachsend, $W=\mathbb R$.` },
  cosh: { f: Math.cosh, t: R`\cosh x`, prop: R`$\cosh x=\frac{e^x+e^{-x}}2$, gerade, $W=[1,\infty)$, $\cosh^2-\sinh^2=1$.` },
  atan: { f: Math.atan, t: R`\arctan x`, prop: R`$D=\mathbb R$, $W=(-\frac\pi2,\frac\pi2)$, streng wachsend, ungerade.` },
};

topic({
  id: 'elementare-funktionen', nr: 6, group: G, title: 'Elementare Funktionen 1',
  teaser: 'exp, ln, Potenzen, sin/cos/tan, Transformationen',
  theory: R`
<h3>Eigenschaften von Funktionen</h3>
<ul>
<li><b>gerade:</b> $f(-x)=f(x)$ (achsensymmetrisch), &nbsp; <b>ungerade:</b> $f(-x)=-f(x)$ (punktsymmetrisch)</li>
<li><b>monoton wachsend:</b> $x<y\Rightarrow f(x)\le f(y)$ (streng: $<$). Streng monoton ⇒ injektiv.</li>
<li><b>beschränkt:</b> $\exists M: |f(x)|\le M$ für alle $x$; &nbsp; <b>periodisch:</b> $f(x+T)=f(x)$</li>
</ul>
<h3>Exponentialfunktion und Logarithmus</h3>
<div class="box satz">$e^{x+y}=e^xe^y$, &nbsp; $e^{-x}=\frac1{e^x}$, &nbsp; $e^x>0$, &nbsp; $\exp:\mathbb R\to(0,\infty)$ bijektiv. <br>
$\ln=\exp^{-1}$: &nbsp; $\ln(xy)=\ln x+\ln y$, &nbsp; $\ln\frac xy = \ln x-\ln y$, &nbsp; $\ln(x^a)=a\ln x$.<br>
Allgemeine Potenz: $a^x := e^{x\ln a}$ für $a>0$. &nbsp; Damit: $a^{x+y}=a^xa^y$, $(a^x)^y=a^{xy}$.</div>
<h3>Trigonometrische Funktionen</h3>
<p>Am Einheitskreis: Der Punkt zum Winkel $x$ (Bogenmaß) hat die Koordinaten $(\cos x,\sin x)$. $\tan x=\frac{\sin x}{\cos x}$.</p>
<div class="scroll"><table class="t">
<tr><th>$x$</th><td>$0$</td><td>$\frac\pi6$</td><td>$\frac\pi4$</td><td>$\frac\pi3$</td><td>$\frac\pi2$</td><td>$\pi$</td></tr>
<tr><th>$\sin x$</th><td>$0$</td><td>$\frac12$</td><td>$\frac{\sqrt2}2$</td><td>$\frac{\sqrt3}2$</td><td>$1$</td><td>$0$</td></tr>
<tr><th>$\cos x$</th><td>$1$</td><td>$\frac{\sqrt3}2$</td><td>$\frac{\sqrt2}2$</td><td>$\frac12$</td><td>$0$</td><td>$-1$</td></tr>
</table></div>
<div class="box satz"><b>Wichtige Identitäten:</b> $\sin^2x+\cos^2x=1$<br>
Additionstheoreme: $\sin(x\pm y)=\sin x\cos y\pm\cos x\sin y$, &nbsp; $\cos(x\pm y)=\cos x\cos y\mp\sin x\sin y$<br>
Folgerungen: $\sin 2x=2\sin x\cos x$, &nbsp; $\cos2x=\cos^2x-\sin^2x$, &nbsp; $\sin(x+\frac\pi2)=\cos x$</div>
<p><b>Umkehrfunktionen:</b> $\arcsin:[-1,1]\to[-\frac\pi2,\frac\pi2]$, $\arccos:[-1,1]\to[0,\pi]$, $\arctan:\mathbb R\to(-\frac\pi2,\frac\pi2)$ – jeweils nur auf einem Bereich, wo die Ausgangsfunktion streng monoton ist.</p>
<h3>Hyperbelfunktionen</h3>
<p>$\sinh x=\frac{e^x-e^{-x}}2$, $\cosh x=\frac{e^x+e^{-x}}2$, $\cosh^2x-\sinh^2x=1$.</p>
<h3>Transformationen</h3>
<p>$g(x)=a\,f\big(b(x-c)\big)+d$: &nbsp; $a$ streckt in $y$-Richtung (bei $a<0$ Spiegelung an der $x$-Achse), $b$ staucht in $x$-Richtung um Faktor $\frac1b$, $c$ verschiebt nach rechts, $d$ nach oben.</p>`,
  widgets: [
    {
      title: 'Funktionen-Labor: g(x) = a · f(b(x − c)) + d',
      html: `<div class="controls">${sel('f', 'f(x) =', [['sq', 'x²'], ['cube', 'x³'], ['sqrt', '√x'], ['inv', '1/x'], ['abs', '|x|'], ['exp', 'eˣ'], ['ln', 'ln x'], ['sin', 'sin x'], ['cos', 'cos x'], ['tan', 'tan x'], ['sinh', 'sinh x'], ['cosh', 'cosh x'], ['atan', 'arctan x']], 'sin')}
        <button data-reset>zurücksetzen</button></div>
        <div class="controls">${sl('a', 'a', -3, 3, 0.1, 1)} ${sl('b', 'b', -3, 3, 0.1, 1)} ${sl('c', 'c', -4, 4, 0.1, 0)} ${sl('d', 'd', -4, 4, 0.1, 0)}</div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -7, xmax: 7, ymin: -4, ymax: 4, height: 400 });
        const draw = () => {
          const F = ELEM[V(el, 'f')], a = V(el, 'a'), b = V(el, 'b'), c = V(el, 'c'), d = V(el, 'd');
          const g = x => a * F.f(b * (x - c)) + d;
          plot.onDraw(p => { p.clear(); p.axes({ piTicks: ['sin', 'cos', 'tan'].includes(V(el, 'f')) }); p.fn(F.f, alpha(p.P.fg, .35), 1.5, { dash: [5, 4] }); p.fn(g, p.P.c1, 3); });
          const ft = F.t.includes('x') ? F.t : F.t;
          const inner = R`${fmt(b, 1)}(x ${c < 0 ? '+' : '-'} ${fmt(Math.abs(c), 1)})`;
          $('.out', el).innerHTML = tex(R`g(x) = ${fmt(a, 1)}\cdot f\big(${inner}\big) ${d < 0 ? '-' : '+'} ${fmt(Math.abs(d), 1)},\qquad f(x)=${ft}`) +
            `<div class="legend"><span><i style="background:var(--muted)"></i>f (gestrichelt)</span><span><i style="background:var(--c1)"></i>g</span></div><p style="margin:6px 0 0">${F.prop}</p>`;
          renderMath($('.out', el));
        };
        $('[data-reset]', el).addEventListener('click', () => { setV(el, 'a', 1); setV(el, 'b', 1); setV(el, 'c', 0); setV(el, 'd', 0); draw(); });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Einheitskreis: sin, cos und tan entstehen',
      html: `<div class="controls">${sl('t', 'Winkel x =', 0, 6.28, 0.01, 0.8)} <button data-play>▶ abspielen</button></div>
        <div class="grid2"><div class="p1"></div><div class="p2"></div></div><div class="out"></div>`,
      init(el) {
        const p1 = new Plot($('.p1', el), { xmin: -1.6, xmax: 2.2, ymin: -1.6, ymax: 1.6, equal: true, height: 320 });
        const p2 = new Plot($('.p2', el), { xmin: -0.3, xmax: 6.6, ymin: -1.6, ymax: 1.6, height: 320 });
        let timer = null;
        const draw = () => {
          const t = V(el, 't'), c = Math.cos(t), s = Math.sin(t);
          p1.onDraw(p => {
            const P = p.P; p.clear(); p.axes({ labels: false });
            p.circle(0, 0, 1, P.axis, null, null, 1.5);
            p.seg(0, 0, c, s, P.fg, 1.5);
            p.seg(0, 0, c, 0, P.c1, 4); p.seg(c, 0, c, s, P.c2, 4);
            if (Math.abs(c) > 0.05) { p.seg(1, 0, 1, s / c, P.c3, 3); p.line(0, 0, c, s, alpha(P.c3, .5), 1, [4, 4]); }
            p.arc(0, 0, 22, 0, t, P.c5, 2);
            p.dot(c, s, P.fg, 5);
            p.label('cos x', c / 2, 0, P.c1, { dx: 0, dy: s >= 0 ? 16 : -6, align: 'center', base: s >= 0 ? 'top' : 'bottom' });
            p.label('sin x', c, s / 2, P.c2, { dx: c >= 0 ? 6 : -6, dy: 0, align: c >= 0 ? 'left' : 'right', base: 'middle' });
          });
          p2.onDraw(p => {
            const P = p.P; p.clear(); p.axes({ piTicks: true });
            p.fn(Math.cos, alpha(P.c1, .35), 2); p.fn(Math.sin, alpha(P.c2, .35), 2);
            p.fn(Math.cos, P.c1, 2.5, { from: 0, to: t }); p.fn(Math.sin, P.c2, 2.5, { from: 0, to: t });
            p.seg(t, 0, t, s, P.c2, 1.5, [3, 3]); p.dot(t, s, P.c2, 5); p.dot(t, c, P.c1, 5);
          });
          $('.out', el).innerHTML = tex(R`x = ${fmt(t, 2)} \approx ${fmt(t * 180 / Math.PI, 1)}^\circ:\quad \cos x = ${fmt(c, 3)},\quad \sin x = ${fmt(s, 3)},\quad \tan x = ${Math.abs(c) < 1e-3 ? R`\text{n. d.}` : fmt(s / c, 3)},\quad \sin^2x+\cos^2x = 1`) +
            `<div class="legend"><span><i style="background:var(--c1)"></i>cos</span><span><i style="background:var(--c2)"></i>sin</span><span><i style="background:var(--c3)"></i>tan (Abschnitt auf der Tangente x = 1)</span></div>`;
        };
        $('[data-play]', el).addEventListener('click', e => {
          if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶ abspielen'; return; }
          e.target.textContent = '⏸ stopp';
          timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); setV(el, 't', ((V(el, 't') + 0.03) % 6.28).toFixed(2)); draw(); }, 30);
        });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Umkehrfunktion = Spiegelung an y = x',
      html: `<div class="controls">${sel('pair', 'Paar:', [['exp', 'eˣ ↔ ln x'], ['sq', 'x² (x ≥ 0) ↔ √x'], ['sin', 'sin (auf [−π/2, π/2]) ↔ arcsin'], ['tan', 'tan (auf (−π/2, π/2)) ↔ arctan'], ['cos', 'cos (auf [0, π]) ↔ arccos'], ['cube', 'x³ ↔ ∛x']], 'exp')}</div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe den blauen Punkt auf dem Graphen von f.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -4, xmax: 4, ymin: -3, ymax: 3, equal: true, height: 400 });
        const PAIRS = {
          exp: [Math.exp, Math.log, -4, 1.4, 'e^x', R`\ln x`],
          sq: [x => x * x, Math.sqrt, 0, 1.9, 'x^2', R`\sqrt x`],
          sin: [Math.sin, Math.asin, -Math.PI / 2, Math.PI / 2, R`\sin x`, R`\arcsin x`],
          tan: [Math.tan, Math.atan, -1.25, 1.25, R`\tan x`, R`\arctan x`],
          cos: [Math.cos, Math.acos, 0, Math.PI, R`\cos x`, R`\arccos x`],
          cube: [x => x ** 3, Math.cbrt, -1.45, 1.45, 'x^3', R`\sqrt[3]x`],
        };
        const pt = plot.drag({ x: 0.5, y: 0 });
        const draw = () => {
          const [f, g, a, b, ft, gt] = PAIRS[V(el, 'pair')];
          pt.x = clamp(pt.x, a, b); pt.y = f(pt.x);
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            p.line(0, 0, 1, 1, P.muted, 1, [5, 5]);
            p.fn(f, P.c1, 3, { from: a, to: b });
            p.fn(g, P.c2, 3, { from: Math.min(f(a), f(b)), to: Math.max(f(a), f(b)) });
            p.seg(pt.x, pt.y, pt.y, pt.x, P.c5, 1.5, [4, 4]);
            p.dot(pt.x, pt.y, P.c1, 7); p.dot(pt.y, pt.x, P.c2, 6);
          });
          $('.out', el).innerHTML = `${tex(R`f(${fmt(pt.x, 2)}) = ${fmt(pt.y, 2)} \quad\Longleftrightarrow\quad f^{-1}(${fmt(pt.y, 2)}) = ${fmt(pt.x, 2)}`)}<div class="legend"><span><i style="background:var(--c1)"></i>${tex('f(x)=' + ft)}</span><span><i style="background:var(--c2)"></i>${tex('f^{-1}(x)=' + gt)}</span></div>`;
        };
        plot.drags[0].opts.constrain = () => {};
        plot.onDragFn = draw;
        onChange(el, () => { const [, , a, b] = PAIRS[V(el, 'pair')]; pt.x = (a + b) / 2 + 0.3; draw(); }); draw();
      },
    },
  ],
  exercises: [
    { q: R`Vereinfachen Sie $\ln(e^{2x})-2\ln\sqrt{e^x}$ und $e^{3\ln 2}$.`, a: R`$2x-2\cdot\frac x2 = x$. &nbsp; $e^{3\ln2}=(e^{\ln 2})^3=8$.` },
    { q: R`Lösen Sie $e^{2x}-3e^x+2=0$.`, a: R`Substitution $u=e^x>0$: $u^2-3u+2=(u-1)(u-2)=0$, also $u=1$ oder $u=2$, d.h. $x=0$ oder $x=\ln2$.` },
    { q: R`Zeigen Sie $\cos(2x)=1-2\sin^2x$.`, a: R`Additionstheorem: $\cos(2x)=\cos^2x-\sin^2x = (1-\sin^2x)-\sin^2x = 1-2\sin^2x$.` },
    { q: R`Ist $f(x)=x^3-x$ gerade, ungerade oder keins von beiden? Und $g(x)=x\sin x$?`, a: R`$f(-x)=-x^3+x=-f(x)$: ungerade. $g(-x)=(-x)\sin(-x)=x\sin x=g(x)$: gerade (Produkt zweier ungerader Funktionen).` },
    { q: R`Bestimmen Sie $\sin\frac{7\pi}6$ und $\cos\frac{3\pi}4$.`, a: R`$\sin\frac{7\pi}6=\sin(\pi+\frac\pi6)=-\sin\frac\pi6=-\frac12$. $\;\cos\frac{3\pi}4=\cos(\pi-\frac\pi4)=-\cos\frac\pi4=-\frac{\sqrt2}2$.` },
  ],
});

/* =========================== 7 Komplexe Zahlen 2 =========================== */
function angTex(phi) {
  const k = phi / Math.PI, fr = [[0, '0'], [1 / 6, R`\tfrac{\pi}{6}`], [1 / 4, R`\tfrac{\pi}{4}`], [1 / 3, R`\tfrac{\pi}{3}`], [1 / 2, R`\tfrac{\pi}{2}`], [2 / 3, R`\tfrac{2\pi}{3}`], [3 / 4, R`\tfrac{3\pi}{4}`], [5 / 6, R`\tfrac{5\pi}{6}`], [1, R`\pi`]];
  for (const [v, t] of fr) { if (Math.abs(k - v) < 1e-3) return t; if (v && Math.abs(k + v) < 1e-3) return '-' + t; }
  return fmt(phi, 3);
}
topic({
  id: 'komplex-2', nr: 7, group: G, title: 'Komplexe Zahlen 2',
  teaser: 'Polarform, Euler-Formel, Drehstreckung, n-te Wurzeln',
  theory: R`
<div class="box def"><b>Polarform.</b> Jedes $z\ne0$ lässt sich schreiben als
$$z = r(\cos\varphi+i\sin\varphi) = r\,e^{i\varphi},\qquad r=|z|,\ \varphi=\arg z.$$
Das Argument ist nur bis auf Vielfache von $2\pi$ bestimmt (Hauptwert meist in $(-\pi,\pi]$ oder $[0,2\pi)$).</div>
<div class="box satz"><b>Euler-Formel:</b> $e^{i\varphi}=\cos\varphi+i\sin\varphi$. Insbesondere $e^{i\pi}=-1$, $|e^{i\varphi}|=1$, &nbsp; $\cos\varphi=\frac{e^{i\varphi}+e^{-i\varphi}}2$, &nbsp; $\sin\varphi=\frac{e^{i\varphi}-e^{-i\varphi}}{2i}$.<br>
Komplexe Exponentialfunktion: $e^{x+iy}=e^x(\cos y+i\sin y)$.</div>
<h3>Argument bestimmen</h3>
<p>Für $z=a+bi$: $r=\sqrt{a^2+b^2}$. Den Winkel <b>nicht</b> blind mit $\arctan\frac ba$ berechnen – erst den Quadranten bestimmen! Für $a>0$: $\varphi=\arctan\frac ba$; für $a<0$: $\varphi=\arctan\frac ba\pm\pi$; für $a=0$: $\varphi=\pm\frac\pi2$.</p>
<h3>Multiplizieren = Drehstrecken</h3>
<div class="box satz">$r e^{i\varphi}\cdot s e^{i\psi} = rs\,e^{i(\varphi+\psi)}$ — Beträge multiplizieren, Winkel addieren.<br>
<b>De Moivre:</b> $(re^{i\varphi})^n = r^ne^{in\varphi}$, &nbsp; d.h. $(\cos\varphi+i\sin\varphi)^n=\cos n\varphi+i\sin n\varphi$.</div>
<h3>n-te Wurzeln</h3>
<div class="box satz">Die Gleichung $z^n=w$ mit $w=s\,e^{i\psi}\ne0$ hat genau $n$ Lösungen
$$z_k=\sqrt[n]{s}\;e^{i\frac{\psi+2\pi k}{n}},\qquad k=0,1,\dots,n-1.$$
Sie bilden die Ecken eines regelmäßigen $n$-Ecks auf dem Kreis mit Radius $\sqrt[n]s$.</div>`,
  widgets: [
    {
      title: 'Multiplikation als Drehstreckung',
      html: `<div class="pl"></div><div class="out"></div><p class="hint">Ziehe z (blau) und w (rot). Beobachte: Die Winkel addieren sich, die Längen multiplizieren sich.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true, height: 420 });
        const z = plot.drag({ x: 1.5, y: 1 }), w = plot.drag({ x: 0.6, y: 1.3 });
        const draw = () => plot.onDraw(p => {
          const P = p.P; p.clear(); p.axes();
          const r1 = Math.hypot(z.x, z.y), r2 = Math.hypot(w.x, w.y), a1 = Math.atan2(z.y, z.x), a2 = Math.atan2(w.y, w.x);
          const pr = [z.x * w.x - z.y * w.y, z.x * w.y + z.y * w.x];
          p.circle(0, 0, 1, P.grid, null, null, 1);
          p.arc(0, 0, 30, 0, a1, P.c1, 2.5); p.arc(0, 0, 40, a1, a1 + a2, P.c2, 2.5); p.arc(0, 0, 50, 0, a1 + a2, P.c3, 1.5);
          p.arrow(0, 0, z.x, z.y, P.c1, 2.5, 'z'); p.arrow(0, 0, w.x, w.y, P.c2, 2.5, 'w'); p.arrow(0, 0, pr[0], pr[1], P.c3, 3, 'z·w');
          p.dot(z.x, z.y, P.c1, 6); p.dot(w.x, w.y, P.c2, 6);
          const deg = a => fmt(a * 180 / Math.PI, 1);
          $('.out', el).innerHTML = tex(R`z = ${fmt(r1, 2)}\,e^{i\,${deg(a1)}^\circ},\quad w = ${fmt(r2, 2)}\,e^{i\,${deg(a2)}^\circ}\quad\Rightarrow\quad zw = ${fmt(r1, 2)}\cdot${fmt(r2, 2)}\;e^{i(${deg(a1)}^\circ + ${deg(a2)}^\circ)} = ${fmt(r1 * r2, 2)}\,e^{i\,${deg(a1 + a2)}^\circ} = ${cTex(pr[0], pr[1])}`, true);
        });
        draw();
      },
    },
    {
      title: 'Die n-ten Wurzeln von w',
      html: `<div class="controls">${sl('n', 'n =', 2, 12, 1, 5)} ${sl('s', '|w| =', 0.2, 10, 0.1, 1)} ${sl('psi', 'arg w (°) =', 0, 360, 5, 0)}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -2.6, xmax: 2.6, ymin: -2.2, ymax: 2.2, equal: true, height: 420 });
        const draw = () => {
          const n = V(el, 'n'), s = V(el, 's'), psi = V(el, 'psi') * Math.PI / 180, rr = s ** (1 / n);
          const roots = Array.from({ length: n }, (_, k) => { const a = (psi + 2 * Math.PI * k) / n; return [rr * Math.cos(a), rr * Math.sin(a), a]; });
          plot.setView(-Math.max(2.2, s * 1.1), Math.max(2.2, s * 1.1), -Math.max(1.8, s * 1.1), Math.max(1.8, s * 1.1));
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes();
            p.circle(0, 0, rr, P.c3, null, [4, 4], 1.2);
            p.poly(roots.map(r => [r[0], r[1]]), alpha(P.c3, .1), P.c3, 1.5);
            p.arrow(0, 0, s * Math.cos(psi), s * Math.sin(psi), P.c2, 2.5, 'w');
            roots.forEach((r, k) => { p.dot(r[0], r[1], P.c1, 6); p.label('z' + String(k).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]), r[0], r[1], P.c1); });
          });
          let h = tex(R`z^{${n}} = ${fmt(s, 2)}\,e^{i\cdot ${fmt(V(el, 'psi'), 0)}^\circ}\ \Rightarrow\ z_k = \sqrt[${n}]{${fmt(s, 2)}}\;e^{i\frac{${fmt(V(el, 'psi'), 0)}^\circ + 360^\circ k}{${n}}},\ k=0,\dots,${n - 1}`, true);
          h += '<div class="scroll"><table class="t"><tr><th>k</th><th>Winkel</th><th>z<sub>k</sub></th></tr>' + roots.map((r, k) => `<tr><td>${k}</td><td>${fmt(r[2] * 180 / Math.PI, 1)}°</td><td>${tex(cTex(r[0], r[1], 3))}</td></tr>`).join('') + '</table></div>';
          $('.out', el).innerHTML = h;
        };
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Potenzen zᵏ: Spirale oder Kreis?',
      html: `<div class="controls">${sl('N', 'k bis', 3, 30, 1, 12)}</div><div class="pl"></div><div class="out"></div><p class="hint">Ziehe z. Bei |z| = 1 bleiben die Potenzen auf dem Einheitskreis, bei |z| &lt; 1 laufen sie spiralförmig nach innen.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -2.5, xmax: 2.5, ymin: -2, ymax: 2, equal: true, height: 400 });
        const z = plot.drag({ x: 0.85, y: 0.45 });
        const draw = () => plot.onDraw(p => {
          const P = p.P; p.clear(); p.axes();
          p.circle(0, 0, 1, P.muted, null, [4, 4], 1);
          const r = Math.hypot(z.x, z.y), a = Math.atan2(z.y, z.x), N = V(el, 'N');
          const pts = Array.from({ length: N + 1 }, (_, k) => [r ** k * Math.cos(k * a), r ** k * Math.sin(k * a)]);
          for (let k = 1; k <= N; k++) p.seg(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], alpha(P.c1, .5), 1.5);
          pts.forEach((q, k) => { p.dot(q[0], q[1], k === 1 ? P.c2 : P.c1, k === 1 ? 7 : 4); if (k <= 4) p.label(k === 0 ? '1' : k === 1 ? 'z' : 'z' + '⁰¹²³⁴'[k], q[0], q[1], P.fg); });
          $('.out', el).innerHTML = tex(R`z = ${fmt(r, 3)}\,e^{i\,${fmt(a * 180 / Math.PI, 1)}^\circ},\qquad z^k = ${fmt(r, 3)}^k\,e^{i\,k\cdot ${fmt(a * 180 / Math.PI, 1)}^\circ}`);
        });
        plot.onDragFn = draw; onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Schreiben Sie $z=-1+i\sqrt3$ in Polarform.`, a: R`$r=\sqrt{1+3}=2$. $z$ liegt im 2. Quadranten, $\arctan\frac{\sqrt3}{-1}=-\frac\pi3$, also $\varphi=-\frac\pi3+\pi=\frac{2\pi}3$. $\;z=2e^{i\frac{2\pi}3}$.` },
    { q: R`Berechnen Sie $(1+i)^{10}$.`, a: R`$1+i=\sqrt2\,e^{i\pi/4}$, also $(1+i)^{10}=(\sqrt2)^{10}e^{i\,10\pi/4}=32\,e^{i\,5\pi/2}=32\,e^{i\pi/2}=32i$.` },
    { q: R`Bestimmen Sie alle Lösungen von $z^3=-8$.`, a: R`$-8=8e^{i\pi}$. $z_k=2e^{i\frac{\pi+2\pi k}3}$, $k=0,1,2$: $\;z_0=2e^{i\pi/3}=1+i\sqrt3$, $z_1=2e^{i\pi}=-2$, $z_2=2e^{i5\pi/3}=1-i\sqrt3$.` },
    { q: R`Leiten Sie mit der Euler-Formel $\cos(2\varphi)$ und $\sin(2\varphi)$ her.`, a: R`$\cos2\varphi+i\sin2\varphi=e^{2i\varphi}=(\cos\varphi+i\sin\varphi)^2=\cos^2\varphi-\sin^2\varphi+2i\sin\varphi\cos\varphi$. Real- und Imaginärteil vergleichen: $\cos2\varphi=\cos^2\varphi-\sin^2\varphi$, $\sin2\varphi=2\sin\varphi\cos\varphi$.` },
    { q: R`Skizzieren Sie $\{z\in\mathbb C: |z|\le2,\ \frac\pi4\le\arg z\le\frac\pi2\}$.`, a: R`Ein „Tortenstück“ des Kreises mit Radius 2 zwischen der Winkelhalbierenden des 1. Quadranten und der positiven imaginären Achse.` },
  ],
});

/* =========================== 8 Polynome =========================== */
function hornerTable(c, x0) { // c: Fr absteigend
  const row2 = [null], row3 = [c[0]];
  for (let i = 1; i < c.length; i++) { const t = row3[i - 1].mul(x0); row2.push(t); row3.push(c[i].add(t)); }
  return { row2, row3 };
}
function divisors(n) { n = n < 0n ? -n : n; const r = []; for (let d = 1n; d <= n && d <= 10000n; d++) if (n % d === 0n) r.push(d); return r; }

topic({
  id: 'polynome', nr: 8, group: G, title: 'Polynome',
  teaser: 'Polynomdivision, Horner, Nullstellen, Fundamentalsatz',
  theory: R`
<div class="box def"><b>Polynom</b> vom Grad $n$: $p(x)=a_nx^n+\dots+a_1x+a_0$ mit $a_n\ne0$ (Leitkoeffizient). Grad des Nullpolynoms: $-\infty$. &nbsp; $\deg(pq)=\deg p+\deg q$.</div>
<div class="box satz"><b>Division mit Rest:</b> Zu Polynomen $p$, $g\ne0$ gibt es eindeutige $q,r$ mit $p=q\cdot g+r$ und $\deg r<\deg g$.</div>
<div class="box satz"><b>Nullstellen und Linearfaktoren:</b> $p(x_0)=0 \iff p(x)=(x-x_0)\,q(x)$ für ein Polynom $q$ (mit $\deg q=\deg p-1$).<br>
⇒ Ein Polynom vom Grad $n\ge 0$ hat höchstens $n$ Nullstellen. <br>
<b>Vielfachheit</b> $k$: $p(x)=(x-x_0)^kq(x)$ mit $q(x_0)\ne0$. Gerade Vielfachheit → Graph berührt die Achse, ungerade → Vorzeichenwechsel.</div>
<div class="box satz"><b>Fundamentalsatz der Algebra:</b> Jedes komplexe Polynom vom Grad $n\ge1$ zerfällt in Linearfaktoren: $p(z)=a_n(z-z_1)\cdots(z-z_n)$.<br>
Für <b>reelle</b> Koeffizienten: Mit $z$ ist auch $\overline z$ Nullstelle ⇒ $p$ zerfällt über $\mathbb R$ in lineare und quadratische (nullstellenfreie) Faktoren. Jedes reelle Polynom ungeraden Grades hat eine reelle Nullstelle.</div>
<h3>Werkzeuge</h3>
<ul>
<li><b>Nullstelle raten:</b> Bei ganzzahligen Koeffizienten ist jede ganzzahlige Nullstelle ein Teiler von $a_0$ (rationale: $\frac{\text{Teiler von } a_0}{\text{Teiler von } a_n}$).</li>
<li><b>Horner-Schema:</b> $p(x_0)$ schnell auswerten – und die letzte Zeile liefert gleich das Quotientenpolynom von $p:(x-x_0)$.</li>
<li><b>Koeffizientenvergleich:</b> Zwei Polynome sind genau dann gleich, wenn alle Koeffizienten übereinstimmen.</li>
<li><b>Vieta</b> ($x^2+px+q$): $x_1+x_2=-p$, $x_1x_2=q$.</li>
</ul>`,
  widgets: [
    {
      title: 'Polynom aus Nullstellen bauen',
      html: `<div class="controls">${sl('a', 'Leitkoeff. a =', -2, 2, 0.1, 0.5)}</div>
        <div class="controls">${sl('x1', 'x₁', -4, 4, 0.5, -2)} ${sel('m1', 'Vielf.', [[0, '0'], [1, '1'], [2, '2'], [3, '3']], 1)}
        ${sl('x2', 'x₂', -4, 4, 0.5, 1)} ${sel('m2', 'Vielf.', [[0, '0'], [1, '1'], [2, '2'], [3, '3']], 2)}
        ${sl('x3', 'x₃', -4, 4, 0.5, 3)} ${sel('m3', 'Vielf.', [[0, '0'], [1, '1'], [2, '2'], [3, '3']], 1)}</div>
        <div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -5, xmax: 5, ymin: -8, ymax: 8, height: 380 });
        const draw = () => {
          const a = V(el, 'a'), rs = [[V(el, 'x1'), +V(el, 'm1')], [V(el, 'x2'), +V(el, 'm2')], [V(el, 'x3'), +V(el, 'm3')]];
          let c = [Fr.parse(String(a))];
          rs.forEach(([r, m]) => { for (let k = 0; k < m; k++) c = polyMulF(c, [Fr.parse(String(-r)), F1()]); });
          const f = x => polyEval(c, x);
          plot.onDraw(p => { p.clear(); p.axes(); p.fn(f, p.P.c1, 3); rs.forEach(([r, m]) => { if (m) { p.dot(r, 0, m % 2 ? p.P.c2 : p.P.c3, 6); p.label(`${m}-fach`, r, 0, p.P.muted, { dx: 0, dy: -10, align: 'center' }); } }); });
          const fact = rs.filter(([, m]) => m).map(([r, m]) => R`(x ${r < 0 ? '+' : '-'} ${fmt(Math.abs(r), 1)})${m > 1 ? `^{${m}}` : ''}`).join('');
          $('.out', el).innerHTML = tex(R`p(x) = ${fmt(a, 1)}\,${fact || '1'} = ${polyTex(c)}`, true) +
            '<div class="legend"><span><i style="background:var(--c2)"></i>ungerade Vielfachheit: Vorzeichenwechsel</span><span><i style="background:var(--c3)"></i>gerade Vielfachheit: Berührung</span></div>';
        };
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Polynomdivision Schritt für Schritt',
      html: `<div class="controls">${txt('p', 'p: Koeffizienten', '2 -3 0 5 -1', 180)} ${txt('g', 'g: Koeffizienten', '1 -1 2', 140)} <button class="primary" data-go>dividieren</button></div>
        <p class="hint">Koeffizienten absteigend eingeben, Lücken als 0. Beispiel: „2 -3 0 5 -1“ = 2x⁴ − 3x³ + 5x − 1. Brüche wie 1/2 sind erlaubt.</p><div class="out"></div>`,
      init(el) {
        const go = () => {
          const out = $('.out', el);
          try {
            const p = parsePolyCoeffs(V(el, 'p')), g = parsePolyCoeffs(V(el, 'g'));
            const { q, r, steps } = polyDiv(p, g);
            let h = tex(R`\big(${polyTex(p)}\big) : \big(${polyTex(g)}\big)`, true) + '<div class="steps">';
            steps.forEach((s, i) => {
              h += `<div class="step"><span class="op">${i + 1}. Leitterm teilen</span>${tex(R`\text{nächster Term: } ${polyTex(s.term)},\quad \text{abziehen: } ${polyTex(s.sub)},\quad\text{Rest: } ${polyTex(s.rest)}`)}</div>`;
            });
            h += '</div>' + tex(R`${polyTex(p)} = \big(${polyTex(q)}\big)\cdot\big(${polyTex(g)}\big) ${r.length === 1 && r[0].isZero() ? '' : R`+ \big(${polyTex(r)}\big)`}`, true);
            h += r.length === 1 && r[0].isZero() ? '<p class="good">Rest 0 – g teilt p.</p>' : `<p>Also ${tex(R`\frac{p}{g} = ${polyTex(q)} + \frac{${polyTex(r)}}{${polyTex(g)}}`)}</p>`;
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        $('[data-go]', el).addEventListener('click', go); el.addEventListener('change', go); go();
      },
    },
    {
      title: 'Horner-Schema und Nullstellen raten',
      html: `<div class="controls">${txt('p', 'p: Koeffizienten', '1 -2 -5 6', 180)} ${txt('x0', 'x₀ =', '1', 60)} <button data-guess>alle Teiler von a₀ testen</button></div>
        <div class="out"></div>`,
      init(el) {
        const go = (all) => {
          const out = $('.out', el);
          try {
            const p = parsePolyCoeffs(V(el, 'p')), c = p.slice().reverse();
            const tests = all ? (() => { const a0 = p[0]; if (a0.isZero()) return [F0()]; const ds = divisors(a0.n * c[0].d); const lead = divisors(c[0].n * a0.d); const set = new Map(); ds.forEach(d => lead.forEach(l => { [new Fr(d, l), new Fr(-d, l)].forEach(f => set.set(f.toString(), f)); })); return [...set.values()]; })() : [Fr.parse(V(el, 'x0'))];
            let h = '';
            tests.forEach(x0 => {
              const { row2, row3 } = hornerTable(c, x0);
              const val = row3[row3.length - 1];
              if (all && !val.isZero()) return;
              h += `<div class="scroll"><table class="t"><tr><td></td>${c.map(a => `<td>${tex(a.tex())}</td>`).join('')}</tr>
                <tr><td>${tex('x_0=' + x0.tex())}</td>${row2.map(a => `<td>${a ? tex('+' + a.tex()) : ''}</td>`).join('')}</tr>
                <tr><td></td>${row3.map((a, i) => `<td style="${i === row3.length - 1 ? 'font-weight:700' : ''}">${tex(a.tex())}</td>`).join('')}</tr></table></div>`;
              h += `<p>${tex(R`p(${x0.tex()}) = ${val.tex()}`)} ${val.isZero() ? `<span class="good">→ Nullstelle!</span> ${tex(R`p(x) = (x ${x0.sign() < 0 ? '+' : '-'} ${x0.abs().tex()})\cdot\big(${polyTex(row3.slice(0, -1).reverse())}\big)`)}` : ''}</p>`;
            });
            if (all && !h) h = '<p class="bad">Keine rationale Nullstelle gefunden.</p>';
            if (all) h = `<p class="muted">Kandidaten (±Teiler von a₀ / Teiler von aₙ): ${tests.map(t => t.toString()).join(', ')}</p>` + h;
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        $('[data-guess]', el).addEventListener('click', () => go(true)); el.addEventListener('input', () => go(false)); go(false);
        $('.out', el).insertAdjacentHTML('afterend', '<p class="hint">Zeile 2 = (Zahl darunter aus der Vorspalte) · x₀; Zeile 3 = Summe. Die letzte Zahl ist p(x₀), die anderen sind die Koeffizienten des Quotienten.</p>');
      },
    },
  ],
  exercises: [
    { q: R`Faktorisieren Sie $p(x)=x^3-2x^2-5x+6$ vollständig.`, a: R`Teiler von 6 testen: $p(1)=0$. Horner: $p(x)=(x-1)(x^2-x-6)=(x-1)(x-3)(x+2)$.` },
    { q: R`Dividieren Sie $(x^4-1):(x^2+1)$ und $(x^3+2x+1):(x-1)$.`, a: R`$x^4-1=(x^2-1)(x^2+1)$, Rest 0. &nbsp; $x^3+2x+1=(x^2+x+3)(x-1)+4$.` },
    { q: R`$p$ sei ein reelles Polynom vom Grad 4 mit Nullstellen $2i$ und $1+i$. Bestimmen Sie $p$ (Leitkoeffizient 1).`, a: R`Mit reellen Koeffizienten sind auch $-2i$ und $1-i$ Nullstellen. $p(x)=(x^2+4)\big((x-1)^2+1\big)=(x^2+4)(x^2-2x+2)=x^4-2x^3+6x^2-8x+8$.` },
    { q: R`Bestimmen Sie $a,b$ so, dass $x^2-1$ das Polynom $x^4+ax^3+bx+2$ teilt.`, a: R`Nullstellen $\pm1$ müssen Nullstellen sein: $p(1)=1+a+b+2=0$, $p(-1)=1-a-b+2=0$. Addieren: $6=0$ – Widerspruch! Es gibt <b>keine</b> solchen $a,b$. (Prüfen lohnt sich immer.)` },
  ],
});

/* =========================== 9 Rationale Funktionen =========================== */
function groupRoots(rs, tol = 2e-3) {
  const g = [];
  rs.forEach(r => { const h = g.find(x => Math.hypot(x.re - r[0], x.im - r[1]) < tol); if (h) { h.m++; } else g.push({ re: r[0], im: r[1], m: 1 }); });
  return g;
}
topic({
  id: 'rationale-funktionen', nr: 9, group: G, title: 'Rationale Funktionen',
  teaser: 'Polstellen, hebbare Lücken, Asymptoten, Partialbrüche',
  theory: R`
<div class="box def"><b>Rationale Funktion:</b> $r(x)=\dfrac{p(x)}{q(x)}$ mit Polynomen $p,q$, $q\ne0$. Definitionsbereich: $\{x: q(x)\ne0\}$.</div>
<h3>Definitionslücken</h3>
<ul>
<li>Erst <b>kürzen</b>: gemeinsame Linearfaktoren von $p$ und $q$ herausteilen.</li>
<li>Verschwindet die Nullstelle $x_0$ von $q$ nach dem Kürzen aus dem Nenner: <b>hebbare Lücke</b> (Loch im Graphen).</li>
<li>Bleibt $(x-x_0)^k$ im Nenner: <b>Polstelle</b> der Ordnung $k$. Ungerade $k$: Vorzeichenwechsel, gerade $k$: kein Vorzeichenwechsel.</li>
</ul>
<h3>Verhalten für $x\to\pm\infty$</h3>
<div class="box satz">Sei $n=\deg p$, $m=\deg q$.
<ul><li>$n<m$: waagerechte Asymptote $y=0$</li>
<li>$n=m$: waagerechte Asymptote $y=\frac{a_n}{b_m}$ (Quotient der Leitkoeffizienten)</li>
<li>$n>m$: Polynomdivision $p=s\cdot q+t$ ⇒ $r(x)=s(x)+\frac{t(x)}{q(x)}$, die Asymptote ist das Polynom $s$ (bei $n=m+1$ eine schiefe Gerade).</li></ul></div>
<h3>Partialbruchzerlegung (PBZ)</h3>
<ol>
<li>Falls $\deg p\ge\deg q$: erst Polynomdivision.</li>
<li>Nenner faktorisieren.</li>
<li>Ansatz: Zu $(x-a)^k$ gehören $\frac{A_1}{x-a}+\frac{A_2}{(x-a)^2}+\dots+\frac{A_k}{(x-a)^k}$; zu einem irreduziblen $(x^2+bx+c)$ gehört $\frac{Bx+C}{x^2+bx+c}$.</li>
<li>Mit dem Nenner multiplizieren, dann <b>Koeffizientenvergleich</b> (LGS) oder <b>Einsetzen</b> geschickter $x$-Werte.</li>
</ol>
<div class="box tip"><b>Zuhaltemethode</b> für einfache Nullstelle $a$: $A=\left.\dfrac{p(x)}{q(x)/(x-a)}\right|_{x=a}$ – „den Faktor $(x-a)$ zuhalten und $x=a$ einsetzen“.</div>`,
  widgets: [
    {
      title: 'Rationale Funktion analysieren',
      html: `<div class="controls">${txt('p', 'Zähler p:', '1 0 -4', 150)} ${txt('q', 'Nenner q:', '1 -1 -2', 150)}</div>
        <div class="btns" style="margin-bottom:10px"><span class="muted" style="font-size:13.5px;align-self:center">Beispiele:</span>
        <button data-ex="1 0 -4|1 -1 -2">(x²−4)/(x²−x−2)</button><button data-ex="1 0 0 1|1 0 -1">(x³+1)/(x²−1)</button>
        <button data-ex="1|1 2 1">1/(x+1)²</button><button data-ex="2 1|1 -3">(2x+1)/(x−3)</button><button data-ex="1 -1 0 1|1 0 1">(x³−x²+1)/(x²+1)</button></div>
        <div class="pl"></div><div class="out"></div><p class="hint">Koeffizienten absteigend. Rot gestrichelt: Polstellen, grün gestrichelt: Asymptote, hohle Punkte: hebbare Lücken.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -6, xmax: 6, ymin: -6, ymax: 6, height: 400 });
        const draw = () => {
          const out = $('.out', el);
          let p, q;
          try { p = parsePolyCoeffs(V(el, 'p')); q = parsePolyCoeffs(V(el, 'q')); if (q.every(x => x.isZero())) throw new Error('Nenner ist das Nullpolynom'); }
          catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; return; }
          const pn = p.map(x => x.num()), qn = q.map(x => x.num());
          const f = x => polyEval(pn, x) / polyEval(qn, x);
          const { q: s } = polyDiv(p, q);
          const sn = s.map(x => x.num());
          const qr = groupRoots(polyRoots(qn)).filter(r => Math.abs(r.im) < 1e-4);
          const pr = groupRoots(polyRoots(pn)).filter(r => Math.abs(r.im) < 1e-4);
          const holes = [], poles = [];
          qr.forEach(r => {
            const inP = pr.find(x => Math.abs(x.re - r.re) < 2e-3);
            const mp = inP ? inP.m : 0;
            if (mp >= r.m) { // hebbar: Grenzwert numerisch
              const h = 1e-5, lim = (f(r.re - h) + f(r.re + h)) / 2; holes.push({ x: r.re, y: lim, m: r.m });
            } else poles.push({ x: r.re, k: r.m - mp });
          });
          const zeros = pr.filter(r => !qr.find(x => Math.abs(x.re - r.re) < 2e-3));
          const n = p.length - 1, m = q.length - 1;
          plot.onDraw(P => {
            const C = P.P; P.clear(); P.axes();
            poles.forEach(o => P.seg(o.x, P.ymin, o.x, P.ymax, C.c2, 1.5, [6, 5]));
            P.fn(x => polyEval(sn, x), C.c3, 1.8, { dash: [7, 5] });
            P.fn(f, C.c1, 3);
            zeros.forEach(z => P.dot(z.re, 0, C.c1, 5));
            holes.forEach(o => P.dot(o.x, o.y, C.c1, 6, true));
          });
          const rx = x => fmt(x, 3);
          let h = tex(R`r(x) = \frac{${polyTex(p)}}{${polyTex(q)}}`, true);
          h += `<b>Nullstellen:</b> ${zeros.length ? zeros.map(z => rx(z.re)).join(', ') : 'keine (reellen)'}<br>`;
          h += `<b>Polstellen:</b> ${poles.length ? poles.map(o => `x = ${rx(o.x)} (Ordnung ${o.k}, ${o.k % 2 ? 'mit' : 'ohne'} Vorzeichenwechsel)`).join('; ') : 'keine'}<br>`;
          h += `<b>Hebbare Lücken:</b> ${holes.length ? holes.map(o => `x = ${rx(o.x)}, stetig fortsetzbar durch r(${rx(o.x)}) := ${rx(o.y)}`).join('; ') : 'keine'}<br>`;
          h += `<b>Asymptote:</b> deg p = ${n}, deg q = ${m} ⇒ ${tex('y = ' + polyTex(s))}` + (n > m ? ' (Polynomdivision)' : n === m ? ' (Quotient der Leitkoeffizienten)' : '');
          out.innerHTML = h;
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { const [a, c] = b.dataset.ex.split('|'); setV(el, 'p', a); setV(el, 'q', c); draw(); }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Partialbruchzerlegung mit Koeffizientenvergleich',
      html: `<div class="controls">${txt('p', 'Zähler (Koeff.):', '3 1', 130)} ${txt('r', 'Nullstellen des Nenners:', '1, -1, -1', 160)} <button class="primary" data-go>zerlegen</button></div>
        <p class="hint">Nenner = (x − r₁)(x − r₂)… – mehrfache Nullstellen mehrfach eingeben, z.B. „1, -1, -1“ = (x−1)(x+1)².</p><div class="out"></div>`,
      init(el) {
        const go = () => {
          const out = $('.out', el);
          try {
            let p = parsePolyCoeffs(V(el, 'p'));
            const rs = String(V(el, 'r')).split(/[,;\s]+/).filter(Boolean).map(Fr.parse);
            if (!rs.length) throw new Error('Bitte Nullstellen eingeben');
            const fromRoots = list => list.reduce((acc, r) => polyMulF(acc, [r.neg(), F1()]), [F1()]);
            const q = fromRoots(rs), n = rs.length;
            const linT = (r, k) => { const b = r.isZero() ? 'x' : R`(x ${r.sign() < 0 ? '+' : '-'} ${r.abs().tex()})`; return k > 1 ? (r.isZero() ? `x^{${k}}` : `${b}^{${k}}`) : b; };
            const distinct = []; rs.forEach(r => { const d = distinct.find(x => x.r.eq(r)); if (d) d.m++; else distinct.push({ r, m: 1 }); });
            let h = '';
            let poly = null;
            if (p.length - 1 >= n) { const d = polyDiv(p, q); poly = d.q; p = d.r; h += `<p>Zählergrad ≥ Nennergrad ⇒ erst Polynomdivision: polynomialer Anteil ${tex(polyTex(poly))}, Restzähler ${tex(polyTex(p))}.</p>`; }
            const qT = distinct.map(d => linT(d.r, d.m)).join('');
            const unk = []; distinct.forEach((d, i) => { for (let k = 1; k <= d.m; k++) unk.push({ r: d.r, k, name: distinct.length === 1 || d.m > 1 ? `${'ABCDEFGH'[i]}_{${k}}` : 'ABCDEFGH'[i] }); });
            h += '<p><b>1. Ansatz:</b> ' + tex(R`\frac{${polyTex(p)}}{${qT}} = ` + unk.map(u => R`\frac{${u.name}}{${linT(u.r, u.k)}}`).join(' + '), true) + '</p>';
            const cols = unk.map(u => { const rest = rs.slice(); let k = u.k; for (let i = rest.length - 1; i >= 0 && k; i--) if (rest[i].eq(u.r)) { rest.splice(i, 1); k--; } const c = fromRoots(rest); while (c.length < n) c.push(F0()); return c; });
            h += '<p><b>2. Mit dem Nenner multiplizieren:</b> ' + tex(R`${polyTex(p)} = ` + unk.map((u, j) => R`${u.name}\big(${polyTex(polyTrim(cols[j]))}\big)`).join(' + '), true) + '</p>';
            const M = []; for (let i = n - 1; i >= 0; i--) M.push(cols.map(c => c[i]).concat([p[i] || F0()]));
            const g = gauss(M, { augCols: 1 });
            h += '<p><b>3. Koeffizientenvergleich</b> (Zeilen: ' + Array.from({ length: n }, (_, i) => tex(`x^{${n - 1 - i}}`)).join(', ') + '; Spalten: ' + unk.map(u => tex(u.name)).join(', ') + '):</p>';
            h += tex(texMat(M, 1) + R`\;\rightsquigarrow\;` + texMat(g.M, 1), true);
            const sol = g.M.map(r => r[n]);
            h += '<p><b>4. Lösung:</b> ' + unk.map((u, j) => tex(`${u.name} = ${sol[j].tex()}`)).join(', &nbsp; ') + '</p>';
            const terms = unk.map((u, j) => ({ c: sol[j], d: linT(u.r, u.k) })).filter(t => !t.c.isZero());
            let res = poly ? polyTex(poly) : '';
            terms.forEach((t, i) => { const s = t.c.sign() < 0 ? ' - ' : (res || i ? ' + ' : ''); res += s + R`\frac{${t.c.abs().tex()}}{${t.d}}`; });
            h += '<div class="box tip">' + tex(R`\frac{${polyTex(poly ? polyAddF(polyMulF(poly, q), p) : p)}}{${qT}} = ${res || '0'}`, true) + '</div>';
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        $('[data-go]', el).addEventListener('click', go); el.addEventListener('change', go); go();
      },
    },
  ],
  exercises: [
    { q: R`Untersuchen Sie $r(x)=\dfrac{x^2-4}{x^2-x-2}$ auf Definitionslücken und Asymptoten.`, a: R`$r(x)=\frac{(x-2)(x+2)}{(x-2)(x+1)}$. Bei $x=2$ hebbare Lücke, Fortsetzung $r(2)=\frac{4}{3}$. Bei $x=-1$ Polstelle 1. Ordnung (mit VZW). Grade gleich ⇒ Asymptote $y=1$.` },
    { q: R`Bestimmen Sie die PBZ von $\dfrac{3x+1}{(x-1)(x+1)^2}$.`, a: R`Ansatz $\frac A{x-1}+\frac{B}{x+1}+\frac C{(x+1)^2}$. $3x+1=A(x+1)^2+B(x-1)(x+1)+C(x-1)$. $x=1$: $4=4A\Rightarrow A=1$. $x=-1$: $-2=-2C\Rightarrow C=1$. Koeffizient von $x^2$: $0=A+B\Rightarrow B=-1$. Ergebnis: $\frac1{x-1}-\frac1{x+1}+\frac1{(x+1)^2}$.` },
    { q: R`Bestimmen Sie die Asymptote von $r(x)=\dfrac{x^3+1}{x^2-1}$ für $x\to\pm\infty$.`, a: R`Polynomdivision: $x^3+1=x(x^2-1)+(x+1)$, also $r(x)=x+\frac{x+1}{x^2-1}=x+\frac1{x-1}$ (für $x\ne-1$). Schiefe Asymptote $y=x$. Außerdem hebbare Lücke bei $x=-1$, Pol bei $x=1$.` },
    { q: R`Zerlegen Sie $\dfrac{1}{x^2+x}$ und nutzen Sie das, um $\sum_{k=1}^n\frac1{k^2+k}$ zu berechnen.`, a: R`$\frac1{x(x+1)}=\frac1x-\frac1{x+1}$. Teleskopsumme: $\sum_{k=1}^n\left(\frac1k-\frac1{k+1}\right)=1-\frac1{n+1}$.` },
  ],
});
