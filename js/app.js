'use strict';
/* Navigation, Startseite, Fortschritt */
const GROUPS = [
  'Grundlagen', 'Funktionen & komplexe Zahlen', 'Lineare Algebra', 'Folgen & Grenzwerte', 'Stetigkeit', 'Differentialrechnung',
];
App.topics.sort((a, b) => a.nr - b.nr);

const store = {
  get(k, d) { try { const v = localStorage.getItem('mv:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mv:' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
};
const isDone = id => !!store.get('done', {})[id];
function setDone(id, v) { const d = store.get('done', {}); d[id] = v; store.set('done', d); buildNav(); }

function buildNav() {
  const cur = location.hash.slice(1);
  let h = '';
  GROUPS.forEach(g => {
    const ts = App.topics.filter(t => t.group === g);
    if (!ts.length) return;
    h += `<div class="nav-group">${g}</div>`;
    ts.forEach(t => { h += `<a href="#${t.id}" class="${cur === t.id ? 'active' : ''}"><span class="n">${t.nr}</span><span>${t.title}</span>${isDone(t.id) ? '<span class="ok">✓</span>' : ''}</a>`; });
  });
  $('#nav').innerHTML = h;
  const n = App.topics.filter(t => isDone(t.id)).length;
  $('#progress .bar span').style.width = (100 * n / App.topics.length) + '%';
  $('#progress small').textContent = `${n} von ${App.topics.length} Themen verstanden`;
}

function renderHome() {
  const main = $('#main');
  let tiles = '';
  GROUPS.forEach(g => {
    const ts = App.topics.filter(t => t.group === g);
    tiles += `<h2 style="margin:26px 0 10px;font-size:18px">${g}</h2><div class="tiles">` +
      ts.map(t => `<a class="tile ${isDone(t.id) ? 'ok' : ''}" href="#${t.id}"><div class="n">Kapitel ${t.nr}${t.has3d ? ' · <span class="b3d">3D</span>' : ''}</div><strong>${t.title}</strong><div class="muted" style="font-size:13.5px;margin-top:4px">${t.lead || t.teaser || ''}</div></a>`).join('') + '</div>';
  });
  main.innerHTML = `
  <div class="hero">
    <h1>Mathe anschaulich</h1>
    <p>Analysis 1 und Lineare Algebra zum Anschauen statt zum Abarbeiten: Zu jedem Thema gibt es die Idee in einfachen Worten und dazu Bilder, Animationen und 3D-Modelle zum Drehen und Ausprobieren. Für die Momente, in denen du keine Lust auf Aufgaben hast – oder neben den Aufgaben, wenn etwas nicht klick macht.</p>
  </div>
  ${tiles}`;
}

function renderTopic(t) {
  const main = $('#main');
  const i = App.topics.indexOf(t), prev = App.topics[i - 1], next = App.topics[i + 1];
  const ws = t.widgets || [];
  main.innerHTML = `
  <div class="topic-head">
    <div><div class="kicker">Kapitel ${t.nr} · ${t.group}</div><h1>${t.title}</h1></div>
    <label class="done-toggle"><input type="checkbox" id="donebox" ${isDone(t.id) ? 'checked' : ''}> Verstanden</label>
  </div>
  ${t.idea ? `<section class="card idea"><h2><span class="tag">Die Idee</span> Worum geht es eigentlich?</h2>${t.idea}</section>` : ''}
  ${ws.map((w, k) => `<section class="card"><h2><span class="tag${w.is3d ? ' t3d' : ''}">${w.is3d ? '3D' : 'Anschauen'}</span> ${w.title}</h2>${w.intro ? `<p class="wintro">${w.intro}</p>` : ''}<div class="wbody" id="w${k}">${w.html || ''}</div></section>`).join('')}
  <details class="card theory formal"><summary><span class="tag">Formal</span> Definitionen und Sätze zum Nachschlagen</summary><div class="fbody">${t.theory}</div></details>
  <div class="pager">
    ${prev ? `<a href="#${prev.id}"><small>← zurück</small>${prev.nr}. ${prev.title}</a>` : '<span></span>'}
    ${next ? `<a class="next" href="#${next.id}"><small>weiter →</small>${next.nr}. ${next.title}</a>` : '<span></span>'}
  </div>`;
  $('#donebox').addEventListener('change', e => setDone(t.id, e.target.checked));
  renderMath(main);
  ws.forEach((w, k) => {
    if (!w.init) return;
    try { w.init($('#w' + k)); }
    catch (err) { console.error(err); $('#w' + k).insertAdjacentHTML('beforeend', `<p class="bad">Fehler im Widget: ${err.message}</p>`); }
  });
}

function route() {
  App.plots = [];
  const id = location.hash.slice(1);
  document.body.classList.remove('nav-open');
  if (App.byId[id]) renderTopic(App.byId[id]); else renderHome();
  buildNav();
  window.scrollTo(0, 0);
  const t = App.byId[id];
  document.title = t ? `${t.title} – Mathe anschaulich` : 'Mathe anschaulich – Analysis 1 & Lineare Algebra';
}
window.addEventListener('hashchange', route);
$('#menu-btn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
Object.entries(window.INTUITION || {}).forEach(([id, v]) => { const t = App.byId[id]; if (t) { t.idea = v.html; t.lead = v.lead; } });
App.topics.forEach(t => { t.has3d = (t.widgets || []).some(w => w.is3d); });
route();
