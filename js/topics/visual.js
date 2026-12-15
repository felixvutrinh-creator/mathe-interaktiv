'use strict';
/* =====================  Anschauungs-Widgets (3D & Animationen)  ===================== */
function addWidget(id, w, pos = 0) { const t = App.byId[id]; if (t) t.widgets.splice(pos, 0, w); }
function playLoop(el, step) { // ruft step(dt) pro Frame auf, bis step false liefert
  let last = null;
  const f = t => { if (!el.isConnected) return; if (last === null) last = t; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (step(dt) !== false) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ---------- Euler-Formel als Schraube ---------- */
function eulerWidget() {
  return {
    is3d: true, title: R`Die Euler-Formel als Schraube: $e^{i\varphi}$ in 3D`,
    intro: R`Der Punkt $e^{i\varphi}$ läuft auf dem Einheitskreis. Trägt man den Winkel $\varphi$ nach oben auf, entsteht eine Schraube. Ihre <b>Schatten</b> sind genau $\cos\varphi$ (blau) und $\sin\varphi$ (rot). Drehe das Modell mit der Maus oder nutze die Ansichtsknöpfe.`,
    html: `<div class="controls">${sl('phi', 'φ =', 0, 12.56, 0.01, 2.2)} <button data-play>▶ abspielen</button></div>
      ${camButtons([['Schräg'], ['Von oben: Kreis'], ['Von vorn: cos'], ['Von der Seite: sin']])}<div class="v"></div><div class="out"></div>`,
    init(el) {
      const V = view3d($('.v', el), { cam: [6.5, -7, 6], target: [0, 0, 2], grid: false, axes: false, height: 480 });
      if (!V) return;
      const P = V.P, W = 1.8, z = t => t / Math.PI;
      const views = [['', [6.5, -7, 6], [0, 0, 2]], ['', [0, -0.001, 11], [0, 0, 2]], ['', [0, -11, 2], [0, 0, 2]], ['', [-11, 0, 2], [0, 0, 2]]];
      bindCams(el, V, views);
      const S = V.stat;
      S.add(line3([[-W, 0, 0], [W, 0, 0]], P.axis)); S.add(line3([[0, -W, 0], [0, W, 0]], P.axis)); S.add(line3([[0, 0, 0], [0, 0, 4.4]], P.axis));
      S.add(text3('Re', [W + 0.25, 0, 0], P.muted)); S.add(text3('Im', [0, W + 0.25, 0], P.muted)); S.add(text3('φ', [0, 0, 4.6], P.muted));
      S.add(quad3([[-W, -W, 0], [W, -W, 0], [W, -W, 4.2], [-W, -W, 4.2]], P.c1, 0.06));
      S.add(quad3([[-W, -W, 0], [-W, W, 0], [-W, W, 4.2], [-W, -W, 4.2]], P.c2, 0.06));
      const N = 400, ts = Array.from({ length: N + 1 }, (_, i) => 4 * Math.PI * i / N);
      S.add(tube3(ts.map(t => [Math.cos(t), Math.sin(t), z(t)]), P.c4, 0.035));
      S.add(tube3(ts.map(t => [Math.cos(t), -W, z(t)]), P.c1, 0.022)); S.add(tube3(ts.map(t => [-W, Math.sin(t), z(t)]), P.c2, 0.022));
      S.add(tube3(ts.slice(0, 101).map(t => [Math.cos(t), Math.sin(t), 0]), P.c3, 0.022));
      for (let k = 1; k <= 4; k++) S.add(text3(k === 1 ? 'π' : k + 'π', [0.15, 0.15, k], P.muted, 0.28));
      const draw = () => {
        const t = V_(el, 'phi'), c = Math.cos(t), s = Math.sin(t), h = z(t);
        V.clear();
        V.add(ball3([c, s, h], P.c4, 0.1));
        V.add(ball3([c, -W, h], P.c1, 0.08)); V.add(ball3([-W, s, h], P.c2, 0.08)); V.add(ball3([c, s, 0], P.c3, 0.08));
        V.add(line3([[c, s, h], [c, -W, h]], P.c1, 0.8, true)); V.add(line3([[c, s, h], [-W, s, h]], P.c2, 0.8, true)); V.add(line3([[c, s, h], [c, s, 0]], P.c3, 0.8, true));
        V.add(arrow3([0, 0, h], [c, s, h], P.fg, 0.025));
        $('.out', el).innerHTML = tex(R`e^{i\cdot ${fmt(t, 2)}} = \underbrace{${fmt(c, 3)}}_{\cos\varphi} + \underbrace{${fmt(s, 3)}}_{\sin\varphi}\,i`, true);
      };
      let playing = false;
      $('[data-play]', el).addEventListener('click', e => {
        playing = !playing; e.target.textContent = playing ? '⏸ stopp' : '▶ abspielen';
        if (playing) playLoop(el, dt => { if (!playing) return false; setV(el, 'phi', ((V_(el, 'phi') + dt * 1.2) % 12.56).toFixed(2)); draw(); });
      });
      onChange(el, draw); draw();
    },
  };
}
const V_ = (el, id) => V(el, id); // Abkürzung (V ist hier oft das 3D-Objekt)

/* ---------- Betragsgebirge |f(z)| ---------- */
function parseC(s) {
  s = s.replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return null;
  if (!s.endsWith('i')) { const v = parseFloat(s); if (isNaN(v)) throw new Error(`„${s}“ ist keine Zahl`); return [v, 0]; }
  const body = s.slice(0, -1);
  let k = -1; for (let i = body.length - 1; i > 0; i--) if (body[i] === '+' || body[i] === '-') { k = i; break; }
  const re = k > 0 ? body.slice(0, k) : '0', im = k > 0 ? body.slice(k) : body;
  const imv = im === '' || im === '+' ? 1 : im === '-' ? -1 : parseFloat(im);
  if (isNaN(+re) || isNaN(imv)) throw new Error(`„${s}“ ist keine komplexe Zahl`);
  return [+re, imv];
}
function parseCList(s) { return String(s).split(/[,;]/).map(x => x.trim()).filter(Boolean).map(parseC); }
function gebirgeWidget(o) {
  return {
    is3d: true, title: o.title,
    intro: o.intro,
    html: `<div class="controls">${txt('z', 'Nullstellen:', o.z, 170)} ${txt('p', 'Polstellen:', o.p, 150)}</div>
      <div class="btns" style="margin-bottom:8px">${o.presets.map(([l, z, p]) => `<button data-z="${z}" data-p="${p}">${l}</button>`).join('')}</div>
      <div class="v"></div><div class="out"></div>
      <p class="hint">Höhe = |f(z)| (logarithmisch gestaucht), Farbe = Richtung (Argument) von f(z). Die rote Linie ist der Schnitt entlang der reellen Achse. Komplexe Zahlen eingeben wie <code>1+2i</code>, <code>-i</code>, <code>0.5</code>; mehrere mit Komma trennen.</p>`,
    init(el) {
      const V = view3d($('.v', el), { cam: [5.2, -6.2, 5.6], target: [0, 0, 0.9], R: 2.5, grid: false, names: ['Re', 'Im', '|f|'], height: 480 });
      if (!V) return;
      const P = V.P, A = 2.5, N = 140;
      const draw = () => {
        let Z, Q;
        try { Z = parseCList(V_(el, 'z')); Q = parseCList(V_(el, 'p')); } catch (e) { $('.out', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
        const cancelled = [];
        Z = Z.filter(z => { const k = Q.findIndex(q => Math.hypot(q[0] - z[0], q[1] - z[1]) < 1e-9); if (k >= 0) { cancelled.push(Q[k]); Q.splice(k, 1); return false; } return true; });
        const f = (x, y) => {
          let re = 1, im = 0;
          for (const [a, b] of Z) { const u = x - a, v = y - b; [re, im] = [re * u - im * v, re * v + im * u]; }
          for (const [a, b] of Q) { const u = x - a, v = y - b, d = u * u + v * v || 1e-30; [re, im] = [(re * u + im * v) / d, (im * u - re * v) / d]; }
          return [re, im];
        };
        const H = m => (isFinite(m) ? Math.min(3, 1.1 * Math.log(1 + m)) : 3);
        V.clear();
        const g = new THREE.PlaneGeometry(2 * A, 2 * A, N, N), pos = g.attributes.position, cols = new Float32Array(pos.count * 3), col = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i), [re, im] = f(x, y), m = Math.hypot(re, im);
          pos.setZ(i, H(m));
          const hue = ((Math.atan2(im, re) / (2 * Math.PI)) + 1) % 1;
          const band = m > 0 && isFinite(m) ? ((Math.log2(m) % 1) + 1) % 1 : 0.5;
          col.setHSL(hue, 0.72, 0.42 + 0.16 * band);
          cols.set([col.r, col.g, col.b], i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
        V.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
        const rl = []; for (let x = -A; x <= A + 1e-9; x += 0.02) { const [re, im] = f(x, 0); rl.push([x, 0, H(Math.hypot(re, im)) + 0.03]); }
        V.add(line3(rl, P.c2)); V.add(line3(rl.map(p => [p[0], p[1], p[2] + 0.01]), P.c2));
        Z.forEach((z, i) => { V.add(ball3([z[0], z[1], 0.02], '#ffffff', 0.07)); V.add(text3('z' + '₁₂₃₄₅₆'[i], [z[0] + 0.12, z[1], 0.35], P.fg, 0.3)); });
        Q.forEach((q, i) => V.add(text3('Pol', [q[0] + 0.1, q[1], 3.25], P.fg, 0.3)));
        const fac = (L) => L.map(([a, b]) => `(z ${b === 0 && a === 0 ? '' : '- (' + cTex(a, b) + ')'})`.replace('- (-', '+ (').replace(/\(z \)/, 'z')).join('');
        const num = Z.length ? fac(Z) : '1', den = Q.length ? fac(Q) : '';
        $('.out', el).innerHTML = tex(`f(z) = ${den ? R`\frac{${num}}{${den}}` : num}`, true) +
          (cancelled.length ? `<p class="good">Gemeinsame Faktoren gekürzt bei ${cancelled.map(c => tex(cTex(...c))).join(', ')}: Dort ist nur ein einzelner Punkt undefiniert (hebbare Lücke) – im Gebirge sieht man nichts davon.</p>` : '');
      };
      $$('[data-z]', el).forEach(b => b.addEventListener('click', () => { setV(el, 'z', b.dataset.z); setV(el, 'p', b.dataset.p); draw(); }));
      el.addEventListener('change', draw); draw();
    },
  };
}

/* ---------- LGS: drei Ebenen im Raum, Gauß Schritt für Schritt ---------- */
const PLANES_EX = {
  punkt: '1 1 1 6\n1 -1 2 5\n2 1 -1 1',
  gerade: '1 1 1 3\n1 -1 0 1\n2 0 1 4',
  prisma: '1 1 1 3\n1 -1 0 1\n2 0 1 1',
  parallel: '1 1 1 1\n1 1 1 3\n1 -1 0 0',
  gleich: '1 2 1 2\n2 4 2 4\n-1 -2 -1 -2',
};
function planesWidget() {
  return {
    is3d: true, title: 'Ein LGS sind Ebenen – und Gauß bewegt sie, ohne den Schnitt zu verändern',
    intro: R`Jede Zeile $a x + b y + c z = d$ ist eine Ebene. Klicke dich mit „Schritt ▶“ durch den Gauß-Algorithmus: Die Ebenen kippen, aber der grüne Schnitt (die Lösungsmenge) bleibt immer an derselben Stelle. Am Ende stehen die Ebenen parallel zu den Koordinatenebenen.`,
    html: `<div class="controls" style="align-items:flex-start"><label class="fld" style="align-items:flex-start"><span>(A | b):</span><textarea data-id="M" rows="3" cols="16">${PLANES_EX.punkt}</textarea></label>
      <div><div class="btns" style="margin-bottom:8px"><button data-ex="punkt">Schnitt: Punkt</button><button data-ex="gerade">Schnitt: Gerade</button><button data-ex="prisma">kein Schnitt (Prisma)</button><button data-ex="parallel">parallele Ebenen</button><button data-ex="gleich">dreimal dieselbe Ebene</button></div>
      <div class="btns"><button data-prev>◀ zurück</button><button class="primary" data-next>Schritt ▶</button><span class="stepinfo muted" style="align-self:center;font-size:14px"></span></div></div></div>
      <div class="grid2" style="grid-template-columns:2fr 1fr"><div class="v"></div><div class="side"></div></div>`,
    init(el) {
      const V = view3d($('.v', el), { cam: [12.5, -8.2, 7.3], target: [1, 1, 1], R: 4, height: 480 });
      if (!V) return;
      const P = V.P, colors = [P.c1, P.c2, P.c5];
      let states = [], ops = [], k = 0, sol = null;
      const load = () => {
        let M;
        try { M = parseMatrix(V_(el, 'M')); if (M.length !== 3 || M[0].length !== 4) throw new Error('Bitte genau 3 Zeilen mit je 4 Einträgen (a b c | d).'); }
        catch (e) { $('.side', el).innerHTML = `<span class="bad">${e.message}</span>`; return; }
        const g = gauss(M, { augCols: 1 });
        states = [M, ...g.steps.map(s => s.M)]; ops = [['Start'], ...g.steps.map(s => s.ops)];
        sol = solveFromRref(g.M, g.pivots, 3); k = 0; render();
      };
      const render = () => {
        const M = states[k]; V.clear();
        let center = null;
        if (!sol.empty) center = sol.part.map(x => x.num());
        const notes = [];
        M.forEach((r, i) => {
          const n = r.slice(0, 3).map(x => x.num()), d = r[3].num();
          if (n.every(x => Math.abs(x) < 1e-12)) { notes.push(Math.abs(d) < 1e-12 ? `Zeile ${i + 1}: 0 = 0 – keine Einschränkung, keine Ebene mehr.` : `<span class="bad">Zeile ${i + 1}: 0 = ${fmt(d)} – Widerspruch, keine Lösung.</span>`); return; }
          V.add(plane3(n, d, colors[i], 7, center, 0.3));
        });
        if (!sol.empty) {
          const p = sol.part.map(x => x.num());
          if (sol.dirs.length === 0) { V.add(ball3(p, P.c3, 0.16)); V.add(text3(`(${p.map(x => fmt(x, 2)).join(', ')})`, [p[0] + 0.2, p[1], p[2] + 0.45], P.fg, 0.34)); }
          else if (sol.dirs.length === 1) { const d = sol.dirs[0].map(x => x.num()), L = Math.hypot(...d); V.add(cyl3(p.map((x, i) => x - 5 * d[i] / L), p.map((x, i) => x + 5 * d[i] / L), P.c3, 0.07)); }
        }
        const kind = sol.empty ? '<span class="bad">kein gemeinsamer Punkt</span>' : sol.dirs.length === 0 ? '<span class="good">ein Punkt</span>' : sol.dirs.length === 1 ? '<span class="good">eine Gerade</span>' : '<span class="good">eine ganze Ebene</span>';
        $('.side', el).innerHTML = `<p><b>${k === 0 ? 'Start' : 'Schritt ' + k}:</b> ${ops[k].map(o => (o === 'Start' ? '' : tex(o))).join(', ')}</p>` + tex(texMat(M, 1), true) +
          M.map((r, i) => `<div style="color:${colors[i]}">${tex(`${r[0].tex()}x ${r[1].sign() < 0 ? '-' : '+'} ${r[1].abs().tex()}y ${r[2].sign() < 0 ? '-' : '+'} ${r[2].abs().tex()}z = ${r[3].tex()}`)}</div>`).join('') +
          `<p>Schnitt aller Ebenen: ${kind}</p>` + (notes.length ? '<p style="font-size:14px">' + notes.join('<br>') + '</p>' : '') +
          (k === states.length - 1 ? '<p class="muted" style="font-size:14px">Fertig: reduzierte Stufenform. Die Lösung lässt sich direkt ablesen.</p>' : '');
        $('.stepinfo', el).textContent = `${k} / ${states.length - 1}`;
      };
      $('[data-next]', el).addEventListener('click', () => { if (k < states.length - 1) { k++; render(); } });
      $('[data-prev]', el).addEventListener('click', () => { if (k > 0) { k--; render(); } });
      $$('[data-ex]', el).forEach(b => b.addEventListener('click', () => { setV(el, 'M', PLANES_EX[b.dataset.ex]); load(); }));
      $('[data-id="M"]', el).addEventListener('change', load);
      load();
    },
  };
}

/* ---------- 3×3-Matrix verformt den Einheitswürfel ---------- */
const CUBE_PRE = {
  rotz: ['0.707 -0.707 0; 0.707 0.707 0; 0 0 1', 'Drehung um die z-Achse'],
  shear: ['1 0 1; 0 1 0; 0 0 1', 'Scherung'],
  scale: ['2 0 0; 0 1 0; 0 0 0.5', 'Streckung'],
  refl: ['1 0 0; 0 1 0; 0 0 -1', 'Spiegelung an der xy-Ebene'],
  proj: ['1 0 0; 0 1 0; 0 0 0', 'Projektion auf die xy-Ebene'],
  flat: ['1 0 1; 0 1 1; 1 1 2', 'plattgedrückt (det = 0)'],
  line: ['1 1 1; 1 1 1; 1 1 1', 'auf eine Gerade (Rang 1)'],
};
function cubeWidget() {
  return {
    is3d: true, title: 'Eine 3×3-Matrix verformt den Raum',
    intro: R`Der lila Würfel ist der Einheitswürfel. Die Matrix schickt $e_1, e_2, e_3$ auf ihre Spalten (blau, rot, orange) – und der Würfel wird zu einem schiefen Spat. Sein Volumen ist $|\det A|$. Bei $\det A = 0$ wird er plattgedrückt.`,
    html: `<div class="btns" style="margin-bottom:8px">${Object.entries(CUBE_PRE).map(([k, v]) => `<button data-pre="${k}">${v[1]}</button>`).join('')}</div>
      <div class="controls">${txt('A', 'A =', CUBE_PRE.shear[0], 210)} ${sl('t', 'Animation t =', 0, 1, 0.01, 1)} <button data-play>▶ abspielen</button></div>
      <div class="grid2" style="grid-template-columns:2fr 1fr"><div class="v"></div><div class="side"></div></div>`,
    init(el) {
      const V = view3d($('.v', el), { cam: [7, -8, 6], target: [0.6, 0.6, 0.8], R: 3, height: 460 });
      if (!V) return;
      const P = V.P;
      const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0.5, 0.5, 0.5);
      const edges = new THREE.EdgesGeometry(box);
      const o1 = box.attributes.position.array.slice(), o2 = edges.attributes.position.array.slice();
      V.stat.add(new THREE.LineSegments(edges.clone(), new THREE.LineBasicMaterial({ color: new THREE.Color(P.muted), transparent: true, opacity: 0.5 })));
      const mesh = new THREE.Mesh(box, mat3(P.c4, 0.35)); V.stat.add(mesh);
      const lines = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: new THREE.Color(P.c4) })); V.stat.add(lines);
      let A = null;
      const apply = (src, dst, M) => { for (let i = 0; i < src.length; i += 3) { const x = src[i], y = src[i + 1], z = src[i + 2]; dst[i] = M[0][0] * x + M[0][1] * y + M[0][2] * z; dst[i + 1] = M[1][0] * x + M[1][1] * y + M[1][2] * z; dst[i + 2] = M[2][0] * x + M[2][1] * y + M[2][2] * z; } };
      const update = () => {
        if (!A) return;
        const t = V_(el, 't'), An = A.map(r => r.map(x => x.num()));
        const M = An.map((r, i) => r.map((x, j) => (i === j ? 1 : 0) + t * (x - (i === j ? 1 : 0))));
        apply(o1, box.attributes.position.array, M); box.attributes.position.needsUpdate = true; box.computeVertexNormals();
        apply(o2, edges.attributes.position.array, M); edges.attributes.position.needsUpdate = true;
        box.computeBoundingSphere(); edges.computeBoundingSphere();
        V.clear();
        [P.c1, P.c2, P.c5].forEach((c, j) => { const e = [M[0][j], M[1][j], M[2][j]]; V.add(arrow3([0, 0, 0], e, c, 0.04)); V.add(text3(`Ae${'₁₂₃'[j]}`, e.map(x => x * 1.08 + 0.05), c, 0.3)); });
        const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
        $('.dett', el).textContent = fmt(det, 3);
      };
      const load = () => {
        try { A = parseMatrix(V_(el, 'A')); if (A.length !== 3 || A[0].length !== 3) throw new Error('A muss 3×3 sein (Zeilen mit ; trennen)'); }
        catch (e) { $('.side', el).innerHTML = `<span class="bad">${e.message}</span>`; A = null; return; }
        const { det } = detFr(A), rank = gauss(A).rank;
        const kind = rank === 3 ? (det.sign() > 0 ? 'Der Würfel wird zu einem Spat mit Volumen ' + fmt(det.num(), 3) + '. Orientierung bleibt erhalten.' : 'Volumen ' + fmt(Math.abs(det.num()), 3) + ', aber die Orientierung kippt (Spiegelbild: aus einer rechten wird eine linke Hand).')
          : rank === 2 ? 'Der Würfel wird zu einem flachen Parallelogramm plattgedrückt: Eine Richtung (der Kern) verschwindet, das Bild ist eine Ebene.'
            : rank === 1 ? 'Alles landet auf einer Geraden: zwei Richtungen verschwinden.' : 'Alles landet im Ursprung.';
        $('.side', el).innerHTML = tex('A = ' + texMat(A), true) + `<p>${tex(R`\det A = ${fmt(det.num(), 3)}`)}, Rang ${rank}</p><p style="font-size:14.5px">${kind}</p>` +
          `<p class="muted" style="font-size:14px">Während der Animation: det = <span class="dett"></span></p>` +
          `<p class="hint">${tex(R`\dim\ker A + \operatorname{Rang} A = ${3 - rank} + ${rank} = 3`)}</p>`;
        update();
      };
      let playing = false;
      $('[data-play]', el).addEventListener('click', () => { if (playing) return; playing = true; setV(el, 't', 0); playLoop(el, dt => { const t = Math.min(1, V_(el, 't') + dt * 0.6); setV(el, 't', t.toFixed(3)); update(); if (t >= 1) { playing = false; return false; } }); });
      $$('[data-pre]', el).forEach(b => b.addEventListener('click', () => { setV(el, 'A', CUBE_PRE[b.dataset.pre][0]); load(); $('[data-play]', el).click(); }));
      $('[data-id="t"]', el).addEventListener('input', update);
      $('[data-id="A"]', el).addEventListener('change', load);
      load();
    },
  };
}

/* ---------- Unterraum: Ebene durch 0 oder verschoben ---------- */
function subspaceWidget() {
  return {
    is3d: true, title: 'Warum muss ein Unterraum durch 0 gehen?',
    intro: R`Die Ebene $x + 2y - z = c$. Die Punkte $a$ und $b$ liegen auf ihr. Bleibt die Summe $a+b$ (und das Vielfache $\lambda a$) auf der Ebene? Schiebe $c$ weg von 0 und beobachte.`,
    html: `<div class="controls">${sl('c', 'Verschiebung c =', -3, 3, 0.5, 0)} ${sl('l', 'λ =', -2, 2, 0.1, 1.5)}</div>
      <div class="grid2" style="grid-template-columns:2fr 1fr"><div class="v"></div><div class="side"></div></div>`,
    init(el) {
      const V = view3d($('.v', el), { cam: [7, -8, 6], R: 4, height: 460 });
      if (!V) return;
      const P = V.P, n = [1, 2, -1], u = [1, 0, 1], w = [0, 1, 2];
      const draw = () => {
        const c = V_(el, 'c'), l = V_(el, 'l'), p0 = n.map(x => x * c / 6);
        const a = p0.map((x, i) => x + u[i]), b = p0.map((x, i) => x + w[i]), s = a.map((x, i) => x + b[i]), la = a.map(x => l * x);
        const on = q => Math.abs(q[0] + 2 * q[1] - q[2] - c) < 1e-9;
        V.clear();
        V.add(plane3(n, c, P.c3, 7, [0, 0, 0], 0.25));
        V.add(ball3([0, 0, 0], on([0, 0, 0]) ? P.good : P.bad, 0.12)); V.add(text3('0', [0.15, 0, -0.4], P.fg, 0.34));
        V.add(arrow3([0, 0, 0], a, P.c1)); V.add(text3('a', a.map(x => x + 0.15), P.c1));
        V.add(arrow3([0, 0, 0], b, P.c2)); V.add(text3('b', b.map(x => x + 0.15), P.c2));
        V.add(line3([a, s], P.muted, 0.8, true)); V.add(line3([b, s], P.muted, 0.8, true));
        V.add(arrow3([0, 0, 0], s, on(s) ? P.good : P.bad, 0.05)); V.add(text3('a+b', s.map(x => x + 0.15), on(s) ? P.good : P.bad));
        V.add(ball3(la, on(la) ? P.good : P.bad, 0.1)); V.add(text3('λa', la.map(x => x - 0.3), P.c4));
        const yes = '<span class="good">✓ liegt drin</span>', no = '<span class="bad">✗ liegt nicht drin</span>';
        $('.side', el).innerHTML = `<p>${tex(`E: x+2y-z = ${fmt(c)}`)}</p><p>Nullpunkt: ${on([0, 0, 0]) ? yes : no}<br>a + b: ${on(s) ? yes : no}<br>λ·a: ${on(la) ? yes : no}</p>` +
          (c === 0 ? '<p class="good">Ebene durch 0 ⇒ Untervektorraum. Summen und Vielfache bleiben drin.</p>' : `<p class="bad">Verschobene Ebene ⇒ kein Untervektorraum.</p><p style="font-size:14px">Rechnung: ${tex(R`(a+b)`)} erfüllt ${tex(`x+2y-z = ${fmt(c)}+${fmt(c)} = ${fmt(2 * c)}`)}, nicht ${tex(fmt(c))}. Die Summe „rutscht“ aus der Ebene.</p>`);
      };
      onChange(el, draw); draw();
    },
  };
}

/* ---------- Matrixprodukt = Hintereinanderausführen (2D) ---------- */
const MAT2 = {
  rot: [[0, -1], [1, 0], 'Drehung 90°'], shear: [[1, 1], [0, 1], 'Scherung'], sx: [[2, 0], [0, 1], 'Streckung in x'],
  refl: [[1, 0], [0, -1], 'Spiegelung an x-Achse'], diag: [[0, 1], [1, 0], 'Spiegelung an y = x'],
};
function compositionWidget() {
  const F = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.6], [0.4, 1.6], [0.4, 1.1], [1, 1.1], [1, 0.7], [0.4, 0.7], [0.4, 0]];
  const opts = Object.entries(MAT2).map(([k, v]) => [k, v[2]]);
  return {
    title: 'Matrixprodukt = Hintereinanderausführen (darum ist AB ≠ BA)',
    intro: R`$AB$ heißt: <b>erst</b> $B$ anwenden, <b>dann</b> $A$. Die Animation führt beide Schritte nacheinander aus. Gestrichelt siehst du, was bei der anderen Reihenfolge herauskäme.`,
    html: `<div class="controls">${sel('B', 'erst B =', opts, 'rot')} ${sel('A', 'dann A =', opts, 'shear')} ${sl('t', 'Fortschritt', 0, 2, 0.01, 2)} <button data-play>▶ abspielen</button></div><div class="pl"></div><div class="out"></div>`,
    init(el) {
      const plot = new Plot($('.pl', el), { xmin: -4, xmax: 4, ymin: -3, ymax: 3, equal: true, height: 400 });
      const mul = (X, Y) => [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]], [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]]];
      const lerp = (X, Y, s) => X.map((r, i) => r.map((x, j) => x + s * (Y[i][j] - x)));
      const ap = (M, pts) => pts.map(([x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y]);
      const I = [[1, 0], [0, 1]];
      const draw = () => {
        const A = MAT2[V(el, 'A')].slice(0, 2), B = MAT2[V(el, 'B')].slice(0, 2), t = V(el, 't');
        const AB = mul(A, B), BA = mul(B, A);
        const M = t <= 1 ? lerp(I, B, t) : lerp(B, AB, t - 1);
        plot.onDraw(p => {
          const P = p.P; p.clear(); p.axes({ labels: false });
          p.poly(F, null, alpha(P.fg, .25), 1.5);
          p.poly(ap(BA, F), null, P.c2, 1.5); p.ctx.setLineDash([]);
          p.poly(ap(M, F), alpha(P.c1, .35), P.c1, 2.5);
          const e1 = ap(M, [[1, 0]])[0], e2 = ap(M, [[0, 1]])[0];
          p.arrow(0, 0, e1[0], e1[1], P.c5, 2); p.arrow(0, 0, e2[0], e2[1], P.c4, 2);
          p.label(t <= 1 ? 'Schritt 1: B' : 'Schritt 2: A', p.xmin, p.ymax, P.muted, { dx: 10, dy: 22, font: '600 14px system-ui' });
        });
        const m2 = M_ => R`\begin{pmatrix}${M_[0][0]}&${M_[0][1]}\\${M_[1][0]}&${M_[1][1]}\end{pmatrix}`;
        const same = AB.every((r, i) => r.every((x, j) => x === BA[i][j]));
        $('.out', el).innerHTML = tex(R`AB = ${m2(A)}${m2(B)} = ${m2(AB)},\qquad BA = ${m2(BA)}`) + '<br>' +
          (same ? '<span class="good">Hier ist zufällig AB = BA – die Reihenfolge spielt keine Rolle.</span>' : '<span class="muted">Blau: Ergebnis von AB. Rot umrandet: Ergebnis von BA. Verschieden!</span>');
      };
      $('[data-play]', el).addEventListener('click', () => { setV(el, 't', 0); playLoop(el, dt => { const t = Math.min(2, V(el, 't') + dt * 0.8); setV(el, 't', t.toFixed(2)); draw(); return t < 2; }); });
      onChange(el, draw); draw();
    },
  };
}

/* ---------- Domino-Induktion ---------- */
function dominoWidget() {
  return {
    title: 'Induktion als Dominoeffekt',
    intro: 'Jeder Stein ist eine Aussage A(n). Stößt du den ersten an (Induktionsanfang) und wirft jeder Stein seinen Nachfolger um (Induktionsschritt), fallen alle. Probiere aus, was passiert, wenn eins davon fehlt.',
    html: `<div class="controls">${sel('mode', 'Situation:', [['ok', 'IA und IS gelten'], ['gap', 'IS gilt nicht von n = 6 nach 7'], ['late', 'IS gilt erst ab n = 4, IA bei n = 1']], 'ok')}
      <button class="primary" data-push>Ersten Stein anstoßen (IA)</button><button data-reset>Aufstellen</button></div><div class="pl"></div><div class="out"></div>`,
    init(el) {
      const N = 12, H = 2, Wd = 0.28;
      const plot = new Plot($('.pl', el), { xmin: -0.8, xmax: 15, ymin: -1, ymax: 3, equal: true, height: 260 });
      let ang = [], vel = [], falling = [], xs = [];
      const setup = () => {
        const mode = V(el, 'mode');
        xs = []; let x = 0;
        for (let i = 0; i < N; i++) { xs.push(x); x += (mode === 'gap' && i === 5) ? 2.6 : mode === 'late' && i < 3 ? 2.4 : 1.1; }
        plot.setView(-0.8, x + 0.5, -1, 3);
        ang = Array(N).fill(0); vel = Array(N).fill(0); falling = Array(N).fill(false);
        draw(); $('.out', el).innerHTML = '';
      };
      const stopAng = i => { if (i === N - 1) return Math.PI / 2; const d = xs[i + 1] - xs[i] - Wd; return d < H ? Math.asin(d / H) : Math.PI / 2; };
      const draw = () => plot.onDraw(p => {
        const P = p.P; p.clear();
        p.seg(p.xmin, 0, p.xmax, 0, P.axis, 2);
        for (let i = 0; i < N; i++) {
          const a = ang[i], px = xs[i] + Wd, c = Math.cos(a), s = Math.sin(a);
          const corner = (dx, dy) => [px + dx * c + dy * s, dx * -s + dy * c];
          p.poly([corner(0, 0), corner(-Wd, 0), corner(-Wd, H), corner(0, H)], a > 0.01 ? alpha(P.c2, .75) : alpha(P.c1, .8), P.fg, 1);
          p.label(`A(${i + 1})`, xs[i] + Wd / 2, 0, P.muted, { dx: 0, dy: 16, align: 'center', base: 'top', font: '12px system-ui' });
        }
      });
      $('[data-push]', el).addEventListener('click', () => {
        if (falling[0]) return; falling[0] = true; vel[0] = 0.8;
        playLoop(el, dt => {
          let moving = false;
          for (let i = 0; i < N; i++) {
            if (!falling[i]) continue;
            const lim = stopAng(i);
            if (ang[i] < lim) { vel[i] += 9 * Math.sin(ang[i] + 0.05) * dt; ang[i] = Math.min(lim, ang[i] + vel[i] * dt); moving = true; }
            const next = i + 1, gapOK = next < N && xs[next] - xs[i] - Wd < H;
            if (next < N && !falling[next] && gapOK && ang[i] >= lim - 1e-6) { falling[next] = true; vel[next] = vel[i] * 0.5 + 0.5; moving = true; }
          }
          draw();
          if (!moving) {
            const fallen = falling.filter(Boolean).length, mode = V(el, 'mode');
            $('.out', el).innerHTML = fallen === N ? '<span class="good">Alle Steine sind gefallen: A(n) gilt für alle n.</span>'
              : mode === 'gap' ? `<span class="bad">Nur ${fallen} Steine sind gefallen.</span> Der Schritt von A(6) nach A(7) funktioniert nicht – ein einziger fehlender Induktionsschritt reicht, damit die Kette reißt.`
                : `<span class="bad">Nur ${fallen} Stein(e) gefallen.</span> Der IA bei n = 1 nützt nichts, wenn der Schritt 1 → 2 nicht klappt. Hier müsste man den IA bei n = 4 machen (wie bei 2ⁿ &gt; n², das erst ab n = 5 gilt).`;
          }
          return moving;
        });
      });
      $('[data-reset]', el).addEventListener('click', setup);
      $('[data-id="mode"]', el).addEventListener('change', setup);
      setup();
    },
  };
}

/* ---------- Hineinzoomen: differenzierbar = lokal linear ---------- */
const ZOOMF = {
  sq: [x => x * x, 1, 'x²'], sin: [Math.sin, 0.6, 'sin x'], exp: [Math.exp, 0, 'eˣ'],
  abs: [Math.abs, 0, '|x| in 0'], cbrt: [Math.cbrt, 0, '∛x in 0'], x2s: [x => (x === 0 ? 0 : x * x * Math.sin(1 / x)), 0, 'x²·sin(1/x) in 0'], xs: [x => (x === 0 ? 0 : x * Math.sin(1 / x)), 0, 'x·sin(1/x) in 0'],
};
function zoomWidget() {
  return {
    title: 'Hineinzoomen: Differenzierbare Funktionen werden zu Geraden',
    intro: 'Zoome in den markierten Punkt. Ist die Funktion dort differenzierbar, sieht der Graph bei starker Vergrößerung aus wie eine Gerade – die Tangente. Bei einem Knick oder einer Schwingung passiert das nie.',
    html: `<div class="controls">${sel('f', 'Funktion:', Object.entries(ZOOMF).map(([k, v]) => [k, v[2]]), 'sq')} ${sl('z', 'Zoom 10^', 0, 4, 0.05, 0)} <button data-play>▶ hineinzoomen</button> ${chk('tan', 'Tangente zeigen', false)}</div>
      <div class="pl"></div><div class="out"></div>`,
    init(el) {
      const plot = new Plot($('.pl', el), { xmin: -2, xmax: 2, ymin: -2, ymax: 2, equal: true, height: 400 });
      const draw = () => {
        const [f, x0] = ZOOMF[V(el, 'f')], z = 10 ** V(el, 'z'), y0 = f(x0), w = 2 / z;
        const h = 1e-7, dl = (f(x0) - f(x0 - h)) / h, dr = (f(x0 + h) - f(x0)) / h;
        const diff = isFinite(dl) && Math.abs(dl - dr) < 1e-3 && Math.abs(dl) < 1e4 && V(el, 'f') !== 'xs';
        plot.setView(x0 - w, x0 + w, y0 - w * 0.8, y0 + w * 0.8);
        plot.onDraw(p => {
          const P = p.P; p.clear(); p.axes({ labels: false });
          if (V(el, 'tan') && diff) p.line(x0, y0, 1, (dl + dr) / 2, P.c3, 1.5, [6, 4]);
          p.fn(f, P.c1, 3, { samples: 4000 }); p.dot(x0, y0, P.c2, 5);
          p.label(`Zoom × ${z < 10 ? fmt(z, 1) : Math.round(z).toLocaleString('de-DE')}`, p.xmin, p.ymax, P.muted, { dx: 10, dy: 22, font: '600 14px system-ui' });
        });
        $('.out', el).innerHTML = diff ? `<span class="good">Differenzierbar:</span> Beim Hineinzoomen wird der Graph immer gerader. Die Steigung dieser Geraden ist f′(x₀) ≈ ${fmt((dl + dr) / 2, 3)}.`
          : `<span class="bad">Nicht differenzierbar:</span> ${V(el, 'f') === 'abs' ? 'Der Knick bleibt ein Knick, egal wie stark man vergrößert (links Steigung −1, rechts +1).' : V(el, 'f') === 'cbrt' ? 'Der Graph wird beim Zoomen zu einer senkrechten Linie – „Steigung unendlich“.' : 'Die Schwingungen werden beim Zoomen nicht kleiner im Verhältnis zum Bildausschnitt – es entsteht keine Gerade.'}`;
      };
      $('[data-play]', el).addEventListener('click', () => { setV(el, 'z', 0); playLoop(el, dt => { const z = Math.min(4, V(el, 'z') + dt * 0.7); setV(el, 'z', z.toFixed(2)); draw(); return z < 4; }); });
      $('[data-id="f"]', el).addEventListener('change', () => setV(el, 'z', 0));
      onChange(el, draw); draw();
    },
  };
}

/* ---------- Mittelwertsatz als Autofahrt ---------- */
function carWidget() {
  const s = t => 100 * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI)), v = t => 100 * (1 - Math.cos(2 * Math.PI * t));
  return {
    title: 'Mittelwertsatz als Autofahrt: 100 km in einer Stunde',
    intro: 'Das Auto fährt 100 km in einer Stunde – mal langsam, mal schnell. Der Durchschnitt ist 100 km/h. Der Mittelwertsatz garantiert: Irgendwann zeigt der Tacho genau 100. Im Graphen ist das der Moment, in dem die Tangente parallel zur Sekante ist.',
    html: `<div class="controls">${sl('t', 'Zeit t (h) =', 0, 1, 0.005, 0.1)} <button data-play>▶ losfahren</button></div><div class="grid2"><div class="p1"></div><div class="p2"></div></div><div class="out"></div>`,
    init(el) {
      const p1 = new Plot($('.p1', el), { xmin: -0.08, xmax: 1.08, ymin: -10, ymax: 112, height: 320 });
      const p2 = new Plot($('.p2', el), { xmin: 0, xmax: 10, ymin: 0, ymax: 8, height: 320 });
      const draw = () => {
        const t = V(el, 't'), st = s(t), vt = v(t), hit = Math.abs(vt - 100) < 6;
        p1.onDraw(p => {
          const P = p.P; p.clear(); p.axes({ xstep: 0.25, ystep: 25 });
          p.seg(0, 0, 1, 100, P.c2, 2.5);
          p.fn(s, P.c1, 3, { from: 0, to: 1 });
          [0.25, 0.75].forEach(x => { p.line(x, s(x), 1, 100, alpha(P.c3, .45), 1.2, [5, 4]); p.dot(x, s(x), P.c3, 5); });
          p.line(t, st, 1, vt, hit ? P.c3 : P.c5, 2); p.dot(t, st, P.fg, 6);
          p.label('Weg s(t) in km', -0.07, 108, P.muted, { dx: 4, dy: 4, base: 'top' });
        });
        p2.onDraw(p => {
          const P = p.P, c = p.ctx; p.clear();
          p.seg(0.5, 6.5, 9.5, 6.5, P.axis, 3); p.label('0 km', 0.5, 6.5, P.muted, { dx: 0, dy: 16, align: 'center', base: 'top' }); p.label('100 km', 9.5, 6.5, P.muted, { dx: 0, dy: 16, align: 'center', base: 'top' });
          const cx = 0.5 + 9 * st / 100;
          p.poly([[cx - 0.45, 6.6], [cx + 0.45, 6.6], [cx + 0.45, 7.0], [cx + 0.15, 7.3], [cx - 0.3, 7.3], [cx - 0.45, 7.0]], P.c1, P.fg, 1);
          // Tacho
          const gx = p.X(5), gy = p.Y(1.6), r = Math.min(p.w, p.h) * 0.3;
          c.save(); c.lineWidth = 10; c.lineCap = 'round';
          c.strokeStyle = P.grid; c.beginPath(); c.arc(gx, gy, r, Math.PI, 2 * Math.PI); c.stroke();
          const a100 = Math.PI * 1.5; c.strokeStyle = P.c3; c.beginPath(); c.arc(gx, gy, r, a100 - 0.05, a100 + 0.05); c.stroke();
          const ang = Math.PI + Math.PI * Math.min(vt, 200) / 200;
          c.strokeStyle = hit ? P.c3 : P.c2; c.lineWidth = 4; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + r * 0.9 * Math.cos(ang), gy + r * 0.9 * Math.sin(ang)); c.stroke();
          c.fillStyle = P.fg; c.font = '600 18px system-ui'; c.textAlign = 'center'; c.fillText(`${Math.round(vt)} km/h`, gx, gy + 26);
          c.fillStyle = P.muted; c.font = '12px system-ui'; c.fillText('0', gx - r, gy + 16); c.fillText('200', gx + r, gy + 16); c.fillText('100', gx, gy - r - 10);
          c.restore();
        });
        $('.out', el).innerHTML = `Nach ${fmt(t * 60, 0)} min: ${fmt(st, 1)} km gefahren, Tacho ${fmt(vt, 0)} km/h. ` +
          (hit ? '<span class="good">Jetzt fährt das Auto genau die Durchschnittsgeschwindigkeit 100 km/h – die Tangente ist parallel zur Sekante.</span>' : '<span class="muted">Grün markiert: die beiden Zeitpunkte (15 und 45 min), an denen der Tacho genau 100 zeigt.</span>');
      };
      $('[data-play]', el).addEventListener('click', () => { setV(el, 't', 0); playLoop(el, dt => { const t = Math.min(1, V(el, 't') + dt * 0.12); setV(el, 't', t.toFixed(3)); draw(); return t < 1; }); });
      onChange(el, draw); draw();
    },
  };
}

/* ---------- Einhängen in die Themen ---------- */
addWidget('elementare-funktionen', eulerWidget(), 1);
addWidget('komplex-2', eulerWidget(), 0);
addWidget('polynome', gebirgeWidget({
  title: 'Das Betragsgebirge: Fundamentalsatz der Algebra zum Anfassen',
  intro: R`Über jedem Punkt $z$ der komplexen Ebene steht die Höhe $|p(z)|$. Nach außen steigt das Gebirge immer an, und jede Senke reicht bis auf den Boden – das sind die Nullstellen. Bei $z^2+1$ läuft die reelle Achse (rot) zwischen den beiden Tälern bei $\pm i$ hindurch: keine reelle Nullstelle, aber zwei komplexe.`,
  z: 'i, -i', p: '',
  presets: [['z² + 1', 'i, -i', ''], ['z² − 1', '1, -1', ''], ['(z − 1)²', '1, 1', ''], ['z³ − 1', '1, -0.5+0.866i, -0.5-0.866i', ''], ['z⁴ − 1', '1, -1, i, -i', ''], ['z(z² + 1)', '0, i, -i', '']],
}), 0);
addWidget('rationale-funktionen', gebirgeWidget({
  title: 'Täler und Vulkane: Null- und Polstellen in 3D',
  intro: R`Nullstellen des Zählers sind Täler bis auf den Boden, Nullstellen des Nenners Vulkane, die nach oben (abgeschnitten) ins Unendliche ragen. Die rote Linie ist das, was man vom reellen Graphen von $|r(x)|$ kennt.`,
  z: '0', p: '1, -1',
  presets: [['z / (z² − 1)', '0', '1, -1'], ['1 / (z² + 1)', '', 'i, -i'], ['(z² − 1)/(z − 1)', '1, -1', '1'], ['(z − 1)/(z + 1)', '1', '-1'], ['1/z²', '', '0, 0']],
}), 0);
addWidget('lgs', planesWidget(), 0);
addWidget('lineare-abbildungen', cubeWidget(), 0);
addWidget('gauss-anwendungen', cubeWidget(), 0);
addWidget('vektorraeume', subspaceWidget(), 0);
addWidget('matrizen', compositionWidget(), 0);
addWidget('induktion', dominoWidget(), 0);
addWidget('differenzierbarkeit', zoomWidget(), 0);
addWidget('mittelwertsatz', carWidget(), 0);
(() => { const b = App.byId['basis-dimension']; const w = b && b.widgets.find(x => /3D/.test(x.title)); if (w) w.is3d = true; })();
