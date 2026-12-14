'use strict';
/* =====================================================================
   Kern: Themen-Registry, DOM-Helfer, Plot-Klasse, Brüche, Gauß, Polynome
   ===================================================================== */
const R = String.raw;
const App = { topics: [], byId: {}, plots: [] };
function topic(def) { App.topics.push(def); App.byId[def.id] = def; }

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function tex(s, display = false) {
  try { return katex.renderToString(String(s), { displayMode: display, throwOnError: false }); }
  catch (e) { return String(s); }
}
function fmt(x, d = 3) {
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '−∞';
  if (!isFinite(x)) return 'n. d.';
  let r = +(+x).toFixed(d);
  if (Object.is(r, -0)) r = 0;
  return String(r);
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- Bedienelemente ---------- */
function sl(id, label, min, max, step, val) {
  return `<label class="sl"><span>${label}</span><input type="range" data-id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output>${val}</output></label>`;
}
function sel(id, label, options, val) {
  const o = options.map(([v, t]) => `<option value="${v}"${String(v) === String(val) ? ' selected' : ''}>${t}</option>`).join('');
  return `<label class="fld">${label ? `<span>${label}</span>` : ''}<select data-id="${id}">${o}</select></label>`;
}
function txt(id, label, val, width = 160) {
  return `<label class="fld">${label ? `<span>${label}</span>` : ''}<input type="text" data-id="${id}" value="${String(val).replace(/"/g, '&quot;')}" style="width:${width}px" spellcheck="false"></label>`;
}
function chk(id, label, on) {
  return `<label class="fld"><input type="checkbox" data-id="${id}"${on ? ' checked' : ''}><span>${label}</span></label>`;
}
function V(el, id) {
  const i = el.querySelector(`[data-id="${id}"]`);
  if (!i) return undefined;
  if (i.type === 'checkbox') return i.checked;
  if (i.type === 'range' || i.type === 'number') return parseFloat(i.value);
  return i.value;
}
function setV(el, id, v) {
  const i = el.querySelector(`[data-id="${id}"]`);
  if (!i) return;
  if (i.type === 'checkbox') i.checked = !!v; else i.value = v;
  if (i.type === 'range' && i.nextElementSibling) i.nextElementSibling.textContent = i.value;
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'range' && t.nextElementSibling && t.nextElementSibling.tagName === 'OUTPUT') t.nextElementSibling.textContent = t.value;
});
function onChange(el, fn) { el.addEventListener('input', fn); el.addEventListener('change', fn); }

function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function palette() {
  return {
    fg: cssVar('--fg'), muted: cssVar('--muted'), grid: cssVar('--grid'), axis: cssVar('--axis'), bg: cssVar('--bg'),
    c1: cssVar('--c1'), c2: cssVar('--c2'), c3: cssVar('--c3'), c4: cssVar('--c4'), c5: cssVar('--c5'),
    good: cssVar('--good'), bad: cssVar('--bad'),
  };
}
function alpha(color, a) { return `color-mix(in srgb, ${color} ${Math.round(a * 100)}%, transparent)`; }

/* ---------- Ausdrucks-Parser für Funktionen f(x) ---------- */
const MathScope = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log, sqrt: Math.sqrt,
  abs: Math.abs, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, arcsin: Math.asin, arccos: Math.acos,
  arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan, floor: Math.floor, sign: Math.sign,
  sgn: Math.sign, pi: Math.PI, PI: Math.PI, e: Math.E, min: Math.min, max: Math.max,
  fact: n => { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; },
  cbrt: Math.cbrt,
};
function compile(expr, vars = ['x']) {
  let s = String(expr).trim().replace(/π/g, 'pi').replace(/·/g, '*').replace(/−/g, '-').replace(/\^/g, '**');
  s = s.replace(/(\d)\s*([a-zA-Z(])/g, '$1*$2').replace(/\)\s*([a-zA-Z0-9(])/g, ')*$1');
  if (/[;={}\[\]`'"\\]/.test(s)) throw new Error('Ungültiges Zeichen');
  const names = Object.keys(MathScope);
  const f = new Function(...vars, '__M', `const {${names.join(',')}} = __M; return (${s});`);
  f(...vars.map(() => 0.3712), MathScope); // Syntaxtest
  return (...a) => { try { const v = f(...a, MathScope); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; } };
}

/* ---------- Plot ---------- */
function niceStep(range, px, target = 70) {
  const raw = range / Math.max(1, px / target);
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

class Plot {
  constructor(parent, opts = {}) {
    this.o = Object.assign({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, equal: false, height: 380 }, opts);
    this.view = { xmin: this.o.xmin, xmax: this.o.xmax, ymin: this.o.ymin, ymax: this.o.ymax };
    this.cv = document.createElement('canvas');
    parent.appendChild(this.cv);
    this.ctx = this.cv.getContext('2d');
    this.drags = [];
    this.drawFn = null;
    this.hoverFn = null;
    App.plots.push(this);
    this.resize();
    this._events();
  }
  setView(xmin, xmax, ymin, ymax) { this.view = { xmin, xmax, ymin, ymax }; this._fit(); }
  _fit() {
    const v = this.view;
    this.xmin = v.xmin; this.xmax = v.xmax; this.ymin = v.ymin; this.ymax = v.ymax;
    if (this.o.equal) {
      const sx = this.w / (v.xmax - v.xmin);
      const yr = this.h / sx, cy = (v.ymin + v.ymax) / 2;
      const needY = v.ymax - v.ymin;
      if (yr >= needY) { this.ymin = cy - yr / 2; this.ymax = cy + yr / 2; }
      else { const sy = this.h / needY, xr = this.w / sy, cx = (v.xmin + v.xmax) / 2; this.xmin = cx - xr / 2; this.xmax = cx + xr / 2; }
    }
  }
  resize() {
    const w = this.cv.parentElement ? this.cv.parentElement.clientWidth : 600;
    const h = Math.min(this.o.height, Math.max(220, w * 0.8));
    const dpr = window.devicePixelRatio || 1;
    this.w = Math.max(200, w - 2); this.h = h;
    this.cv.width = Math.round(this.w * dpr); this.cv.height = Math.round(h * dpr);
    this.cv.style.height = h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._fit();
  }
  X(x) { return (x - this.xmin) / (this.xmax - this.xmin) * this.w; }
  Y(y) { return this.h - (y - this.ymin) / (this.ymax - this.ymin) * this.h; }
  ix(px) { return this.xmin + px / this.w * (this.xmax - this.xmin); }
  iy(py) { return this.ymin + (this.h - py) / this.h * (this.ymax - this.ymin); }
  onDraw(fn) { this.drawFn = fn; this.render(); return this; }
  render() { if (this.drawFn) { this.P = palette(); this.drawFn(this); } }
  clear() { this.ctx.clearRect(0, 0, this.w, this.h); this.P = this.P || palette(); }
  axes({ grid = true, labels = true, xstep, ystep, piTicks = false } = {}) {
    const c = this.ctx, P = this.P;
    const xs = xstep || (piTicks ? Math.PI / 2 : niceStep(this.xmax - this.xmin, this.w));
    const ys = ystep || niceStep(this.ymax - this.ymin, this.h);
    c.save();
    c.lineWidth = 1;
    if (grid) {
      c.strokeStyle = P.grid; c.beginPath();
      for (let x = Math.ceil(this.xmin / xs) * xs; x <= this.xmax; x += xs) { const px = Math.round(this.X(x)) + .5; c.moveTo(px, 0); c.lineTo(px, this.h); }
      for (let y = Math.ceil(this.ymin / ys) * ys; y <= this.ymax; y += ys) { const py = Math.round(this.Y(y)) + .5; c.moveTo(0, py); c.lineTo(this.w, py); }
      c.stroke();
    }
    c.strokeStyle = P.axis; c.beginPath();
    const y0 = clamp(this.Y(0), 0, this.h), x0 = clamp(this.X(0), 0, this.w);
    c.moveTo(0, Math.round(y0) + .5); c.lineTo(this.w, Math.round(y0) + .5);
    c.moveTo(Math.round(x0) + .5, 0); c.lineTo(Math.round(x0) + .5, this.h);
    c.stroke();
    if (labels) {
      c.fillStyle = P.muted; c.font = '11.5px system-ui, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'top';
      for (let x = Math.ceil(this.xmin / xs) * xs; x <= this.xmax; x += xs) {
        if (Math.abs(x) < xs / 2) continue;
        let lab = piTicks ? piLabel(x) : fmt(x, 4);
        c.fillText(lab, this.X(x), clamp(y0 + 4, 2, this.h - 14));
      }
      c.textAlign = 'right'; c.textBaseline = 'middle';
      for (let y = Math.ceil(this.ymin / ys) * ys; y <= this.ymax; y += ys) {
        if (Math.abs(y) < ys / 2) continue;
        c.fillText(fmt(y, 4), clamp(x0 - 5, 30, this.w - 4), this.Y(y));
      }
    }
    c.restore();
  }
  fn(f, color, lw = 2.2, { from, to, dash, samples } = {}) {
    const c = this.ctx;
    const a = from !== undefined ? Math.max(from, this.xmin) : this.xmin;
    const b = to !== undefined ? Math.min(to, this.xmax) : this.xmax;
    if (b <= a) return;
    const n = samples || Math.ceil((this.X(b) - this.X(a)) * 1.5);
    c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath();
    let pen = false, lastPy = 0;
    for (let i = 0; i <= n; i++) {
      const x = a + (b - a) * i / n, y = f(x);
      if (!isFinite(y)) { pen = false; continue; }
      const py = this.Y(y);
      if (pen && Math.abs(py - lastPy) > this.h * 1.5) pen = false;
      const cy = clamp(py, -this.h * 2, this.h * 3);
      if (pen) c.lineTo(this.X(x), cy); else c.moveTo(this.X(x), cy);
      pen = true; lastPy = py;
    }
    c.stroke(); c.restore();
  }
  seg(x1, y1, x2, y2, color, lw = 1.5, dash) {
    const c = this.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(this.X(x1), this.Y(y1)); c.lineTo(this.X(x2), this.Y(y2)); c.stroke(); c.restore();
  }
  line(px, py, dx, dy, color, lw = 1.5, dash) { // unendliche Gerade
    const L = 1e4; this.seg(px - L * dx, py - L * dy, px + L * dx, py + L * dy, color, lw, dash);
  }
  arrow(x1, y1, x2, y2, color, lw = 2.5, label) {
    const c = this.ctx, X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2);
    const ang = Math.atan2(Y2 - Y1, X2 - X1), len = Math.hypot(X2 - X1, Y2 - Y1), hs = Math.min(11, len * 0.4);
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X2 - hs * 0.7 * Math.cos(ang), Y2 - hs * 0.7 * Math.sin(ang)); c.stroke();
    if (len > 2) {
      c.beginPath(); c.moveTo(X2, Y2);
      c.lineTo(X2 - hs * Math.cos(ang - 0.4), Y2 - hs * Math.sin(ang - 0.4));
      c.lineTo(X2 - hs * Math.cos(ang + 0.4), Y2 - hs * Math.sin(ang + 0.4)); c.closePath(); c.fill();
    }
    if (label) { c.font = '600 14px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText(label, X2 + 6, Y2 - 4); }
    c.restore();
  }
  dot(x, y, color, r = 4.5, hollow = false) {
    const c = this.ctx; c.save(); c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, 2 * Math.PI);
    if (hollow) { c.fillStyle = this.P.bg; c.fill(); c.strokeStyle = color; c.lineWidth = 2; c.stroke(); }
    else { c.fillStyle = color; c.fill(); }
    c.restore();
  }
  label(text, x, y, color, { dx = 6, dy = -6, align = 'left', base = 'bottom', font = '13px system-ui, sans-serif' } = {}) {
    const c = this.ctx; c.save(); c.fillStyle = color || this.P.fg; c.font = font; c.textAlign = align; c.textBaseline = base;
    c.fillText(text, this.X(x) + dx, this.Y(y) + dy); c.restore();
  }
  poly(pts, fill, stroke, lw = 1.5) {
    if (!pts.length) return;
    const c = this.ctx; c.save(); c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(this.X(x), this.Y(y)) : c.moveTo(this.X(x), this.Y(y)));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }
  circle(cx, cy, r, stroke, fill, dash, lw = 1.5) {
    const c = this.ctx; c.save(); c.beginPath();
    c.ellipse(this.X(cx), this.Y(cy), Math.abs(this.X(r) - this.X(0)), Math.abs(this.Y(r) - this.Y(0)), 0, 0, 2 * Math.PI);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; if (dash) c.setLineDash(dash); c.stroke(); }
    c.restore();
  }
  ellipse(cx, cy, rx, ry, stroke, fill, lw = 1.5) {
    const c = this.ctx; c.save(); c.beginPath();
    c.ellipse(this.X(cx), this.Y(cy), Math.abs(this.X(rx) - this.X(0)), Math.abs(this.Y(ry) - this.Y(0)), 0, 0, 2 * Math.PI);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }
  arc(cx, cy, r, a1, a2, color, lw = 1.5) { // r in Pixel
    const c = this.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
    c.arc(this.X(cx), this.Y(cy), r, -a1, -a2, a2 > a1); c.stroke(); c.restore();
  }
  vband(x1, x2, fill) { this.ctx.save(); this.ctx.fillStyle = fill; this.ctx.fillRect(this.X(x1), 0, this.X(x2) - this.X(x1), this.h); this.ctx.restore(); }
  hband(y1, y2, fill) { this.ctx.save(); this.ctx.fillStyle = fill; this.ctx.fillRect(0, this.Y(y2), this.w, this.Y(y1) - this.Y(y2)); this.ctx.restore(); }
  /* Ziehbare Punkte: pt = {x, y}, opts = {snap, constrain(pt)} */
  drag(pt, opts = {}) { this.drags.push({ pt, opts }); return pt; }
  _events() {
    let active = null;
    const pos = e => { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const find = (px, py) => {
      let best = null, bd = 18;
      for (const d of this.drags) {
        const dd = Math.hypot(this.X(d.pt.x) - px, this.Y(d.pt.y) - py);
        if (dd < bd) { bd = dd; best = d; }
      }
      return best;
    };
    this.cv.addEventListener('pointerdown', e => {
      const [px, py] = pos(e); active = find(px, py);
      if (active) { this.cv.setPointerCapture(e.pointerId); e.preventDefault(); }
      else if (this.clickFn) this.clickFn(this.ix(px), this.iy(py));
    });
    this.cv.addEventListener('pointermove', e => {
      const [px, py] = pos(e);
      if (active) {
        let x = this.ix(px), y = this.iy(py);
        const s = active.opts.snap;
        if (s) { x = Math.round(x / s) * s; y = Math.round(y / s) * s; }
        active.pt.x = x; active.pt.y = y;
        if (active.opts.constrain) active.opts.constrain(active.pt);
        this.render();
        if (this.onDragFn) this.onDragFn();
      } else {
        this.cv.style.cursor = find(px, py) ? 'grab' : 'default';
        if (this.hoverFn) this.hoverFn(this.ix(px), this.iy(py));
      }
    });
    const up = () => { active = null; };
    this.cv.addEventListener('pointerup', up);
    this.cv.addEventListener('pointercancel', up);
  }
}
function piLabel(x) {
  const k = Math.round(x / (Math.PI / 2));
  if (k === 0) return '0';
  const map = { 1: 'π/2', '-1': '−π/2', 2: 'π', '-2': '−π' };
  if (map[k]) return map[k];
  if (k % 2 === 0) return (k / 2 < 0 ? '−' : '') + Math.abs(k / 2) + 'π';
  return (k < 0 ? '−' : '') + Math.abs(k) + 'π/2';
}
window.addEventListener('resize', () => { App.plots.forEach(p => { if (p.cv.isConnected) { p.resize(); p.render(); } }); });
if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => App.plots.forEach(p => p.render()));

/* ---------- Brüche (exakt, BigInt) ---------- */
function bgcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; }
class Fr {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('Division durch 0');
    if (d < 0n) { n = -n; d = -d; }
    const g = bgcd(n, d) || 1n;
    this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof Fr ? x : Fr.parse(String(x)); }
  static parse(s) {
    s = String(s).trim().replace(/−/g, '-');
    if (s === '' ) return new Fr(0);
    let m;
    if ((m = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/))) return new Fr(m[1], m[2]);
    if ((m = s.match(/^([+-]?)(\d*)\.(\d+)$/))) { const d = 10n ** BigInt(m[3].length); const n = BigInt((m[2] || '0') + m[3]); return new Fr(m[1] === '-' ? -n : n, d); }
    if ((m = s.match(/^[+-]?\d+$/))) return new Fr(s);
    throw new Error(`„${s}“ ist keine Zahl/kein Bruch`);
  }
  add(o) { o = Fr.of(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Fr.of(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Fr.of(o); return new Fr(this.n * o.n, this.d * o.d); }
  div(o) { o = Fr.of(o); return new Fr(this.n * o.d, this.d * o.n); }
  neg() { return new Fr(-this.n, this.d); }
  inv() { return new Fr(this.d, this.n); }
  isZero() { return this.n === 0n; }
  isOne() { return this.n === 1n && this.d === 1n; }
  eq(o) { o = Fr.of(o); return this.n === o.n && this.d === o.d; }
  sign() { return this.n > 0n ? 1 : this.n < 0n ? -1 : 0; }
  abs() { return new Fr(this.n < 0n ? -this.n : this.n, this.d); }
  num() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
  tex() {
    if (this.d === 1n) return String(this.n);
    const a = this.n < 0n ? -this.n : this.n;
    return (this.n < 0n ? '-' : '') + R`\frac{${a}}{${this.d}}`;
  }
  ptex() { return (this.sign() < 0 || this.d !== 1n) ? R`\left(${this.tex()}\right)` : this.tex(); }
}
const F0 = () => new Fr(0), F1 = () => new Fr(1);

function parseMatrix(text) {
  const rows = String(text).trim().split(/\n|;/).map(r => r.trim()).filter(Boolean)
    .map(r => r.split(/[\s,]+/).filter(Boolean).map(Fr.parse));
  if (!rows.length) throw new Error('Leere Matrix');
  const n = rows[0].length;
  if (rows.some(r => r.length !== n)) throw new Error('Alle Zeilen müssen gleich viele Einträge haben');
  return rows;
}
function texMat(M, aug = 0, env = 'pmatrix') {
  const n = M[0].length;
  const spec = aug ? 'c'.repeat(n - aug) + '|' + 'c'.repeat(aug) : 'c'.repeat(n);
  const body = M.map(r => r.map(x => (x instanceof Fr ? x.tex() : x)).join(' & ')).join(R` \\ `);
  return R`\left(\begin{array}{${spec}}${body}\end{array}\right)`;
}
function texVec(v) { return R`\begin{pmatrix}${v.map(x => (x instanceof Fr ? x.tex() : x)).join(R`\\`)}\end{pmatrix}`; }
const cloneM = M => M.map(r => r.slice());
function coefTex(f, first = false) { // Koeffizient vor Z_i in "Z_i + f Z_j"
  const s = f.sign(), a = f.abs();
  const body = a.isOne() ? '' : a.tex() + R`\,`;
  return (s < 0 ? ' - ' : (first ? '' : ' + ')) + body;
}

/* Gauß-Algorithmus mit Protokoll.
   augCols: Spalten rechts vom Strich (Pivotsuche nur links davon). reduced: reduzierte Zeilenstufenform. */
function gauss(M0, { augCols = 0, reduced = true } = {}) {
  const M = cloneM(M0), m = M.length, n = M[0].length, nc = n - augCols;
  const steps = [], pivots = [];
  let r = 0, swaps = 0;
  for (let c = 0; c < nc && r < m; c++) {
    let p = -1;
    for (let i = r; i < m; i++) if (!M[i][c].isZero()) { if (p < 0 || (M[i][c].abs().isOne() && !M[p][c].abs().isOne())) p = i; }
    if (p < 0) continue;
    if (p !== r) {
      [M[p], M[r]] = [M[r], M[p]]; swaps++;
      steps.push({ ops: [R`Z_{${r + 1}} \leftrightarrow Z_{${p + 1}}`], M: cloneM(M) });
    }
    const ops = [];
    for (let i = r + 1; i < m; i++) {
      if (M[i][c].isZero()) continue;
      const f = M[i][c].div(M[r][c]);
      M[i] = M[i].map((x, j) => x.sub(f.mul(M[r][j])));
      ops.push(R`Z_{${i + 1}}${coefTex(f.neg())}Z_{${r + 1}}`);
    }
    if (ops.length) steps.push({ ops, M: cloneM(M) });
    pivots.push(c); r++;
  }
  const echelon = cloneM(M);
  if (reduced) {
    const ops = [];
    pivots.forEach((c, i) => {
      const pv = M[i][c];
      if (!pv.isOne()) { M[i] = M[i].map(x => x.div(pv)); ops.push(R`Z_{${i + 1}} \cdot ${pv.inv().ptex()}`); }
    });
    if (ops.length) steps.push({ ops, M: cloneM(M) });
    for (let k = pivots.length - 1; k >= 0; k--) {
      const c = pivots[k], ops2 = [];
      for (let i = 0; i < k; i++) {
        if (M[i][c].isZero()) continue;
        const f = M[i][c];
        M[i] = M[i].map((x, j) => x.sub(f.mul(M[k][j])));
        ops2.push(R`Z_{${i + 1}}${coefTex(f.neg())}Z_{${k + 1}}`);
      }
      if (ops2.length) steps.push({ ops: ops2, M: cloneM(M) });
    }
  }
  return { M, echelon, steps, pivots, rank: pivots.length, swaps };
}
function stepsHtml(M0, steps, aug = 0) {
  let h = `<div class="steps"><div class="step"><span class="op">Start</span>${tex(texMat(M0, aug), true)}</div>`;
  steps.forEach((s, i) => {
    h += `<div class="step"><span class="op">${i + 1}. ${s.ops.map(o => tex(o)).join('<br>')}</span>${tex(R`\;\rightsquigarrow\; ` + texMat(s.M, aug), true)}</div>`;
  });
  return h + '</div>';
}
/* Lösungsmenge aus reduzierter Stufenform von (A|b) */
function solveFromRref(M, pivots, nvars) {
  const m = M.length;
  for (let i = 0; i < m; i++) {
    if (M[i].slice(0, nvars).every(x => x.isZero()) && !M[i][nvars].isZero()) return { empty: true, row: i };
  }
  const free = [];
  for (let j = 0; j < nvars; j++) if (!pivots.includes(j)) free.push(j);
  const part = Array.from({ length: nvars }, F0);
  pivots.forEach((c, i) => { part[c] = M[i][nvars]; });
  const dirs = free.map(f => {
    const v = Array.from({ length: nvars }, F0);
    v[f] = F1();
    pivots.forEach((c, i) => { v[c] = M[i][f].neg(); });
    return v;
  });
  return { empty: false, part, dirs, free };
}
function kernelFromRref(M, pivots, n) {
  const free = [];
  for (let j = 0; j < n; j++) if (!pivots.includes(j)) free.push(j);
  return free.map(f => {
    const v = Array.from({ length: n }, F0); v[f] = F1();
    pivots.forEach((c, i) => { v[c] = M[i][f].neg(); });
    return v;
  });
}
function matMul(A, B) {
  return A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s.add(x.mul(B[k][j])), F0())));
}

/* ---------- Polynome (Koeffizienten aufsteigend: a0, a1, ...) ---------- */
function polyTex(c, v = 'x') { // c: Array von Fr oder Zahlen
  const terms = [];
  for (let k = c.length - 1; k >= 0; k--) {
    const a = c[k] instanceof Fr ? c[k] : null;
    const isZ = a ? a.isZero() : Math.abs(c[k]) < 1e-12;
    if (isZ) continue;
    const s = a ? a.sign() : Math.sign(c[k]);
    const abs = a ? a.abs() : Math.abs(c[k]);
    const absT = a ? abs.tex() : fmt(abs, 3);
    const one = a ? abs.isOne() : Math.abs(abs - 1) < 1e-12;
    const pw = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`;
    const coef = (k > 0 && one) ? '' : absT;
    terms.push({ s, t: coef + (coef && pw ? R`\,` : '') + pw });
  }
  if (!terms.length) return '0';
  return terms.map((t, i) => (i === 0 ? (t.s < 0 ? '-' : '') : (t.s < 0 ? ' - ' : ' + ')) + t.t).join('');
}
function polyTrim(c) { c = c.slice(); while (c.length > 1 && (c[c.length - 1] instanceof Fr ? c[c.length - 1].isZero() : c[c.length - 1] === 0)) c.pop(); return c; }
function polyEval(c, x) { let r = 0; for (let k = c.length - 1; k >= 0; k--) r = r * x + (c[k] instanceof Fr ? c[k].num() : c[k]); return r; }
function polyMulF(a, b) {
  const r = Array.from({ length: a.length + b.length - 1 }, F0);
  a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = r[i + j].add(x.mul(y)); }));
  return r;
}
function polyAddF(a, b) { const n = Math.max(a.length, b.length); return Array.from({ length: n }, (_, i) => (a[i] || F0()).add(b[i] || F0())); }
function polyScaleF(a, s) { return a.map(x => x.mul(s)); }
function parsePolyCoeffs(s) { // "1 -3 0 2" = x^3 - 3x^2 + 2 (absteigend eingegeben)
  const arr = String(s).trim().split(/[\s,;]+/).filter(Boolean).map(Fr.parse);
  if (!arr.length) throw new Error('Keine Koeffizienten');
  return polyTrim(arr.reverse());
}
/* Polynomdivision mit Schritten: a = q·b + r */
function polyDiv(a, b) {
  a = polyTrim(a); b = polyTrim(b);
  if (b.length === 1 && b[0].isZero()) throw new Error('Division durch das Nullpolynom');
  let r = a.slice();
  const q = Array.from({ length: Math.max(1, a.length - b.length + 1) }, F0);
  const steps = [];
  while (r.length >= b.length && !(r.length === 1 && r[0].isZero())) {
    const k = r.length - b.length;
    const f = r[r.length - 1].div(b[b.length - 1]);
    q[k] = f;
    const sub = Array.from({ length: k }, F0).concat(b.map(x => x.mul(f)));
    const before = r;
    r = polyTrim(r.map((x, i) => x.sub(sub[i] || F0())));
    if (r.length === before.length) r = r.slice(0, -1); // Sicherheit
    steps.push({ term: Array.from({ length: k }, F0).concat([f]), sub, rest: r.length ? r : [F0()] });
    if (!r.length) { r = [F0()]; break; }
  }
  return { q: polyTrim(q), r: polyTrim(r), steps };
}

/* ---------- Komplexe Nullstellen (Durand-Kerner), Koeffizienten aufsteigend, Zahlen ---------- */
function polyRoots(c) {
  c = c.slice(); while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-14) c.pop();
  const n = c.length - 1; if (n < 1) return [];
  const lead = c[n], a = c.map(x => x / lead);
  let z = Array.from({ length: n }, (_, k) => { const t = 2 * Math.PI * k / n + 0.4; const r = 1 + Math.max(...a.slice(0, n).map(Math.abs)); return [r * 0.6 * Math.cos(t), r * 0.6 * Math.sin(t)]; });
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const div = (p, q) => { const d = q[0] * q[0] + q[1] * q[1] || 1e-300; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; };
  const ev = x => { let r = [1, 0]; for (let k = n - 1; k >= 0; k--) { r = mul(r, x); r[0] += a[k]; } return r; };
  for (let it = 0; it < 500; it++) {
    let delta = 0;
    z = z.map((zi, i) => {
      let den = [1, 0];
      z.forEach((zj, j) => { if (j !== i) den = mul(den, [zi[0] - zj[0], zi[1] - zj[1]]); });
      const w = div(ev(zi), den);
      delta = Math.max(delta, Math.hypot(w[0], w[1]));
      return [zi[0] - w[0], zi[1] - w[1]];
    });
    if (delta < 1e-13) break;
  }
  return z;
}

/* ---------- Kleine Quiz-Komponente ---------- */
function quizHtml(items) { // items: [{q, a: true/false, why}]
  return items.map((it, i) => `<div class="quiz-item" data-i="${i}"><div class="q">${it.q}</div>
    <div class="btns"><button data-ans="1">${it.yes || 'Ja'}</button><button data-ans="0">${it.no || 'Nein'}</button></div>
    <div class="fb"></div></div>`).join('');
}
function quizInit(el, items) {
  $$('.quiz-item', el).forEach(row => {
    const it = items[+row.dataset.i];
    $$('button', row).forEach(b => b.addEventListener('click', () => {
      const ok = (b.dataset.ans === '1') === it.a;
      const fb = $('.fb', row);
      fb.innerHTML = `<span class="${ok ? 'good' : 'bad'}">${ok ? '✓ Richtig.' : '✗ Leider falsch.'}</span> ${it.why}`;
      renderMath(fb);
    }));
  });
}
function renderMath(el) {
  if (window.renderMathInElement) renderMathInElement(el, {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    throwOnError: false,
  });
}
