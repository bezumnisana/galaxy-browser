(() => {
  addEventListener('keydown', e => { const k = e.key.toLowerCase(), c = e.ctrlKey; const m = e.key === 'F11' ? 'fs' : c && k === 't' ? 'newtab' : c && e.shiftKey && k === 'p' ? 'priv' : c && k === 'w' ? 'close' : c && k === 'h' ? 'hist' : c && k === 'j' ? 'dl' : c && k === 'l' ? 'url' : null; if (m) { e.preventDefault(); location.href = 'https://galaxy-cmd.invalid/' + m; } }, true);
  addEventListener('click', e => {
    const G = window.__G, a = e.target.closest && e.target.closest('a[href]');
    if (top !== window || !G || !a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || a.hasAttribute('download') || !/^https?:/.test(a.href)) return;
    if (!(G.nt || a.target === '_blank')) return;
    if (a.origin === location.origin && a.pathname === location.pathname && a.search === location.search && a.hash) return;
    e.preventDefault(); location.href = 'https://galaxy-cmd.invalid/open?u=' + encodeURIComponent(a.href);
  }, true);
  if (top === window && window.__G && window.__G.z > 0 && window.__G.z !== 1) addEventListener('DOMContentLoaded', () => { document.documentElement.style.zoom = window.__G.z; });
  if (top !== window || !/(^|\.)(google\.[a-z.]+|yandex\.[a-z.]+|ya\.ru|duckduckgo\.com)$/.test(location.hostname)) return;
  const rgb = h => { const n = parseInt((h || '#000000').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].join(); };
  const c = window.__G, R = '#rso>div,.g,[data-testid=result],article,li.serp-item,.serp-item';
  const go = () => {
    const s = document.createElement('style');
    s.textContent = `html,body,body div,body header,body main,body section,body form{background:transparent!important;color-scheme:dark}
body :not(a){color:#eef0fa!important}a,a *{color:#b9c4ff!important}
#gx{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;will-change:transform;transform:translateZ(0)}
${R}{background:rgba(${rgb(c.rt)},${c.ra == null ? .55 : c.ra})!important;${c.pb ? `backdrop-filter:blur(${Math.min(c.pb, 10)}px);` : ''}border:1px solid rgba(255,255,255,.16)!important;border-radius:16px!important;padding:10px 14px!important;margin-bottom:10px!important}
input,textarea{background:rgba(255,255,255,.1)!important}
[role=menu],[role=menu] *,[role=listbox],[role=listbox] *,[role=dialog],[role=dialog] *,[aria-modal=true],[aria-modal=true] *,g-popup,g-popup *,g-menu,g-menu *,.popup2,.popup2 *,.dropdown-menu,.dropdown-menu *,.sbdd_a,.sbdd_a *,.aajZCb,.aajZCb *,.acp-wrap,.acp-wrap *,.search__autocomplete,.search__autocomplete *,.mini-suggest__popup,.mini-suggest__popup *{background:#15183d!important}
[role=listbox],.acp-wrap,.search__autocomplete,.sbdd_a,.aajZCb,.mini-suggest__popup{border-radius:16px!important;overflow:hidden;border:1px solid rgba(160,150,255,.28)!important;box-shadow:0 14px 34px rgba(0,0,0,.5)!important}
[role=option]:hover,[role=option][aria-selected=true],.acp:hover,.acp.is-selected{background:#262a62!important}`;
    document.head.append(s);
    const cv = document.createElement('canvas'); cv.id = 'gx'; document.body.prepend(cv);
    const draw = () => GX.all(cv, innerWidth >> 1, innerHeight >> 1, c.color); draw();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 250); });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
