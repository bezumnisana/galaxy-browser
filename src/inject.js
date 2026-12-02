(() => {
  if (top !== window || !/(^|\.)(google\.[a-z.]+|yandex\.[a-z.]+|ya\.ru|duckduckgo\.com)$/.test(location.hostname)) return;
  const c = window.__G, R = '#rso>div,.g,[data-testid=result],article,li.serp-item,.serp-item';
  const go = () => {
    const s = document.createElement('style');
    s.textContent = `html,body,body div,body header,body main,body section,body form{background:transparent!important;color-scheme:dark}
body :not(a){color:#e8eaf2!important}a,a *{color:#a9b8ff!important}
#gx{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1}
${R}{background:rgba(255,255,255,${c.lite ? .35 : c.glass})!important;backdrop-filter:blur(${c.lite ? 0 : c.blur}px);border:1px solid rgba(255,255,255,.16)!important;border-radius:16px!important;padding:10px 14px!important;margin-bottom:10px!important}
input,textarea{background:rgba(255,255,255,.1)!important}`;
    document.head.append(s);
    const cv = document.createElement('canvas'); cv.id = 'gx'; document.body.prepend(cv);
    galaxy(cv, { fps: c.fps, speed: c.speed, static: c.static, lite: c.lite });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
