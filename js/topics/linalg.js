'use strict';
/* =========================== Lineare Algebra (10–16) =========================== */
const LA = 'Lineare Algebra';

function inverseFr(A) {
  const n = A.length;
  const M = A.map((r, i) => r.concat(Array.from({ length: n }, (_, j) => (i === j ? F1() : F0()))));
  const g = gauss(M, { augCols: n });
  if (g.rank < n) return { inv: null, g, M };
  return { inv: g.M.map(r => r.slice(n)), g, M };
}
function detFr(A) {
  const g = gauss(A, { reduced: false });
  if (g.rank < A.length) return { det: F0(), g };
  let d = g.swaps % 2 ? new Fr(-1) : F1();
  g.M.forEach((r, i) => { d = d.mul(r[i]); });
  return { det: d, g };
}
function frNum(x) { return Fr.parse(String(Math.round(x * 1e6) / 1e6)); }
function parseMatrixParam(text, a) {
  const rows = String(text).trim().split(/\n|;/).map(r => r.trim()).filter(Boolean).map(r => r.split(/[\s,]+/).filter(Boolean).map(tok => {
    if (/[a-z]/i.test(tok)) { const v = compile(tok, ['a'])(a); if (!isFinite(v)) throw new Error(`„${tok}“ nicht auswertbar`); return frNum(v); }
    return Fr.parse(tok);
  }));
  if (!rows.length) throw new Error('Leere Matrix');
  if (rows.some(r => r.length !== rows[0].length)) throw new Error('Alle Zeilen brauchen gleich viele Einträge');
  return rows;
}
function solutionTex(sol, nv) {
  if (sol.empty) return null;
  const names = nv <= 4 ? ['x', 'y', 'z', 'w'] : Array.from({ length: nv }, (_, i) => `x_{${i + 1}}`);
  if (!sol.dirs.length) return R`L = \left\{ ${texVec(sol.part)} \right\}`;
  const params = sol.free.map(f => (nv <= 4 ? R`\lambda_{${names[f]}}` : R`\lambda_{${f + 1}}`));
  return R`L = \left\{ ${texVec(sol.part)} + ` + sol.dirs.map((d, i) => R`${params[i]}${texVec(d)}`).join(' + ') + R` \;:\; ${params.join(',')}\in\mathbb R \right\}`;
}

/* =========================== 10 Vektorräume =========================== */
topic({
  id: 'vektorraeume', nr: 10, group: LA, title: 'Vektorräume',
  teaser: 'Axiome, Untervektorräume, Linearkombination, Span',
  theory: R`
<div class="box def"><b>Vektorraum</b> über einem Körper $K$ (meist $\mathbb R$): eine Menge $V$ mit Addition $V\times V\to V$ und Skalarmultiplikation $K\times V\to V$, so dass
<ul><li>$(V,+)$ ist eine abelsche Gruppe (assoziativ, kommutativ, Nullvektor $0$, Inverse $-v$),</li>
<li>$\lambda(\mu v)=(\lambda\mu)v$, &nbsp; $1\cdot v=v$, &nbsp; $\lambda(v+w)=\lambda v+\lambda w$, &nbsp; $(\lambda+\mu)v=\lambda v+\mu v$.</li></ul></div>
<p><b>Beispiele:</b> $\mathbb R^n$; Polynome $\mathbb R[x]$ bzw. vom Grad $\le n$ ($P_n$); Matrizen $\mathbb R^{m\times n}$; Funktionen $\{f:\mathbb R\to\mathbb R\}$; Folgen.</p>
<div class="box satz"><b>Untervektorraum-Kriterium.</b> $U\subseteq V$ ist ein Untervektorraum (UVR) genau dann, wenn
<ol><li>$0\in U$ (bzw. $U\ne\emptyset$),</li><li>$u,w\in U\Rightarrow u+w\in U$,</li><li>$u\in U,\lambda\in K\Rightarrow\lambda u\in U$.</li></ol></div>
<div class="box tip"><b>Schnelltest:</b> Liegt $0$ nicht in $U$, ist $U$ kein UVR. Lösungsmengen <i>homogener</i> LGS $\{x: Ax=0\}$ sind immer UVR; „$=1$“, „$\ge$“, Produkte $xy$, Quadrate $x^2$ in der Bedingung sind Warnsignale.</div>
<h3>Linearkombination und Spann</h3>
<p>Eine <b>Linearkombination</b> von $v_1,\dots,v_k$ ist $\lambda_1v_1+\dots+\lambda_kv_k$. Der <b>Spann</b> (lineare Hülle, Erzeugnis)
$$\operatorname{span}(v_1,\dots,v_k)=\{\lambda_1v_1+\dots+\lambda_kv_k:\lambda_i\in K\}$$
ist der kleinste UVR, der alle $v_i$ enthält.</p>
<p>Schnitt $U\cap W$ zweier UVR ist ein UVR, die Vereinigung $U\cup W$ i.A. <b>nicht</b> (aber die Summe $U+W=\{u+w\}$).</p>`,
  widgets: [
    {
      title: 'Linearkombinationen λv + μw in ℝ²',
      html: `<div class="controls">${sl('l', 'λ =', -3, 3, 0.1, 1.5)} ${sl('m', 'μ =', -3, 3, 0.1, 1)} ${chk('span', 'alle Linearkombinationen andeuten', true)}</div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe v und w. Liegen sie auf einer Geraden durch 0, schrumpft der Spann zu dieser Geraden.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -6, xmax: 6, ymin: -5, ymax: 5, equal: true, height: 420 });
        const v = plot.drag({ x: 2, y: 0.5 }, { snap: 0.5 }), w = plot.drag({ x: 0.5, y: 1.5 }, { snap: 0.5 });
        const draw = () => plot.onDraw(p => {
          const P = p.P, l = V(el, 'l'), m = V(el, 'm');
          p.clear();
          const det = v.x * w.y - v.y * w.x;
          if (V(el, 'span')) {
            if (Math.abs(det) > 1e-9) p.hband(p.ymin, p.ymax, alpha(P.c3, .07));
            else if (Math.hypot(v.x, v.y) + Math.hypot(w.x, w.y) > 0) { const d = Math.hypot(v.x, v.y) > 0 ? v : w; p.line(0, 0, d.x, d.y, alpha(P.c3, .6), 6); }
            for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) p.dot(i * v.x + j * w.x, i * v.y + j * w.y, alpha(P.c3, .5), 2.5);
          }
          p.axes();
          const r = [l * v.x + m * w.x, l * v.y + m * w.y];
          p.arrow(0, 0, l * v.x, l * v.y, alpha(P.c1, .5), 2); p.arrow(l * v.x, l * v.y, r[0], r[1], alpha(P.c2, .5), 2);
          p.arrow(0, 0, v.x, v.y, P.c1, 3, 'v'); p.arrow(0, 0, w.x, w.y, P.c2, 3, 'w');
          p.arrow(0, 0, r[0], r[1], P.c4, 3, 'λv+μw');
          $('.out', el).innerHTML = tex(R`${fmt(l, 1)}\begin{pmatrix}${fmt(v.x, 1)}\\${fmt(v.y, 1)}\end{pmatrix} + ${fmt(m, 1)}\begin{pmatrix}${fmt(w.x, 1)}\\${fmt(w.y, 1)}\end{pmatrix} = \begin{pmatrix}${fmt(r[0], 2)}\\${fmt(r[1], 2)}\end{pmatrix}`) + ' &nbsp; ' +
            (Math.abs(det) > 1e-9 ? '<span class="good">v, w linear unabhängig ⇒ span(v, w) = ℝ²</span>' : '<span class="bad">v, w linear abhängig ⇒ span(v, w) ist nur eine Gerade (oder {0})</span>');
        });
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Untervektorraum oder nicht?',
      html: '',
      init(el) {
        const items = [
          { q: R`$U=\{(x,y)\in\mathbb R^2: x+2y=0\}$`, a: true, why: 'Lösungsmenge eines homogenen LGS: enthält 0, abgeschlossen unter + und ·.' },
          { q: R`$U=\{(x,y)\in\mathbb R^2: x+2y=1\}$`, a: false, why: R`$(0,0)\notin U$, da $0\ne1$.` },
          { q: R`$U=\{(x,y)\in\mathbb R^2: xy=0\}$`, a: false, why: R`$(1,0),(0,1)\in U$, aber $(1,1)\notin U$ – nicht abgeschlossen unter Addition.` },
          { q: R`$U=\{(x,y)\in\mathbb R^2: x\ge0\}$`, a: false, why: R`$(1,0)\in U$, aber $(-1)\cdot(1,0)\notin U$.` },
          { q: R`$U=\{(x,y,z)\in\mathbb R^3: x=y=z\}$`, a: true, why: R`$U=\operatorname{span}\big((1,1,1)\big)$.` },
          { q: R`$U=\{p\in P_2: p(1)=0\}$`, a: true, why: R`$0(1)=0$; $(p+q)(1)=p(1)+q(1)=0$; $(\lambda p)(1)=\lambda p(1)=0$.` },
          { q: R`$U=\{f:\mathbb R\to\mathbb R \mid f(0)=1\}$`, a: false, why: 'Die Nullfunktion liegt nicht in U.' },
          { q: R`$U=\{A\in\mathbb R^{2\times2}: A^T=A\}$ (symmetrische Matrizen)`, a: true, why: R`$(A+B)^T=A^T+B^T=A+B$, $(\lambda A)^T=\lambda A^T$.` },
          { q: R`$U=\{(x,y)\in\mathbb R^2: x^2=y^2\}$`, a: false, why: R`$(1,1)+(1,-1)=(2,0)\notin U$.` },
          { q: R`$U=\{A\in\mathbb R^{2\times 2}: \det A=0\}$`, a: false, why: R`$\begin{pmatrix}1&0\\0&0\end{pmatrix}+\begin{pmatrix}0&0\\0&1\end{pmatrix}=E$ hat Determinante 1.` },
        ];
        el.innerHTML = quizHtml(items.map(i => ({ ...i, yes: 'UVR', no: 'kein UVR' }))); renderMath(el); quizInit(el, items);
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie: $U=\{(x,y,z)\in\mathbb R^3: x-y+2z=0\}$ ist ein UVR des $\mathbb R^3$.`,
      a: R`(1) $0-0+0=0$ ⇒ $0\in U$. (2) Für $u,w\in U$: $(u_1+w_1)-(u_2+w_2)+2(u_3+w_3)=(u_1-u_2+2u_3)+(w_1-w_2+2w_3)=0+0$. (3) $\lambda u_1-\lambda u_2+2\lambda u_3=\lambda\cdot0=0$.` },
    { q: R`Ist $(1,2,3)\in\operatorname{span}\big((1,0,1),(0,1,1)\big)$?`,
      a: R`Ansatz $\lambda(1,0,1)+\mu(0,1,1)=(1,2,3)$: $\lambda=1$, $\mu=2$, dritte Komponente $\lambda+\mu=3$ ✓. Ja.` },
    { q: R`Zeigen Sie: Die Vereinigung zweier UVR ist i.A. kein UVR.`,
      a: R`$U=\operatorname{span}(e_1)$, $W=\operatorname{span}(e_2)$ in $\mathbb R^2$: $e_1,e_2\in U\cup W$, aber $e_1+e_2=(1,1)\notin U\cup W$.` },
    { q: R`Ist $\{f:\mathbb R\to\mathbb R\mid f \text{ ist gerade}\}$ ein UVR des Funktionenraums?`,
      a: R`Ja: Nullfunktion ist gerade; $(f+g)(-x)=f(-x)+g(-x)=f(x)+g(x)$; $(\lambda f)(-x)=\lambda f(x)$.` },
  ],
});

/* =========================== 11 Basis und Dimension =========================== */
function rot3([x, y, z], yaw, pitch) {
  const x1 = x * Math.cos(yaw) - y * Math.sin(yaw), y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
  return [x1, y1 * Math.sin(pitch) + z * Math.cos(pitch)];
}
topic({
  id: 'basis-dimension', nr: 11, group: LA, title: 'Basis und Dimension',
  teaser: 'Lineare Unabhängigkeit, Basis, Dimension, Koordinaten',
  theory: R`
<div class="box def"><b>Linear unabhängig:</b> $v_1,\dots,v_k$ heißen linear unabhängig, wenn
$$\lambda_1v_1+\dots+\lambda_kv_k=0 \;\Rightarrow\; \lambda_1=\dots=\lambda_k=0.$$
Sonst linear abhängig – dann ist (mind.) ein $v_i$ Linearkombination der anderen.</div>
<div class="box def"><b>Basis</b> von $V$: linear unabhängiges Erzeugendensystem. Äquivalent: jedes $v\in V$ ist <i>eindeutig</i> als Linearkombination der Basisvektoren darstellbar. <br>
<b>Dimension</b> $\dim V$ = Anzahl der Basisvektoren (für alle Basen gleich!).</div>
<p><b>Standardbasen:</b> $\mathbb R^n$: $e_1,\dots,e_n$ ($\dim=n$); &nbsp; $P_n$: $1,x,\dots,x^n$ ($\dim=n+1$); &nbsp; $\mathbb R^{m\times n}$: $E_{ij}$ ($\dim=mn$).</p>
<div class="box satz"><b>Wichtige Sätze</b> (für $\dim V=n$):
<ul><li>Mehr als $n$ Vektoren sind linear abhängig; weniger als $n$ erzeugen $V$ nicht.</li>
<li>$n$ linear unabhängige Vektoren bilden bereits eine Basis (ebenso $n$ erzeugende).</li>
<li><b>Basisergänzungssatz:</b> Jede linear unabhängige Familie lässt sich zu einer Basis ergänzen.</li>
<li><b>Austauschlemma (Steinitz):</b> Man kann Basisvektoren gegen geeignete Vektoren austauschen.</li>
<li>$U\subseteq V$ UVR ⇒ $\dim U\le\dim V$, Gleichheit genau dann, wenn $U=V$.</li>
<li><b>Dimensionsformel:</b> $\dim(U+W)=\dim U+\dim W-\dim(U\cap W)$.</li></ul></div>
<div class="box tip"><b>Rezept „linear unabhängig?“</b> Vektoren als Spalten (oder Zeilen) einer Matrix schreiben, Gauß: Rang = Anzahl der Vektoren ⇔ linear unabhängig. Im $\mathbb R^n$ mit $n$ Vektoren auch: $\det\ne0$.</div>`,
  widgets: [
    {
      title: 'Basis = Koordinatensystem (ℝ²)',
      html: `<div class="pl"></div><div class="out"></div><p class="hint">Ziehe die Basisvektoren b₁ (blau), b₂ (rot) und den Punkt x (lila). Das schiefe Gitter zeigt die Koordinaten bezüglich B.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -6, xmax: 6, ymin: -5, ymax: 5, equal: true, height: 440 });
        const b1 = plot.drag({ x: 2, y: 0.5 }, { snap: 0.5 }), b2 = plot.drag({ x: 0.5, y: 1.5 }, { snap: 0.5 }), x = plot.drag({ x: 3, y: 3.5 }, { snap: 0.25 });
        const draw = () => plot.onDraw(p => {
          const P = p.P; p.clear(); p.axes({ labels: false });
          const det = b1.x * b2.y - b1.y * b2.x;
          if (Math.abs(det) > 1e-9) {
            for (let k = -12; k <= 12; k++) { p.line(k * b1.x, k * b1.y, b2.x, b2.y, alpha(P.c2, .25), 1); p.line(k * b2.x, k * b2.y, b1.x, b1.y, alpha(P.c1, .25), 1); }
            const c1 = (x.x * b2.y - x.y * b2.x) / det, c2 = (b1.x * x.y - b1.y * x.x) / det;
            p.arrow(0, 0, c1 * b1.x, c1 * b1.y, alpha(P.c1, .55), 2); p.arrow(c1 * b1.x, c1 * b1.y, x.x, x.y, alpha(P.c2, .55), 2);
            $('.out', el).innerHTML = tex(R`x = \begin{pmatrix}${fmt(x.x, 2)}\\${fmt(x.y, 2)}\end{pmatrix} = ${fmt(c1, 3)}\,b_1 + ${fmt(c2, 3)}\,b_2 \quad\Rightarrow\quad [x]_B = \begin{pmatrix}${fmt(c1, 3)}\\${fmt(c2, 3)}\end{pmatrix}`) +
              ` &nbsp; <span class="muted">(det(b₁ b₂) = ${fmt(det, 2)} ≠ 0 ⇒ Basis)</span>`;
          } else $('.out', el).innerHTML = '<span class="bad">b₁ und b₂ sind linear abhängig – keine Basis des ℝ². Nicht jeder Punkt ist darstellbar, und die Darstellung ist nicht eindeutig.</span>';
          p.arrow(0, 0, b1.x, b1.y, P.c1, 3, 'b₁'); p.arrow(0, 0, b2.x, b2.y, P.c2, 3, 'b₂');
          p.dot(x.x, x.y, P.c4, 7); p.label('x', x.x, x.y, P.c4);
        });
        draw();
      },
    },
    {
      title: 'Spann von Vektoren im ℝ³ (3D, mit der Maus drehen)',
      html: `<div class="controls">${txt('v1', 'v₁ =', '1 0 1', 90)} ${txt('v2', 'v₂ =', '0 1 1', 90)} ${txt('v3', 'v₃ =', '1 1 2', 90)}</div>
        <div class="btns" style="margin-bottom:8px"><button data-ex="1 0 0|0 1 0|0 0 1">Standardbasis</button><button data-ex="1 0 1|0 1 1|1 1 2">abhängig (Ebene)</button><button data-ex="1 2 1|2 4 2|-1 -2 -1">alle parallel (Gerade)</button><button data-ex="1 1 0|0 1 1|1 0 1">unabhängig</button></div>
        <div class="pl"></div><div class="out"></div><p class="hint">Leeres Feld = Vektor weglassen. Ziehe im Bild, um die Ansicht zu drehen.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -4, xmax: 4, ymin: -3.5, ymax: 3.5, equal: true, height: 420 });
        let yaw = -0.6, pitch = 0.45, dragging = null;
        plot.cv.addEventListener('pointerdown', e => { dragging = [e.clientX, e.clientY, yaw, pitch]; plot.cv.setPointerCapture(e.pointerId); });
        plot.cv.addEventListener('pointermove', e => { if (!dragging) return; yaw = dragging[2] + (e.clientX - dragging[0]) * 0.01; pitch = clamp(dragging[3] + (e.clientY - dragging[1]) * 0.01, -1.4, 1.4); plot.render(); });
        plot.cv.addEventListener('pointerup', () => { dragging = null; });
        const draw = () => {
          let vs;
          try { vs = ['v1', 'v2', 'v3'].map(k => V(el, k).trim()).filter(Boolean).map(s => { const r = s.split(/[\s,]+/).map(Fr.parse); if (r.length !== 3) throw new Error('Jeder Vektor braucht 3 Einträge'); return r; }); }
          catch (e) { $('.out', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
          const vn = vs.map(v => v.map(x => x.num()));
          const g = vs.length ? gauss(vs[0].map((_, i) => vs.map(v => v[i]))) : { rank: 0, M: [], pivots: [] };
          const rank = g.rank;
          // Orthonormalbasis des Spanns (Gram-Schmidt) für die Darstellung
          const ob = [];
          vn.forEach(v => { let u = v.slice(); ob.forEach(o => { const d = u[0] * o[0] + u[1] * o[1] + u[2] * o[2]; u = u.map((x, i) => x - d * o[i]); }); const n = Math.hypot(...u); if (n > 1e-9) ob.push(u.map(x => x / n)); });
          plot.onDraw(p => {
            const P = p.P, pr = v => rot3(v, yaw, pitch);
            const seg3 = (a, b, c, lw, dash) => { const A = pr(a), B = pr(b); p.seg(A[0], A[1], B[0], B[1], c, lw, dash); };
            p.clear();
            if (rank === 3) { const s = 2.5; const cs = [-s, s]; cs.forEach(a => cs.forEach(b => { seg3([-s, a, b], [s, a, b], alpha(P.c3, .5), 1); seg3([a, -s, b], [a, s, b], alpha(P.c3, .5), 1); seg3([a, b, -s], [a, b, s], alpha(P.c3, .5), 1); })); }
            if (rank === 2) {
              const [u, w] = ob, s = 3, pt = (a, b) => pr(u.map((x, i) => a * x + b * w[i]));
              p.poly([pt(-s, -s), pt(s, -s), pt(s, s), pt(-s, s)], alpha(P.c3, .16), alpha(P.c3, .6));
              for (let k = -s; k <= s; k++) { const A = pt(k, -s), B = pt(k, s), C = pt(-s, k), D = pt(s, k); p.seg(A[0], A[1], B[0], B[1], alpha(P.c3, .3), 1); p.seg(C[0], C[1], D[0], D[1], alpha(P.c3, .3), 1); }
            }
            if (rank === 1) { const u = ob[0]; seg3(u.map(x => -4 * x), u.map(x => 4 * x), alpha(P.c3, .7), 5); }
            [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']].forEach(([e, l]) => { seg3(e.map(x => -3 * x), e.map(x => 3 * x), P.axis, 1.2); const t = pr(e.map(x => 3.2 * x)); p.label(l, t[0], t[1], P.muted, { dx: 0, dy: 0, align: 'center', base: 'middle' }); });
            const cols = [P.c1, P.c2, P.c5];
            vn.forEach((v, i) => { const t = pr(v); p.arrow(0, 0, t[0], t[1], cols[i], 3, 'v' + '₁₂₃'[i]); });
          });
          const names = ['{0} (Punkt)', 'eine Gerade durch 0', 'eine Ebene durch 0', 'der ganze ℝ³'];
          $('.out', el).innerHTML = `Rang = ${rank} ⇒ span = <b>${names[rank]}</b>, dim = ${rank}. ` +
            (rank === vs.length ? '<span class="good">Die Vektoren sind linear unabhängig' + (vs.length === 3 ? ' und bilden eine Basis des ℝ³.' : '.') + '</span>' : '<span class="bad">Die Vektoren sind linear abhängig.</span>');
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { const [a, c, d] = b.dataset.ex.split('|'); setV(el, 'v1', a); setV(el, 'v2', c); setV(el, 'v3', d); draw(); }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Lineare Unabhängigkeit prüfen (beliebiges ℝⁿ)',
      html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>Vektoren<br><small class="muted">(eine Zeile pro Vektor)</small></span><textarea data-id="v" rows="4" cols="22">1 2 0 1
0 1 1 2
1 3 1 3</textarea></label><button class="primary" data-go>prüfen</button></div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const out = $('.out', el);
          try {
            const vs = parseMatrix(V(el, 'v'));
            const A = vs[0].map((_, i) => vs.map(v => v[i])); // Vektoren als Spalten
            const g = gauss(A);
            let h = `<p>Vektoren als <b>Spalten</b> einer Matrix, dann Gauß. Die Frage ist, ob ${tex(R`\lambda_1v_1+\dots+\lambda_kv_k=0`)} nur die triviale Lösung hat.</p>` + stepsHtml(A, g.steps);
            h += `<p><b>Rang ${g.rank}</b> bei ${vs.length} Vektoren ⇒ `;
            if (g.rank === vs.length) h += '<span class="good">linear unabhängig</span>' + (vs.length === vs[0].length ? ` – und eine Basis des ℝ${'⁰¹²³⁴⁵⁶⁷⁸⁹'[vs[0].length] || ''}.` : '.') + '</p>';
            else {
              const k = kernelFromRref(g.M, g.pivots, vs.length)[0];
              const comb = k.map((c, i) => (c.isZero() ? '' : `${c.sign() < 0 ? '-' : '+'} ${c.abs().isOne() ? '' : c.abs().tex()}\\,v_{${i + 1}}`)).filter(Boolean).join(' ').replace(/^\+\s*/, '');
              h += `<span class="bad">linear abhängig</span>. Nichttriviale Kombination: ${tex(comb + ' = 0')}</p>`;
            }
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        $('[data-go]', el).addEventListener('click', go); go();
      },
    },
  ],
  exercises: [
    { q: R`Sind $(1,1,0),(0,1,1),(1,0,1)$ linear unabhängig?`, a: R`Gauß auf $\begin{pmatrix}1&0&1\\1&1&0\\0&1&1\end{pmatrix}$: $Z_2-Z_1$: $(0,1,-1)$, $Z_3-Z_2$: $(0,0,2)$. Rang 3 ⇒ linear unabhängig, also Basis des $\mathbb R^3$.` },
    { q: R`Bestimmen Sie eine Basis und die Dimension von $U=\{(x,y,z,w)\in\mathbb R^4: x+y=0,\ z-2w=0\}$.`, a: R`Freie Variablen $y,w$: $x=-y$, $z=2w$. $(x,y,z,w)=y(-1,1,0,0)+w(0,0,2,1)$. Basis $\{(-1,1,0,0),(0,0,2,1)\}$, $\dim U=2$.` },
    { q: R`Sind $1,\ 1+x,\ (1+x)^2$ eine Basis von $P_2$?`, a: R`Es sind 3 Vektoren in einem 3-dimensionalen Raum; linear unabhängig, da die Grade $0,1,2$ verschieden sind (Koeffizientenvergleich von oben nach unten liefert nacheinander $\lambda_3=\lambda_2=\lambda_1=0$). Also ja.` },
    { q: R`$U,W\subseteq\mathbb R^5$ mit $\dim U=3$, $\dim W=4$. Was lässt sich über $\dim(U\cap W)$ sagen?`, a: R`$\dim(U\cap W)=\dim U+\dim W-\dim(U+W)\ge 3+4-5=2$, und $\le\dim U=3$. Also $2\le\dim(U\cap W)\le3$.` },
  ],
});

/* =========================== 12 Matrizen =========================== */
topic({
  id: 'matrizen', nr: 12, group: LA, title: 'Matrizen',
  teaser: 'Matrixprodukt, Transponierte, Inverse, Rechenregeln',
  theory: R`
<div class="box def"><b>Matrixprodukt:</b> Für $A\in K^{m\times n}$, $B\in K^{n\times p}$ ist $AB\in K^{m\times p}$ mit
$$(AB)_{ij}=\sum_{k=1}^n a_{ik}b_{kj} \qquad \text{(„Zeile $i$ von $A$ mal Spalte $j$ von $B$“).}$$
Nur definiert, wenn <b>Spaltenzahl von $A$ = Zeilenzahl von $B$</b>.</div>
<div class="box warn"><b>Achtung:</b> Im Allgemeinen ist $AB\ne BA$! Auch $AB=0$ ist möglich, ohne dass $A=0$ oder $B=0$.</div>
<div class="box satz"><b>Rechenregeln:</b> $(AB)C=A(BC)$, &nbsp; $A(B+C)=AB+AC$, &nbsp; $AE=EA=A$, &nbsp; $(AB)^T=B^TA^T$, &nbsp; $(A^T)^T=A$.</div>
<h3>Inverse Matrix</h3>
<p>$A\in K^{n\times n}$ heißt <b>invertierbar</b>, wenn es $A^{-1}$ gibt mit $AA^{-1}=A^{-1}A=E$. Äquivalent: $\operatorname{Rang}A=n$ ⇔ $Ax=0$ hat nur $x=0$ ⇔ $\det A\ne0$.</p>
<div class="box satz">$(AB)^{-1}=B^{-1}A^{-1}$, &nbsp; $(A^{-1})^{-1}=A$, &nbsp; $(A^T)^{-1}=(A^{-1})^T$.<br>
$2\times2$: $\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\dfrac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$ (falls $ad-bc\ne0$). Allgemein: Gauß mit $(A\,|\,E)\rightsquigarrow(E\,|\,A^{-1})$.</div>
<h3>Besondere Matrizen</h3>
<p>Einheitsmatrix $E$ (bzw. $I$), Diagonalmatrix, obere Dreiecksmatrix, symmetrisch ($A^T=A$), schiefsymmetrisch ($A^T=-A$), nilpotent ($A^k=0$).</p>
<h3>Determinante (Kurzüberblick)</h3>
<p>$\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc$; $3\times3$ mit Sarrus oder Laplace-Entwicklung. $\det(AB)=\det A\det B$, $\det A^T=\det A$. Geometrisch: Flächen-/Volumenfaktor der Abbildung $x\mapsto Ax$.</p>`,
  widgets: [
    {
      title: 'Matrixmultiplikation: Zeile mal Spalte',
      html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>A =</span><textarea data-id="A" rows="3" cols="14">1 2 0
-1 3 1</textarea></label>
        <label class="fld" style="align-items:flex-start"><span>B =</span><textarea data-id="B" rows="3" cols="14">2 1
0 -1
4 1</textarea></label><div class="btns"><button data-swap>A ↔ B tauschen</button></div></div>
        <div class="mm"></div><div class="out"></div><p class="hint">Fahre mit der Maus über einen Eintrag des Ergebnisses.</p>`,
      init(el) {
        const go = () => {
          const mm = $('.mm', el), out = $('.out', el);
          let A, B;
          try { A = parseMatrix(V(el, 'A')); B = parseMatrix(V(el, 'B')); } catch (e) { mm.innerHTML = `<span class="bad">${e.message}</span>`; out.innerHTML = ''; return; }
          if (A[0].length !== B.length) { mm.innerHTML = `<span class="bad">Nicht definiert: A ist ${A.length}×${A[0].length}, B ist ${B.length}×${B[0].length}. Spaltenzahl von A (${A[0].length}) ≠ Zeilenzahl von B (${B.length}).</span>`; out.innerHTML = ''; return; }
          const C = matMul(A, B);
          const tbl = (M, cls) => `<table class="t ${cls}">${M.map((r, i) => `<tr>${r.map((x, j) => `<td data-i="${i}" data-j="${j}">${tex(x.tex())}</td>`).join('')}</tr>`).join('')}</table>`;
          mm.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center"><div><div class="muted">A (${A.length}×${A[0].length})</div>${tbl(A, 'mA')}</div><div style="font-size:22px">·</div>
            <div><div class="muted">B (${B.length}×${B[0].length})</div>${tbl(B, 'mB')}</div><div style="font-size:22px">=</div><div><div class="muted">AB (${C.length}×${C[0].length})</div>${tbl(C, 'mC')}</div></div>`;
          const hl = (i, j) => {
            $$('.mA td', mm).forEach(td => { td.style.background = +td.dataset.i === i ? alpha('var(--c1)', .22) : ''; });
            $$('.mB td', mm).forEach(td => { td.style.background = +td.dataset.j === j ? alpha('var(--c2)', .22) : ''; });
            $$('.mC td', mm).forEach(td => { td.style.background = (+td.dataset.i === i && +td.dataset.j === j) ? alpha('var(--c4)', .25) : ''; });
            out.innerHTML = tex(R`(AB)_{${i + 1}${j + 1}} = ` + A[i].map((a, k) => `${a.ptex()}\\cdot ${B[k][j].ptex()}`).join(' + ') + ` = ${C[i][j].tex()}`, true);
          };
          $$('.mC td', mm).forEach(td => td.addEventListener('mouseenter', () => hl(+td.dataset.i, +td.dataset.j)));
          hl(0, 0);
        };
        $('[data-swap]', el).addEventListener('click', () => { const a = V(el, 'A'); setV(el, 'A', V(el, 'B')); setV(el, 'B', a); go(); });
        el.addEventListener('input', go); go();
      },
    },
    {
      title: 'Matrix-Rechner (exakt mit Brüchen)',
      html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>A =</span><textarea data-id="A" rows="3" cols="14">2 1 0
1 1 1
0 1 3</textarea></label>
        <label class="fld" style="align-items:flex-start"><span>B =</span><textarea data-id="B" rows="3" cols="14">1 0 1
0 2 0
1 0 0</textarea></label>
        ${sel('op', 'Operation:', [['AB', 'A·B'], ['BA', 'B·A'], ['sum', 'A + B'], ['T', 'Aᵀ'], ['sq', 'A²'], ['inv', 'A⁻¹'], ['det', 'det A']], 'inv')}</div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const out = $('.out', el);
          try {
            const A = parseMatrix(V(el, 'A')), op = V(el, 'op');
            const need = ['AB', 'BA', 'sum'].includes(op);
            const B = need ? parseMatrix(V(el, 'B')) : null;
            const sq = A.length === A[0].length;
            let h = '';
            if (op === 'AB' || op === 'BA') {
              const [X, Y, n] = op === 'AB' ? [A, B, 'AB'] : [B, A, 'BA'];
              if (X[0].length !== Y.length) throw new Error(`${n} ist nicht definiert (Formate passen nicht).`);
              h = tex(`${n} = ` + texMat(matMul(X, Y)), true);
              if (sq && B.length === B[0].length && A.length === B.length) { const ab = matMul(A, B), ba = matMul(B, A); const eq = ab.every((r, i) => r.every((x, j) => x.eq(ba[i][j]))); h += `<p class="${eq ? 'good' : 'muted'}">${eq ? 'Hier gilt zufällig AB = BA.' : 'Vergleiche mit der anderen Reihenfolge: AB ≠ BA.'}</p>`; }
            } else if (op === 'sum') {
              if (A.length !== B.length || A[0].length !== B[0].length) throw new Error('A und B müssen dasselbe Format haben.');
              h = tex('A+B=' + texMat(A.map((r, i) => r.map((x, j) => x.add(B[i][j])))), true);
            } else if (op === 'T') h = tex('A^T=' + texMat(A[0].map((_, j) => A.map(r => r[j]))), true);
            else {
              if (!sq) throw new Error('A muss quadratisch sein.');
              if (op === 'sq') h = tex('A^2=' + texMat(matMul(A, A)), true);
              if (op === 'det') { const { det, g } = detFr(A); h = '<p>Gauß bis zur Stufenform (Zeilentausch ändert das Vorzeichen, Addition eines Vielfachen ändert nichts):</p>' + stepsHtml(A, g.steps) + tex(R`\det A = ${g.swaps % 2 ? '-' : ''}` + (g.rank < A.length ? '0' : g.M.map((r, i) => r[i].ptex()).join(R`\cdot`)) + ` = ${det.tex()}`, true); }
              if (op === 'inv') {
                const { inv, g, M } = inverseFr(A);
                h = `<p>${tex(R`(A\,|\,E)\rightsquigarrow(E\,|\,A^{-1})`)}:</p>` + stepsHtml(M, g.steps, A.length);
                h += inv ? tex('A^{-1}=' + texMat(inv), true) + '<p class="hint">Probe: A·A⁻¹ = E.</p>' : `<p class="bad">Rang ${g.rank} &lt; ${A.length}: A ist nicht invertierbar.</p>`;
              }
            }
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        el.addEventListener('input', go); el.addEventListener('change', go); go();
      },
    },
  ],
  exercises: [
    { q: R`Berechnen Sie $AB$ und $BA$ für $A=\begin{pmatrix}1&2\\0&1\end{pmatrix}$, $B=\begin{pmatrix}0&1\\1&0\end{pmatrix}$.`, a: R`$AB=\begin{pmatrix}2&1\\1&0\end{pmatrix}$, $BA=\begin{pmatrix}0&1\\1&2\end{pmatrix}$. Verschieden!` },
    { q: R`Finden Sie $A,B\ne0$ mit $AB=0$.`, a: R`$A=B=\begin{pmatrix}0&1\\0&0\end{pmatrix}$: $A^2=0$ (nilpotent).` },
    { q: R`Zeigen Sie: Sind $A,B$ invertierbar, so ist $(AB)^{-1}=B^{-1}A^{-1}$.`, a: R`$(AB)(B^{-1}A^{-1})=A(BB^{-1})A^{-1}=AEA^{-1}=E$ und ebenso $(B^{-1}A^{-1})(AB)=E$.` },
    { q: R`Invertieren Sie $A=\begin{pmatrix}2&1\\5&3\end{pmatrix}$.`, a: R`$\det A=6-5=1$, also $A^{-1}=\begin{pmatrix}3&-1\\-5&2\end{pmatrix}$.` },
    { q: R`Sei $A^2=A$ und $A$ invertierbar. Zeigen Sie $A=E$.`, a: R`Multipliziere $A^2=A$ von links mit $A^{-1}$: $A=E$.` },
  ],
});

/* =========================== 13 Lineare Gleichungssysteme =========================== */
const LGS_EX = {
  uniq: '1 1 1 6\n1 -1 2 5\n2 1 -1 1',
  inf: '1 2 -1 3\n2 4 -2 6\n1 0 1 1',
  none: '1 1 2\n2 2 5',
  par1: '1 a 1\na 1 1',
  par2: '1 1 1 1\n1 a 1 2\n1 1 a 3',
};
topic({
  id: 'lgs', nr: 13, group: LA, title: 'Lineare Gleichungssysteme',
  teaser: 'Gauß-Algorithmus, Lösbarkeit, Lösungsmenge',
  theory: R`
<p>Ein LGS $Ax=b$ mit $A\in K^{m\times n}$ ($m$ Gleichungen, $n$ Unbekannte) schreibt man als <b>erweiterte Koeffizientenmatrix</b> $(A\,|\,b)$.</p>
<div class="box def"><b>Elementare Zeilenumformungen</b> (ändern die Lösungsmenge nicht):
<ol><li>Zwei Zeilen vertauschen,</li><li>eine Zeile mit $\lambda\ne0$ multiplizieren,</li><li>ein Vielfaches einer Zeile zu einer anderen addieren.</li></ol></div>
<div class="box def"><b>Zeilenstufenform:</b> Jede Zeile beginnt mit mehr Nullen als die vorige; Nullzeilen unten. Die ersten Nicht-Null-Einträge heißen <b>Pivots</b>. Reduzierte Form: Pivots $=1$, darüber und darunter Nullen.</div>
<div class="box satz"><b>Lösbarkeit</b> (mit $r=\operatorname{Rang}A$):
<ul><li>$\operatorname{Rang}A<\operatorname{Rang}(A|b)$ (Zeile $0\cdots0\,|\,c$ mit $c\ne0$): <b>keine Lösung</b>.</li>
<li>$\operatorname{Rang}A=\operatorname{Rang}(A|b)=n$: <b>genau eine</b> Lösung.</li>
<li>$\operatorname{Rang}A=\operatorname{Rang}(A|b)<n$: <b>unendlich viele</b>, mit $n-r$ freien Parametern.</li></ul></div>
<div class="box satz"><b>Struktur:</b> $L = x_p + \ker A$ – eine spezielle Lösung plus alle Lösungen des homogenen Systems $Ax=0$. Homogene Systeme sind immer lösbar ($x=0$).</div>
<div class="box tip"><b>Ablesen:</b> Spalten ohne Pivot ↔ freie Variablen (Parameter $\lambda,\mu,\dots$). Pivot-Variablen von unten nach oben durch die freien ausdrücken.</div>`,
  widgets: [
    {
      title: 'Gauß-Algorithmus mit allen Schritten',
      html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>(A | b) =<br><small class="muted">letzte Spalte = b</small></span><textarea data-id="M" rows="4" cols="20">${LGS_EX.uniq}</textarea></label>
        <div><div class="btns" style="margin-bottom:8px"><button data-ex="uniq">eindeutig</button><button data-ex="inf">unendlich viele</button><button data-ex="none">keine Lösung</button><button data-ex="par1">mit Parameter a</button><button data-ex="par2">Parameter a (3×3)</button></div>
        ${sl('a', 'Parameter a =', -4, 4, 0.5, 2)}<p class="hint" style="margin:4px 0 0">Einträge dürfen den Parameter a enthalten (z.B. a, a-1, 2*a).</p></div></div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const out = $('.out', el);
          try {
            const M = parseMatrixParam(V(el, 'M'), V(el, 'a'));
            const nv = M[0].length - 1; if (nv < 1) throw new Error('Mindestens eine Spalte für A und eine für b');
            const g = gauss(M, { augCols: 1 });
            let h = stepsHtml(M, g.steps, 1);
            const sol = solveFromRref(g.M, g.pivots, nv);
            const rA = g.rank, rAb = gauss(M).rank;
            h += `<p>${tex(R`\operatorname{Rang}A = ${rA},\ \operatorname{Rang}(A|b) = ${rAb},\ n = ${nv}`)} ⇒ `;
            if (sol.empty) h += `<span class="bad">keine Lösung</span> (Zeile ${sol.row + 1} lautet ${tex(R`0 = ${g.M[sol.row][nv].tex()}`)}).</p>`;
            else h += (sol.dirs.length ? `<span class="good">unendlich viele Lösungen</span>, ${sol.dirs.length} freie(r) Parameter:` : '<span class="good">genau eine Lösung:</span>') + '</p>' + tex(solutionTex(sol, nv), true);
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { setV(el, 'M', LGS_EX[b.dataset.ex]); go(); }));
        el.addEventListener('input', go); go();
      },
    },
    {
      title: 'Selbst rechnen: Zeilenumformungen per Klick',
      html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>Start:</span><textarea data-id="M" rows="3" cols="18">2 4 -2 2
4 9 -3 8
-2 -3 7 10</textarea></label><button data-load>laden</button></div>
        <div class="cur"></div>
        <div class="controls">
          ${sel('op', '', [['add', 'Zᵢ + c · Zⱼ'], ['mul', 'Zᵢ · c'], ['swap', 'Zᵢ ↔ Zⱼ']], 'add')}
          <label class="fld">i = <select data-id="i"></select></label><label class="fld">j = <select data-id="j"></select></label>
          ${txt('c', 'c =', '-2', 60)} <button class="primary" data-apply>anwenden</button> <button data-undo>↶ rückgängig</button></div>
        <div class="hist hint"></div>`,
      init(el) {
        let M, hist = [];
        const cur = $('.cur', el);
        const isEchelon = A => { let last = -1; let zero = false; for (const r of A) { const k = r.slice(0, -1).findIndex(x => !x.isZero()); if (k < 0) { zero = true; continue; } if (zero || k <= last) return false; last = k; } return true; };
        const show = () => {
          const opts = M.map((_, i) => `<option value="${i}">${i + 1}</option>`).join('');
          const iS = $('[data-id="i"]', el), jS = $('[data-id="j"]', el), iv = iS.value, jv = jS.value;
          iS.innerHTML = opts; jS.innerHTML = opts; iS.value = iv || 1; jS.value = jv || 0;
          cur.innerHTML = tex(texMat(M, 1), true) + (isEchelon(M) ? '<p class="good">✓ Zeilenstufenform erreicht – jetzt kannst du rückwärts einsetzen.</p>' : '');
          $('.hist', el).innerHTML = hist.length ? 'Bisher: ' + hist.map(h => tex(h.t)).join(' → ') : '';
        };
        const load = () => { try { M = parseMatrix(V(el, 'M')); hist = []; show(); } catch (e) { cur.innerHTML = `<span class="bad">${e.message}</span>`; } };
        $('[data-load]', el).addEventListener('click', load);
        $('[data-apply]', el).addEventListener('click', () => {
          const op = V(el, 'op'), i = +V(el, 'i'), j = +V(el, 'j');
          let c; try { c = Fr.parse(V(el, 'c')); } catch (e) { alert(e.message); return; }
          const prev = cloneM(M); let t;
          if (op === 'swap') { if (i === j) return; [M[i], M[j]] = [M[j], M[i]]; t = R`Z_{${i + 1}}\leftrightarrow Z_{${j + 1}}`; }
          if (op === 'mul') { if (c.isZero()) { alert('Multiplikation mit 0 ist keine erlaubte Umformung!'); return; } M[i] = M[i].map(x => x.mul(c)); t = R`Z_{${i + 1}}\cdot ${c.ptex()}`; }
          if (op === 'add') { if (i === j) { alert('i und j müssen verschieden sein.'); return; } M[i] = M[i].map((x, k) => x.add(c.mul(M[j][k]))); t = R`Z_{${i + 1}}${coefTex(c)}Z_{${j + 1}}`; }
          hist.push({ M: prev, t }); show();
        });
        $('[data-undo]', el).addEventListener('click', () => { const h = hist.pop(); if (h) { M = h.M; show(); } });
        load();
      },
    },
    {
      title: '2 Gleichungen, 2 Unbekannte = 2 Geraden',
      html: `<div class="controls">${sl('a', 'a₁₁', -3, 3, 0.5, 1)} ${sl('b', 'a₁₂', -3, 3, 0.5, 1)} ${sl('c', 'b₁', -4, 4, 0.5, 2)}</div>
        <div class="controls">${sl('d', 'a₂₁', -3, 3, 0.5, 1)} ${sl('e', 'a₂₂', -3, 3, 0.5, -1)} ${sl('f', 'b₂', -4, 4, 0.5, 0)}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true, height: 360 });
        const line = (p, a, b, c, col) => { if (Math.abs(b) > 1e-12) p.fn(x => (c - a * x) / b, col, 3); else if (Math.abs(a) > 1e-12) p.seg(c / a, p.ymin, c / a, p.ymax, col, 3); };
        const draw = () => {
          const [a, b, c, d, e, f] = ['a', 'b', 'c', 'd', 'e', 'f'].map(k => V(el, k));
          const det = a * e - b * d;
          let txt;
          plot.onDraw(p => {
            p.clear(); p.axes(); line(p, a, b, c, p.P.c1); line(p, d, e, f, p.P.c2);
            if (Math.abs(det) > 1e-12) { const x = (c * e - b * f) / det, y = (a * f - c * d) / det; p.dot(x, y, p.P.c3, 7); txt = `<span class="good">Geraden schneiden sich in einem Punkt ⇒ genau eine Lösung (${fmt(x, 3)}, ${fmt(y, 3)}).</span>`; }
            else {
              const r1 = gauss([[a, b, c], [d, e, f]].map(r => r.map(frNum)), { augCols: 1 });
              const sol = solveFromRref(r1.M, r1.pivots, 2);
              txt = sol.empty ? '<span class="bad">Parallele Geraden ⇒ keine Lösung.</span>' : '<span class="good">Identische Geraden (oder eine Gleichung ist 0 = 0) ⇒ unendlich viele Lösungen.</span>';
            }
          });
          $('.out', el).innerHTML = tex(R`\begin{aligned} ${fmt(a)}x ${b < 0 ? '-' : '+'} ${fmt(Math.abs(b))}y &= ${fmt(c)} \\ ${fmt(d)}x ${e < 0 ? '-' : '+'} ${fmt(Math.abs(e))}y &= ${fmt(f)}\end{aligned}\qquad \det A = ${fmt(det, 2)}`) + '<br>' + txt;
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Lösen Sie $\;x+y+z=6,\ x-y+2z=5,\ 2x+y-z=1$.`, a: R`Gauß liefert $x=1$, $y=2$, $z=3$ (Probe!). Im Rechner oben unter „eindeutig“ Schritt für Schritt.` },
    { q: R`Für welche $a\in\mathbb R$ ist $\;x+ay=1,\ ax+y=1\;$ eindeutig, mehrdeutig, nicht lösbar?`,
      a: R`$Z_2-aZ_1$: $(1-a^2)y=1-a$. <br>• $a\ne\pm1$: eindeutig, $y=\frac{1-a}{1-a^2}=\frac1{1+a}$, $x=\frac1{1+a}$.<br>• $a=1$: $0=0$ ⇒ unendlich viele ($x+y=1$).<br>• $a=-1$: $0=2$ ⇒ keine Lösung. (Mit dem Schieberegler oben nachprüfbar.)` },
    { q: R`Bestimmen Sie die Lösungsmenge von $\;x_1+2x_2-x_3=3,\ 2x_1+4x_2-2x_3=6,\ x_1+x_3=1$.`,
      a: R`Zeile 2 ist das Doppelte von Zeile 1. Aus $x_1+x_3=1$ und $x_1+2x_2-x_3=3$: mit $x_3=\lambda$: $x_1=1-\lambda$, $x_2=1+\lambda$. $L=\{(1,1,0)+\lambda(-1,1,1)\}$.` },
    { q: R`Kann ein LGS mit 3 Gleichungen und 5 Unbekannten genau eine Lösung haben?`, a: R`Nein: $\operatorname{Rang}A\le3<5$, also gibt es entweder keine oder mindestens $5-3=2$ freie Parameter.` },
  ],
});

/* =========================== 14 Weitere Anwendungen des Gauß-Algorithmus =========================== */
topic({
  id: 'gauss-anwendungen', nr: 14, group: LA, title: 'Weitere Anwendungen des Gauß-Algorithmus',
  teaser: 'Inverse, Rang, Kern, Bild, Determinante',
  theory: R`
<div class="cols">
<div class="box"><b>Inverse</b><br>$(A\,|\,E)\rightsquigarrow(E\,|\,A^{-1})$. Entsteht links keine Einheitsmatrix (Nullzeile), ist $A$ nicht invertierbar.</div>
<div class="box"><b>Rang</b><br>Anzahl der Nicht-Null-Zeilen (Pivots) in Zeilenstufenform. Zeilenrang = Spaltenrang.</div>
<div class="box"><b>Kern</b> $\ker A=\{x: Ax=0\}$<br>Homogenes LGS lösen; die Richtungsvektoren der freien Parameter bilden eine Basis. $\dim\ker A=n-\operatorname{Rang}A$.</div>
<div class="box"><b>Bild</b> $\operatorname{Bild}A=\operatorname{span}(\text{Spalten})$<br>Die Spalten der <i>ursprünglichen</i> Matrix $A$, in denen Pivots stehen, bilden eine Basis.</div>
<div class="box"><b>Determinante</b><br>Auf Dreiecksform bringen: $\det$ = Produkt der Diagonale, mal $(-1)^{\#\text{Tausch}}$, geteilt durch die Skalierungsfaktoren.</div>
<div class="box"><b>Basis eines Spanns</b><br>Vektoren als <i>Zeilen</i> schreiben, Gauß: Die Nicht-Null-Zeilen sind eine Basis des Spanns.</div>
</div>
<div class="box warn"><b>Achtung beim Bild:</b> Nicht die Spalten der Stufenform nehmen (Zeilenumformungen ändern den Spaltenraum!), sondern die entsprechenden Spalten von $A$.</div>
<div class="box satz"><b>Rangsatz:</b> Für $A\in K^{m\times n}$: $\dim\ker A+\operatorname{Rang}A=n$.</div>`,
  widgets: [
    {
      title: 'Alles in einem: Inverse, Rang, Kern, Bild, Determinante',
      html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>A =</span><textarea data-id="A" rows="4" cols="18">1 2 1
2 4 0
3 6 1</textarea></label>
        <div><div class="btns" style="margin-bottom:8px">
          <button data-m="inv" class="primary">Inverse</button><button data-m="rank">Rang</button><button data-m="ker">Kern</button><button data-m="img">Bild</button><button data-m="det">Determinante</button></div>
          <button data-rnd>🎲 Zufallsmatrix 3×3</button> <button data-rnd4>🎲 3×4</button></div></div><div class="out"></div>`,
      init(el) {
        let mode = 'inv';
        const go = () => {
          const out = $('.out', el);
          try {
            const A = parseMatrix(V(el, 'A')), m = A.length, n = A[0].length;
            let h = '';
            if (mode === 'inv' || mode === 'det') { if (m !== n) throw new Error('Dafür muss A quadratisch sein.'); }
            if (mode === 'inv') {
              const { inv, g, M } = inverseFr(A);
              h = stepsHtml(M, g.steps, n) + (inv ? tex('A^{-1} = ' + texMat(inv), true) : `<p class="bad">Links entsteht eine Nullzeile (Rang ${g.rank} &lt; ${n}) ⇒ A ist nicht invertierbar.</p>`);
            } else if (mode === 'det') {
              const { det, g } = detFr(A);
              h = stepsHtml(A, g.steps) + `<p>${g.swaps} Zeilentausch(e).</p>` + tex(R`\det A = ${g.swaps % 2 ? '-' : ''}` + (g.rank < n ? R`0 \text{ (Nullzeile)}` : g.M.map((r, i) => r[i].ptex()).join(R`\cdot`)) + ` = ${det.tex()}`, true);
            } else {
              const g = gauss(A);
              h = stepsHtml(A, g.steps);
              if (mode === 'rank') h += `<p>${g.rank} Pivot(s) ⇒ ${tex(R`\operatorname{Rang}A = ${g.rank}`)}. Pivotspalten: ${g.pivots.map(c => c + 1).join(', ')}.</p>`;
              if (mode === 'ker') {
                const K = kernelFromRref(g.M, g.pivots, n);
                h += K.length ? `<p>Freie Variablen in Spalte ${[...Array(n).keys()].filter(j => !g.pivots.includes(j)).map(j => j + 1).join(', ')}. Basis des Kerns:</p>` + tex(R`\ker A = \operatorname{span}\left\{` + K.map(texVec).join(',\ ') + R`\right\},\quad \dim\ker A = ${K.length}`, true)
                  : `<p>${tex(R`\ker A = \{0\}`)} – keine freien Variablen (A ist injektiv).</p>`;
                h += `<p class="hint">Rangsatz: dim ker A + Rang A = ${K.length} + ${g.rank} = ${n} = Spaltenzahl ✓</p>`;
              }
              if (mode === 'img') {
                const cols = g.pivots.map(c => A.map(r => r[c]));
                h += `<p>Pivots in Spalte ${g.pivots.map(c => c + 1).join(', ')} ⇒ die entsprechenden Spalten <b>von A</b> sind eine Basis des Bildes:</p>` + tex(R`\operatorname{Bild}A = \operatorname{span}\left\{` + cols.map(texVec).join(',\ ') + R`\right\},\quad\dim\operatorname{Bild} A = ${g.rank}`, true);
              }
            }
            out.innerHTML = h;
          } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; }
        };
        $$('[data-m]', el).forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; $$('[data-m]', el).forEach(x => x.classList.toggle('primary', x === b)); go(); }));
        const rnd = (r, c) => { const M = Array.from({ length: r }, () => Array.from({ length: c }, () => Math.floor(Math.random() * 7) - 3)); if (Math.random() < 0.35 && r > 2) M[2] = M[0].map((x, j) => x + M[1][j]); setV(el, 'A', M.map(x => x.join(' ')).join('\n')); go(); };
        $('[data-rnd]', el).addEventListener('click', () => rnd(3, 3)); $('[data-rnd4]', el).addEventListener('click', () => rnd(3, 4));
        el.addEventListener('input', go); go();
      },
    },
  ],
  exercises: [
    { q: R`Bestimmen Sie Kern und Bild von $A=\begin{pmatrix}1&2&1\\2&4&0\\3&6&1\end{pmatrix}$.`,
      a: R`Gauß: $\begin{pmatrix}1&2&1\\0&0&-2\\0&0&-2\end{pmatrix}\rightsquigarrow\begin{pmatrix}1&2&0\\0&0&1\\0&0&0\end{pmatrix}$. Pivots in Spalte 1 und 3, $x_2=\lambda$ frei: $\ker A=\operatorname{span}\{(-2,1,0)^T\}$. $\operatorname{Bild}A=\operatorname{span}\{(1,2,3)^T,(1,0,1)^T\}$, Rang 2.` },
    { q: R`Invertieren Sie $A=\begin{pmatrix}1&0&1\\0&1&1\\1&1&0\end{pmatrix}$.`, a: R`$A^{-1}=\frac12\begin{pmatrix}1&-1&1\\-1&1&1\\1&1&-1\end{pmatrix}$. (Im Rechner prüfen!)` },
    { q: R`Für welche $t$ ist $\begin{pmatrix}1&1&1\\1&t&1\\1&1&t\end{pmatrix}$ invertierbar?`, a: R`$Z_2-Z_1$, $Z_3-Z_1$: $\begin{pmatrix}1&1&1\\0&t-1&0\\0&0&t-1\end{pmatrix}$, $\det=(t-1)^2$. Invertierbar genau für $t\ne1$.` },
    { q: R`Bestimmen Sie eine Basis von $\operatorname{span}\{(1,2,3),(2,4,6),(1,0,1),(0,2,2)\}$.`, a: R`Als Zeilen, Gauß: $(2,4,6)=2(1,2,3)$ fällt weg, $(0,2,2)=(1,2,3)-(1,0,1)$ fällt weg. Basis z.B. $\{(1,2,3),(1,0,1)\}$, Dimension 2.` },
  ],
});

/* =========================== 15 Lineare Abbildungen =========================== */
const LINPRE = {
  rot30: [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6), Math.sin(Math.PI / 6), Math.cos(Math.PI / 6)],
  rot90: [0, -1, 1, 0], refx: [1, 0, 0, -1], refd: [0, 1, 1, 0], shear: [1, 1, 0, 1], scale: [2, 0, 0, 0.5],
  projx: [1, 0, 0, 0], projd: [0.5, 0.5, 0.5, 0.5], sing: [1, 2, 0.5, 1], id: [1, 0, 0, 1],
};
topic({
  id: 'lineare-abbildungen', nr: 15, group: LA, title: 'Lineare Abbildungen',
  teaser: 'Linearität, Kern, Bild, Dimensionsformel, Matrix',
  theory: R`
<div class="box def"><b>Linear:</b> $f:V\to W$ heißt linear, wenn für alle $v,w\in V$, $\lambda\in K$:
$$f(v+w)=f(v)+f(w)\quad\text{und}\quad f(\lambda v)=\lambda f(v).$$
Folgerung: $f(0)=0$ (Schnelltest!), $f(\sum\lambda_iv_i)=\sum\lambda_if(v_i)$.</div>
<div class="box satz"><b>Eine lineare Abbildung ist durch die Bilder einer Basis festgelegt.</b> Für $f:K^n\to K^m$ gibt es genau eine Matrix $A$ mit $f(x)=Ax$:
$$A=\big(f(e_1)\ \big|\ f(e_2)\ \big|\ \cdots\ \big|\ f(e_n)\big) \quad \text{(Spalten = Bilder der Einheitsvektoren)}.$$</div>
<ul>
<li><b>Kern</b> $\ker f=\{v: f(v)=0\}$ – UVR von $V$. &nbsp; <b>Bild</b> $\operatorname{Bild}f=f(V)$ – UVR von $W$.</li>
<li>$f$ injektiv $\iff\ker f=\{0\}$. &nbsp; $f$ surjektiv $\iff\operatorname{Bild}f=W$.</li>
</ul>
<div class="box satz"><b>Dimensionsformel (Rangsatz):</b> $\dim V=\dim\ker f+\dim\operatorname{Bild}f$.<br>
Folgerung: Bei $\dim V=\dim W<\infty$ gilt: injektiv ⇔ surjektiv ⇔ bijektiv.</div>
<p>Komposition linearer Abbildungen entspricht dem Matrixprodukt: $(g\circ f)(x)=B(Ax)=(BA)x$. Bijektive lineare Abbildungen heißen <b>Isomorphismen</b>; ihre Umkehrung ist wieder linear.</p>`,
  widgets: [
    {
      title: 'Was macht eine 2×2-Matrix mit der Ebene?',
      html: `<div class="btns" style="margin-bottom:8px">
        <button data-p="rot30">Drehung 30°</button><button data-p="rot90">Drehung 90°</button><button data-p="refx">Spiegelung x-Achse</button><button data-p="refd">Spiegelung y = x</button>
        <button data-p="shear">Scherung</button><button data-p="scale">Streckung</button><button data-p="projx">Projektion auf x-Achse</button><button data-p="projd">Projektion auf y = x</button><button data-p="sing">singulär</button><button data-p="id">Identität</button></div>
        <div class="controls">${sl('a', 'a₁₁', -3, 3, 0.01, 1)} ${sl('b', 'a₁₂', -3, 3, 0.01, 1)} ${sl('c', 'a₂₁', -3, 3, 0.01, 0)} ${sl('d', 'a₂₂', -3, 3, 0.01, 1)}</div>
        <div class="controls">${sl('t', 'Animation t =', 0, 1, 0.01, 1)}</div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe den Vektor v (orange). Grau: ursprüngliches Gitter; farbig: Bild des Gitters. Spalten von A = Bilder von e₁ (blau) und e₂ (rot).</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true, height: 440 });
        const v = plot.drag({ x: 1.5, y: 1 }, { snap: 0.25 });
        const draw = () => plot.onDraw(p => {
          const P = p.P, t = V(el, 't');
          const [a, b, c, d] = ['a', 'b', 'c', 'd'].map(k => V(el, k));
          const M = [1 + t * (a - 1), t * b, t * c, 1 + t * (d - 1)];
          const T = (x, y) => [M[0] * x + M[1] * y, M[2] * x + M[3] * y];
          p.clear(); p.axes({ labels: false });
          for (let k = -8; k <= 8; k++) { const A1 = T(k, -8), B1 = T(k, 8), A2 = T(-8, k), B2 = T(8, k); p.seg(A1[0], A1[1], B1[0], B1[1], alpha(P.c4, .28), 1); p.seg(A2[0], A2[1], B2[0], B2[1], alpha(P.c4, .28), 1); }
          p.poly([[0, 0], [1, 0], [1, 1], [0, 1]], null, P.axis, 1);
          p.poly([T(0, 0), T(1, 0), T(1, 1), T(0, 1)], alpha(P.c4, .25), P.c4, 1.5);
          const det = a * d - b * c;
          if (t === 1 && Math.abs(det) < 1e-9 && (a || b || c || d)) {
            const kv = Math.abs(a) + Math.abs(b) > 1e-9 ? [-b, a] : [-d, c];
            p.line(0, 0, kv[0], kv[1], P.c3, 2.5, [6, 4]);
            const iv = Math.abs(a) + Math.abs(c) > 1e-9 ? [a, c] : [b, d];
            p.line(0, 0, iv[0], iv[1], alpha(P.c5, .6), 5);
          }
          const e1 = T(1, 0), e2 = T(0, 1), fv = T(v.x, v.y);
          p.arrow(0, 0, e1[0], e1[1], P.c1, 3, 'Ae₁'); p.arrow(0, 0, e2[0], e2[1], P.c2, 3, 'Ae₂');
          p.arrow(0, 0, v.x, v.y, alpha(P.c5, .55), 2.5, 'v'); p.arrow(0, 0, fv[0], fv[1], P.c5, 3, 'Av');
          let info;
          if (Math.abs(det) > 1e-9) info = `<span class="good">det A = ${fmt(det, 3)} ≠ 0</span>: bijektiv, Kern = {0}, Bild = ℝ². Flächen werden mit Faktor |det A| = ${fmt(Math.abs(det), 3)} skaliert${det < 0 ? ', die Orientierung kehrt sich um (Spiegelung).' : '.'}`;
          else if (a || b || c || d) info = '<span class="bad">det A = 0</span>: nicht injektiv. <span style="color:var(--c3)">Kern</span> = Gerade (gestrichelt grün, wird auf 0 abgebildet), <span style="color:var(--c5)">Bild</span> = Gerade (orange). dim Kern + dim Bild = 1 + 1 = 2 ✓';
          else info = 'Nullabbildung: Kern = ℝ², Bild = {0}.';
          $('.out', el).innerHTML = tex(R`A = \begin{pmatrix}${fmt(a, 2)} & ${fmt(b, 2)}\\ ${fmt(c, 2)} & ${fmt(d, 2)}\end{pmatrix},\quad A\begin{pmatrix}${fmt(v.x, 2)}\\${fmt(v.y, 2)}\end{pmatrix} = \begin{pmatrix}${fmt(a * v.x + b * v.y, 2)}\\${fmt(c * v.x + d * v.y, 2)}\end{pmatrix}`) + '<br>' + info;
        });
        $$('[data-p]', el).forEach(btn => btn.addEventListener('click', () => {
          const [a, b, c, d] = LINPRE[btn.dataset.p]; setV(el, 'a', a.toFixed(2)); setV(el, 'b', b.toFixed(2)); setV(el, 'c', c.toFixed(2)); setV(el, 'd', d.toFixed(2));
          let t = 0; setV(el, 't', 0); draw();
          const iv = setInterval(() => { t = Math.min(1, t + 0.04); setV(el, 't', t.toFixed(2)); draw(); if (t >= 1 || !el.isConnected) clearInterval(iv); }, 25);
        }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Linear oder nicht?',
      html: '',
      init(el) {
        const items = [
          { q: R`$f:\mathbb R^2\to\mathbb R^2,\ (x,y)\mapsto(2x-y,\ x+3y)$`, a: true, why: R`$f(x)=\begin{pmatrix}2&-1\\1&3\end{pmatrix}x$ – jede Matrixabbildung ist linear.` },
          { q: R`$f:\mathbb R^2\to\mathbb R^2,\ (x,y)\mapsto(x+1,\ y)$`, a: false, why: R`$f(0,0)=(1,0)\ne0$.` },
          { q: R`$f:\mathbb R^2\to\mathbb R,\ (x,y)\mapsto xy$`, a: false, why: R`$f(2\cdot(1,1))=4\ne2f(1,1)=2$.` },
          { q: R`$f:\mathbb R\to\mathbb R,\ x\mapsto|x|$`, a: false, why: R`$f(-1)=1\ne-f(1)$.` },
          { q: R`$D:P_3\to P_2,\ p\mapsto p'$`, a: true, why: R`$(p+q)'=p'+q'$, $(\lambda p)'=\lambda p'$.` },
          { q: R`$f:\mathbb R^{2\times2}\to\mathbb R^{2\times2},\ A\mapsto A^T$`, a: true, why: R`$(A+B)^T=A^T+B^T$, $(\lambda A)^T=\lambda A^T$.` },
          { q: R`$f:\mathbb R^{2\times2}\to\mathbb R,\ A\mapsto\det A$`, a: false, why: R`$\det(2E)=4\ne2\det E$.` },
          { q: R`$f:\mathbb R^3\to\mathbb R,\ x\mapsto x_1+x_2+x_3$`, a: true, why: R`$f(x)=(1\ 1\ 1)\,x$.` },
        ];
        el.innerHTML = quizHtml(items.map(i => ({ ...i, yes: 'linear', no: 'nicht linear' }))); renderMath(el); quizInit(el, items);
      },
    },
  ],
  exercises: [
    { q: R`$f:\mathbb R^2\to\mathbb R^2$ sei linear mit $f(1,0)=(2,1)$, $f(0,1)=(-1,3)$. Bestimmen Sie $f(3,-2)$ und die Matrix.`, a: R`$A=\begin{pmatrix}2&-1\\1&3\end{pmatrix}$, $f(3,-2)=3(2,1)-2(-1,3)=(8,-3)$.` },
    { q: R`$f:\mathbb R^3\to\mathbb R^2$, $f(x,y,z)=(x+y,\ y+z)$. Bestimmen Sie Kern, Bild und prüfen Sie die Dimensionsformel.`, a: R`$\ker f$: $x=-y$, $z=-y$ ⇒ $\operatorname{span}\{(1,-1,1)\}$, Dimension 1. Bild: Rang 2 ⇒ $\mathbb R^2$. $1+2=3=\dim\mathbb R^3$ ✓. $f$ surjektiv, nicht injektiv.` },
    { q: R`Kann es eine injektive lineare Abbildung $\mathbb R^3\to\mathbb R^2$ geben?`, a: R`Nein: $\dim\ker f=3-\dim\operatorname{Bild}f\ge3-2=1$.` },
    { q: R`Bestimmen Sie die Matrix der Spiegelung an der Geraden $y=x$ und der Drehung um $90°$.`, a: R`Spiegelung: $e_1\mapsto e_2$, $e_2\mapsto e_1$: $\begin{pmatrix}0&1\\1&0\end{pmatrix}$. Drehung: $e_1\mapsto e_2$, $e_2\mapsto-e_1$: $\begin{pmatrix}0&-1\\1&0\end{pmatrix}$.` },
  ],
});

/* =========================== 16 Koordinaten und Matrixdarstellung =========================== */
const PMAPS = {
  D: { t: R`p\mapsto p'`, f: ([a0, a1, a2]) => [a1, a2.mul(2), F0()] },
  S: { t: R`p\mapsto p(x+1)`, f: ([a0, a1, a2]) => [a0.add(a1).add(a2), a1.add(a2.mul(2)), a2] },
  X: { t: R`p\mapsto x\,p'(x)`, f: ([a0, a1, a2]) => [F0(), a1, a2.mul(2)] },
  P: { t: R`p\mapsto p+p''`, f: ([a0, a1, a2]) => [a0.add(a2.mul(2)), a1, a2] },
};
const PBASES = {
  std: { t: R`(1,\ x,\ x^2)`, b: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  shift: { t: R`(1,\ x-1,\ (x-1)^2)`, b: [[1, 0, 0], [-1, 1, 0], [1, -2, 1]] },
  cum: { t: R`(1,\ 1+x,\ 1+x+x^2)`, b: [[1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  rev: { t: R`(x^2,\ x,\ 1)`, b: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] },
};
topic({
  id: 'matrixdarstellung', nr: 16, group: LA, title: 'Koordinaten und Matrixdarstellung',
  teaser: 'Koordinatenvektor, Darstellungsmatrix, Basiswechsel',
  theory: R`
<div class="box def"><b>Koordinaten:</b> Ist $B=(b_1,\dots,b_n)$ eine Basis von $V$ und $v=\lambda_1b_1+\dots+\lambda_nb_n$, so heißt $[v]_B=(\lambda_1,\dots,\lambda_n)^T$ Koordinatenvektor von $v$ bzgl. $B$. Die Abbildung $v\mapsto[v]_B$ ist ein Isomorphismus $V\to K^n$.</div>
<div class="box def"><b>Darstellungsmatrix</b> von $f:V\to W$ bzgl. Basen $B$ von $V$ und $C$ von $W$:
$$M_C^B(f)=\Big(\,[f(b_1)]_C\ \Big|\ [f(b_2)]_C\ \Big|\ \cdots\ \Big|\ [f(b_n)]_C\,\Big).$$
Die $j$-te Spalte enthält die <b>Koordinaten des Bildes des $j$-ten Basisvektors</b>. Dann gilt $[f(v)]_C=M_C^B(f)\,[v]_B$.</div>
<div class="box tip"><b>Rezept:</b> (1) $f(b_j)$ berechnen. (2) $f(b_j)$ als Linearkombination der Basis $C$ schreiben (ggf. LGS lösen). (3) Koeffizienten als $j$-te Spalte eintragen.</div>
<h3>Basiswechsel</h3>
<p>Die <b>Transformationsmatrix</b> $T=T_E^B$ hat die Basisvektoren $b_j$ (in Standardkoordinaten) als Spalten: $v=T[v]_B$, also $[v]_B=T^{-1}v$.</p>
<div class="box satz">Ist $A$ die Matrix von $f:K^n\to K^n$ bzgl. der Standardbasis, so ist
$$M_B^B(f)=T^{-1}AT.$$
Allgemein: $M_{C'}^{B'}(f)=(T_C^{C'})^{-1}\,M_C^B(f)\,T_B^{B'}$; und $M_D^B(g\circ f)=M_D^C(g)\,M_C^B(f)$.</div>`,
  widgets: [
    {
      title: 'Basiswechsel im ℝ²: M_B = T⁻¹ A T',
      html: `<div class="controls">${txt('A', 'A (Standardbasis) =', '1 2; 2 1', 110)} <span class="hint" style="margin:0">Zeilen mit ; trennen</span></div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe b₁, b₂ (Basis B) und v. Tipp: Für A = (1 2; 2 1) mache b₁ = (1,1), b₂ = (−1,1) – dann wird M_B diagonal!</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true, height: 420 });
        const b1 = plot.drag({ x: 1, y: 0.5 }, { snap: 0.5 }), b2 = plot.drag({ x: -0.5, y: 1 }, { snap: 0.5 }), v = plot.drag({ x: 1, y: 1.5 }, { snap: 0.5 });
        const draw = () => {
          let A;
          try { A = parseMatrix(V(el, 'A')); if (A.length !== 2 || A[0].length !== 2) throw new Error('A muss 2×2 sein'); } catch (e) { $('.out', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
          plot.onDraw(p => {
            const P = p.P; p.clear(); p.axes({ labels: false });
            const T = [[frNum(b1.x), frNum(b2.x)], [frNum(b1.y), frNum(b2.y)]];
            const { inv: Ti } = inverseFr(T);
            const An = A.map(r => r.map(x => x.num()));
            const fv = [An[0][0] * v.x + An[0][1] * v.y, An[1][0] * v.x + An[1][1] * v.y];
            if (Ti) for (let k = -10; k <= 10; k++) { p.line(k * b1.x, k * b1.y, b2.x, b2.y, alpha(P.c2, .2), 1); p.line(k * b2.x, k * b2.y, b1.x, b1.y, alpha(P.c1, .2), 1); }
            p.arrow(0, 0, b1.x, b1.y, P.c1, 3, 'b₁'); p.arrow(0, 0, b2.x, b2.y, P.c2, 3, 'b₂');
            p.arrow(0, 0, v.x, v.y, P.c5, 2.5, 'v'); p.arrow(0, 0, fv[0], fv[1], P.c3, 3, 'f(v)');
            if (!Ti) { $('.out', el).innerHTML = '<span class="bad">b₁, b₂ linear abhängig – keine Basis.</span>'; return; }
            const MB = matMul(matMul(Ti, A), T);
            const vB = matMul(Ti, [[frNum(v.x)], [frNum(v.y)]]).map(r => r[0]);
            const fvB = matMul(MB, vB.map(x => [x])).map(r => r[0]);
            const diag = MB[0][1].isZero() && MB[1][0].isZero();
            $('.out', el).innerHTML = tex(R`T = ${texMat(T)},\quad T^{-1} = ${texMat(Ti)},\quad M_B^B(f) = T^{-1}AT = ${texMat(MB)}`, true) +
              tex(R`[v]_B = T^{-1}v = ${texVec(vB)},\qquad [f(v)]_B = M_B^B(f)\,[v]_B = ${texVec(fvB)}`, true) +
              (diag ? '<p class="good">M_B ist diagonal: b₁ und b₂ werden von f nur gestreckt (Eigenvektoren!).</p>' : '');
          });
        };
        plot.onDragFn = null;
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Darstellungsmatrix auf dem Polynomraum P₂',
      html: `<div class="controls">${sel('f', 'Abbildung f:', [['D', "p ↦ p'"], ['S', 'p ↦ p(x+1)'], ['X', "p ↦ x·p'(x)"], ['P', "p ↦ p + p''"]], 'D')}
        ${sel('B', 'Basis B:', [['std', '(1, x, x²)'], ['shift', '(1, x−1, (x−1)²)'], ['cum', '(1, 1+x, 1+x+x²)'], ['rev', '(x², x, 1)']], 'std')}</div><div class="out"></div>`,
      init(el) {
        const go = () => {
          const F = PMAPS[V(el, 'f')], Bs = PBASES[V(el, 'B')];
          const basis = Bs.b.map(c => c.map(x => new Fr(x)));
          const T = [0, 1, 2].map(i => basis.map(b => b[i]));
          const { inv: Ti } = inverseFr(T);
          const bn = ['b_1', 'b_2', 'b_3'];
          let h = `<p>${tex(R`f: P_2\to P_2,\ ${F.t}`)}, &nbsp; ${tex(R`B = ${Bs.t}`)}. Für jede Spalte: Bild des Basisvektors berechnen und in B ausdrücken.</p><div class="steps">`;
          const cols = basis.map((b, j) => {
            const img = F.f(b);
            const c = matMul(Ti, img.map(x => [x])).map(r => r[0]);
            const comb = c.map((x, i) => (x.isZero() ? null : `${x.sign() < 0 ? '-' : '+'} ${x.abs().isOne() ? '' : x.abs().tex()}\\,${bn[i]}`)).filter(Boolean).join(' ').replace(/^\+\s*/, '') || '0';
            h += `<div class="step"><span class="op">Spalte ${j + 1}</span>${tex(R`f(${bn[j]}) = f\big(${polyTex(b)}\big) = ${polyTex(img)} = ${comb}`)}</div>`;
            return c;
          });
          const M = [0, 1, 2].map(i => cols.map(c => c[i]));
          h += '</div>' + tex(R`M_B^B(f) = ${texMat(M)}`, true);
          $('.out', el).innerHTML = h;
        };
        onChange(el, go); go();
      },
    },
  ],
  exercises: [
    { q: R`Bestimmen Sie die Darstellungsmatrix von $D:P_3\to P_2$, $p\mapsto p'$ bzgl. der Monombasen.`, a: R`$D(1)=0$, $D(x)=1$, $D(x^2)=2x$, $D(x^3)=3x^2$: $\;M=\begin{pmatrix}0&1&0&0\\0&0&2&0\\0&0&0&3\end{pmatrix}$ (3×4!).` },
    { q: R`Bestimmen Sie die Koordinaten von $v=(3,1)$ bzgl. $B=\big((1,1),(1,-1)\big)$.`, a: R`$\lambda(1,1)+\mu(1,-1)=(3,1)$ ⇒ $\lambda+\mu=3$, $\lambda-\mu=1$ ⇒ $\lambda=2$, $\mu=1$. $[v]_B=(2,1)^T$.` },
    { q: R`$f(x)=Ax$ mit $A=\begin{pmatrix}1&2\\2&1\end{pmatrix}$, $B=\big((1,1),(-1,1)\big)$. Berechnen Sie $M_B^B(f)$.`, a: R`$f(b_1)=(3,3)=3b_1$, $f(b_2)=(1,-1)=-b_2$. Also $M_B^B(f)=\begin{pmatrix}3&0\\0&-1\end{pmatrix}$ – direkt aus der Definition, ohne $T^{-1}$!` },
    { q: R`Sei $f:\mathbb R^2\to\mathbb R^3$ mit $M_C^B(f)=\begin{pmatrix}1&0\\2&1\\0&3\end{pmatrix}$. Was ist $[f(2b_1-b_2)]_C$?`, a: R`$M\begin{pmatrix}2\\-1\end{pmatrix}=\begin{pmatrix}2\\3\\-3\end{pmatrix}$, d.h. $f(2b_1-b_2)=2c_1+3c_2-3c_3$.` },
  ],
});
