// Animated PCB background: routed traces with signal pulses travelling along them.
(function () {
  const canvas = document.getElementById('circuit');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const GRID = 24;
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  let w = 0, h = 0, dpr = 1;
  let traces = [];
  let pulses = [];
  let staticLayer = null;
  let colors = {};
  let raf = 0;
  let last = 0;
  let pointer = null;
  let lastSpawn = 0;

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    colors = {
      trace: s.getPropertyValue('--trace').trim(),
      pad: s.getPropertyValue('--trace-pad').trim(),
      pulse: s.getPropertyValue('--accent').trim(),
      signal: s.getPropertyValue('--signal').trim()
    };
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function randInt(a, b) { return Math.floor(rand(a, b + 1)); }

  // Grid occupancy so traces do not overlap, like a real router would avoid
  let used = new Set();
  const key = (x, y) => x + ',' + y;

  function buildTrace(cols, rows) {
    let x = randInt(0, cols), y = randInt(0, rows);
    if (used.has(key(x, y))) return null;
    let dir = randInt(0, 3) * 2; // start orthogonal
    const pts = [[x, y]];
    const cells = [key(x, y)];
    const segments = randInt(2, 5);
    for (let s = 0; s < segments; s++) {
      const len = randInt(2, 9);
      let ok = 0;
      for (let i = 0; i < len; i++) {
        const nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
        if (nx < -1 || ny < -1 || nx > cols + 1 || ny > rows + 1 || used.has(key(nx, ny))) break;
        x = nx; y = ny; cells.push(key(x, y)); ok++;
      }
      if (!ok) break;
      pts.push([x, y]);
      dir = (dir + (Math.random() < 0.5 ? 1 : 7)) % 8; // 45 degree bends
    }
    if (pts.length < 2 || cells.length < 4) return null;
    cells.forEach(c => used.add(c));
    const poly = pts.map(([px, py]) => [px * GRID + GRID / 2, py * GRID + GRID / 2]);
    let length = 0;
    const segLen = [];
    for (let i = 1; i < poly.length; i++) {
      const l = Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
      segLen.push(l); length += l;
    }
    return { poly, segLen, length, glow: 0, startGlow: 0 };
  }

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    const cols = Math.ceil(w / GRID), rows = Math.ceil(h / GRID);
    used = new Set();
    traces = [];
    const target = Math.round((w * h) / 9000);
    let tries = 0;
    while (traces.length < target && tries < target * 12) {
      const t = buildTrace(cols, rows);
      if (t) traces.push(t);
      tries++;
    }
    pulses = [];
    drawStatic();
  }

  function drawStatic() {
    readColors();
    staticLayer = document.createElement('canvas');
    staticLayer.width = canvas.width; staticLayer.height = canvas.height;
    const g = staticLayer.getContext('2d');
    g.scale(dpr, dpr);
    g.lineWidth = 1.25;
    g.lineJoin = 'round';
    g.strokeStyle = colors.trace;
    for (const t of traces) {
      g.beginPath();
      g.moveTo(t.poly[0][0], t.poly[0][1]);
      for (let i = 1; i < t.poly.length; i++) g.lineTo(t.poly[i][0], t.poly[i][1]);
      g.stroke();
    }
    g.fillStyle = colors.pad;
    for (const t of traces) {
      const [sx, sy] = t.poly[0];
      g.fillRect(sx - 3, sy - 3, 6, 6); // SMD pad
      const [ex, ey] = t.poly[t.poly.length - 1];
      g.beginPath(); g.arc(ex, ey, 3.5, 0, Math.PI * 2); g.fill(); // via
    }
    paint(0);
  }

  function pointAt(t, d) {
    for (let i = 0; i < t.segLen.length; i++) {
      if (d <= t.segLen[i]) {
        const a = t.poly[i], b = t.poly[i + 1], k = d / t.segLen[i];
        return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      }
      d -= t.segLen[i];
    }
    return t.poly[t.poly.length - 1];
  }

  function spawn(trace) {
    const t = trace || traces[randInt(0, traces.length - 1)];
    if (!t) return;
    t.startGlow = 1;
    pulses.push({ t, d: 0, speed: rand(90, 200), tail: rand(36, 72), signal: Math.random() < 0.2 });
  }

  function nearestTrace(x, y) {
    let best = null, bestD = 160;
    for (const t of traces) {
      const [sx, sy] = t.poly[0];
      const d = Math.hypot(sx - x, sy - y);
      if (d < bestD) { bestD = d; best = t; }
    }
    return best;
  }

  function paint(dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (staticLayer) ctx.drawImage(staticLayer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';

    for (const p of pulses) {
      p.d += p.speed * dt;
      const color = p.signal ? colors.signal : colors.pulse;
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const d0 = p.d - (p.tail * i) / steps, d1 = p.d - (p.tail * (i + 1)) / steps;
        if (d0 < 0 || d0 > p.t.length) continue;
        const a = pointAt(p.t, Math.max(0, d1)), b = pointAt(p.t, Math.min(p.t.length, d0));
        ctx.globalAlpha = 0.9 * (1 - i / steps);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.75;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      if (p.d <= p.t.length) {
        const [hx, hy] = pointAt(p.t, p.d);
        ctx.globalAlpha = 1;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(hx, hy, 2, 0, Math.PI * 2); ctx.fill();
      } else if (!p.arrived) {
        p.arrived = true;
        p.t.glow = 1;
        p.t.glowColor = color;
      }
    }
    pulses = pulses.filter(p => p.d - p.tail < p.t.length);

    // vias light up briefly when a pulse lands
    for (const t of traces) {
      if (t.glow > 0.01) {
        const [ex, ey] = t.poly[t.poly.length - 1];
        ctx.globalAlpha = t.glow;
        ctx.fillStyle = t.glowColor || colors.pulse;
        ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, Math.PI * 2); ctx.fill();
        t.glow *= Math.pow(0.04, dt);
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    const rate = Math.max(2, traces.length / 40); // pulses per second
    if (Math.random() < rate * dt) spawn();
    if (pointer && now - lastSpawn > 180) {
      const t = nearestTrace(pointer[0], pointer[1]);
      if (t) { spawn(t); lastSpawn = now; }
    }
    paint(dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    cancelAnimationFrame(raf);
    last = 0;
    if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); start(); }, 150);
  });
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') pointer = [e.clientX, e.clientY]; }, { passive: true });
  document.addEventListener('mouseleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', start);
  reduce.addEventListener('change', start);
  window.addEventListener('themechange', () => { drawStatic(); });

  layout();
  start();
})();
