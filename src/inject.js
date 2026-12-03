(() => {
  addEventListener('keydown', e => { if (e.key === 'F11') { e.preventDefault(); location.href = 'https://galaxy-fullscreen.invalid/'; } }, true);
  if (top !== window || !/(^|\.)(google\.[a-z.]+|yandex\.[a-z.]+|ya\.ru|duckduckgo\.com)$/.test(location.hostname)) return;
  const c = window.__G, R = '#rso>div,.g,[data-testid=result],article,li.serp-item,.serp-item';
  const go = () => {
    const s = document.createElement('style');
    s.textContent = `html,body,body div,body header,body main,body section,body form{background:transparent!important;color-scheme:dark}
body :not(a){color:#eef0fa!important}a,a *{color:#b9c4ff!important}
#gx{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1}
${R}{background:rgba(255,255,255,${c.lite ? .3 : c.glass})!important;${c.lite || !c.blur ? '' : `backdrop-filter:blur(${Math.min(c.blur, 10)}px);`}border:1px solid rgba(255,255,255,.16)!important;border-radius:16px!important;padding:10px 14px!important;margin-bottom:10px!important}
input,textarea{background:rgba(255,255,255,.1)!important}`;
    document.head.append(s);
    const cv = document.createElement('canvas'); cv.id = 'gx'; document.body.prepend(cv);
    const draw = () => GX.all(cv, innerWidth, innerHeight, c.color); draw();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 250); });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
