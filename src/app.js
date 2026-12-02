const T = window.__TAURI__, inv = (c, a) => (T ? T.core.invoke(c, a) : Promise.resolve()), $ = s => document.querySelector(s);
const J = (k, d) => { try { return JSON.parse(localStorage[k]); } catch { return d; } };
const ENG = { yandex: ['Я', 'https://yandex.ru/search/?text='], google: ['G', 'https://www.google.com/search?q='], ddg: ['D', 'https://duckduckgo.com/?kae=d&q='] };
const DEF = { engine: 'google', bgMode: 'anim', bgUrl: '', speed: 30, fps: 30, glass: .1, blur: 20, accent: '#8b7bff', pos: 'top', lite: false,
  order: ['back', 'forward', 'reload', 'home', 'url', 'history', 'settings'], off: [] };
let cfg = { ...DEF, ...J('cfg', {}) }, hist = J('hist', []), qs = J('qs', []);
const save = () => { try { localStorage.cfg = JSON.stringify(cfg); } catch { alert('Файл слишком большой'); } };
const keep = () => { localStorage.hist = JSON.stringify(hist); localStorage.qs = JSON.stringify(qs); };

let tabs = [], active = null, n = 0; const cur = () => tabs.find(t => t.id === active);
const norm = v => /^https?:\/\//.test(v) ? v : (!/\s/.test(v) && v.includes('.')) ? 'https://' + v : ENG[cfg.engine][1] + encodeURIComponent(v);
const pageCfg = () => JSON.stringify({ glass: cfg.glass, blur: cfg.blur, fps: cfg.fps, speed: cfg.speed, lite: cfg.lite, static: cfg.bgMode === 'static' });

async function newTab() { const t = { id: 't' + (++n), url: '', open: false }; tabs.push(t); await activate(t.id); }
async function load(t, v, eng) {
  let url = norm(v);
  if (eng && !/^https?:\/\//.test(v)) { url = ENG[eng][1] + encodeURIComponent(v); qs = [v, ...qs.filter(x => x !== v)].slice(0, 50); keep(); fillQs(); }
  if (!t.open) { await inv('open_tab', { id: t.id, url, cfg: pageCfg() }); t.open = true; }
  else await inv('tab_eval', { id: t.id, js: `location.href=${JSON.stringify(url)}` });
  t.url = url; addHist(url); await activate(t.id);
}
async function activate(id) {
  active = id; const t = cur(); panel(null, true);
  await inv('show_tab', { id: t && t.open ? id : '' });
  $('#home').hidden = !!(t && t.open); renderTabs(); const u = $('#url'); if (u) u.value = t ? t.url : '';
}
function closeTab(id) {
  const t = tabs.find(x => x.id === id); if (t && t.open) inv('close_tab', { id });
  tabs = tabs.filter(x => x !== t); if (!tabs.length) return newTab();
  if (active === id) activate(tabs[tabs.length - 1].id); else renderTabs();
}
function renderTabs() {
  const box = $('#tabs'); box.textContent = '';
  tabs.forEach(t => {
    const d = document.createElement('div'); d.className = 'tab' + (t.id === active ? ' on' : '');
    const s = document.createElement('span'); try { s.textContent = t.url ? new URL(t.url).hostname : 'Galaxy'; } catch { s.textContent = 'Galaxy'; }
    const x = document.createElement('button'); x.textContent = '✕'; x.onclick = e => { e.stopPropagation(); closeTab(t.id); };
    d.onclick = () => activate(t.id); d.append(s, x); box.append(d);
  });
  const p = document.createElement('button'); p.textContent = '+'; p.onclick = newTab; box.append(p);
}

// история
function addHist(u) { if (!u || (hist[0] && hist[0].u === u)) return; hist.unshift({ u }); hist = hist.slice(0, 300); keep(); fillHist(); }
function fillHist() {
  const b = $('#hl'); b.textContent = '';
  hist.forEach(h => { const d = document.createElement('div'); d.textContent = h.u.replace(/^https?:\/\//, ''); d.onclick = () => load(cur(), h.u); b.append(d); });
}
const fillQs = () => { $('#qs').textContent = ''; qs.forEach(q => { const o = document.createElement('option'); o.value = q; $('#qs').append(o); }); };
$('#clr').onclick = () => { hist = []; qs = []; keep(); fillHist(); fillQs(); };

// главный экран
const q = $('#q');
q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) { load(cur(), q.value.trim()); q.value = ''; } };
function renderEng() {
  const b = $('#eng'); b.textContent = '';
  Object.entries(ENG).forEach(([k, v]) => {
    const e = document.createElement('button'); e.textContent = v[0]; e.title = k; e.className = k === cfg.engine ? 'on' : '';
    e.onclick = () => { if (q.value.trim()) { load(cur(), q.value.trim(), k); q.value = ''; } else { cfg.engine = k; save(); apply(); } };
    b.append(e);
  });
}

// панель кнопок
const ev = js => { const t = cur(); if (t && t.open) inv('tab_eval', { id: t.id, js }); };
const BTN = { back: ['◀', () => ev('history.back()')], forward: ['▶', () => ev('history.forward()')], reload: ['⟳', () => ev('location.reload()')],
  home: ['⌂', () => { const t = cur(); if (t && t.open) { inv('close_tab', { id: t.id }); t.open = false; t.url = ''; } activate(active); }],
  history: ['🕘', () => panel('hist')], settings: ['⚙', () => panel('settings')] };
const NAMES = { back: 'Назад', forward: 'Вперёд', reload: 'Обновить', home: 'Домой', url: 'Адресная строка', history: 'История', settings: 'Настройки' };
function renderBar() {
  const nav = $('#nav'); nav.textContent = '';
  cfg.order.filter(k => !cfg.off.includes(k)).forEach(k => {
    if (k === 'url') {
      const i = document.createElement('input'); i.id = 'url'; i.type = 'text'; i.placeholder = 'Адрес или поиск'; i.value = cur() ? cur().url : '';
      i.onkeydown = e => { if (e.key === 'Enter' && i.value.trim()) load(cur(), i.value.trim()); }; nav.append(i);
    } else { const b = document.createElement('button'); b.textContent = BTN[k][0]; b.onclick = BTN[k][1]; nav.append(b); }
  });
}
function panel(name, restore) {
  ['hist', 'settings'].forEach(p => $('#' + p).hidden = p !== name);
  if (!restore) inv('show_tab', { id: name ? '' : (cur() && cur().open ? active : '') });
}
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => panel(null));

// фон
let stop;
function renderBg() {
  stop && stop(); stop = null;
  const img = cfg.bgMode === 'image' && cfg.bgUrl, cv = $('#cv');
  $('#bg').style.backgroundImage = img ? `url("${cfg.bgUrl}")` : ''; cv.hidden = !!img;
  if (!img) stop = galaxy(cv, { fps: cfg.fps, speed: cfg.speed, static: cfg.bgMode === 'static', lite: cfg.lite });
}

// настройки
function apply() {
  const r = document.documentElement.style;
  r.setProperty('--g', cfg.lite ? .35 : cfg.glass); r.setProperty('--b', cfg.lite ? '0px' : cfg.blur + 'px'); r.setProperty('--accent', cfg.accent);
  document.body.dataset.pos = cfg.pos; renderBar(); renderBg(); renderEng(); renderOrder(); setTimeout(sendRect, 30);
}
function sendRect() { const b = $('#content').getBoundingClientRect(); inv('set_rect', { x: b.left, y: b.top, w: b.width, h: b.height }); }
new ResizeObserver(sendRect).observe($('#content'));
const sync = () => document.querySelectorAll('[data-k]').forEach(el => el.sync());
document.querySelectorAll('[data-k]').forEach(el => {
  const k = el.dataset.k, chk = el.type === 'checkbox';
  el.sync = () => { chk ? el.checked = cfg[k] : el.value = cfg[k]; }; el.sync();
  el.oninput = () => { cfg[k] = chk ? el.checked : el.type === 'range' ? +el.value : el.value; save(); apply(); };
});
function renderOrder() {
  const box = $('#order'); box.textContent = '';
  cfg.order.forEach((k, i) => {
    const d = document.createElement('div'), c = document.createElement('input'), s = document.createElement('b');
    c.type = 'checkbox'; c.checked = !cfg.off.includes(k); s.textContent = NAMES[k];
    c.onchange = () => { cfg.off = c.checked ? cfg.off.filter(x => x !== k) : [...cfg.off, k]; save(); renderBar(); setTimeout(sendRect, 30); };
    const mv = (l, dl) => { const b = document.createElement('button'); b.textContent = l;
      b.onclick = () => { const j = i + dl; if (j < 0 || j >= cfg.order.length) return; [cfg.order[i], cfg.order[j]] = [cfg.order[j], cfg.order[i]]; save(); apply(); }; return b; };
    d.append(c, s, mv('▲', -1), mv('▼', 1)); box.append(d);
  });
}
$('#bgFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { cfg.bgUrl = r.result; cfg.bgMode = 'image'; save(); sync(); apply(); }; r.readAsDataURL(f); };
$('#exp').onclick = () => $('#io').value = JSON.stringify(cfg);
$('#imp').onclick = () => { try { cfg = { ...DEF, ...JSON.parse($('#io').value) }; save(); sync(); apply(); } catch { alert('Неверный JSON'); } };
$('#reset').onclick = () => { cfg = { ...DEF }; save(); sync(); apply(); };

T && T.event.listen('nav', e => {
  const [id, u] = e.payload, t = tabs.find(x => x.id === id);
  if (t) { t.url = u; addHist(u); if (id === active) { const i = $('#url'); if (i) i.value = u; } renderTabs(); }
});
fillHist(); fillQs(); apply(); newTab();
