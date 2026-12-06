// Background: a bedside-monitor / oscilloscope display behind the whole page.
// Graticule grid plus three biosignal channels (ECG, PPG, motion) redrawn by a
// sweeping beam with an erase gap, like a patient monitor. Scrolling speeds the sweep.
(function () {
  const canvas = document.getElementById('scope');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let w = 0, h = 0, dpr = 1;
  let grid = null, phosphor = null, pctx = null;
  let colors = {};
  let x = 0, t = 0, raf = 0, last = 0;
  let boost = 0, lastScroll = window.scrollY;

  const g = (v, m, s) => Math.exp(-0.5 * ((v - m) / s) ** 2);

  // One shared heart: ECG and the delayed PPG pulse follow the same beats
  const heart = { phase: 0.2, period: 0.82 };
  function stepHeart(dt) {
    heart.phase += dt / heart.period;
    if (heart.phase >= 1) { heart.phase -= 1; heart.period = 0.74 + Math.random() * 0.16; }
  }
  function ecg(f) {
    return 0.12 * g(f, 0.16, 0.025) - 0.14 * g(f, 0.355, 0.009) + 1.0 * g(f, 0.38, 0.011)
      - 0.26 * g(f, 0.405, 0.01) + 0.28 * g(f, 0.62, 0.045);
  }
  function ppg(f) {
    const p = (f + 0.72) % 1; // pulse arrives after the R wave
    return 0.9 * g(p, 0.22, 0.075) + 0.32 * g(p, 0.5, 0.085) + 0.05 * g(p, 0.05, 0.1);
  }
  function motion(time) {
    return 0.55 * Math.sin(time * 1.3) + 0.25 * Math.sin(time * 3.7 + 1) + 0.12 * Math.sin(time * 9.1) + (Math.random() - 0.5) * 0.1;
  }

  function lanes() {
    const small = w < 700;
    return [
      { key: 'ecg', label: 'CH1  ECG  II', y: h * 0.3, amp: h * (small ? 0.07 : 0.1), color: colors.ecg, value: f => ecg(f) - 0.3 },
      { key: 'ppg', label: 'CH2  PPG  SpO2', y: h * 0.63, amp: h * (small ? 0.05 : 0.065), color: colors.ppg, value: f => ppg(f) - 0.45 },
      { key: 'imu', label: 'CH3  IMU  az', y: h * 0.87, amp: h * (small ? 0.025 : 0.035), color: colors.imu, value: (f, time) => motion(time) }
    ];
  }
  let L = [];

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    const v = n => s.getPropertyValue(n).trim();
    colors = { grid: v('--scope-grid'), tick: v('--scope-tick'), label: v('--scope-label'), ecg: v('--scope-ecg'), ppg: v('--scope-ppg'), imu: v('--scope-imu') };
  }

  function drawGrid() {
    grid = document.createElement('canvas');
    grid.width = canvas.width; grid.height = canvas.height;
    const c = grid.getContext('2d');
    c.scale(dpr, dpr);
    const div = w < 700 ? 64 : 96;
    const ox = Math.round((w % div) / 2), oy = Math.round((h % div) / 2);
    c.strokeStyle = colors.grid; c.lineWidth = 1;
    c.beginPath();
    for (let gx = ox; gx <= w; gx += div) { c.moveTo(gx + 0.5, 0); c.lineTo(gx + 0.5, h); }
    for (let gy = oy; gy <= h; gy += div) { c.moveTo(0, gy + 0.5); c.lineTo(w, gy + 0.5); }
    c.stroke();
    // minor ticks along every major line, like a scope graticule
    c.strokeStyle = colors.tick; c.beginPath();
    const minor = div / 5;
    for (let gy = oy; gy <= h; gy += div) for (let mx = ox % minor; mx <= w; mx += minor) { c.moveTo(mx + 0.5, gy - 2); c.lineTo(mx + 0.5, gy + 3); }
    for (let gx = ox; gx <= w; gx += div) for (let my = oy % minor; my <= h; my += minor) { c.moveTo(gx - 2, my + 0.5); c.lineTo(gx + 3, my + 0.5); }
    c.stroke();
    c.font = '500 11px "Geist Mono", ui-monospace, monospace';
    c.fillStyle = colors.label;
    for (const lane of L) c.fillText(lane.label, w < 700 ? 12 : 24, lane.y - lane.amp - 12);
  }

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    readColors();
    L = lanes();
    drawGrid();
    phosphor = document.createElement('canvas');
    phosphor.width = canvas.width; phosphor.height = canvas.height;
    pctx = phosphor.getContext('2d');
    pctx.scale(dpr, dpr);
    pctx.lineJoin = 'round'; pctx.lineCap = 'round';
    x = 0;
    L.forEach(l => { l.prev = null; });
    if (reduce.matches) prefill();
  }

  // Trace from the previous beam position to the new one
  function advance(dx, dt) {
    const step = 2;
    const n = Math.max(1, Math.ceil(dx / step));
    for (let i = 0; i < n; i++) {
      const nx = x + dx / n;
      stepHeart(dt / n); t += dt / n;
      if (nx >= w) { x = 0; L.forEach(l => { l.prev = null; }); continue; }
      // erase gap ahead of the beam
      pctx.clearRect(nx, 0, 36, h);
      for (const l of L) {
        const y = l.y - l.value(heart.phase, t) * l.amp;
        if (l.prev !== null) {
          pctx.strokeStyle = l.color; pctx.lineWidth = l.key === 'ecg' ? 1.6 : 1.3;
          pctx.beginPath(); pctx.moveTo(x, l.prev); pctx.lineTo(nx, y); pctx.stroke();
        }
        l.prev = y;
      }
      x = nx;
    }
  }

  function prefill() {
    const speed = w / 7;
    for (let s = 0; s < w; s += 2) advance(2, 2 / speed);
  }

  function paint() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(grid, 0, 0);
    ctx.drawImage(phosphor, 0, 0);
    if (reduce.matches) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const l of L) {
      if (l.prev === null) continue;
      ctx.fillStyle = l.color;
      ctx.beginPath(); ctx.arc(x, l.prev, 2.25, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(now) {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    boost *= Math.pow(0.08, dt);
    const speed = (w / 7) * (1 + boost);
    advance(speed * dt, dt * (1 + boost * 0.35));
    paint();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    cancelAnimationFrame(raf);
    last = 0;
    if (reduce.matches) { paint(); return; }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    boost = Math.min(3, boost + Math.abs(y - lastScroll) / 400);
    lastScroll = y;
  }, { passive: true });

  let resizeTimer, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    // mobile browsers resize height when the toolbar hides; only rebuild on real changes
    if (Math.abs(window.innerWidth - lastW) < 2 && Math.abs(window.innerHeight - h) < 120) return;
    lastW = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); start(); }, 150);
  });
  document.addEventListener('visibilitychange', start);
  reduce.addEventListener('change', () => { layout(); start(); });
  window.addEventListener('themechange', () => { layout(); start(); });
  if (document.fonts) document.fonts.ready.then(() => { drawGrid(); });

  layout();
  start();
})();
