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
  $('#progress small').textContent = `${n} von ${App.topics.length} Themen sitzen`;
}

function renderHome() {
  const main = $('#main');
  const date = store.get('testDate', '');
  let tiles = '';
  GROUPS.forEach(g => {
    const ts = App.topics.filter(t => t.group === g);
    tiles += `<h2 style="margin:26px 0 10px;font-size:18px">${g}</h2><div class="tiles">` +
      ts.map(t => `<a class="tile ${isDone(t.id) ? 'ok' : ''}" href="#${t.id}"><div class="n">Kapitel ${t.nr}</div><strong>${t.title}</strong><div class="muted" style="font-size:13.5px;margin-top:4px">${t.teaser || ''}</div></a>`).join('') + '</div>';
  });
  main.innerHTML = `
  <div class="hero">
    <h1>Analysis 1 &amp; Lineare Algebra – interaktiv</h1>
    <p>25 Themen mit den wichtigsten Definitionen und Sätzen, Visualisierungen zum Herumspielen, Rechnern mit Schritt-für-Schritt-Lösung und typischen Klausuraufgaben samt Lösung.</p>
    <div class="count">
      <label class="fld">Zwischentest am <input type="date" id="testdate" value="${date}"></label>
      <span id="countdown" class="big"></span>
    </div>
  </div>
  <section class="card"><h2><span class="tag">Lernplan</span> Vorschlag für die nächsten Wochen</h2><div id="plan"></div>
  <p class="hint">Der Plan verteilt die Themen gleichmäßig bis zum Test und lässt die letzten Tage für Wiederholung frei. Hake Themen auf der jeweiligen Seite mit „Kann ich“ ab.</p></section>
  ${tiles}`;
  const upd = () => {
    const v = $('#testdate').value; store.set('testDate', v);
    const cd = $('#countdown');
    if (!v) { cd.textContent = ''; $('#plan').innerHTML = '<p class="muted">Trag oben das Datum deines Zwischentests ein, dann bekommst du einen Wochenplan.</p>'; return; }
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = Math.round((new Date(v + 'T00:00:00') - today) / 864e5);
    cd.textContent = days > 0 ? `noch ${days} Tage` : days === 0 ? 'heute! Viel Erfolg 🍀' : 'vorbei';
    $('#plan').innerHTML = days > 3 ? planTable(days) : '<p class="muted">Jetzt nur noch wiederholen: Klausur-Check-Aufgaben aller Themen durchgehen.</p>';
    renderMath($('#plan'));
  };
  $('#testdate').addEventListener('change', upd);
  upd();
}
function planTable(days) {
  const learnDays = Math.max(1, days - 3);
  const open = App.topics.filter(t => !isDone(t.id));
  const list = open.length ? open : App.topics;
  const weeks = Math.max(1, Math.ceil(learnDays / 7));
  const per = Math.ceil(list.length / weeks);
  let h = '<table class="t plan"><tr><th>Woche</th><th>Themen</th></tr>';
  for (let w = 0; w < weeks; w++) {
    const part = list.slice(w * per, (w + 1) * per);
    if (!part.length) break;
    h += `<tr><td>${w + 1}</td><td>${part.map(t => `<a href="#${t.id}">${t.nr}. ${t.title}</a>`).join(' · ')}</td></tr>`;
  }
  h += `<tr><td>Schluss</td><td>Letzte 3 Tage: alle „Klausur-Check“-Aufgaben ohne Lösung rechnen, Lücken nacharbeiten.</td></tr></table>`;
  return h;
}

function renderTopic(t) {
  const main = $('#main');
  const i = App.topics.indexOf(t), prev = App.topics[i - 1], next = App.topics[i + 1];
  const ws = t.widgets || [];
  main.innerHTML = `
  <div class="topic-head">
    <div><div class="kicker">Kapitel ${t.nr} · ${t.group}</div><h1>${t.title}</h1></div>
    <label class="done-toggle"><input type="checkbox" id="donebox" ${isDone(t.id) ? 'checked' : ''}> Kann ich</label>
  </div>
  <section class="card theory"><h2><span class="tag">Theorie</span> Das Wichtigste</h2>${t.theory}</section>
  ${ws.map((w, k) => `<section class="card"><h2><span class="tag">Interaktiv</span> ${w.title}</h2><div class="wbody" id="w${k}">${w.html || ''}</div></section>`).join('')}
  ${(t.exercises || []).length ? `<section class="card"><h2><span class="tag">Klausur-Check</span> Typische Aufgaben</h2>
    ${t.exercises.map((e, k) => `<details class="ex"><summary>Aufgabe ${k + 1}: ${e.q}</summary><div class="sol">${e.a}</div></details>`).join('')}</section>` : ''}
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
  document.title = t ? `${t.title} – Mathe interaktiv` : 'Analysis 1 & Lineare Algebra – interaktiv';
}
window.addEventListener('hashchange', route);
$('#menu-btn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
route();
