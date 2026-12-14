'use strict';
/* =========================== Grundlagen (1–5) =========================== */

/* ---------- Parser für Logik- und Mengenausdrücke ---------- */
function parseBool(src, mode) {
  const toks = [];
  const s = src.replace(/\s+/g, ' ');
  const T = mode === 'set'
    ? [[/^(∪|\bu\b|\|)/, 'or'], [/^(∩|\bn\b|&)/, 'and'], [/^(\\|-)/, 'diff'], [/^(△|Δ)/, 'xor'], [/^('|ᶜ|\^c)/, 'comp'], [/^[A-C]/, 'var'], [/^[(]/, '('], [/^[)]/, ')']]
    : [[/^(¬|!|~|not\b)/, 'not'], [/^(∧|&&|&|and\b)/, 'and'], [/^(∨|\|\||\||or\b)/, 'or'], [/^(↔|⇔|<->|<=>)/, 'iff'], [/^(→|⇒|->|=>)/, 'imp'], [/^(⊕|xor\b)/, 'xor'], [/^[a-zA-Z]\b/, 'var'], [/^[(]/, '('], [/^[)]/, ')'], [/^[01]/, 'const']];
  let i = 0;
  while (i < s.length) {
    if (s[i] === ' ') { i++; continue; }
    const rest = s.slice(i);
    let hit = null;
    for (const [re, type] of T) { const m = rest.match(re); if (m) { hit = { type, v: m[0] }; break; } }
    if (!hit) throw new Error(`Unbekanntes Zeichen „${rest[0]}“`);
    toks.push(hit); i += hit.v.length;
  }
  let p = 0;
  const peek = () => toks[p], eat = t => { if (!toks[p] || toks[p].type !== t) throw new Error(`„${t}“ erwartet`); return toks[p++]; };
  const bin = (next, ops, right) => () => {
    let l = next();
    while (peek() && ops.includes(peek().type)) {
      const op = toks[p++].type;
      const r = right ? bin(next, ops, right)() : next();
      l = { op, l, r };
      if (right) break;
    }
    return l;
  };
  const atom = () => {
    const t = peek();
    if (!t) throw new Error('Ausdruck unvollständig');
    if (t.type === 'not') { p++; return { op: 'not', l: atom() }; }
    let node;
    if (t.type === '(') { p++; node = iff(); eat(')'); }
    else if (t.type === 'var') { p++; node = { v: t.v }; }
    else if (t.type === 'const') { p++; node = { c: t.v === '1' }; }
    else throw new Error(`Unerwartet: „${t.v}“`);
    while (peek() && peek().type === 'comp') { p++; node = { op: 'not', l: node }; }
    return node;
  };
  const and = bin(atom, ['and']);
  const or = bin(and, ['or', 'diff', 'xor']);
  const imp = bin(or, ['imp'], true);
  const iff = bin(imp, ['iff']);
  const tree = iff();
  if (p < toks.length) throw new Error(`Unerwartet: „${toks[p].v}“`);
  return tree;
}
function evalBool(n, env) {
  if ('v' in n) return !!env[n.v];
  if ('c' in n) return n.c;
  const a = evalBool(n.l, env);
  switch (n.op) {
    case 'not': return !a;
    case 'and': return a && evalBool(n.r, env);
    case 'or': return a || evalBool(n.r, env);
    case 'diff': return a && !evalBool(n.r, env);
    case 'xor': return a !== evalBool(n.r, env);
    case 'imp': return !a || evalBool(n.r, env);
    case 'iff': return a === evalBool(n.r, env);
  }
}
function boolTex(n, mode, top = true) {
  if ('v' in n) return n.v;
  if ('c' in n) return n.c ? 'w' : 'f';
  const L = mode === 'set'
    ? { and: R`\cap`, or: R`\cup`, diff: R`\setminus`, xor: R`\triangle` }
    : { and: R`\land`, or: R`\lor`, imp: R`\Rightarrow`, iff: R`\Leftrightarrow`, xor: R`\oplus`, diff: R`\land\neg` };
  if (n.op === 'not') {
    const inner = boolTex(n.l, mode, false);
    return mode === 'set' ? (('v' in n.l) ? `${inner}^c` : R`\left(${inner}\right)^c`) : R`\neg ${inner}`;
  }
  const s = `${boolTex(n.l, mode, false)} ${L[n.op]} ${boolTex(n.r, mode, false)}`;
  return top ? s : R`(${s})`;
}
function boolVars(n, acc = new Set()) { if ('v' in n) acc.add(n.v); else if (n.l) { boolVars(n.l, acc); if (n.r) boolVars(n.r, acc); } return acc; }
function boolSubs(n, acc = []) { if (n.op) { boolSubs(n.l, acc); if (n.r) boolSubs(n.r, acc); acc.push(n); } return acc; }

function hexRgb(h) {
  h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function drawVenn(plot, tree, nsets) {
  const P = plot.P, ctx = plot.ctx;
  plot.clear();
  const C = nsets === 3 ? { A: [-1, 0.55], B: [1, 0.55], C: [0, -1.15] } : { A: [-0.9, 0], B: [0.9, 0] };
  const r = nsets === 3 ? 1.55 : 1.6;
  const dpr = plot.cv.width / plot.w;
  const img = ctx.getImageData(0, 0, plot.cv.width, plot.cv.height);
  const [fr, fg, fb] = hexRgb(P.c1);
  const U = [-3.4, 3.4, -2.9, 2.5];
  for (let py = 0; py < plot.cv.height; py += 1) {
    const y = plot.iy(py / dpr);
    for (let px = 0; px < plot.cv.width; px += 1) {
      const x = plot.ix(px / dpr);
      if (x < U[0] || x > U[1] || y < U[2] || y > U[3]) continue;
      const env = {};
      for (const k in C) env[k] = (x - C[k][0]) ** 2 + (y - C[k][1]) ** 2 <= r * r;
      if (evalBool(tree, env)) {
        const o = (py * plot.cv.width + px) * 4;
        img.data[o] = fr; img.data[o + 1] = fg; img.data[o + 2] = fb; img.data[o + 3] = 120;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  plot.poly([[U[0], U[2]], [U[1], U[2]], [U[1], U[3]], [U[0], U[3]]], null, P.axis, 1.5);
  plot.label('Ω', U[0], U[3], P.muted, { dx: 6, dy: 18, font: 'italic 15px serif' });
  for (const k in C) {
    plot.circle(C[k][0], C[k][1], r, P.fg, null, null, 1.6);
    const lx = C[k][0] + (C[k][0] === 0 ? 0 : Math.sign(C[k][0]) * r * 0.62), ly = C[k][1] + (C[k][1] < 0 ? -r * 0.68 : r * 0.62);
    plot.label(k, lx, ly, P.fg, { dx: 0, dy: 0, align: 'center', base: 'middle', font: '600 17px system-ui' });
  }
}

topic({
  id: 'mengen-logik', nr: 1, group: 'Grundlagen', title: 'Mengen und Logik',
  teaser: 'Junktoren, Quantoren, Mengenoperationen, De Morgan',
  theory: R`
<h3>Aussagenlogik</h3>
<p>Eine <b>Aussage</b> ist entweder wahr (w) oder falsch (f). Verknüpfungen:</p>
<div class="scroll"><table class="t">
<tr><th>$A$</th><th>$B$</th><th>$\neg A$</th><th>$A\land B$</th><th>$A\lor B$</th><th>$A\Rightarrow B$</th><th>$A\Leftrightarrow B$</th></tr>
<tr><td>w</td><td>w</td><td>f</td><td>w</td><td>w</td><td>w</td><td>w</td></tr>
<tr><td>w</td><td>f</td><td>f</td><td>f</td><td>w</td><td>f</td><td>f</td></tr>
<tr><td>f</td><td>w</td><td>w</td><td>f</td><td>w</td><td>w</td><td>f</td></tr>
<tr><td>f</td><td>f</td><td>w</td><td>f</td><td>f</td><td>w</td><td>w</td></tr>
</table></div>
<div class="box warn"><b>Achtung:</b> $A\Rightarrow B$ ist <i>wahr</i>, wenn $A$ falsch ist („ex falso quodlibet“). Falsch ist sie nur bei $A$ wahr und $B$ falsch.</div>
<div class="box satz"><b>Wichtige Äquivalenzen</b>
<ul>
<li>De Morgan: $\neg(A\land B) \Leftrightarrow \neg A\lor\neg B$, &nbsp; $\neg(A\lor B)\Leftrightarrow \neg A\land\neg B$</li>
<li>Implikation: $(A\Rightarrow B) \Leftrightarrow (\neg A \lor B)$, Negation: $\neg(A\Rightarrow B)\Leftrightarrow A\land\neg B$</li>
<li>Kontraposition: $(A\Rightarrow B)\Leftrightarrow(\neg B\Rightarrow\neg A)$</li>
</ul></div>
<h3>Quantoren</h3>
<p>$\forall x\in M: A(x)$ – „für alle“, &nbsp; $\exists x\in M: A(x)$ – „es gibt (mindestens) ein“, &nbsp; $\exists!$ – „genau ein“.</p>
<div class="box satz"><b>Negation:</b> Quantoren tauschen, Aussage dahinter negieren:
$$\neg\big(\forall x: A(x)\big) \Leftrightarrow \exists x: \neg A(x),\qquad \neg\big(\exists x: A(x)\big)\Leftrightarrow \forall x:\neg A(x).$$
Die Reihenfolge verschiedener Quantoren ist <b>nicht</b> vertauschbar: $\forall x\,\exists y: y>x$ ist wahr in $\mathbb R$, $\exists y\,\forall x: y>x$ nicht.</div>
<h3>Mengen</h3>
<ul>
<li>$A\subseteq B :\Leftrightarrow \forall x: (x\in A\Rightarrow x\in B)$; &nbsp; $A=B \Leftrightarrow A\subseteq B \land B\subseteq A$ (Standard-Beweistechnik!)</li>
<li>$A\cup B=\{x: x\in A\lor x\in B\}$, $A\cap B=\{x: x\in A\land x\in B\}$, $A\setminus B = \{x\in A: x\notin B\}$, $A^c = \Omega\setminus A$</li>
<li>De Morgan: $(A\cup B)^c = A^c\cap B^c$, &nbsp; $(A\cap B)^c = A^c\cup B^c$</li>
<li>Distributiv: $A\cap(B\cup C) = (A\cap B)\cup(A\cap C)$, &nbsp; $A\cup(B\cap C) = (A\cup B)\cap(A\cup C)$</li>
<li>Potenzmenge $\mathcal P(M)$ = Menge aller Teilmengen, $|\mathcal P(M)| = 2^{|M|}$; &nbsp; kartesisches Produkt $A\times B = \{(a,b): a\in A, b\in B\}$</li>
</ul>
<h3>Beweistechniken</h3>
<p><b>Direkt</b> ($A\Rightarrow\dots\Rightarrow B$), <b>Kontraposition</b> (zeige $\neg B\Rightarrow\neg A$), <b>Widerspruch</b> (nimm $A\land\neg B$ an, leite Unsinn her), <b>Induktion</b> (Kapitel 4).</p>`,
  widgets: [
    {
      title: 'Venn-Diagramme: Mengenausdrücke vergleichen',
      html: `<div class="controls">${txt('e1', 'Ausdruck 1:', "(A ∪ B)'", 190)} ${txt('e2', 'Ausdruck 2:', "A' ∩ B'", 190)}
        ${sel('n', 'Mengen:', [[2, 'A, B'], [3, 'A, B, C']], 2)}</div>
        <div class="btns" style="margin-bottom:10px"><span class="muted" style="font-size:13.5px;align-self:center">Beispiele:</span>
        <button data-ex="(A ∪ B)'|A' ∩ B'|2">De Morgan</button>
        <button data-ex="A ∩ (B ∪ C)|(A ∩ B) ∪ (A ∩ C)|3">Distributiv</button>
        <button data-ex="A \\ (B ∪ C)|(A \\ B) ∩ (A \\ C)|3">Differenz</button>
        <button data-ex="A △ B|(A ∪ B) \\ (A ∩ B)|2">Sym. Differenz</button>
        <button data-ex="A \\ (B \\ C)|(A \\ B) \\ C|3">Falle!</button></div>
        <div class="grid2"><div class="p1"></div><div class="p2"></div></div><div class="out"></div>
        <p class="hint">Syntax: ∪ (oder <code>|</code>), ∩ (oder <code>&amp;</code>), \\ (Differenz), △, Komplement mit <code>'</code>, Klammern.</p>`,
      init(el) {
        const p1 = new Plot($('.p1', el), { xmin: -3.6, xmax: 3.6, ymin: -3.1, ymax: 2.7, equal: true, height: 300 });
        const p2 = new Plot($('.p2', el), { xmin: -3.6, xmax: 3.6, ymin: -3.1, ymax: 2.7, equal: true, height: 300 });
        const out = $('.out', el);
        const draw = () => {
          const n = +V(el, 'n');
          let t1, t2;
          try { t1 = parseBool(V(el, 'e1'), 'set'); t2 = parseBool(V(el, 'e2'), 'set'); }
          catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; return; }
          const used = new Set([...boolVars(t1), ...boolVars(t2)]);
          const ns = used.has('C') ? 3 : n;
          if (ns !== n) setV(el, 'n', 3);
          p1.onDraw(p => drawVenn(p, t1, ns));
          p2.onDraw(p => drawVenn(p, t2, ns));
          const vars = ns === 3 ? ['A', 'B', 'C'] : ['A', 'B'];
          let same = true;
          for (let m = 0; m < (1 << vars.length); m++) {
            const env = {}; vars.forEach((v, i) => { env[v] = !!(m & (1 << i)); });
            if (evalBool(t1, env) !== evalBool(t2, env)) same = false;
          }
          out.innerHTML = `${tex(boolTex(t1, 'set'))} &nbsp; ${same ? '<span class="good">=</span>' : '<span class="bad">≠</span>'} &nbsp; ${tex(boolTex(t2, 'set'))} &nbsp; — ` +
            (same ? '<span class="good">Die Mengen sind gleich (für alle Lagen von A, B, C).</span>' : '<span class="bad">Die Mengen sind im Allgemeinen verschieden – vergleiche die gefärbten Flächen.</span>');
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => {
          const [a, c, n] = b.dataset.ex.split('|'); setV(el, 'e1', a); setV(el, 'e2', c); setV(el, 'n', n); draw();
        }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Wahrheitstafel-Generator',
      html: `<div class="controls">${txt('f', 'Formel:', '(p → q) ↔ (¬q → ¬p)', 320)}</div>
        <div class="btns" style="margin-bottom:10px"><span class="muted" style="font-size:13.5px;align-self:center">Beispiele:</span>
        <button data-f="(p → q) ↔ (¬q → ¬p)">Kontraposition</button>
        <button data-f="¬(p ∧ q) ↔ (¬p ∨ ¬q)">De Morgan</button>
        <button data-f="(p → q) ↔ (¬p ∨ q)">Implikation</button>
        <button data-f="((p → q) ∧ (q → r)) → (p → r)">Transitivität</button>
        <button data-f="(p → q) → r">(p→q)→r</button>
        <button data-f="p ∧ ¬p">Widerspruch</button></div>
        <div class="out tt"></div>
        <p class="hint">Eingabe: ¬ oder !, ∧ oder &amp;, ∨ oder |, → oder -&gt;, ↔ oder &lt;-&gt;. Variablen: einzelne Buchstaben.</p>`,
      init(el) {
        const out = $('.tt', el);
        const draw = () => {
          let t;
          try { t = parseBool(V(el, 'f'), 'logic'); } catch (e) { out.innerHTML = `<span class="bad">${e.message}</span>`; return; }
          const vars = [...boolVars(t)].sort();
          const subs = []; const seen = new Set();
          boolSubs(t).forEach(n => { const k = boolTex(n, 'logic'); if (!seen.has(k)) { seen.add(k); subs.push(n); } });
          let h = '<div class="scroll"><table class="t"><tr>' + vars.map(v => `<th>${tex(v)}</th>`).join('') + subs.map((s, i) => `<th${i === subs.length - 1 ? ' style="background:var(--accent-soft)"' : ''}>${tex(boolTex(s, 'logic'))}</th>`).join('') + '</tr>';
          let all = true, none = true;
          const N = 1 << vars.length;
          for (let m = N - 1; m >= 0; m--) {
            const env = {}; vars.forEach((v, i) => { env[v] = !!(m & (1 << (vars.length - 1 - i))); });
            h += '<tr>' + vars.map(v => `<td>${env[v] ? 'w' : 'f'}</td>`).join('') + subs.map((s, i) => {
              const r = evalBool(s, env);
              if (i === subs.length - 1) { if (r) none = false; else all = false; }
              return `<td class="${i === subs.length - 1 ? (r ? 'good' : 'bad') : ''}">${r ? 'w' : 'f'}</td>`;
            }).join('') + '</tr>';
          }
          h += '</table></div>';
          h += all ? '<p class="good">Tautologie – immer wahr. (Bei „↔“ heißt das: beide Seiten sind äquivalent.)</p>'
            : none ? '<p class="bad">Kontradiktion – immer falsch.</p>' : '<p>Erfüllbar, aber keine Tautologie.</p>';
          out.innerHTML = h;
        };
        $$('[data-f]', el).forEach(b => b.addEventListener('click', () => { setV(el, 'f', b.dataset.f); draw(); }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Quantoren-Trainer: Ist das die richtige Negation?',
      html: '',
      init(el) {
        const items = [
          { q: R`Negation von $\forall x\in\mathbb R\;\exists y\in\mathbb R: y > x$ ist $\exists x\in\mathbb R\;\forall y\in\mathbb R: y\le x$.`, a: true, why: 'Quantoren tauschen, $>$ wird zu $\le$.' },
          { q: R`Negation von „Alle Studierenden haben bestanden“ ist „Kein Studierender hat bestanden“.`, a: false, why: 'Richtig wäre: „Mindestens ein Studierender hat nicht bestanden.“' },
          { q: R`Negation von $\forall \varepsilon>0\;\exists N\;\forall n\ge N: |a_n-a|<\varepsilon$ ist $\exists\varepsilon>0\;\forall N\;\exists n\ge N: |a_n-a|\ge\varepsilon$.`, a: true, why: 'Genau so formuliert man „$a_n$ konvergiert nicht gegen $a$“.' },
          { q: R`Negation von $A\Rightarrow B$ ist $\neg A\Rightarrow\neg B$.`, a: false, why: R`$\neg(A\Rightarrow B)\Leftrightarrow A\land\neg B$. ($\neg A\Rightarrow \neg B$ ist die Umkehrung der Kontraposition, nicht die Negation.)` },
          { q: R`Negation von $\exists x\in M: (x>0 \land x^2<1)$ ist $\forall x\in M: (x\le 0 \lor x^2\ge 1)$.`, a: true, why: 'Quantor tauschen + De Morgan.' },
          { q: R`$\exists y\;\forall x: P(x,y)$ folgt aus $\forall x\;\exists y: P(x,y)$.`, a: false, why: R`Umgekehrt gilt es: Aus $\exists y\,\forall x$ folgt $\forall x\,\exists y$. Gegenbeispiel: $P(x,y): y>x$ in $\mathbb R$.` },
        ];
        el.innerHTML = quizHtml(items); renderMath(el); quizInit(el, items);
      },
    },
  ],
  exercises: [
    { q: R`Negieren Sie: $\forall\varepsilon>0\;\exists\delta>0\;\forall x\in\mathbb R: |x-x_0|<\delta \Rightarrow |f(x)-f(x_0)|<\varepsilon$.`,
      a: R`$\exists\varepsilon>0\;\forall\delta>0\;\exists x\in\mathbb R: |x-x_0|<\delta \;\land\; |f(x)-f(x_0)|\ge\varepsilon.$ <br>Merke: Die Negation einer Implikation $A\Rightarrow B$ ist $A\land\neg B$.` },
    { q: R`Zeigen Sie: $A\setminus(B\cup C) = (A\setminus B)\cap(A\setminus C)$.`,
      a: R`Für beliebiges $x$ gilt: $x\in A\setminus(B\cup C) \Leftrightarrow x\in A \land \neg(x\in B\lor x\in C) \Leftrightarrow x\in A\land x\notin B\land x\notin C$ $\Leftrightarrow (x\in A\land x\notin B)\land(x\in A\land x\notin C) \Leftrightarrow x\in (A\setminus B)\cap(A\setminus C)$. Benutzt wurde De Morgan.` },
    { q: R`Sind $(p\Rightarrow q)\Rightarrow r$ und $p\Rightarrow(q\Rightarrow r)$ äquivalent?`,
      a: R`Nein. Gegenbeispiel $p=$ f, $q=$ f, $r=$ f: links $(\text{w})\Rightarrow\text{f} = $ f, rechts $\text{f}\Rightarrow\ldots = $ w. (Probier es im Wahrheitstafel-Generator aus.)` },
    { q: R`Bestimmen Sie $\mathcal P(\{1,2,3\})$.`,
      a: R`$\{\emptyset, \{1\},\{2\},\{3\},\{1,2\},\{1,3\},\{2,3\},\{1,2,3\}\}$ – das sind $2^3=8$ Elemente.` },
  ],
});

/* =========================== 2 Zahlen =========================== */
function solveIneq(f, g, rel, a, b) {
  const N = 4000, h = (b - a) / N;
  const test = x => { const d = g(x) - f(x); if (!isFinite(d)) return null; return rel === '<' ? d > 0 : rel === '≤' ? d >= -1e-9 : rel === '>' ? d < 0 : d <= 1e-9; };
  const ivs = []; let start = null, prev = null;
  for (let i = 0; i <= N; i++) {
    const x = a + i * h, t = test(x);
    if (t && start === null) start = i === 0 ? a : refine(x - h, x);
    if (!t && start !== null) { ivs.push([start, refine(x - h, x)]); start = null; }
    prev = t;
  }
  if (start !== null) ivs.push([start, b]);
  function refine(lo, hi) {
    const tl = test(lo);
    for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (test(m) === tl) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  return ivs;
}

topic({
  id: 'zahlen', nr: 2, group: 'Grundlagen', title: 'Zahlen',
  teaser: 'Betrag, Ungleichungen, Supremum, Vollständigkeit',
  theory: R`
<h3>Zahlbereiche</h3>
<p>$\mathbb N\subset\mathbb Z\subset\mathbb Q\subset\mathbb R\;(\subset\mathbb C)$. $\mathbb Q$ und $\mathbb R$ sind <b>angeordnete Körper</b>: Es gelten die Körperaxiome (Assoziativ-, Kommutativ-, Distributivgesetz, neutrale und inverse Elemente) und die Anordnungsaxiome (z.B. $x< y \Rightarrow x+z<y+z$; $\;x<y, z>0\Rightarrow xz<yz$).</p>
<div class="box warn"><b>Vorsicht:</b> Multiplikation mit einer negativen Zahl dreht das Ungleichheitszeichen um. Bei Brüchen in Ungleichungen daher <b>Fallunterscheidung</b> nach dem Vorzeichen des Nenners!</div>
<h3>Betrag</h3>
<p>$|x| = x$ für $x\ge0$, $|x|=-x$ für $x<0$. Geometrisch: $|x-a|$ = Abstand von $x$ und $a$.</p>
<div class="box satz"><b>Rechenregeln:</b> $|xy|=|x||y|$, &nbsp; $|x|<r\Leftrightarrow -r<x<r$, &nbsp; $|x-a|<r \Leftrightarrow a-r<x<a+r$<br>
<b>Dreiecksungleichung:</b> $|x+y|\le|x|+|y|$ &nbsp; und umgekehrt &nbsp; $\big||x|-|y|\big|\le|x-y|$.</div>
<h3>Schranken, Supremum, Infimum</h3>
<div class="box def"><b>Definition.</b> $s$ heißt <b>Supremum</b> von $M\subseteq\mathbb R$, wenn $s$ die <i>kleinste obere Schranke</i> ist. Äquivalent:
$$ s=\sup M \iff \underbrace{\forall x\in M: x\le s}_{\text{obere Schranke}} \;\land\; \underbrace{\forall\varepsilon>0\;\exists x\in M: x>s-\varepsilon}_{\text{keine kleinere Schranke}}.$$
Liegt $\sup M$ in $M$, heißt es <b>Maximum</b>. Analog Infimum/Minimum.</div>
<div class="box satz"><b>Vollständigkeitsaxiom:</b> Jede nichtleere, nach oben beschränkte Menge $M\subseteq\mathbb R$ besitzt ein Supremum in $\mathbb R$. <br>In $\mathbb Q$ gilt das nicht: $\{x\in\mathbb Q: x^2<2\}$ hat kein Supremum in $\mathbb Q$ (es wäre $\sqrt2\notin\mathbb Q$).</div>
<div class="box satz"><b>Archimedisches Prinzip:</b> Zu jedem $x\in\mathbb R$ gibt es $n\in\mathbb N$ mit $n>x$. Folgerung: $\forall\varepsilon>0\;\exists n\in\mathbb N: \tfrac1n<\varepsilon$.</div>
<h3>Nützliches</h3>
<ul>
<li>Bernoulli-Ungleichung: $(1+x)^n\ge 1+nx$ für $x\ge-1$, $n\in\mathbb N$</li>
<li>Geometrische Summe: $\sum_{k=0}^{n} q^k = \frac{1-q^{n+1}}{1-q}$ für $q\ne1$</li>
<li>Binomischer Lehrsatz: $(a+b)^n = \sum_{k=0}^n\binom nk a^k b^{n-k}$, &nbsp; $\binom nk=\frac{n!}{k!(n-k)!}$</li>
</ul>`,
  widgets: [
    {
      title: 'Ungleichungen grafisch lösen',
      html: `<div class="controls">${txt('f', 'f(x) =', 'abs(x-1) + abs(x+2)', 190)} ${sel('rel', '', [['<', '<'], ['≤', '≤'], ['>', '>'], ['≥', '≥']], '≤')} ${txt('g', 'g(x) =', '5', 120)}</div>
        <div class="btns" style="margin-bottom:10px"><span class="muted" style="font-size:13.5px;align-self:center">Beispiele:</span>
        <button data-ex="abs(x-1) + abs(x+2)|≤|5">|x−1|+|x+2| ≤ 5</button>
        <button data-ex="(x+1)/(x-2)|<|2">(x+1)/(x−2) &lt; 2</button>
        <button data-ex="abs(2x-1)|≥|x+2">|2x−1| ≥ x+2</button>
        <button data-ex="x^2|<|2x+3">x² &lt; 2x+3</button>
        <button data-ex="1/x|>|x">1/x &gt; x</button></div>
        <div class="pl"></div><div class="out"></div>
        <p class="hint">Grün markiert: alle x, für die die Ungleichung gilt. Die Grenzen werden numerisch bestimmt – in der Klausur: Fallunterscheidung!</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -6, xmax: 8, ymin: -4, ymax: 9, height: 380 });
        const out = $('.out', el);
        const draw = () => {
          let f, g;
          try { f = compile(V(el, 'f')); g = compile(V(el, 'g')); } catch (e) { out.innerHTML = `<span class="bad">Formel nicht lesbar: ${e.message}</span>`; return; }
          const rel = V(el, 'rel');
          const ivs = solveIneq(f, g, rel, plot.xmin, plot.xmax);
          plot.onDraw(p => {
            p.clear();
            ivs.forEach(([a, b]) => p.vband(a, b, alpha(p.P.good, 0.16)));
            p.axes();
            ivs.forEach(([a, b]) => { p.seg(a, 0, b, 0, p.P.good, 6); });
            p.fn(f, p.P.c1, 2.5); p.fn(g, p.P.c2, 2.5);
          });
          const strict = rel === '<' || rel === '>';
          const br = (a, b) => {
            const L = Math.abs(a - plot.xmin) < 1e-6 ? '(-\\infty' : (strict ? '(' : '[') + fmt(a, 3);
            const Rr = Math.abs(b - plot.xmax) < 1e-6 ? '\\infty)' : fmt(b, 3) + (strict ? ')' : ']');
            return `${L},\\,${Rr}`;
          };
          out.innerHTML = ivs.length ? 'Lösungsmenge (numerisch, im sichtbaren Bereich): ' + tex('L \\approx ' + ivs.map(([a, b]) => br(a, b)).join(' \\cup ')) +
            '<br><span class="muted" style="font-size:13.5px">Ränder an Definitionslücken (z.B. Polstellen) sind immer offen.</span>' : 'Keine Lösung im sichtbaren Bereich.';
          out.insertAdjacentHTML('beforeend', `<div class="legend"><span><i style="background:var(--c1)"></i>f</span><span><i style="background:var(--c2)"></i>g</span></div>`);
        };
        $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { const [a, r, c] = b.dataset.ex.split('|'); setV(el, 'f', a); setV(el, 'rel', r); setV(el, 'g', c); draw(); }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Supremum & Infimum mit ε-Charakterisierung',
      html: `<div class="controls">${sel('m', 'Menge M =', [
        ['a', '{ 1 − 1/n : n ∈ ℕ }'], ['b', '{ (−1)ⁿ/n : n ∈ ℕ }'], ['c', '{ (−1)ⁿ + 1/n : n ∈ ℕ }'], ['d', '{ n/(n+1) : n ∈ ℕ }'], ['e', '{ x ∈ ℚ : x² < 2 } (Näherungen)'],
      ], 'a')} ${sl('eps', 'ε =', 0.01, 0.5, 0.01, 0.15)}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -1.6, xmax: 2.4, ymin: -1, ymax: 1, height: 230 });
        const sets = {
          a: { pts: n => 1 - 1 / n, sup: 1, inf: 0, hasMax: false, hasMin: true, t: R`\sup M = 1 \notin M\ \text{(kein Maximum)},\quad \inf M=\min M = 0\ (n=1)` },
          b: { pts: n => (-1) ** n / n, sup: 0.5, inf: -1, hasMax: true, hasMin: true, t: R`\sup M=\max M=\tfrac12\ (n=2),\quad \inf M=\min M=-1\ (n=1)` },
          c: { pts: n => (-1) ** n + 1 / n, sup: 1.5, inf: -1, hasMax: true, hasMin: false, t: R`\sup M=\max M=\tfrac32\ (n=2),\quad \inf M=-1\notin M\ \text{(kein Minimum)}` },
          d: { pts: n => n / (n + 1), sup: 1, inf: 0.5, hasMax: false, hasMin: true, t: R`\sup M = 1\notin M,\quad \inf M = \min M = \tfrac12` },
          e: { pts: n => { const k = Math.ceil(n / 2); const v = Math.floor(Math.SQRT2 * 10 ** k) / 10 ** k; return n % 2 ? v : -v; }, sup: Math.SQRT2, inf: -Math.SQRT2, hasMax: false, hasMin: false, t: R`\sup M = \sqrt2,\ \inf M=-\sqrt2 \text{ – beide existieren in } \mathbb R \text{, aber nicht in } \mathbb Q` },
        };
        const draw = () => {
          const S = sets[V(el, 'm')], eps = V(el, 'eps');
          const pts = Array.from({ length: 60 }, (_, i) => S.pts(i + 1));
          const witness = pts.findIndex(x => x > S.sup - eps);
          plot.onDraw(p => {
            p.clear();
            p.vband(S.sup - eps, S.sup, alpha(p.P.c3, 0.18));
            p.seg(p.xmin, 0, p.xmax, 0, p.P.axis, 1.5);
            for (let x = Math.ceil(p.xmin * 2) / 2; x <= p.xmax; x += 0.5) { p.seg(x, -0.05, x, 0.05, p.P.axis, 1); p.label(fmt(x), x, -0.08, p.P.muted, { dx: 0, dy: 4, align: 'center', base: 'top', font: '11px system-ui' }); }
            pts.forEach((x, i) => p.dot(x, 0, i === witness ? p.P.c3 : p.P.c1, i === witness ? 6 : 3.5));
            p.seg(S.sup, -0.6, S.sup, 0.6, p.P.c2, 2, [5, 4]); p.label('sup', S.sup, 0.62, p.P.c2, { dx: 0, dy: -2, align: 'center' });
            p.seg(S.inf, -0.6, S.inf, 0.6, p.P.c4, 2, [5, 4]); p.label('inf', S.inf, 0.62, p.P.c4, { dx: 0, dy: -2, align: 'center' });
            p.dot(S.sup, 0, p.P.c2, 6, !S.hasMax); p.dot(S.inf, 0, p.P.c4, 6, !S.hasMin);
            p.label('sup − ε', S.sup - eps, -0.62, p.P.c3, { dx: 0, dy: 14, align: 'center' });
          });
          $('.out', el).innerHTML = tex(S.t) + `<br>ε-Test: Es gibt ein Element in ${tex(R`(\sup M - \varepsilon,\ \sup M]`)}: ` +
            (witness >= 0 ? `<span class="good">ja, z.B. das ${witness + 1}. Element ≈ ${fmt(pts[witness], 4)}</span>` : '<span class="bad">nein</span>') +
            '<br><span class="muted" style="font-size:13.5px">Egal wie klein ε wird – es findet sich immer ein Element im grünen Streifen. Genau das macht sup M zur <i>kleinsten</i> oberen Schranke. Hohler Punkt = nicht in M.</span>';
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Lösen Sie $|x-1|+|x+2|\le 5$.`,
      a: R`Fallunterscheidung an den „Knickstellen“ $x=1$ und $x=-2$:<br>
      • $x\ge1$: $(x-1)+(x+2)=2x+1\le5 \Rightarrow x\le2$ → $[1,2]$.<br>
      • $-2\le x<1$: $(1-x)+(x+2)=3\le5$ immer wahr → $[-2,1)$.<br>
      • $x<-2$: $(1-x)-(x+2)=-2x-1\le 5\Rightarrow x\ge-3$ → $[-3,-2)$.<br>
      Also $L=[-3,2]$.` },
    { q: R`Lösen Sie $\dfrac{x+1}{x-2}<2$.`,
      a: R`$x\ne2$. Fall $x>2$ (Nenner positiv): $x+1<2x-4\Rightarrow x>5$. Fall $x<2$ (Nenner negativ, Zeichen dreht!): $x+1>2x-4\Rightarrow x<5$, mit $x<2$ also $x<2$. $\;L=(-\infty,2)\cup(5,\infty)$.` },
    { q: R`Bestimmen Sie Supremum, Infimum, Maximum, Minimum von $M=\{1-\frac1n : n\in\mathbb N\}$ und beweisen Sie $\sup M=1$.`,
      a: R`$1-\frac1n<1$ für alle $n$, also ist $1$ obere Schranke. Sei $\varepsilon>0$. Nach Archimedes gibt es $n$ mit $\frac1n<\varepsilon$, also $1-\frac1n>1-\varepsilon$. Damit ist keine kleinere Zahl obere Schranke, $\sup M=1$. Da $1-\frac1n\ne1$ für alle $n$, gibt es kein Maximum. $\inf M=\min M=0$ (bei $n=1$, die Folge ist wachsend).` },
    { q: R`Zeigen Sie: $\sqrt2\notin\mathbb Q$.`,
      a: R`Widerspruch: Angenommen $\sqrt2=\frac pq$ mit $p,q\in\mathbb Z$ teilerfremd. Dann $p^2=2q^2$, also $p^2$ gerade, also $p$ gerade, $p=2r$. Dann $4r^2=2q^2$, $q^2=2r^2$, also auch $q$ gerade – Widerspruch zur Teilerfremdheit.` },
    { q: R`Zeigen Sie die umgekehrte Dreiecksungleichung $\big||x|-|y|\big|\le|x-y|$.`,
      a: R`$|x|=|(x-y)+y|\le|x-y|+|y|$, also $|x|-|y|\le|x-y|$. Vertauschen von $x,y$: $|y|-|x|\le|y-x|=|x-y|$. Beides zusammen ergibt die Behauptung.` },
  ],
});

/* =========================== 3 Komplexe Zahlen 1 =========================== */
function cTex(a, b, d = 2) {
  const A = fmt(a, d), B = fmt(Math.abs(b), d);
  if (Math.abs(b) < 1e-9) return A;
  if (Math.abs(a) < 1e-9) return (b < 0 ? '-' : '') + (B === '1' ? '' : B) + 'i';
  return `${A} ${b < 0 ? '-' : '+'} ${B === '1' ? '' : B}i`;
}
topic({
  id: 'komplex-1', nr: 3, group: 'Grundlagen', title: 'Komplexe Zahlen 1',
  teaser: 'Gaußsche Ebene, Rechenregeln, Betrag, Konjugation',
  theory: R`
<div class="box def"><b>Definition.</b> $\mathbb C=\{a+bi: a,b\in\mathbb R\}$ mit $i^2=-1$. Für $z=a+bi$: Realteil $\operatorname{Re} z=a$, Imaginärteil $\operatorname{Im}z=b$ (eine reelle Zahl!).</div>
<h3>Rechnen</h3>
<ul>
<li>$(a+bi)\pm(c+di) = (a\pm c)+(b\pm d)i$</li>
<li>$(a+bi)(c+di) = (ac-bd)+(ad+bc)i$</li>
<li>Division: mit dem Konjugierten des Nenners erweitern: $\dfrac{z}{w}=\dfrac{z\,\overline w}{w\,\overline w}=\dfrac{z\,\overline w}{|w|^2}$</li>
</ul>
<h3>Konjugation und Betrag</h3>
<p>$\overline z = a-bi$ (Spiegelung an der reellen Achse), $|z|=\sqrt{a^2+b^2}$ (Abstand zu 0).</p>
<div class="box satz"><b>Regeln:</b> $z\overline z=|z|^2$, &nbsp; $z+\overline z = 2\operatorname{Re}z$, &nbsp; $z-\overline z=2i\operatorname{Im}z$, &nbsp; $\overline{z+w}=\overline z+\overline w$, &nbsp; $\overline{zw}=\overline z\,\overline w$, &nbsp; $|zw|=|z||w|$, &nbsp; $|z+w|\le|z|+|w|$.</div>
<h3>Geometrie</h3>
<p>Addition = Vektoraddition. $|z-w|$ = Abstand. Daher: $\{z: |z-z_0|=r\}$ ist ein Kreis, $\{z: |z-z_0|<r\}$ eine offene Kreisscheibe, $\{z: |z-a|=|z-b|\}$ die Mittelsenkrechte.</p>
<h3>Quadratische Gleichungen</h3>
<p>$z^2+pz+q=0$ hat in $\mathbb C$ immer Lösungen: $z_{1,2}=-\frac p2\pm\sqrt{D}$ mit $D=\frac{p^2}4-q$. Ist $D<0$, so ist $\sqrt D = i\sqrt{-D}$ und die Lösungen sind konjugiert zueinander.</p>
<div class="box warn"><b>Achtung:</b> $\mathbb C$ ist nicht angeordnet – „$z<w$“ ergibt für komplexe Zahlen keinen Sinn. Vergleiche nur Beträge, Real- oder Imaginärteile.</div>`,
  widgets: [
    {
      title: 'Rechnen in der Gaußschen Zahlenebene',
      html: `<div class="controls"><div class="btns">
        <button data-op="add" class="primary">z + w</button><button data-op="sub">z − w</button><button data-op="mul">z · w</button>
        <button data-op="div">z / w</button><button data-op="conj">z̄</button><button data-op="inv">1/z</button></div>
        ${chk('snap', 'auf 0,5 einrasten', true)}</div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe die Punkte z (blau) und w (rot).</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true, height: 420 });
        const z = plot.drag({ x: 2, y: 1 }), w = plot.drag({ x: 0.5, y: 2 });
        let op = 'add';
        const snap = () => { const s = V(el, 'snap') ? 0.5 : 0; plot.drags.forEach(d => { d.opts.snap = s; }); };
        const draw = () => plot.onDraw(p => {
          const P = p.P; p.clear(); p.axes();
          const [a, b, c, d] = [z.x, z.y, w.x, w.y];
          let r, txt;
          const Z = cTex(a, b), W = cTex(c, d);
          const n2 = c * c + d * d;
          if (op === 'add') { r = [a + c, b + d]; txt = R`z+w = (${fmt(a, 2)}+${fmt(c, 2)}) + (${fmt(b, 2)}+${fmt(d, 2)})i = ${cTex(...r)}`; p.seg(a, b, r[0], r[1], P.c2, 1.2, [4, 4]); p.seg(c, d, r[0], r[1], P.c1, 1.2, [4, 4]); }
          if (op === 'sub') { r = [a - c, b - d]; txt = R`z-w = ${cTex(...r)}\quad\text{(Pfeil von } w \text{ nach } z\text{, verschoben)}`; p.arrow(c, d, a, b, alpha(P.c3, .5), 1.5); }
          if (op === 'mul') { r = [a * c - b * d, a * d + b * c]; txt = R`z\cdot w = (${fmt(a, 2)}\cdot${fmt(c, 2)} - ${fmt(b, 2)}\cdot${fmt(d, 2)}) + (${fmt(a, 2)}\cdot${fmt(d, 2)} + ${fmt(b, 2)}\cdot${fmt(c, 2)})i = ${cTex(...r)} \\ |zw| = |z|\,|w| = ${fmt(Math.hypot(a, b), 2)}\cdot${fmt(Math.hypot(c, d), 2)} = ${fmt(Math.hypot(...r), 2)}`; }
          if (op === 'div') { if (n2 < 1e-12) { txt = R`w=0:\ \text{Division nicht definiert}`; r = null; } else { r = [(a * c + b * d) / n2, (b * c - a * d) / n2]; txt = R`\frac zw = \frac{z\,\overline w}{|w|^2} = \frac{(${Z})(${cTex(c, -d)})}{${fmt(n2, 2)}} = ${cTex(...r)}`; } }
          if (op === 'conj') { r = [a, -b]; txt = R`\overline z = ${cTex(a, -b)}\quad (\text{Spiegelung an der reellen Achse}),\quad z\overline z = |z|^2 = ${fmt(a * a + b * b, 2)}`; p.seg(a, b, a, -b, P.muted, 1, [3, 3]); }
          if (op === 'inv') { const m = a * a + b * b; if (m < 1e-12) { r = null; txt = R`1/0 \text{ nicht definiert}`; } else { r = [a / m, -b / m]; txt = R`\frac1z = \frac{\overline z}{|z|^2} = \frac{${cTex(a, -b)}}{${fmt(m, 2)}} = ${cTex(...r)}`; } p.circle(0, 0, 1, P.muted, null, [4, 4], 1); }
          const useW = ['add', 'sub', 'mul', 'div'].includes(op);
          p.arrow(0, 0, a, b, P.c1, 2.5, 'z'); p.dot(a, b, P.c1, 6);
          if (useW) { p.arrow(0, 0, c, d, P.c2, 2.5, 'w'); p.dot(c, d, P.c2, 6); }
          if (r) { p.arrow(0, 0, r[0], r[1], P.c3, 3, 'Ergebnis'); }
          $('.out', el).innerHTML = tex(R`z = ${Z},\ |z| = ${fmt(Math.hypot(a, b), 3)}` + (useW ? R`,\qquad w = ${W},\ |w| = ${fmt(Math.hypot(c, d), 3)}` : '')) + '<br>' + tex(R`\begin{gathered}${txt}\end{gathered}`, true);
          w.hidden = !useW;
        });
        plot.onDragFn = null;
        $$('[data-op]', el).forEach(b => b.addEventListener('click', () => { op = b.dataset.op; $$('[data-op]', el).forEach(x => x.classList.toggle('primary', x === b)); draw(); }));
        onChange(el, () => { snap(); draw(); }); snap(); draw();
      },
    },
    {
      title: 'Quadratische Gleichung z² + pz + q = 0',
      html: `<div class="controls">${sl('p', 'p =', -6, 6, 0.5, 2)} ${sl('q', 'q =', -6, 10, 0.5, 5)}</div>
        <div class="grid2"><div><div class="pl1"></div><p class="hint">Reell: Parabel y = x² + px + q</p></div><div><div class="pl2"></div><p class="hint">Komplex: Lage der Lösungen</p></div></div><div class="out"></div>`,
      init(el) {
        const p1 = new Plot($('.pl1', el), { xmin: -6, xmax: 6, ymin: -4, ymax: 10, height: 300 });
        const p2 = new Plot($('.pl2', el), { xmin: -5, xmax: 5, ymin: -4, ymax: 4, equal: true, height: 300 });
        const draw = () => {
          const p = V(el, 'p'), q = V(el, 'q'), D = p * p / 4 - q;
          let roots;
          if (D >= 0) roots = [[-p / 2 + Math.sqrt(D), 0], [-p / 2 - Math.sqrt(D), 0]];
          else roots = [[-p / 2, Math.sqrt(-D)], [-p / 2, -Math.sqrt(-D)]];
          p1.onDraw(P => { P.clear(); P.axes(); P.fn(x => x * x + p * x + q, P.P.c1, 2.5); if (D >= 0) roots.forEach(r => P.dot(r[0], 0, P.P.c3, 5)); P.dot(-p / 2, -D, P.P.c2, 4); });
          p2.onDraw(P => { P.clear(); P.axes(); roots.forEach((r, i) => { P.dot(r[0], r[1], P.P.c3, 6); P.label(i ? 'z₂' : 'z₁', r[0], r[1], P.P.c3); }); if (D < 0) P.seg(roots[0][0], roots[0][1], roots[1][0], roots[1][1], P.P.muted, 1, [4, 4]); });
          $('.out', el).innerHTML = tex(R`D=\frac{p^2}{4}-q = ${fmt(D, 3)}\;\Rightarrow\; z_{1,2} = -\frac p2 \pm ${D >= 0 ? R`\sqrt{${fmt(D, 3)}}` : R`i\sqrt{${fmt(-D, 3)}}`} = ${cTex(...roots[0], 3)},\ \ ${cTex(...roots[1], 3)}`, true) +
            (D < 0 ? '<p class="muted">D &lt; 0: Die Parabel schneidet die x-Achse nicht – die Lösungen sind ein konjugiert komplexes Paar.</p>' : '<p class="muted">D ≥ 0: zwei (oder eine doppelte) reelle Lösung(en).</p>');
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Berechnen Sie $\dfrac{2+3i}{1-i}$ in der Form $a+bi$.`, a: R`$\dfrac{(2+3i)(1+i)}{(1-i)(1+i)} = \dfrac{2+2i+3i+3i^2}{2} = \dfrac{-1+5i}{2} = -\tfrac12+\tfrac52 i$.` },
    { q: R`Lösen Sie $z^2+2z+5=0$.`, a: R`$D=1-5=-4$, also $z_{1,2}=-1\pm\sqrt{-4}=-1\pm 2i$.` },
    { q: R`Bestimmen Sie alle $z\in\mathbb C$ mit $z^2=-3+4i$ (ohne Polarform).`, a: R`Ansatz $z=a+bi$: $a^2-b^2=-3$ und $2ab=4$. Außerdem $|z|^2=|{-3+4i}|=5$, also $a^2+b^2=5$. Addieren: $2a^2=2$, $a=\pm1$, dann $b=2/a$. Lösungen: $z=\pm(1+2i)$.` },
    { q: R`Skizzieren Sie $M=\{z\in\mathbb C: |z-i|\le 2\}$ und $N=\{z: |z-1|=|z+1|\}$.`, a: R`$M$ ist die abgeschlossene Kreisscheibe um $i$ mit Radius 2. $N$: Punkte mit gleichem Abstand zu $1$ und $-1$, also die Mittelsenkrechte = imaginäre Achse $\{z: \operatorname{Re}z=0\}$. (Rechnerisch: $(x-1)^2+y^2=(x+1)^2+y^2\Leftrightarrow x=0$.)` },
    { q: R`Zeigen Sie $|zw|=|z||w|$.`, a: R`$|zw|^2 = zw\,\overline{zw} = z\overline z\,w\overline w = |z|^2|w|^2$, Wurzel ziehen (Beträge sind $\ge0$).` },
  ],
});

/* =========================== 4 Vollständige Induktion =========================== */
const INDUCT = {
  gauss: {
    name: 'Σ k = n(n+1)/2', n0: 1,
    lhs: n => n * (n + 1) / 2, rhs: n => n * (n + 1) / 2, lhsT: R`\sum_{k=1}^n k`, rhsT: R`\frac{n(n+1)}2`, rel: '=',
    calcL: n => { let s = 0; for (let k = 1; k <= n; k++) s += k; return s; },
    proof: R`<b>IA</b> ($n=1$): $\sum_{k=1}^1 k = 1 = \frac{1\cdot2}{2}$ ✓<br>
    <b>IV:</b> Für ein $n\in\mathbb N$ gelte $\sum_{k=1}^n k=\frac{n(n+1)}2$.<br>
    <b>IS</b> ($n\to n+1$): $\displaystyle\sum_{k=1}^{n+1}k = \sum_{k=1}^{n}k + (n+1) \overset{\text{IV}}= \frac{n(n+1)}2+(n+1) = \frac{(n+1)(n+2)}{2}$ ✓`,
  },
  sq: {
    name: 'Σ k² = n(n+1)(2n+1)/6', n0: 1,
    calcL: n => { let s = 0; for (let k = 1; k <= n; k++) s += k * k; return s; }, rhs: n => n * (n + 1) * (2 * n + 1) / 6, lhsT: R`\sum_{k=1}^n k^2`, rhsT: R`\frac{n(n+1)(2n+1)}6`, rel: '=',
    proof: R`<b>IA</b> ($n=1$): $1 = \frac{1\cdot2\cdot3}6$ ✓<br><b>IV:</b> $\sum_{k=1}^n k^2=\frac{n(n+1)(2n+1)}6$.<br>
    <b>IS:</b> $\displaystyle\sum_{k=1}^{n+1}k^2 \overset{\text{IV}}= \frac{n(n+1)(2n+1)}6+(n+1)^2 = \frac{(n+1)\big(n(2n+1)+6(n+1)\big)}{6} = \frac{(n+1)(2n^2+7n+6)}6=\frac{(n+1)(n+2)(2n+3)}6$ ✓`,
  },
  odd: {
    name: 'Σ (2k−1) = n²', n0: 1,
    calcL: n => { let s = 0; for (let k = 1; k <= n; k++) s += 2 * k - 1; return s; }, rhs: n => n * n, lhsT: R`\sum_{k=1}^n (2k-1)`, rhsT: R`n^2`, rel: '=',
    proof: R`<b>IA:</b> $1=1^2$ ✓ <br><b>IS:</b> $\sum_{k=1}^{n+1}(2k-1) \overset{\text{IV}}= n^2 + 2(n+1)-1 = n^2+2n+1=(n+1)^2$ ✓`,
  },
  geo: {
    name: 'Σ 2ᵏ = 2ⁿ⁺¹ − 1', n0: 0,
    calcL: n => { let s = 0; for (let k = 0; k <= n; k++) s += 2 ** k; return s; }, rhs: n => 2 ** (n + 1) - 1, lhsT: R`\sum_{k=0}^n 2^k`, rhsT: R`2^{n+1}-1`, rel: '=',
    proof: R`<b>IA</b> ($n=0$): $2^0=1=2^1-1$ ✓<br><b>IS:</b> $\sum_{k=0}^{n+1}2^k \overset{\text{IV}}= 2^{n+1}-1+2^{n+1} = 2^{n+2}-1$ ✓<br><span class="muted">Allgemein: geometrische Summe $\sum_{k=0}^n q^k=\frac{1-q^{n+1}}{1-q}$.</span>`,
  },
  pow: {
    name: '2ⁿ > n² für n ≥ 5', n0: 5,
    calcL: n => 2 ** n, rhs: n => n * n, lhsT: R`2^n`, rhsT: R`n^2`, rel: '>',
    proof: R`<b>IA</b> ($n=5$): $32>25$ ✓ (für $n=2,3,4$ ist es falsch – deshalb Start bei 5!)<br><b>IV:</b> $2^n>n^2$ für ein $n\ge5$.<br>
    <b>IS:</b> $2^{n+1}=2\cdot2^n\overset{\text{IV}}>2n^2 = n^2+n^2 \ge n^2 + 5n > n^2+2n+1 = (n+1)^2$, &nbsp; denn $n^2\ge 5n$ für $n\ge5$ und $5n>2n+1$. ✓`,
  },
  div: {
    name: '6 teilt n³ − n', n0: 1,
    calcL: n => n ** 3 - n, rhs: n => 6, lhsT: R`n^3-n`, rhsT: R`6`, rel: 'div',
    proof: R`<b>IA:</b> $1-1=0$, durch 6 teilbar ✓<br><b>IV:</b> $6\mid n^3-n$.<br>
    <b>IS:</b> $(n+1)^3-(n+1) = n^3+3n^2+3n+1-n-1 = (n^3-n) + 3n(n+1)$. Der erste Summand ist nach IV durch 6 teilbar; $n(n+1)$ ist gerade, also $6\mid 3n(n+1)$. ✓`,
  },
  bern: {
    name: 'Bernoulli (1+x)ⁿ ≥ 1+nx (x=−0,5)', n0: 0, x: -0.5,
    calcL: n => (1 - 0.5) ** n, rhs: n => 1 - 0.5 * n, lhsT: R`(1+x)^n`, rhsT: R`1+nx`, rel: '≥',
    proof: R`Für $x\ge-1$: <b>IA</b> ($n=0$): $1\ge1$ ✓<br><b>IS:</b> $(1+x)^{n+1}=(1+x)^n(1+x)\overset{\text{IV}}{\ge}(1+nx)(1+x)$ – hier wird $1+x\ge0$ gebraucht! – $=1+(n+1)x+nx^2\ge1+(n+1)x$ ✓`,
  },
  fac: {
    name: 'n! ≥ 2ⁿ⁻¹', n0: 1,
    calcL: n => { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }, rhs: n => 2 ** (n - 1), lhsT: R`n!`, rhsT: R`2^{n-1}`, rel: '≥',
    proof: R`<b>IA:</b> $1!=1\ge2^0$ ✓ <br><b>IS:</b> $(n+1)! = (n+1)\,n! \overset{\text{IV}}\ge (n+1)2^{n-1}\ge 2\cdot2^{n-1}=2^n$, da $n+1\ge2$. ✓`,
  },
};
topic({
  id: 'induktion', nr: 4, group: 'Grundlagen', title: 'Vollständige Induktion',
  teaser: 'IA – IV – IS, Summenformeln, Ungleichungen, Teilbarkeit',
  theory: R`
<div class="box satz"><b>Prinzip.</b> Sei $A(n)$ eine Aussage für $n\ge n_0$. Gilt
<ol><li><b>Induktionsanfang (IA):</b> $A(n_0)$ ist wahr, und</li>
<li><b>Induktionsschritt (IS):</b> für jedes $n\ge n_0$ folgt aus $A(n)$ (der <b>Induktionsvoraussetzung, IV</b>) die Aussage $A(n+1)$,</li></ol>
dann gilt $A(n)$ für alle $n\ge n_0$. (Dominoeffekt: Der erste fällt, und jeder reißt den nächsten mit.)</div>
<h3>Rezept für den Induktionsschritt</h3>
<ul>
<li><b>Summen:</b> letzten Summanden abspalten: $\sum_{k=1}^{n+1} a_k = \sum_{k=1}^{n}a_k + a_{n+1}$, dann IV einsetzen und auf die Zielform umformen.</li>
<li><b>Ungleichungen:</b> Ausdruck für $n+1$ so umschreiben, dass der für $n$ auftaucht, IV anwenden, dann weiter abschätzen. Ziel immer hinschreiben!</li>
<li><b>Teilbarkeit:</b> Ausdruck für $n+1$ als „(Ausdruck für $n$) + (etwas offensichtlich Teilbares)“ schreiben.</li>
</ul>
<div class="box warn"><b>Typische Fehler:</b> IA vergessen oder beim falschen $n_0$ starten; im IS das zu Zeigende als bekannt voraussetzen; IV gar nicht benutzen (dann war es keine Induktion).</div>
<h3>Varianten</h3>
<p><b>Starke Induktion:</b> IV „$A(k)$ gilt für alle $n_0\le k\le n$“ (z.B. bei Rekursionen $a_{n+1}=a_n+a_{n-1}$ – dann zwei IA!).</p>
<h3>Summen- und Binomialkoeffizienten</h3>
<p>Indexverschiebung: $\sum_{k=1}^{n} a_{k} = \sum_{j=0}^{n-1} a_{j+1}$. &nbsp; Pascal: $\binom nk+\binom n{k+1}=\binom{n+1}{k+1}$. &nbsp; Teleskopsumme: $\sum_{k=1}^n (b_{k+1}-b_k) = b_{n+1}-b_1$.</p>`,
  widgets: [
    {
      title: 'Warum gilt 1 + 2 + … + n = n(n+1)/2? – Bildbeweis',
      html: `<div class="controls">${sl('n', 'n =', 1, 12, 1, 5)}</div><div class="pl"></div><div class="out"></div>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -1, xmax: 14, ymin: -1, ymax: 14, equal: true, height: 360 });
        const draw = () => {
          const n = V(el, 'n');
          plot.setView(-0.5, n + 1.5, -0.8, n + 0.8);
          plot.onDraw(p => {
            p.clear();
            for (let col = 0; col < n; col++) for (let row = 0; row < n + 1; row++) {
              const first = row < col + 1;
              p.poly([[col + 0.04, row + 0.04], [col + 0.96, row + 0.04], [col + 0.96, row + 0.96], [col + 0.04, row + 0.96]], alpha(first ? p.P.c1 : p.P.c5, 0.75));
            }
            p.label(`Breite n = ${n}`, n / 2, -0.1, p.P.muted, { dx: 0, dy: 4, align: 'center', base: 'top' });
            p.label(`Höhe n+1 = ${n + 1}`, n + 0.1, (n + 1) / 2, p.P.muted, { dx: 4, dy: 0, base: 'middle' });
          });
          $('.out', el).innerHTML = tex(R`\underbrace{1+2+\dots+${n}}_{\text{blau}} = \underbrace{${n}+${n - 1}+\dots+1}_{\text{orange}} \;\Rightarrow\; 2\sum_{k=1}^{${n}}k = ${n}\cdot${n + 1} \;\Rightarrow\; \sum_{k=1}^{${n}}k = \frac{${n}\cdot ${n + 1}}{2} = ${n * (n + 1) / 2}`, true);
        };
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Induktions-Explorer: Aussage prüfen und Beweis lesen',
      html: `<div class="controls">${sel('s', 'Aussage:', Object.entries(INDUCT).map(([k, v]) => [k, v.name]), 'gauss')} ${sl('N', 'bis n =', 5, 15, 1, 8)}</div>
        <div class="grid2"><div class="tbl scroll"></div><div class="proof"></div></div>`,
      init(el) {
        const draw = () => {
          const S = INDUCT[V(el, 's')], N = V(el, 'N');
          let h = `<table class="t"><tr><th>n</th><th>${tex(S.lhsT)}</th><th>${tex(S.rhsT)}</th><th>gilt?</th></tr>`;
          for (let n = Math.min(S.n0, S.rel === '>' ? 1 : S.n0); n <= N; n++) {
            const L = S.calcL(n), Rr = S.rhs(n);
            const ok = S.rel === '=' ? Math.abs(L - Rr) < 1e-9 : S.rel === '>' ? L > Rr : S.rel === '≥' ? L >= Rr - 1e-12 : L % 6 === 0;
            const shown = S.rel === 'div' ? `${L} = 6·${L / 6}` : fmt(L, 4);
            h += `<tr style="${n < S.n0 ? 'opacity:.55' : ''}"><td>${n}</td><td>${shown}</td><td>${S.rel === 'div' ? '6 | ?' : fmt(Rr, 4)}</td><td class="${ok ? 'good' : 'bad'}">${ok ? '✓' : '✗'}</td></tr>`;
          }
          $('.tbl', el).innerHTML = h + '</table>' + (S.rel === '>' ? '<p class="hint">Die ausgegrauten Zeilen zeigen: Für kleine n gilt die Aussage nicht – der IA muss bei n₀ = 5 liegen.</p>' : '');
          $('.proof', el).innerHTML = `<div class="box tip">${S.proof}</div><p class="hint">Eine Tabelle ist <b>kein</b> Beweis – sie zeigt nur endlich viele Fälle. Der Beweis ist der Induktionsschritt.</p>`;
          renderMath($('.proof', el));
        };
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Zeigen Sie $\sum_{k=1}^n \frac{1}{k(k+1)}=\frac{n}{n+1}$ für alle $n\in\mathbb N$.`,
      a: R`IA: $\frac12=\frac12$ ✓. IS: $\sum_{k=1}^{n+1}\frac1{k(k+1)}\overset{\text{IV}}=\frac n{n+1}+\frac1{(n+1)(n+2)}=\frac{n(n+2)+1}{(n+1)(n+2)}=\frac{(n+1)^2}{(n+1)(n+2)}=\frac{n+1}{n+2}$ ✓. <br><span class="muted">Alternativ ohne Induktion: Teleskopsumme mit $\frac1{k(k+1)}=\frac1k-\frac1{k+1}$.</span>` },
    { q: R`Zeigen Sie: $3\mid 4^n-1$ für alle $n\in\mathbb N_0$.`,
      a: R`IA: $4^0-1=0$ ✓. IS: $4^{n+1}-1 = 4\cdot4^n-1 = 4(4^n-1)+3$. Nach IV ist $4^n-1$ durch 3 teilbar, und $3$ auch, also die Summe. ✓` },
    { q: R`Zeigen Sie $\sum_{k=1}^n k^3 = \left(\frac{n(n+1)}2\right)^2$.`,
      a: R`IA: $1=1$ ✓. IS: $\frac{n^2(n+1)^2}{4}+(n+1)^3 = \frac{(n+1)^2(n^2+4n+4)}4 = \frac{(n+1)^2(n+2)^2}{4}$ ✓` },
    { q: R`„Alle Pferde haben dieselbe Farbe“: IS: Aus $n+1$ Pferden nehme die ersten $n$ (gleiche Farbe nach IV) und die letzten $n$ (ebenso); die Mengen überlappen, also alle gleich. Wo ist der Fehler?`,
      a: R`Beim Schritt $n=1\to n=2$ überlappen „die ersten 1“ und „die letzten 1“ Pferde <b>nicht</b>. Der IS gilt also nicht für alle $n\ge1$ – die Kette bricht beim ersten Domino.` },
  ],
});

/* =========================== 5 Abbildungen =========================== */
const MAPPRESETS = {
  sq1: { f: x => x * x, t: 'x²', dom: [-Infinity, Infinity], cod: [-Infinity, Infinity], dT: R`\mathbb R`, cT: R`\mathbb R`, inj: false, sur: false, note: R`$f(-1)=f(1)$ (nicht injektiv); $-1$ hat kein Urbild (nicht surjektiv).` },
  sq2: { f: x => x * x, t: 'x²', dom: [-Infinity, Infinity], cod: [0, Infinity], dT: R`\mathbb R`, cT: R`[0,\infty)`, inj: false, sur: true, note: R`Jedes $y\ge0$ hat Urbild $\sqrt y$, aber $f(-1)=f(1)$.` },
  sq3: { f: x => x * x, t: 'x²', dom: [0, Infinity], cod: [-Infinity, Infinity], dT: R`[0,\infty)`, cT: R`\mathbb R`, inj: true, sur: false, note: R`Auf $[0,\infty)$ streng monoton wachsend ⇒ injektiv, aber negative Zahlen werden nicht getroffen.` },
  sq4: { f: x => x * x, t: 'x²', dom: [0, Infinity], cod: [0, Infinity], dT: R`[0,\infty)`, cT: R`[0,\infty)`, inj: true, sur: true, note: R`Bijektiv, Umkehrfunktion $f^{-1}(y)=\sqrt y$.` },
  cube: { f: x => x ** 3, t: 'x³', dom: [-Infinity, Infinity], cod: [-Infinity, Infinity], dT: R`\mathbb R`, cT: R`\mathbb R`, inj: true, sur: true, note: R`Bijektiv, $f^{-1}(y)=\sqrt[3]{y}$.` },
  sin1: { f: Math.sin, t: 'sin x', dom: [-Infinity, Infinity], cod: [-1, 1], dT: R`\mathbb R`, cT: R`[-1,1]`, inj: false, sur: true, note: R`Surjektiv, aber periodisch, also nicht injektiv.` },
  sin2: { f: Math.sin, t: 'sin x', dom: [-Math.PI / 2, Math.PI / 2], cod: [-1, 1], dT: R`[-\tfrac\pi2,\tfrac\pi2]`, cT: R`[-1,1]`, inj: true, sur: true, note: R`Bijektiv, Umkehrfunktion $\arcsin$.` },
  exp1: { f: Math.exp, t: 'eˣ', dom: [-Infinity, Infinity], cod: [-Infinity, Infinity], dT: R`\mathbb R`, cT: R`\mathbb R`, inj: true, sur: false, note: R`Injektiv, aber $e^x>0$ – negative Zahlen und 0 haben kein Urbild.` },
  exp2: { f: Math.exp, t: 'eˣ', dom: [-Infinity, Infinity], cod: [1e-9, Infinity], dT: R`\mathbb R`, cT: R`(0,\infty)`, inj: true, sur: true, note: R`Bijektiv, Umkehrfunktion $\ln$.` },
};
topic({
  id: 'abbildungen', nr: 5, group: 'Grundlagen', title: 'Abbildungen',
  teaser: 'Injektiv, surjektiv, bijektiv, Bild, Urbild, Umkehrabbildung',
  theory: R`
<div class="box def"><b>Definition.</b> Eine <b>Abbildung</b> $f:X\to Y$ ordnet <i>jedem</i> $x\in X$ <i>genau ein</i> $f(x)\in Y$ zu. $X$ = Definitionsbereich, $Y$ = Zielbereich (gehört zur Abbildung dazu!).</div>
<ul>
<li><b>Bild</b> von $A\subseteq X$: $f(A)=\{f(x): x\in A\}$; &nbsp; <b>Urbild</b> von $B\subseteq Y$: $f^{-1}(B)=\{x\in X: f(x)\in B\}$ (existiert immer, auch wenn $f$ nicht umkehrbar ist).</li>
</ul>
<div class="cols">
<div class="box"><b>injektiv</b><br>$f(x_1)=f(x_2)\Rightarrow x_1=x_2$<br><span class="muted">Jedes $y$ hat <b>höchstens</b> ein Urbild.</span></div>
<div class="box"><b>surjektiv</b><br>$\forall y\in Y\;\exists x\in X: f(x)=y$<br><span class="muted">Jedes $y$ hat <b>mindestens</b> ein Urbild. ($f(X)=Y$)</span></div>
<div class="box"><b>bijektiv</b><br>injektiv und surjektiv<br><span class="muted">Jedes $y$ hat <b>genau</b> ein Urbild ⇒ Umkehrabbildung $f^{-1}$.</span></div>
</div>
<h3>So beweist man es</h3>
<ul>
<li><b>Injektiv:</b> Nimm $f(x_1)=f(x_2)$ an und forme um bis $x_1=x_2$. (Oder: streng monoton ⇒ injektiv.)</li>
<li><b>Surjektiv:</b> Nimm beliebiges $y\in Y$, löse $f(x)=y$ nach $x$ auf und prüfe $x\in X$.</li>
<li><b>Nicht injektiv/surjektiv:</b> ein konkretes Gegenbeispiel genügt.</li>
</ul>
<h3>Komposition</h3>
<p>$(g\circ f)(x)=g(f(x))$ („erst $f$, dann $g$“). Assoziativ, aber i.A. nicht kommutativ.</p>
<div class="box satz"><b>Sätze:</b> $f,g$ injektiv ⇒ $g\circ f$ injektiv (ebenso surjektiv, bijektiv). <br>$g\circ f$ injektiv ⇒ $f$ injektiv. &nbsp; $g\circ f$ surjektiv ⇒ $g$ surjektiv. <br>$f$ bijektiv $\iff$ es gibt $g$ mit $g\circ f=\mathrm{id}_X$ und $f\circ g=\mathrm{id}_Y$. &nbsp; $(g\circ f)^{-1}=f^{-1}\circ g^{-1}$.</div>
<div class="box tip"><b>Endliche Mengen</b> mit $|X|=|Y|$: injektiv ⇔ surjektiv ⇔ bijektiv. Allgemein: injektiv ⇒ $|X|\le|Y|$, surjektiv ⇒ $|X|\ge|Y|$.</div>`,
  widgets: [
    {
      title: 'Pfeildiagramm: Baue deine eigene Abbildung',
      html: `<div class="controls">${sl('nx', '|X| =', 1, 5, 1, 4)} ${sl('ny', '|Y| =', 1, 5, 1, 4)}
        <div class="btns"><button data-pre="inj">injektiv</button><button data-pre="sur">surjektiv</button><button data-pre="bij">bijektiv</button><button data-pre="rnd">zufällig</button><button data-pre="clr">leeren</button></div></div>
        <div class="pl"></div><div class="out"></div><p class="hint">Klicke erst ein Element links (in X), dann eines rechts (in Y), um einen Pfeil zu setzen.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: 0, xmax: 10, ymin: 0, ymax: 6, height: 320 });
        let map = [0, 1, 1, 3], selX = null;
        const nx = () => V(el, 'nx'), ny = () => V(el, 'ny');
        const posX = i => [2.2, 5.5 - (i + 0.5) * (5 / nx())], posY = j => [7.8, 5.5 - (j + 0.5) * (5 / ny())];
        const names = 'abcde';
        plot.clickFn = (x, y) => {
          for (let i = 0; i < nx(); i++) { const [a, b] = posX(i); if (Math.hypot(x - a, (y - b) * 1.4) < 0.5) { selX = i; draw(); return; } }
          if (selX !== null) for (let j = 0; j < ny(); j++) { const [a, b] = posY(j); if (Math.hypot(x - a, (y - b) * 1.4) < 0.5) { map[selX] = j; selX = null; draw(); return; } }
        };
        const draw = () => {
          map = map.slice(0, nx()); map = map.map(v => (v !== null && v !== undefined && v < ny() ? v : null));
          while (map.length < nx()) map.push(null);
          plot.onDraw(p => {
            const P = p.P; p.clear();
            p.ellipse(2.2, 3, 1.1, 2.8, P.c1, alpha(P.c1, .06)); p.ellipse(7.8, 3, 1.1, 2.8, P.c2, alpha(P.c2, .06));
            p.label('X', 2.2, 5.8, P.c1, { dx: 0, align: 'center', font: '600 16px system-ui' });
            p.label('Y', 7.8, 5.8, P.c2, { dx: 0, align: 'center', font: '600 16px system-ui' });
            map.forEach((j, i) => { if (j === null) return; const [a, b] = posX(i), [c, d] = posY(j); p.arrow(a + 0.25, b, c - 0.25, d, P.c3, 2); });
            for (let i = 0; i < nx(); i++) { const [a, b] = posX(i); p.dot(a, b, selX === i ? P.c5 : P.c1, selX === i ? 9 : 7); p.label(String(i + 1), a, b, P.fg, { dx: -14, dy: 0, align: 'right', base: 'middle', font: '600 15px system-ui' }); }
            for (let j = 0; j < ny(); j++) { const [a, b] = posY(j); p.dot(a, b, P.c2, 7); p.label(names[j], a, b, P.fg, { dx: 14, dy: 0, base: 'middle', font: '600 15px system-ui' }); }
          });
          const out = $('.out', el);
          if (map.some(v => v === null)) { out.innerHTML = `<span class="bad">Keine Abbildung:</span> Element ${map.map((v, i) => (v === null ? i + 1 : null)).filter(Boolean).join(', ')} hat kein Bild. Jedes x ∈ X braucht genau einen Pfeil.`; return; }
          const cnt = Array(ny()).fill(0); map.forEach(j => cnt[j]++);
          const inj = cnt.every(c => c <= 1), sur = cnt.every(c => c >= 1);
          const dup = cnt.findIndex(c => c > 1), miss = cnt.findIndex(c => c === 0);
          out.innerHTML = `<b>injektiv:</b> ${inj ? '<span class="good">ja</span>' : `<span class="bad">nein</span> – ${names[dup]} wird ${cnt[dup]}-mal getroffen`}<br>
            <b>surjektiv:</b> ${sur ? '<span class="good">ja</span>' : `<span class="bad">nein</span> – ${names[miss]} hat kein Urbild`}<br>
            <b>bijektiv:</b> ${inj && sur ? `<span class="good">ja</span> – Umkehrabbildung: ${map.map((j, i) => `${names[j]} ↦ ${i + 1}`).join(', ')}` : '<span class="bad">nein</span>'}` +
            (nx() > ny() ? '<br><span class="muted">|X| &gt; |Y|: injektiv ist hier unmöglich (Schubfachprinzip).</span>' : nx() < ny() ? '<br><span class="muted">|X| &lt; |Y|: surjektiv ist hier unmöglich.</span>' : '');
        };
        $$('[data-pre]', el).forEach(b => b.addEventListener('click', () => {
          const n = nx(), m = ny(), t = b.dataset.pre;
          if (t === 'clr') map = Array(n).fill(null);
          if (t === 'rnd') map = Array.from({ length: n }, () => Math.floor(Math.random() * m));
          if (t === 'inj') { if (n > m) setV(el, 'ny', n); map = Array.from({ length: n }, (_, i) => i); }
          if (t === 'sur') { if (n < m) setV(el, 'nx', m); map = Array.from({ length: nx() }, (_, i) => i % ny()); }
          if (t === 'bij') { setV(el, 'ny', n); map = Array.from({ length: n }, (_, i) => (i * 2 + 1) % n); }
          selX = null; draw();
        }));
        onChange(el, draw); draw();
      },
    },
    {
      title: 'Definitions- und Zielbereich machen den Unterschied',
      html: `<div class="controls">${sel('pre', 'Abbildung:', [
        ['sq1', 'x² : ℝ → ℝ'], ['sq2', 'x² : ℝ → [0,∞)'], ['sq3', 'x² : [0,∞) → ℝ'], ['sq4', 'x² : [0,∞) → [0,∞)'], ['cube', 'x³ : ℝ → ℝ'],
        ['sin1', 'sin : ℝ → [−1,1]'], ['sin2', 'sin : [−π/2, π/2] → [−1,1]'], ['exp1', 'exp : ℝ → ℝ'], ['exp2', 'exp : ℝ → (0,∞)']], 'sq1')}</div>
        <div class="pl"></div><div class="out"></div><p class="hint">Ziehe den orangen Punkt auf der y-Achse: die waagerechte Linie y = c schneidet den Graphen (im Definitionsbereich) so oft, wie c Urbilder hat.</p>`,
      init(el) {
        const plot = new Plot($('.pl', el), { xmin: -4, xmax: 4, ymin: -2.5, ymax: 5, height: 380 });
        const c = plot.drag({ x: 0, y: 1 }, { constrain: pt => { pt.x = 0; } });
        const draw = () => {
          const S = MAPPRESETS[V(el, 'pre')];
          const lo = Math.max(S.dom[0], plot.xmin), hi = Math.min(S.dom[1], plot.xmax);
          const g = x => S.f(x) - c.y; const roots = [];
          const N = 2000; let px = lo, pv = g(lo);
          for (let i = 1; i <= N; i++) { const x = lo + (hi - lo) * i / N, v = g(x); if (pv === 0 || pv * v < 0) roots.push(pv === 0 ? px : x); px = x; pv = v; }
          if (Math.abs(g(hi)) < 1e-12) roots.push(hi);
          const inCod = c.y >= S.cod[0] && c.y <= S.cod[1];
          plot.onDraw(p => {
            const P = p.P; p.clear();
            if (S.cod[0] > -Infinity || S.cod[1] < Infinity) p.hband(Math.max(S.cod[0], p.ymin), Math.min(S.cod[1], p.ymax), alpha(P.c2, 0.08));
            p.axes();
            p.fn(S.f, alpha(P.fg, 0.2), 1.5, { dash: [4, 4] });
            p.fn(S.f, P.c1, 3, { from: lo, to: hi });
            if (S.dom[0] > -Infinity) p.seg(S.dom[0], 0, Math.min(S.dom[1], p.xmax), 0, P.c1, 5);
            if (S.cod[0] > -Infinity || S.cod[1] < Infinity) p.seg(0, Math.max(S.cod[0], p.ymin), 0, Math.min(S.cod[1], p.ymax), P.c2, 5);
            p.seg(p.xmin, c.y, p.xmax, c.y, P.c5, 2, [6, 4]);
            roots.forEach(x => p.dot(x, c.y, P.c3, 6));
            p.dot(0, c.y, P.c5, 7);
          });
          $('.out', el).innerHTML = `${tex(R`f: ${S.dT}\to ${S.cT},\ x\mapsto ${S.t.replace('ˣ', '^x').replace('²', '^2').replace('³', '^3').replace('sin x', R`\sin x`).replace('e^x', 'e^x')}`)} &nbsp; ` +
            `<b>c = ${fmt(c.y, 2)}</b>: ${inCod ? `${roots.length} Urbild${roots.length === 1 ? '' : 'er'} im Definitionsbereich` : 'liegt nicht im Zielbereich'}<br>` +
            `injektiv: ${S.inj ? '<span class="good">ja</span>' : '<span class="bad">nein</span>'} · surjektiv: ${S.sur ? '<span class="good">ja</span>' : '<span class="bad">nein</span>'} · bijektiv: ${S.inj && S.sur ? '<span class="good">ja</span>' : '<span class="bad">nein</span>'}<br><span class="muted">${S.note}</span>`;
          renderMath($('.out', el));
        };
        plot.onDragFn = draw;
        onChange(el, draw); draw();
      },
    },
  ],
  exercises: [
    { q: R`Ist $f:\mathbb R^2\to\mathbb R^2$, $(x,y)\mapsto(x+y,\,x-y)$ bijektiv? Bestimmen Sie ggf. $f^{-1}$.`,
      a: R`Löse $x+y=u$, $x-y=v$: $x=\frac{u+v}2$, $y=\frac{u-v}2$. Für jedes $(u,v)$ gibt es also genau ein Urbild ⇒ bijektiv, $f^{-1}(u,v)=\left(\frac{u+v}2,\frac{u-v}2\right)$.` },
    { q: R`Sei $f:\mathbb R\to\mathbb R$, $f(x)=x^2$. Bestimmen Sie $f([-1,2])$ und $f^{-1}([1,4])$.`,
      a: R`$f([-1,2])=[0,4]$ (Achtung: nicht $[1,4]$ – das Minimum $0$ wird bei $x=0$ angenommen). $f^{-1}([1,4])=\{x: 1\le x^2\le4\}=[-2,-1]\cup[1,2]$.` },
    { q: R`Zeigen Sie: Sind $f:X\to Y$ und $g:Y\to Z$ injektiv, so auch $g\circ f$.`,
      a: R`Sei $g(f(x_1))=g(f(x_2))$. Da $g$ injektiv: $f(x_1)=f(x_2)$. Da $f$ injektiv: $x_1=x_2$. ✓` },
    { q: R`Zeigen Sie: Ist $g\circ f$ surjektiv, so ist $g$ surjektiv.`,
      a: R`Sei $z\in Z$. Da $g\circ f$ surjektiv, gibt es $x$ mit $g(f(x))=z$. Dann ist $y:=f(x)\in Y$ ein Urbild von $z$ unter $g$. ✓` },
    { q: R`Ist $f:\mathbb Z\to\mathbb Z$, $f(n)=2n+1$ injektiv? surjektiv?`,
      a: R`Injektiv: $2n_1+1=2n_2+1\Rightarrow n_1=n_2$. Nicht surjektiv: $f(n)$ ist immer ungerade, z.B. $2$ hat kein Urbild.` },
  ],
});
