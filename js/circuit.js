// Animated PCB background: a routed board behind the whole page.
// Component footprints (QFP and SOIC chips, headers, passives) with silkscreen
// designators; traces fan out from their pins and signal pulses travel along them.
// A small line-follower robot drives the traces; click the board to send it somewhere.
// The board is as tall as the page and scrolls with it; it is drawn in cached tiles.
(function () {
  const canvas = document.getElementById('circuit');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const GRID = 24;
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const DIR_INDEX = { '1,0': 0, '0,1': 2, '-1,0': 4, '0,-1': 6 };

  let w = 0, h = 0, H = 0, dpr = 1, cols = 0, rows = 0, scrollY = 0, lastScroll = 0;
  let vis = [], visParts = [], pointerC = null;
  const TILE = 512, tiles = new Map();
  let traces = [], parts = [], pulses = [];
  let colors = {};
  let raf = 0, last = 0, pointer = null, lastSpawn = 0;
  let used = new Set();
  const key = (x, y) => x + ',' + y;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = arr => arr[randInt(0, arr.length - 1)];

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    const v = n => s.getPropertyValue(n).trim();
    colors = { trace: v('--trace'), hot: v('--trace-hot'), pad: v('--trace-pad'), body: v('--trace-body'), label: v('--trace-label'), probe: v('--probe'), glow: v('--probe-glow'), pulse: v('--trace-hot'), signal: v('--signal'), bg: v('--bg') };
  }

  // ---------- footprints ----------
  const counters = { U: 0, J: 0, R: 0, C: 0, Y: 0 };
  function makePart(type) {
    let pw, ph, ref;
    if (type === 'qfp') { pw = ph = randInt(4, 6); ref = 'U' + (++counters.U); }
    else if (type === 'soic') { pw = randInt(3, 5); ph = 2; ref = 'U' + (++counters.U); }
    else if (type === 'header') { pw = 1; ph = randInt(4, 8); ref = 'J' + (++counters.J); }
    else if (type === 'xtal') { pw = 2; ph = 1; ref = 'Y' + (++counters.Y); }
    else { pw = 2; ph = 1; ref = (Math.random() < 0.5 ? 'R' : 'C') + randInt(1, 48); }
    const x0 = randInt(1, Math.max(1, cols - pw - 2)), y0 = randInt(1, Math.max(1, rows - ph - 2));
    for (let x = x0 - 2; x < x0 + pw + 2; x++) for (let y = y0 - 2; y < y0 + ph + 2; y++) if (used.has(key(x, y))) return null;
    for (let x = x0 - 1; x < x0 + pw + 1; x++) for (let y = y0 - 1; y < y0 + ph + 1; y++) used.add(key(x, y));
    const pins = [];
    if (type === 'qfp') {
      for (let i = 0; i < pw; i++) { pins.push({ x: x0 + i, y: y0 - 1, d: [0, -1] }); pins.push({ x: x0 + i, y: y0 + ph, d: [0, 1] }); }
      for (let j = 0; j < ph; j++) { pins.push({ x: x0 - 1, y: y0 + j, d: [-1, 0] }); pins.push({ x: x0 + pw, y: y0 + j, d: [1, 0] }); }
    } else if (type === 'soic') {
      for (let i = 0; i < pw; i++) { pins.push({ x: x0 + i, y: y0 - 1, d: [0, -1] }); pins.push({ x: x0 + i, y: y0 + ph, d: [0, 1] }); }
    } else if (type === 'header') {
      for (let j = 0; j < ph; j++) pins.push({ x: x0 + (Math.random() < 0.5 ? -1 : 1), y: y0 + j, d: [Math.random() < 0.5 ? -1 : 1, 0], round: true, onBody: true, bx: x0, by: y0 + j });
    } else {
      pins.push({ x: x0 - 1, y: y0, d: [-1, 0] }); pins.push({ x: x0 + pw, y: y0, d: [1, 0] });
    }
    return { type, x0, y0, pw, ph, ref, pins };
  }

  // ---------- routing ----------
  function route(x, y, dir, minCells) {
    if (used.has(key(x, y))) return null;
    const pts = [[x, y]], cells = [key(x, y)];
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
    if (pts.length < 2 || cells.length < minCells) return null;
    cells.forEach(c => used.add(c));
    const poly = pts.map(([px, py]) => [px * GRID + GRID / 2, py * GRID + GRID / 2]);
    const segLen = [];
    let length = 0;
    for (let i = 1; i < poly.length; i++) {
      const l = Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
      segLen.push(l); length += l;
    }
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
    return { poly, segLen, length, glow: 0, heat: 0, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  }

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    H = Math.max(document.documentElement.scrollHeight, h);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    cols = Math.ceil(w / GRID); rows = Math.ceil(H / GRID);
    used = new Set(); traces = []; parts = []; pulses = [];
    Object.keys(counters).forEach(k => { counters[k] = 0; });

    const area = w * H;
    const nParts = Math.max(4, Math.round(area / 110000));
    const kinds = ['qfp', 'qfp', 'soic', 'soic', 'header', 'passive', 'passive', 'passive', 'xtal'];
    for (let tries = 0; parts.length < nParts && tries < nParts * 30; tries++) {
      const p = makePart(pick(kinds));
      if (p) { p.box = [p.x0 * GRID - GRID, p.y0 * GRID - GRID, (p.x0 + p.pw + 1) * GRID, (p.y0 + p.ph + 1) * GRID]; p.heat = 0; parts.push(p); }
    }
    // fan traces out of the pins
    for (const p of parts) {
      for (const pin of p.pins) {
        const chance = p.type === 'qfp' ? 0.55 : p.type === 'soic' ? 0.7 : 0.9;
        if (Math.random() > chance) continue;
        used.delete(key(pin.x, pin.y));
        const t = route(pin.x, pin.y, DIR_INDEX[pin.d.join(',')], 3);
        if (t) { t.fromPart = true; t.part = p; traces.push(t); }
        else used.add(key(pin.x, pin.y));
      }
    }
    // free traces between parts
    const target = traces.length + Math.round(area / 16000);
    for (let tries = 0; traces.length < target && tries < target * 10; tries++) {
      const t = route(randInt(0, cols), randInt(0, rows), randInt(0, 3) * 2, 4);
      if (t) traces.push(t);
    }
    scrollY = lastScroll = window.scrollY;
    updateVisible();
    botReset();
    drawStatic();
  }

  function updateVisible() {
    const top = scrollY - 60, bottom = scrollY + h + 60;
    vis = traces.filter(t => t.box[3] > top && t.box[1] < bottom);
    visParts = parts.filter(p => p.box[3] > top && p.box[1] < bottom);
  }

  function drawStatic() {
    readColors();
    tiles.clear();
    paint(0);
  }

  // one band of the board, TILE px tall, rendered once and reused while it stays near the viewport
  const traceListRef = () => traces, partsRef = () => parts;
  function tile(i) {
    const traceList = traceListRef(), partList = partsRef();
    if (tiles.has(i)) { const c = tiles.get(i); tiles.delete(i); tiles.set(i, c); return c; }
    const c = document.createElement('canvas');
    c.width = Math.round(w * dpr); c.height = Math.round(TILE * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr); g.translate(0, -i * TILE);
    g.lineJoin = 'round'; g.lineCap = 'round';
    const y0 = i * TILE - 40, y1 = (i + 1) * TILE + 40;
    const inBand = b => b[3] > y0 && b[1] < y1;
    const traces = traceList.filter(t => inBand(t.box)), parts = partList.filter(p => inBand(p.box));

    g.lineWidth = 1.25; g.strokeStyle = colors.trace;
    for (const t of traces) {
      g.beginPath(); g.moveTo(t.poly[0][0], t.poly[0][1]);
      for (let i = 1; i < t.poly.length; i++) g.lineTo(t.poly[i][0], t.poly[i][1]);
      g.stroke();
    }
    g.fillStyle = colors.pad;
    for (const t of traces) {
      const [ex, ey] = t.poly[t.poly.length - 1];
      g.beginPath(); g.arc(ex, ey, 3.5, 0, Math.PI * 2); g.fill(); // via
      if (!t.fromPart) { const [sx, sy] = t.poly[0]; g.fillRect(sx - 3, sy - 3, 6, 6); }
    }

    g.font = '500 10px "Geist Mono", ui-monospace, monospace';
    for (const p of parts) {
      const x = p.x0 * GRID, y = p.y0 * GRID, pw = p.pw * GRID, ph = p.ph * GRID;
      g.strokeStyle = colors.body; g.lineWidth = 1.25;
      if (p.type === 'header') {
        g.strokeRect(x + 2.5, y + 2.5, pw - 5, ph - 5);
        g.fillStyle = colors.pad;
        for (let j = 0; j < p.ph; j++) {
          g.beginPath(); g.arc(x + GRID / 2, y + j * GRID + GRID / 2, j === 0 ? 4.5 : 4, 0, Math.PI * 2);
          j === 0 ? g.fillRect(x + GRID / 2 - 4.5, y + GRID / 2 - 4.5, 9, 9) : g.fill();
        }
      } else if (p.type === 'passive' || p.type === 'xtal') {
        g.fillStyle = colors.pad;
        g.fillRect(x - 4, y + 5, 12, GRID - 10);
        g.fillRect(x + pw - 8, y + 5, 12, GRID - 10);
        g.strokeRect(x + 10.5, y + 7.5, pw - 21, GRID - 15);
      } else {
        g.strokeRect(x + 4.5, y + 4.5, pw - 9, ph - 9);
        g.beginPath(); g.arc(x + 12, y + 12, 2.5, 0, Math.PI * 2); g.fillStyle = colors.body; g.fill(); // pin 1
        g.fillStyle = colors.pad;
        for (const pin of p.pins) {
          const cx = pin.x * GRID + GRID / 2, cy = pin.y * GRID + GRID / 2;
          const horiz = pin.d[1] === 0;
          // pad sits between body edge and trace start
          const px = cx - pin.d[0] * 6, py = cy - pin.d[1] * 6;
          horiz ? g.fillRect(px - 7, py - 2.5, 14, 5) : g.fillRect(px - 2.5, py - 7, 5, 14);
        }
      }
      g.fillStyle = colors.label;
      const lx = p.type === 'header' ? x + pw + 6 : x + 2, ly = p.type === 'header' ? y + 10 : y - 10;
      g.fillText(p.ref, lx, ly);
    }
    tiles.set(i, c);
    if (tiles.size > Math.ceil(h / TILE) + 2) tiles.delete(tiles.keys().next().value);
    return c;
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

  function spawn(trace, bright) {
    let t = trace;
    if (!t) {
      // most signals leave a chip
      if (!vis.length) return;
      const fromParts = vis.filter(x => x.fromPart);
      t = (fromParts.length && Math.random() < 0.7) ? pick(fromParts) : pick(vis);
    }
    if (!t) return;
    pulses.push({ t, d: 0, speed: bright ? rand(220, 320) : rand(90, 200), tail: rand(36, 72), signal: bright ? Math.random() < 0.35 : Math.random() < 0.2 });
  }

  function nearestTrace(x, y) {
    let best = null, bestD = 160;
    for (const t of vis) {
      const d = Math.hypot(t.poly[0][0] - x, t.poly[0][1] - y);
      if (d < bestD) { bestD = d; best = t; }
    }
    return best;
  }

  // ---------- probe: the cursor as a CAD crosshair that energises nearby copper ----------
  const R = 170;
  let probe = null; // smoothed, grid-snapped position
  const boxDist = (b, x, y) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]));

  function drawProbe(dt) {
    const k = 1 - Math.pow(0.0001, dt || 0.016);
    for (const t of vis) {
      const target = pointer ? Math.max(0, 1 - boxDist(t.box, pointer[0], pointer[1]) / R) : 0;
      t.heat += (target - t.heat) * k;
      if (t.heat < 0.02) continue;
      ctx.globalAlpha = t.heat * 0.75;
      ctx.strokeStyle = colors.hot; ctx.lineWidth = 1.25 + t.heat * 0.5;
      ctx.beginPath(); ctx.moveTo(t.poly[0][0], t.poly[0][1]);
      for (let i = 1; i < t.poly.length; i++) ctx.lineTo(t.poly[i][0], t.poly[i][1]);
      ctx.stroke();
    }
    for (const p of visParts) {
      const inside = pointer && pointer[0] > p.box[0] && pointer[0] < p.box[2] && pointer[1] > p.box[1] && pointer[1] < p.box[3];
      p.heat += ((inside ? 1 : 0) - p.heat) * k;
      if (p.heat < 0.02) continue;
      const x = p.x0 * GRID, y = p.y0 * GRID;
      ctx.globalAlpha = p.heat;
      ctx.strokeStyle = colors.hot; ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 4.5, y + 4.5, p.pw * GRID - 9, p.ph * GRID - 9);
      ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
      ctx.fillStyle = colors.hot;
      const lx = p.type === 'header' ? x + p.pw * GRID + 6 : x + 2, ly = p.type === 'header' ? y + 10 : y - 10;
      ctx.fillText(p.ref, lx, ly);
    }
    ctx.globalAlpha = 1;
    if (!pointer) { probe = null; return; }
    const sx = Math.round(pointer[0] / GRID) * GRID, sy = Math.round(pointer[1] / GRID) * GRID;
    if (!probe) probe = [sx, sy];
    else probe[1] += scrollY - lastScroll; // ride along with the page
    const kk = 1 - Math.pow(0.000001, dt || 0.016);
    probe[0] += (sx - probe[0]) * kk; probe[1] += (sy - probe[1]) * kk;
    const [px, py] = probe;
    ctx.save();
    ctx.strokeStyle = colors.hot; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px - 14, py); ctx.lineTo(px - 4, py); ctx.moveTo(px + 4, py); ctx.lineTo(px + 14, py);
    ctx.moveTo(px, py - 14); ctx.lineTo(px, py - 4); ctx.moveTo(px, py + 4); ctx.lineTo(px, py + 14);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, 1.75, 0, Math.PI * 2); ctx.fillStyle = colors.hot; ctx.fill();
    ctx.restore();
    ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
    ctx.fillStyle = colors.probe;
    const mm = v => (v / GRID * 1.27).toFixed(2); // 24px grid = 50 mil pitch
    ctx.fillText(`x ${mm(sx)}  y ${mm(sy)} mm`, px + 16, py + 20);
  }

  function burst(x, y) {
    let best = null, bd = 260;
    for (const p of parts) { const d = boxDist(p.box, x, y); if (d < bd) { bd = d; best = p; } }
    const list = best ? traces.filter(t => t.part === best) : traces.filter(t => boxDist(t.box, x, y) < 140);
    list.forEach((t, i) => setTimeout(() => spawn(t, true), i * 18));
    if (best) best.heat = 1;
  }


  // ---------- line-follower robot: drives the traces, hunts for the next one at each via ----------
  let bot = null;
  const BOT_SPEED = 54, BOT_TURN = 5;
  function polyLen(poly) { let l = 0; for (let i = 1; i < poly.length; i++) l += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); return l; }
  function mkPath(poly, trace) { return { poly, segLen: poly.slice(1).map((q, i) => Math.hypot(q[0] - poly[i][0], q[1] - poly[i][1])), length: polyLen(poly), trace }; }
  function botReset() {
    if (!traces.length) { bot = null; return; }
    const src = vis.length ? vis : traces;
    const pool = src.filter(t => t.length > GRID * 6 && t.poly[0][0] > 40 && t.poly[0][0] < w - 40 && t.poly[0][1] > scrollY + 80 && t.poly[0][1] < scrollY + h - 80);
    const t = pick(pool.length ? pool : src);
    const [x, y] = t.poly[0];
    bot = { x, y, a: 0, path: mkPath(t.poly, t), d: 0, onLine: true, blink: 0, target: null, away: 0 };
    const [nx, ny] = pointAt(bot.path, 4); bot.a = Math.atan2(ny - y, nx - x);
  }
  // at the end of a trace: turn onto a trace that touches this point (a junction),
  // heading toward the click or cursor if there is one; with no junction, U-turn
  function botNext() {
    // with no cursor or click, drift back toward the middle of the screen when near its edges
    const mid = [w / 2, scrollY + h / 2];
    const goal = bot.target || pointer || (Math.abs(bot.y - mid[1]) > h * 0.3 ? mid : null);
    if (bot.target && Math.hypot(bot.target[0] - bot.x, bot.target[1] - bot.y) < GRID * 3) bot.target = null;
    const opts = [];
    const add = (poly, t) => {
      const path = mkPath(poly, t);
      if (path.length < GRID * 2) return;
      const [fx, fy] = poly[poly.length - 1];
      const off = fx < 12 || fy < 12 || fx > w - 12 || fy > H - 12 ? 300 : 0;
      const score = (goal ? Math.hypot(fx - goal[0], fy - goal[1]) : -path.length * 0.5 + Math.random() * 120) + off;
      opts.push({ path, score });
    };
    for (const t of traces) {
      if (t === bot.path.trace) continue;
      if (Math.max(t.box[0] - bot.x, 0, bot.x - t.box[2], t.box[1] - bot.y, bot.y - t.box[3]) > GRID * 1.6) continue;
      for (let i = 0; i < t.poly.length - 1; i++) {
        const a = t.poly[i], b = t.poly[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        const k = Math.max(0, Math.min(1, ((bot.x - a[0]) * dx + (bot.y - a[1]) * dy) / (dx * dx + dy * dy)));
        const p = [a[0] + dx * k, a[1] + dy * k];
        if (Math.hypot(p[0] - bot.x, p[1] - bot.y) > GRID * 1.6) continue;
        add([p, ...t.poly.slice(i + 1)], t);
        add([p, ...t.poly.slice(0, i + 1).reverse()], t);
      }
    }
    let next;
    if (opts.length) next = opts.sort((x, y) => x.score - y.score)[0].path;
    else next = mkPath(bot.path.poly.slice().reverse(), bot.path.trace); // dead end: turn around
    const [sx, sy] = next.poly[0];
    if (Math.hypot(sx - bot.x, sy - bot.y) > 1) {
      // a short hop across the junction pad, then onto the new line
      bot.path = mkPath([[bot.x, bot.y], [sx, sy]], null);
      bot.path.then = next; bot.onLine = false;
    } else { bot.path = next; bot.onLine = true; }
    bot.d = 0;
  }
  function botStep(dt) {
    if (!bot) return;
    // scrolled out of sight for a moment: put it back on a trace on screen
    bot.away = bot.y < scrollY - 40 || bot.y > scrollY + h + 40 ? bot.away + dt : 0;
    if (bot.away > 0.8) { botReset(); return; }
    bot.d += BOT_SPEED * (bot.onLine ? 1 : 0.7) * dt;
    if (bot.d >= bot.path.length) {
      const [ex, ey] = bot.path.poly[bot.path.poly.length - 1];
      bot.x = ex; bot.y = ey;
      if (bot.path.then) { bot.path = bot.path.then; bot.d = 0; bot.onLine = true; }
      else botNext();
      return;
    }
    const [x, y] = pointAt(bot.path, bot.d);
    const [ax, ay] = pointAt(bot.path, Math.min(bot.path.length, bot.d + 10));
    if (ax !== x || ay !== y) {
      let da = Math.atan2(ay - y, ax - x) - bot.a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      bot.a += da * Math.min(1, BOT_TURN * dt);
    }
    bot.x = x; bot.y = y;
    bot.blink += dt;
  }
  function drawBot() {
    if (!bot) return;
    const near = pointer && Math.hypot(pointer[0] - bot.x, pointer[1] - bot.y) < 140;
    // the stretch of trace it has already followed stays lit for a moment
    if (bot.onLine && bot.path.trace) {
      ctx.globalAlpha = 0.55; ctx.strokeStyle = colors.hot; ctx.lineWidth = 1.75;
      ctx.beginPath(); ctx.moveTo(bot.path.poly[0][0], bot.path.poly[0][1]);
      let d = bot.d;
      for (let i = 0; i < bot.path.segLen.length && d > 0; i++) {
        const k = Math.min(1, d / bot.path.segLen[i]), a = bot.path.poly[i], b = bot.path.poly[i + 1];
        ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); d -= bot.path.segLen[i];
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(bot.x, bot.y); ctx.rotate(bot.a); ctx.scale(1.4, 1.4);
    // wheels
    ctx.fillStyle = colors.body; ctx.strokeStyle = colors.label; ctx.lineWidth = 1;
    for (const sy of [-11, 7]) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-9, sy, 12, 4, 1.5) : ctx.rect(-9, sy, 12, 4); ctx.fill(); ctx.stroke(); }
    // chassis: a small PCB
    ctx.fillStyle = colors.bg; ctx.strokeStyle = colors.hot; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-12, -8, 24, 16, 4) : ctx.rect(-12, -8, 24, 16); ctx.fill(); ctx.stroke();
    // MCU on the chassis
    ctx.strokeStyle = colors.label; ctx.lineWidth = 1; ctx.strokeRect(-7.5, -3.5, 7, 7);
    // IR sensor bar at the nose: lit while it is on the line
    ctx.fillStyle = colors.hot; ctx.fillRect(10, -7, 3, 14);
    for (const sy of [-4.5, 0, 4.5]) {
      ctx.beginPath(); ctx.arc(15.5, sy, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = bot.onLine && (sy === 0 || Math.sin(bot.blink * 9 + sy) > 0.2) ? colors.signal : colors.label;
      ctx.fill();
    }
    // status LED: green on the line, amber while hunting, quick blink when the cursor is close
    const on = near ? Math.sin(bot.blink * 18) > 0 : Math.sin(bot.blink * 4) > -0.6;
    ctx.beginPath(); ctx.arc(5, 0, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = on ? (bot.onLine ? colors.signal : colors.hot) : colors.label;
    ctx.fill();
    ctx.restore();
    ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
    ctx.fillStyle = colors.label;
    ctx.fillText('BOT1', bot.x + 24, bot.y - 18);
  }

  function paint(dt) {
    scrollY = window.scrollY;
    if (scrollY !== lastScroll || !vis.length) updateVisible();
    pointer = pointerC ? [pointerC[0], pointerC[1] + scrollY] : null;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (traces.length) {
      for (let i = Math.floor(scrollY / TILE); i * TILE < scrollY + h; i++) {
        ctx.drawImage(tile(i), 0, Math.round((i * TILE - scrollY) * dpr));
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, -scrollY * dpr);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    drawProbe(dt);
    botStep(dt); drawBot();
    for (const p of pulses) {
      p.d += p.speed * dt;
      const color = p.signal ? colors.signal : colors.pulse;
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const d0 = p.d - (p.tail * i) / steps, d1 = p.d - (p.tail * (i + 1)) / steps;
        if (d0 < 0 || d1 > p.t.length) continue;
        const a = pointAt(p.t, Math.max(0, d1)), b = pointAt(p.t, Math.min(p.t.length, d0));
        ctx.globalAlpha = 0.9 * (1 - i / steps);
        ctx.strokeStyle = color; ctx.lineWidth = 1.75;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      if (p.d <= p.t.length) {
        const [hx, hy] = pointAt(p.t, p.d);
        ctx.globalAlpha = 1; ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(hx, hy, 2, 0, Math.PI * 2); ctx.fill();
      } else if (!p.arrived) {
        p.arrived = true; p.t.glow = 1; p.t.glowColor = color;
      }
    }
    pulses = pulses.filter(p => p.d - p.tail < p.t.length);
    for (const t of vis) {
      if (t.glow > 0.01) {
        const [ex, ey] = t.poly[t.poly.length - 1];
        ctx.globalAlpha = t.glow; ctx.fillStyle = t.glowColor || colors.pulse;
        ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, Math.PI * 2); ctx.fill();
        t.glow *= Math.pow(0.04, dt);
      }
    }
    ctx.globalAlpha = 1;
    lastScroll = scrollY;
  }

  function frame(now) {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    const rate = Math.max(3, vis.length / 30);
    if (Math.random() < rate * dt) spawn();
    if (pointer && now - lastSpawn > 160) {
      const t = nearestTrace(pointer[0], pointer[1]);
      if (t) { spawn(t); lastSpawn = now; }
    }
    paint(dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    cancelAnimationFrame(raf);
    last = 0;
    raf = 0;
    if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }

  let resizeTimer, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - lastW) < 2 && Math.abs(window.innerHeight - h) < 120) return;
    lastW = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); start(); }, 150);
  });
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    pointerC = [e.clientX, e.clientY];
    if (reduce.matches) paint(0.2);
  }, { passive: true });
  window.addEventListener('pointerdown', e => {
    // clicks on links, buttons and text fields belong to the page, not the board
    if (e.target.closest('a, button, input, textarea, select, dialog, [role="menu"]')) return;
    if (!reduce.matches) { const y = e.clientY + window.scrollY; burst(e.clientX, y); if (bot) bot.target = [e.clientX, y]; }
  });
  document.addEventListener('mouseleave', () => { pointerC = null; });
  document.addEventListener('visibilitychange', start);
  reduce.addEventListener('change', start);
  window.addEventListener('themechange', drawStatic);
  // a still board (reduced motion, hidden tab) still has to follow the page
  window.addEventListener('scroll', () => { if (!raf || reduce.matches) paint(0); }, { passive: true });
  // the page grows as images and fonts arrive: re-route the board to its new height
  let growTimer;
  new ResizeObserver(() => {
    if (Math.abs(document.documentElement.scrollHeight - H) < 160) return;
    clearTimeout(growTimer);
    growTimer = setTimeout(() => { layout(); start(); }, 300);
  }).observe(document.body);
  if (document.fonts) document.fonts.ready.then(drawStatic);

  layout();
  start();
})();
