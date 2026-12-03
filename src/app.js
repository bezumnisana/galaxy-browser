const T = window.__TAURI__, inv = (c, a) => (T ? T.core.invoke(c, a) : Promise.resolve()), $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const J = (k, d) => { try { return JSON.parse(localStorage[k]); } catch { return d; } };
const ENG = { yandex: ['y', 'https://yandex.ru/search/?text='], google: ['g', 'https://www.google.com/search?q='], ddg: ['d', 'https://duckduckgo.com/?kae=d&q='] };
const ico = (k, s = 24) => `<svg width="${s}" height="${s}"><use href="#${ENG[k][0]}"/></svg>`;
const PRE = { white: { accent: '#cfd6ff', diskColor: '#ffffff', tint: '#000000', text: '#eef0fa', glass: .45 }, glass: { accent: '#ffffff', diskColor: '#ffffff', tint: '#ffffff', text: '#ffffff', glass: .12 },
  neon: { accent: '#ff4fd8', diskColor: '#ff7ae6', tint: '#14001a', text: '#ffe6fb', glass: .5 }, ice: { accent: '#5ec8ff', diskColor: '#9fe3ff', tint: '#00121a', text: '#e6f7ff', glass: .5 }, gold: { accent: '#ffb347', diskColor: '#ffd9a0', tint: '#1a1000', text: '#fff3e0', glass: .5 } };
const DEF = { engine: 'google', bgMode: 'anim', bgUrl: '', diskColor: '#ffffff', speed: 30, glass: .45, blur: 14, accent: '#cfd6ff', tint: '#000000', text: '#eef0fa', rad: 14, tabw: 200, lite: false, saveHist: true, suggest: true,
  order: ['back', 'forward', 'reload', 'home', 'full', 'url'], off: [] };
let cfg = { ...DEF, ...J('cfg', {}) }, hist = J('hist', []), qs = J('qs', []);
const save = () => { try { localStorage.cfg = JSON.stringify(cfg); } catch { alert('Файл слишком большой'); } };
const keep = () => { localStorage.hist = JSON.stringify(hist); localStorage.qs = JSON.stringify(qs); };

let tabs = [], active = null, n = 0; const cur = () => tabs.find(t => t.id === active);
const norm = v => /^https?:\/\//.test(v) ? (cfg.https ? v.replace(/^http:/, 'https:') : v) : (!/\s/.test(v) && v.includes('.')) ? 'https://' + v : ENG[cfg.engine][1] + encodeURIComponent(v);
const pageCfg = () => JSON.stringify({ glass: cfg.glass, blur: cfg.blur, lite: cfg.lite, color: cfg.diskColor, rt: cfg.resTint, ra: cfg.resAlpha, pb: cfg.pageBlur ? cfg.blur : 0, z: +cfg.pageZoom || 1 });
const restore = () => inv('show_tab', { id: cur() && cur().open ? active : '' });

async function newTab(priv) { const t = { id: 't' + (++n), url: '', open: false, priv: !!priv }; tabs.push(t); await activate(t.id); }
async function load(t, v, eng) {
  let url = norm(v);
  if (eng && !/^https?:\/\//.test(v)) url = ENG[eng][1] + encodeURIComponent(v);
  if (!t.priv && cfg.saveHist && /\s|^[^.]+$/.test(v)) { qs = [v, ...qs.filter(x => x !== v)].slice(0, 50); hist = [{ q: v, t: Date.now() }, ...hist.filter(h => h.q !== v)].slice(0, 300); keep(); fillQs(); }
  if (!t.open) { try { await inv('open_tab', { id: t.id, url, cfg: pageCfg(), incog: t.priv }); t.open = true; } catch (er) { alert('Ошибка открытия вкладки: ' + er); return; } }
  else await inv('tab_eval', { id: t.id, js: `location.href=${JSON.stringify(url)}` });
  t.url = url; addHist(t, url); await activate(t.id);
}
async function activate(id) {
  active = id; const t = cur(); panel(null, true);
  await restore(); document.body.classList.toggle('page', !!(t && t.open));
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
    const d = document.createElement('div'); d.className = 'tab' + (t.id === active ? ' on' : '') + (t.priv ? ' priv' : '');
    let h = t.priv ? 'Инкогнито' : 'Galaxy'; try { if (t.url) h = new URL(t.url).hostname.replace(/^www\./, ''); } catch {}
    const i = document.createElement('i'); i.textContent = t.priv ? '◐' : h[0].toUpperCase();
    const s = document.createElement('span'); s.textContent = h;
    const x = document.createElement('button'); x.textContent = '✕'; x.style.cssText = 'padding:0 6px;background:none'; x.onclick = e => { e.stopPropagation(); closeTab(t.id); };
    d.onclick = () => activate(t.id); d.append(i, s, x); box.append(d);
  });
  const p = document.createElement('button'); p.textContent = '+'; p.onclick = () => newTab(); box.append(p);
}

function addHist(t, u) { if (t.priv || !cfg.saveHist || (hist[0] && hist[0].u === u)) return; hist.unshift({ u }); hist = hist.slice(0, 300); keep(); if (!$('#hist').hidden) fillHist(); }
function fillHist() { const b = $('#hl'); b.textContent = ''; hist.forEach(h => { const d = document.createElement('div'); d.textContent = h.u.replace(/^https?:\/\//, ''); d.onclick = () => load(cur(), h.u); b.append(d); }); }
function fillQs() { $('#qs').textContent = ''; if (!cfg.suggest) return; qs.forEach(q => { const o = document.createElement('option'); o.value = q; $('#qs').append(o); }); }
const clear = () => { hist = []; qs = []; keep(); fillHist(); fillQs(); };
$('#clr').onclick = clear;

const q = $('#q');
q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) { load(cur(), q.value.trim()); q.value = ''; } };
function renderEng() {
  $('#se').innerHTML = ico(cfg.engine, 20);
  [$('#eng'), $('#eng2')].forEach((b, bi) => { b.textContent = '';
    Object.keys(ENG).forEach(k => { const e = document.createElement('button'); e.innerHTML = ico(k, 28); e.title = k; e.className = k === cfg.engine ? 'on' : '';
      e.onclick = () => { if (bi === 0 && q.value.trim()) { load(cur(), q.value.trim(), k); q.value = ''; } else { cfg.engine = k; save(); apply(); } }; b.append(e); }); });
}

const ev = js => { const t = cur(); if (t && t.open) inv('tab_eval', { id: t.id, js }); };
const BTN = { back: ['◀', () => ev('history.back()')], forward: ['▶', () => ev('history.forward()')], reload: ['⟳', () => ev('location.reload()')],
  full: ['⛶', () => inv('fullscreen')],
  home: ['⌂', () => { const t = cur(); if (t && t.open) { inv('close_tab', { id: t.id }); t.open = false; t.url = ''; } activate(active); }] };
const NAMES = { back: 'Назад', forward: 'Вперёд', reload: 'Обновить', home: 'Домой', full: 'Во весь экран', url: 'Адресная строка' };
function renderBar() {
  const nav = $('#nav'); nav.textContent = '';
  cfg.order.filter(k => !cfg.off.includes(k)).forEach(k => {
    if (k === 'url') { const i = document.createElement('input'); i.id = 'url'; i.type = 'text'; i.placeholder = 'Поиск или адрес'; i.value = cur() ? cur().url : '';
      i.onkeydown = e => { if (e.key === 'Enter' && i.value.trim()) load(cur(), i.value.trim()); }; nav.append(i); }
    else { const b = document.createElement('button'); b.textContent = BTN[k][0]; b.onclick = BTN[k][1]; nav.append(b); }
  });
  const m = document.createElement('button'); m.id = 'mb'; m.textContent = '⋮'; m.onclick = e => { e.stopPropagation(); toggleMenu(); }; nav.append(m);
}
const MENU = [['Новая вкладка', () => newTab()], ['Инкогнито-вкладка', () => newTab(true)], ['История', () => panel('hist')], ['Настройки', () => panel('settings')], ['На весь экран (F11)', () => { inv('fullscreen'); restore(); }], ['Кастомизация', () => { panel('settings'); sec('look'); }]];
function toggleMenu(force) {
  const m = $('#menu'), open = force === undefined ? m.hidden : force; m.hidden = !open;
  if (open) { m.textContent = ''; MENU.forEach(([l, f]) => { const d = document.createElement('div'); d.textContent = l; d.onclick = () => { m.hidden = true; f(); }; m.append(d); }); inv('show_tab', { id: '' }); } else restore();
}
document.addEventListener('click', () => { if (!$('#menu').hidden) toggleMenu(false); });
function panel(name, silent) {
  $('#menu').hidden = true; $('#hist').hidden = name !== 'hist'; if (name === 'hist') fillHist(); $('#settings').hidden = name !== 'settings';
  if (!silent) { inv('show_tab', { id: name ? '' : (cur() && cur().open ? active : '') }); if (name === 'settings') sec('search'); }
}
function sec(s) { $$('[data-sec]').forEach(e => e.hidden = e.dataset.sec !== s); $$('[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === s)); }
$$('[data-x]').forEach(b => b.onclick = () => panel(null)); $$('[data-s]').forEach(b => b.onclick = () => sec(b.dataset.s));
$$('[data-p]').forEach(b => b.onclick = () => { Object.assign(cfg, PRE[b.dataset.p]); save(); sync(); apply(); });

function renderBg() {
  const b = $('#bg'), img = cfg.bgMode === 'image' && cfg.bgUrl;
  b.dataset.mode = img ? 'image' : 'gx'; b.style.backgroundImage = img ? `url("${cfg.bgUrl}")` : '';
  document.documentElement.style.setProperty('--dur', (600 / cfg.speed).toFixed(1) + 's');
  document.body.classList.toggle('still', cfg.bgMode === 'static'); document.body.classList.toggle('lite', cfg.lite);
  if (img) return; const dk = $$('.disk'); GX.sky($('#sky'), innerWidth, innerHeight);
  GX.disk(dk[0], 700, cfg.diskColor); dk[1].width = dk[1].height = 700; dk[1].getContext('2d').drawImage(dk[0], 0, 0); GX.core($('#core'), 500, cfg.diskColor);
}
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => cfg.bgMode !== 'image' && GX.sky($('#sky'), innerWidth, innerHeight), 250); });
document.addEventListener('visibilitychange', () => document.body.classList.toggle('hid', document.hidden));

function apply() {
  const r = document.documentElement.style;
  r.setProperty('--g', cfg.lite ? .32 : cfg.glass); r.setProperty('--b', cfg.lite ? '0px' : cfg.blur + 'px'); r.setProperty('--accent', cfg.accent);
  const rg = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
  r.setProperty('--tint', rg(cfg.tint)); r.setProperty('--text', cfg.text); r.setProperty('--rad', cfg.rad + 'px'); r.setProperty('--tabw', cfg.tabw + 'px');
  renderBar(); renderBg(); renderEng(); renderOrder(); fillQs(); setTimeout(sendRect, 30);
}
function sendRect() { const b = $('#content').getBoundingClientRect(); inv('set_rect', { x: b.left, y: b.top, w: b.width, h: b.height }); }
new ResizeObserver(sendRect).observe($('#content'));
const sync = () => $$('[data-k]').forEach(el => el.sync());
$$('[data-k]').forEach(el => {
  const k = el.dataset.k, chk = el.type === 'checkbox';
  el.sync = () => { chk ? el.checked = cfg[k] : el.value = cfg[k]; }; el.sync();
  el.onchange = el.oninput = () => { cfg[k] = chk ? el.checked : el.type === 'range' ? +el.value : el.value; save(); apply(); };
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
$('#bgFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { cfg.bgUrl = r.result; cfg.bgMode = 'image'; save(); sync(); apply(); }; r.readAsDataURL(f); };
$('#exp').onclick = () => $('#io').value = JSON.stringify(cfg);
$('#imp').onclick = () => { try { cfg = { ...DEF, ...JSON.parse($('#io').value) }; save(); sync(); apply(); } catch { alert('Неверный JSON'); } };
$('#reset').onclick = () => { cfg = { ...DEF }; save(); sync(); apply(); };

let mine = J('mine', {}); const KEYS = ['accent', 'diskColor', 'tint', 'text', 'glass', 'blur', 'rad', 'tabw', 'speed', 'bgMode'];
function renderMine() {
  const b = $('#mine'); b.textContent = '';
  Object.entries(mine).forEach(([nm, v]) => { const d = document.createElement('div'); d.style.cssText = 'display:flex;gap:4px;margin:3px 0';
    const a = document.createElement('button'); a.textContent = nm; a.style.flex = 1; a.onclick = () => { Object.assign(cfg, v); save(); sync(); apply(); };
    const x = document.createElement('button'); x.textContent = '✕'; x.onclick = () => { delete mine[nm]; localStorage.mine = JSON.stringify(mine); renderMine(); }; d.append(a, x); b.append(d); });
}
$('#ms').onclick = () => { const nm = $('#mn').value.trim(); if (!nm) return; mine[nm] = Object.fromEntries(KEYS.map(k => [k, cfg[k]])); localStorage.mine = JSON.stringify(mine); $('#mn').value = ''; renderMine(); };

T && T.event.listen('nav', e => {
  const [id, u] = e.payload, t = tabs.find(x => x.id === id);
  if (t) { t.url = u; addHist(t, u); if (id === active) { const i = $('#url'); if (i) i.value = u; } renderTabs(); }
});

// ===== v0.5 =====
const D2 = { font: 'Segoe UI', fontCustom: '', fps: 30, pause: true, pageBlur: false, resTint: '#000000', resAlpha: .55, clearExit: false, titleFont: 'Bahnschrift' };
Object.assign(DEF, D2); cfg = { ...D2, ...cfg }; if (!cfg.order.includes('full')) cfg.order.splice(4, 0, 'full'); sync();
let dls = J('dls', []), zoom = 1, kind = 'hist';
function apply() {
  const r = document.documentElement.style, rg = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
  r.setProperty('--g', cfg.lite ? .32 : cfg.glass); r.setProperty('--b', cfg.lite ? '0px' : cfg.blur + 'px'); r.setProperty('--accent', cfg.accent);
  r.setProperty('--tint', rg(cfg.tint)); r.setProperty('--text', cfg.text); r.setProperty('--rad', cfg.rad + 'px'); r.setProperty('--tabw', cfg.tabw + 'px');
  r.setProperty('--font', `${cfg.fontCustom ? '"' + cfg.fontCustom + '",' : ''}"${cfg.font}",system-ui,sans-serif`);
  r.setProperty('--tfont', `"${cfg.titleFont}","Segoe UI Light",sans-serif`);
  r.setProperty('--steps', Math.max(8, Math.round(600 / cfg.speed * (+cfg.fps || 30)))); document.body.classList.toggle('np', !cfg.pause);
  renderBar(); renderBg(); renderEng(); renderOrder(); fillQs(); setTimeout(sendRect, 30);
}
function panel(name, silent) {
  $('#menu').hidden = true; $('#hist').hidden = name !== 'hist'; $('#settings').hidden = name !== 'settings'; if (name === 'hist') fillHist();
  document.body.classList.toggle('busy', !!name);
  if (!silent) { inv('show_tab', { id: name ? '' : (cur() && cur().open ? active : '') }); if (name === 'settings') sec('general'); }
}
const side = k => { kind = k; panel('hist'); };
function addHist(t, u) { if (t.priv || !cfg.saveHist || (hist[0] && hist[0].u === u)) return; hist.unshift({ u, t: Date.now() }); hist = hist.slice(0, 300); keep(); if (!$('#hist').hidden) fillHist(); }
function fillHist() {
  const b = $('#hl'); b.textContent = ''; $('#st').textContent = kind === 'dl' ? 'Загрузки' : 'Журнал'; $('#hf').hidden = kind === 'dl';
  if (kind === 'dl') { if (!dls.length) b.textContent = 'Загрузок пока нет'; dls.forEach(d => { const e = document.createElement('div'); e.textContent = (d.s === 'ok' ? '✓ ' : d.s === 'fail' ? '✕ ' : '… ') + (d.p || d.u).split(/[\\/]/).pop(); e.title = d.p; b.append(e); }); return; }
  const s = $('#hs').value.toLowerCase(), r = +$('#hr').value;
  hist.filter(h => (!r || Date.now() - (h.t || 0) < r) && h.u.toLowerCase().includes(s)).slice(0, 200).forEach(h => { const d = document.createElement('div'); d.textContent = h.u.replace(/^https?:\/\//, ''); d.onclick = () => load(cur(), h.u); b.append(d); });
}
$('#hs').oninput = $('#hr').onchange = fillHist;
$('#clr').onclick = () => { if (kind === 'dl') { dls = []; localStorage.dls = '[]'; } else clear(); fillHist(); };
$('#clr3').onclick = () => { const r = +$('#cr').value; if (!r) clear(); else { hist = hist.filter(h => Date.now() - (h.t || 0) > r); keep(); } fillHist(); };
addEventListener('beforeunload', () => { if (cfg.clearExit) { localStorage.hist = '[]'; localStorage.qs = '[]'; } });
const menuItems = () => [['Новая вкладка', 'Ctrl+T', () => newTab()], ['Новая приватная вкладка', 'Ctrl+Shift+P', () => newTab(true)], null,
  ['Журнал', 'Ctrl+H', () => side('hist')], ['Загрузки', 'Ctrl+J', () => side('dl')], null,
  ['Печать…', 'Ctrl+P', () => { ev('window.print()'); restore(); }],
  ['Найти на странице…', 'Ctrl+F', () => { const s = prompt('Найти на странице:'); if (s) ev('window.find(' + JSON.stringify(s) + ')'); restore(); }], ['zoom'], null,
  ['На весь экран', 'F11', () => { inv('fullscreen'); restore(); }], ['Настройки', '', () => panel('settings')]];
function toggleMenu(force) {
  const m = $('#menu'), open = force === undefined ? m.hidden : force; m.hidden = !open; if (!open) { restore(); return; }
  m.textContent = '';
  menuItems().forEach(it => {
    if (!it) { m.append(document.createElement('hr')); return; }
    const d = document.createElement('div');
    if (it[0] === 'zoom') { d.innerHTML = `<span>Масштаб</span><span class="z"><b data-z="-1">−</b> ${Math.round(zoom * 100)}% <b data-z="1">+</b></span>`;
      d.onclick = e => { e.stopPropagation(); const z = e.target.dataset.z; if (z) { zoom = Math.min(3, Math.max(.3, +(zoom + z * .1).toFixed(1))); ev(`document.documentElement.style.zoom=${zoom}`); toggleMenu(true); } }; }
    else { d.innerHTML = `<span>${it[0]}</span><i>${it[1]}</i>`; d.onclick = () => { m.hidden = true; it[2](); }; }
    m.append(d);
  });
  inv('show_tab', { id: '' });
}
const FF = document.createElement('style'); document.head.append(FF);
const loadFont = () => { if (localStorage.fd) FF.textContent = `@font-face{font-family:GalaxyCustom;src:url(${localStorage.fd})}`; }; loadFont();
$('#fontFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { localStorage.fd = r.result; } catch { alert('Файл шрифта слишком большой'); return; } loadFont(); cfg.fontCustom = 'GalaxyCustom'; save(); sync(); apply(); }; r.readAsDataURL(f); };
const CMD = { newtab: () => newTab(), priv: () => newTab(true), close: () => closeTab(active), hist: () => side('hist'), dl: () => side('dl'), url: () => { panel(null); const u = $('#url'); u && u.focus(); } };
document.addEventListener('keydown', e => { const k = e.key.toLowerCase(), c = e.ctrlKey;
  if (e.key === 'F11') { e.preventDefault(); inv('fullscreen'); return; }
  const m = c && k === 't' ? 'newtab' : c && e.shiftKey && k === 'p' ? 'priv' : c && k === 'w' ? 'close' : c && k === 'h' ? 'hist' : c && k === 'j' ? 'dl' : c && k === 'l' ? 'url' : null;
  if (m) { e.preventDefault(); CMD[m](); } });
T && T.event.listen('cmd', e => CMD[e.payload] && CMD[e.payload]());
T && T.event.listen('dl', e => { const [u, p, s] = e.payload, i = dls.findIndex(d => d.u === u && d.s === 'start');
  if (s !== 'start' && i >= 0) dls[i] = { u, p: p || dls[i].p, s }; else dls.unshift({ u, p, s }); dls = dls.slice(0, 50); localStorage.dls = JSON.stringify(dls); if (!$('#hist').hidden) fillHist(); });

// ===== v0.7 =====
const D3 = { startup: 'home', pageZoom: '1', sleep: '0', newTab: 'galaxy', homeUrl: '', https: true };
Object.assign(DEF, D3); cfg = { ...D3, ...cfg }; hist = hist.filter(h => h.q); sync();
function addHist() {}
q.placeholder = 'Galaxy';
function fillHist() {
  const b = $('#hl'); b.textContent = ''; $('#st').textContent = kind === 'dl' ? 'Загрузки' : 'Журнал поиска'; $('#hf').hidden = kind === 'dl';
  if (kind === 'dl') { if (!dls.length) b.textContent = 'Загрузок пока нет'; dls.forEach(d => { const e = document.createElement('div'); e.textContent = (d.s === 'ok' ? '✓ ' : d.s === 'fail' ? '✕ ' : '… ') + (d.p || d.u).split(/[\\/]/).pop(); e.title = d.p; b.append(e); }); return; }
  if (!hist.length) b.textContent = 'Журнал пуст';
  const s = $('#hs').value.toLowerCase(), r = +$('#hr').value;
  hist.filter(h => (!r || Date.now() - (h.t || 0) < r) && h.q.toLowerCase().includes(s)).slice(0, 200).forEach(h => { const d = document.createElement('div'); d.textContent = h.q; d.onclick = () => load(cur(), h.q); b.append(d); });
}
async function newTab(priv) {
  const t = { id: 't' + (++n), url: '', open: false, priv: !!priv, last: Date.now() }; tabs.push(t);
  if (cfg.newTab === 'url' && cfg.homeUrl && !priv) await load(t, cfg.homeUrl); else await activate(t.id);
}
async function activate(id) {
  active = id; const t = cur(); if (t) t.last = Date.now();
  if (t && t.sleep && t.url) { t.sleep = false; await load(t, t.url); return; }
  panel(null, true); await restore(); document.body.classList.toggle('page', !!(t && t.open));
  $('#home').hidden = !!(t && t.open); renderTabs(); const u = $('#url'); if (u) u.value = t ? t.url : '';
}
setInterval(() => { const m = +cfg.sleep; if (!m) return; tabs.forEach(t => { if (t.open && t.id !== active && Date.now() - (t.last || 0) > m * 60000) { inv('close_tab', { id: t.id }); t.open = false; t.sleep = true; } }); }, 30000);
const saveSess = () => { localStorage.sess = JSON.stringify(tabs.filter(t => !t.priv && t.url).map(t => t.url)); };
setInterval(saveSess, 5000); addEventListener('beforeunload', saveSess);
renderMine(); apply();
(async () => { const s = cfg.startup === 'restore' ? J('sess', []) : [];
  if (!s.length) { newTab(); return; }
  for (const u of s) { const t = { id: 't' + (++n), url: '', open: false, priv: false, last: Date.now() }; tabs.push(t); await load(t, u); } })();
