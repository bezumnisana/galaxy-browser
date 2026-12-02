function galaxy(cv, o) {
  const x = cv.getContext('2d'), S = .5; let W, H, raf, last = 0;
  const fit = () => { W = cv.width = innerWidth * S | 0; H = cv.height = innerHeight * S | 0; };
  fit(); addEventListener('resize', fit);
  const P = Array.from({ length: o.lite ? 260 : 850 }, () => ({ r: .07 + Math.pow(Math.random(), 1.7) * .5, a: Math.random() * 6.283 }));
  const st = Array.from({ length: o.lite ? 60 : 170 }, () => [Math.random(), Math.random(), Math.random()]);
  function draw(t) {
    x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    st.forEach(s => { x.globalAlpha = .25 + .75 * s[2]; x.fillStyle = '#fff'; x.fillRect(s[0] * W, s[1] * H, 1, 1); });
    x.globalAlpha = 1;
    const cx = W / 2, cy = H / 2, m = Math.min(W, H), bh = m * .075, c = Math.cos(-.22), sn = Math.sin(-.22);
    const pass = front => P.forEach(p => {
      const a = p.a + t * o.speed * 2e-6 / Math.pow(p.r, 1.5), s = Math.sin(a);
      if ((s > 0) !== front) return;
      const u = Math.cos(a) * p.r * m * 1.15, v = s * p.r * m * .3;
      x.fillStyle = `hsl(${25 + (p.r - .07) * 520 | 0},100%,${90 - p.r * 100 | 0}%)`;
      x.fillRect(cx + u * c - v * sn, cy + u * sn + v * c, p.r < .16 ? 2 : 1, p.r < .16 ? 2 : 1);
    });
    pass(false);
    const g = x.createRadialGradient(cx, cy, bh * .9, cx, cy, bh * 2.4);
    g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, bh * 2.4, 0, 6.283); x.fill();
    x.fillStyle = '#000'; x.strokeStyle = 'rgba(255,225,170,.9)'; x.lineWidth = 1.5;
    x.beginPath(); x.arc(cx, cy, bh, 0, 6.283); x.fill(); x.stroke();
    pass(true);
  }
  if (o.static) { draw(6e4); return () => removeEventListener('resize', fit); }
  const loop = t => { raf = requestAnimationFrame(loop); if (document.hidden || t - last < 1000 / o.fps) return; last = t; draw(t); };
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
}
