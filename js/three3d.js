'use strict';
/* =====================  3D-Helfer auf Basis von three.js  ===================== */
const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
function disposeObj(o) {
  o.traverse(c => {
    if (c.geometry) c.geometry.dispose();
    if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
  });
}
function mat3(color, opacity = 1) {
  return new THREE.MeshLambertMaterial({ color: new THREE.Color(color), transparent: opacity < 1, opacity, side: THREE.DoubleSide, depthWrite: opacity >= 1 });
}
function cyl3(p1, p2, color, r = 0.03, opacity = 1) {
  const a = v3(p1), b = v3(p2), d = b.clone().sub(a), L = d.length();
  if (L < 1e-6) return new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), mat3(color, opacity));
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
function arrow3(p1, p2, color, r = 0.045) {
  const g = new THREE.Group(), a = v3(p1), b = v3(p2), d = b.clone().sub(a), L = d.length();
  if (L < 1e-6) return g;
  const hl = Math.min(0.32, L * 0.4), dir = d.clone().normalize(), end = b.clone().addScaledVector(dir, -hl);
  g.add(cyl3(p1, end.toArray(), color, r));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 2.7, hl, 18), mat3(color));
  cone.position.copy(end).addScaledVector(dir, hl / 2);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  g.add(cone);
  return g;
}
function ball3(p, color, r = 0.08) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat3(color)); m.position.set(p[0], p[1], p[2]); return m; }
function text3(txt, p, color, size = 0.36) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), fs = 64, font = `600 ${fs}px system-ui, -apple-system, sans-serif`;
  ctx.font = font; const w = Math.ceil(ctx.measureText(txt).width) + 16;
  c.width = w; c.height = fs + 24; ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(txt, 8, c.height / 2);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
  s.scale.set(size * w / c.height, size, 1); s.position.set(p[0], p[1], p[2]); s.renderOrder = 10;
  return s;
}
function line3(pts, color, opacity = 1, dashed = false) {
  const g = new THREE.BufferGeometry().setFromPoints(pts.map(v3));
  const m = dashed ? new THREE.LineDashedMaterial({ color: new THREE.Color(color), dashSize: 0.12, gapSize: 0.09, transparent: true, opacity })
    : new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: opacity < 1, opacity });
  const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances();
  return l;
}
function tube3(pts, color, r = 0.035) {
  const curve = new THREE.CatmullRomCurve3(pts.map(v3));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(64, pts.length * 2), r, 8, false), mat3(color));
}
function quad3(corners, color, opacity = 0.35) {
  const [a, b, c, d] = corners.map(v3);
  const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]); g.computeVertexNormals();
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g, mat3(color, opacity)));
  grp.add(line3([...corners, corners[0]], color, 0.9));
  return grp;
}
/* Ebene n·x = d als Quadrat der Kantenlänge size um center (auf die Ebene projiziert) */
function plane3(n, d, color, size = 8, center = null, opacity = 0.36) {
  const N = v3(n), L = N.length(); if (L < 1e-9) return null;
  const nn = N.clone().normalize();
  const c = center ? v3(center) : nn.clone().multiplyScalar(d / L);
  if (center) c.addScaledVector(nn, -(N.dot(c) - d) / L);
  const tmp = Math.abs(nn.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(nn, tmp).normalize(), w = new THREE.Vector3().crossVectors(nn, u).normalize(), h = size / 2;
  const cs = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => c.clone().addScaledVector(u, a).addScaledVector(w, b).toArray());
  const g = quad3(cs, color, opacity);
  for (let k = -h + 1; k < h; k++) { // feines Gitter auf der Ebene
    g.add(line3([c.clone().addScaledVector(u, k).addScaledVector(w, -h).toArray(), c.clone().addScaledVector(u, k).addScaledVector(w, h).toArray()], color, 0.22));
    g.add(line3([c.clone().addScaledVector(w, k).addScaledVector(u, -h).toArray(), c.clone().addScaledVector(w, k).addScaledVector(u, h).toArray()], color, 0.22));
  }
  return g;
}

function view3d(parent, o = {}) {
  o = Object.assign({ height: 460, cam: [6, -8, 5], target: [0, 0, 0], R: 4, grid: true, axes: true, names: ['x', 'y', 'z'] }, o);
  const wrap = document.createElement('div'); wrap.className = 'v3d'; parent.appendChild(wrap);
  if (!window.THREE || !THREE.OrbitControls) { wrap.innerHTML = '<p class="bad">Die 3D-Bibliothek konnte nicht geladen werden (keine Internetverbindung?).</p>'; return null; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { wrap.innerHTML = '<p class="bad">WebGL ist in diesem Browser nicht verfügbar.</p>'; return null; }
  const P = palette();
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  wrap.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 500);
  camera.up.set(0, 0, 1); camera.position.set(...o.cam);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(...o.target); controls.enableDamping = true; controls.dampingFactor = 0.12; controls.update();
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const dl = new THREE.DirectionalLight(0xffffff, 0.5); dl.position.set(4, -6, 10); scene.add(dl);
  const V = { scene, camera, controls, renderer, P, wrap, frame: [] };
  V.stat = new THREE.Group(); scene.add(V.stat);
  V.dyn = new THREE.Group(); scene.add(V.dyn);
  const R = o.R;
  if (o.grid) for (let k = -R; k <= R; k++) {
    V.stat.add(line3([[k, -R, 0], [k, R, 0]], P.axis, k === 0 ? 0 : 0.18));
    V.stat.add(line3([[-R, k, 0], [R, k, 0]], P.axis, k === 0 ? 0 : 0.18));
  }
  if (o.axes) [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => {
    V.stat.add(line3([e.map(x => -R * x), e.map(x => R * x)], P.axis, 0.9));
    V.stat.add(text3(o.names[i], e.map(x => (R + 0.35) * x), P.muted, 0.38));
  });
  const resize = () => { const w = Math.max(200, wrap.clientWidth); renderer.setSize(w, o.height); camera.aspect = w / o.height; camera.updateProjectionMatrix(); };
  resize(); window.addEventListener('resize', resize);
  const loop = t => {
    if (!wrap.isConnected) { window.removeEventListener('resize', resize); controls.dispose(); disposeObj(scene); renderer.dispose(); renderer.forceContextLoss(); return; }
    V.frame.forEach(f => f(t)); controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  V.clear = (g = V.dyn) => { [...g.children].forEach(c => { g.remove(c); disposeObj(c); }); };
  V.add = (obj, g = V.dyn) => { if (obj) g.add(obj); return obj; };
  V.setCam = (pos, target) => { camera.position.set(...pos); if (target) controls.target.set(...target); controls.update(); };
  return V;
}
function camButtons(views) { // views: [[label, pos, target]]
  return '<div class="btns cams">' + views.map((v, i) => `<button data-cam="${i}">${v[0]}</button>`).join('') + '</div>';
}
function bindCams(el, V, views) { $$('[data-cam]', el).forEach(b => b.addEventListener('click', () => { const v = views[+b.dataset.cam]; V.setCam(v[1], v[2]); })); }
