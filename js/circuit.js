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
  let occ = null, OW = 0, OH = 0; // routing grid: 1 = copper or component keep-out
  const idx = (x, y) => (y + 2) * OW + (x + 2);
  const inGrid = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const isOcc = (x, y) => !inGrid(x, y) || occ[idx(x, y)] === 1;
  const setOcc = (x, y) => { if (inGrid(x, y)) occ[idx(x, y)] = 1; };

  function makePart(type, x0, y0, opt = {}) {
    let pw, ph, ref;
    if (type === 'qfp') { pw = ph = opt.size || randInt(4, 6); ref = 'U' + (++counters.U); }
    else if (type === 'soic') { pw = randInt(3, 5); ph = 2; ref = 'U' + (++counters.U); }
    else if (type === 'header') { pw = 1; ph = randInt(4, 7); ref = 'J' + (++counters.J); }
    else if (type === 'xtal') { pw = 2; ph = 1; ref = 'Y' + (++counters.Y); }
    else { pw = 2; ph = 1; const k = opt.cap || Math.random() < 0.5 ? 'C' : 'R'; ref = k + (++counters[k]); }
    if (opt.vertical && (type === 'passive' || type === 'xtal')) { pw = 1; ph = 2; }
    if (x0 < 1 || y0 < 1 || x0 + pw > cols - 1 || y0 + ph > rows - 1) return null;
    const m = type === 'passive' ? 1 : 2;
    for (let x = x0 - m; x < x0 + pw + m; x++) for (let y = y0 - m; y < y0 + ph + m; y++) if (isOcc(x, y) && inGrid(x, y)) return null;
    for (let x = x0; x < x0 + pw; x++) for (let y = y0; y < y0 + ph; y++) setOcc(x, y);
    const pins = [];
    const pin = (x, y, d, px, py) => pins.push({ x, y, d, px: px ?? x * GRID + GRID / 2 - d[0] * 6, py: py ?? y * GRID + GRID / 2 - d[1] * 6, net: false });
    if (type === 'qfp') {
      for (let i = 0; i < pw; i++) { pin(x0 + i, y0 - 1, [0, -1]); pin(x0 + i, y0 + ph, [0, 1]); }
      for (let j = 0; j < ph; j++) { pin(x0 - 1, y0 + j, [-1, 0]); pin(x0 + pw, y0 + j, [1, 0]); }
    } else if (type === 'soic') {
      for (let i = 0; i < pw; i++) { pin(x0 + i, y0 - 1, [0, -1]); pin(x0 + i, y0 + ph, [0, 1]); }
    } else if (type === 'header') {
      const s = opt.side || 1;
      for (let j = 0; j < ph; j++) pin(x0 + s, y0 + j, [s, 0], x0 * GRID + GRID / 2, (y0 + j) * GRID + GRID / 2);
    } else if (pw === 1) {
      pin(x0, y0 - 1, [0, -1], x0 * GRID + GRID / 2, y0 * GRID + 2); pin(x0, y0 + 2, [0, 1], x0 * GRID + GRID / 2, (y0 + 2) * GRID - 2);
    } else {
      pin(x0 - 1, y0, [-1, 0], x0 * GRID + 2, y0 * GRID + GRID / 2); pin(x0 + pw, y0, [1, 0], (x0 + pw) * GRID - 2, y0 * GRID + GRID / 2);
    }
    pins.forEach(p => setOcc(p.x, p.y));
    const part = { type, x0, y0, pw, ph, ref, pins, heat: 0 };
    part.box = [x0 * GRID - GRID, y0 * GRID - GRID - 12, (x0 + pw + 1) * GRID, (y0 + ph + 1) * GRID];
    parts.push(part);
    return part;
  }

  // ---------- routing: A* on the grid, straight runs and 45 degree turns, no crossings ----------
  let stamp = 0, seen = null, gcost = null, from = null;
  function astar(a, b, limit) {
    const S = OW * OH * 8;
    if (!seen || seen.length !== S) { seen = new Uint32Array(S); gcost = new Float32Array(S); from = new Int32Array(S); }
    stamp++;
    const [minX, minY, maxX, maxY] = limit;
    const startDir = DIRS.findIndex(d => d[0] === a.d[0] && d[1] === a.d[1]);
    const goalIn = [-b.d[0], -b.d[1]];
    const heap = [];
    const push = (f, s) => { heap.push([f, s]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const hfn = (x, y) => { const dx = Math.abs(x - b.x), dy = Math.abs(y - b.y); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
    const s0 = idx(a.x, a.y) * 8 + startDir;
    seen[s0] = stamp; gcost[s0] = 0; from[s0] = -1;
    push(hfn(a.x, a.y), s0);
    let n = 0;
    while (heap.length && n++ < 5000) {
      const [, s] = pop();
      const cell = (s / 8) | 0, dir = s % 8;
      const cx = (cell % OW) - 2, cy = ((cell / OW) | 0) - 2;
      if (cx === b.x && cy === b.y) {
        const path = [];
        for (let k = s; k !== -1; k = from[k]) { const c = (k / 8) | 0; path.push([(c % OW) - 2, ((c / OW) | 0) - 2]); }
        return path.reverse();
      }
      for (let nd = 0; nd < 8; nd++) {
        const turn = Math.min((nd - dir + 8) % 8, (dir - nd + 8) % 8);
        if (turn > 2) continue; // no turns sharper than 90 degrees
        const [dx, dy] = DIRS[nd], nx = cx + dx, ny = cy + dy;
        if (nx < minX || ny < minY || nx > maxX || ny > maxY) continue;
        const goal = nx === b.x && ny === b.y;
        if (goal) { if (dx * goalIn[0] + dy * goalIn[1] <= 0) continue; }
        else if (isOcc(nx, ny)) continue;
        if (dx && dy && isOcc(cx + dx, cy) && isOcc(cx, cy + dy)) continue; // would cut across a diagonal trace
        const g = gcost[s] + (dx && dy ? 1.414 : 1) + (turn === 1 ? 0.6 : turn === 2 ? 3 : 0);
        const ns = idx(nx, ny) * 8 + nd;
        if (seen[ns] === stamp && gcost[ns] <= g) continue;
        seen[ns] = stamp; gcost[ns] = g; from[ns] = s;
        push(g + hfn(nx, ny), ns);
      }
    }
    return null;
  }

  // grid cells -> a polyline with only its corners, 90 degree corners chamfered to two 45s
  function toTrace(cells, startPin, endPin, via) {
    let pts = cells.map(([x, y]) => [x * GRID + GRID / 2, y * GRID + GRID / 2]);
    const corners = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const d1 = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], d2 = [Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])];
      if (d1[0] === d2[0] && d1[1] === d2[1]) continue;
      if (d1[0] * d2[0] + d1[1] * d2[1] === 0 && !(d1[0] && d1[1])) {
        const k = GRID * 0.45;
        corners.push([b[0] - d1[0] * k, b[1] - d1[1] * k], [b[0] + d2[0] * k, b[1] + d2[1] * k]);
      } else corners.push(b);
    }
    corners.push(pts[pts.length - 1]);
    if (startPin) corners.unshift([startPin.px, startPin.py]);
    if (endPin) corners.push([endPin.px, endPin.py]);
    pts = corners;
    const segLen = [];
    let length = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segLen.push(l); length += l; }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { poly: pts, segLen, length, glow: 0, heat: 0, via, fromPart: true, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  }

  function connect(pa, a, pb, b, margin = 6) {
    if (a.net || b.net) return false;
    const limit = [Math.max(0, Math.min(a.x, b.x) - margin), Math.max(0, Math.min(a.y, b.y) - margin), Math.min(cols - 1, Math.max(a.x, b.x) + margin), Math.min(rows - 1, Math.max(a.y, b.y) + margin)];
    const path = astar(a, b, limit);
    if (!path) return false;
    path.forEach(([x, y]) => setOcc(x, y));
    const t = toTrace(path, a, b, false);
    t.part = pa; t.part2 = pb;
    traces.push(t);
    a.net = b.net = true;
    return true;
  }

  // a pin that leaves the layer: short run out of the pad, maybe one 45, then a via
  function stub(part, p) {
    if (p.net) return;
    const cells = [[p.x, p.y]];
    let [x, y] = [p.x, p.y], [dx, dy] = p.d;
    const run = randInt(1, 3);
    for (let i = 0; i < run; i++) { if (isOcc(x + dx, y + dy)) break; x += dx; y += dy; cells.push([x, y]); }
    if (Math.random() < 0.5 && cells.length > 1) {
      const turn = Math.random() < 0.5 ? 1 : 7, nd = DIRS[(DIRS.findIndex(d => d[0] === dx && d[1] === dy) + turn) % 8];
      for (let i = 0; i < randInt(1, 2); i++) { if (isOcc(x + nd[0], y + nd[1])) break; x += nd[0]; y += nd[1]; cells.push([x, y]); }
    }
    if (cells.length < 2) return;
    cells.forEach(([cx, cy]) => setOcc(cx, cy));
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) setOcc(x + ox, y + oy); // via annulus keep-out
    const t = toTrace(cells, p, null, true);
    t.part = part;
    traces.push(t);
    p.net = true;
  }

  const facing = (part, side) => part.pins.filter(p => p.d[0] === side[0] && p.d[1] === side[1] && !p.net);
  const along = side => side[0] ? (p => p.y) : (p => p.x);
  function bus(pa, pb, maxN = 6) {
    // pins of pa on the side facing pb, matched in order to pins of pb facing back
    const ca = [(pa.x0 + pa.pw / 2), (pa.y0 + pa.ph / 2)], cb = [(pb.x0 + pb.pw / 2), (pb.y0 + pb.ph / 2)];
    const dx = cb[0] - ca[0], dy = cb[1] - ca[1];
    const sa = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1];
    const sbOpts = pb.type === 'soic' ? [[0, dy > 0 ? -1 : 1]] : [[-sa[0], -sa[1]]];
    let A = facing(pa, sa).sort((p, q) => along(sa)(p) - along(sa)(q));
    let B = facing(pb, sbOpts[0]).sort((p, q) => along(sbOpts[0])(p) - along(sbOpts[0])(q));
    if (!A.length || !B.length) return;
    // keep the bus from crossing itself: order both rows the same way across the gap
    const flip = (sa[0] && sbOpts[0][1]) ? (dy > 0) !== (dx > 0) : false;
    if (flip) B.reverse();
    const n = Math.min(A.length, B.length, maxN);
    const offA = Math.floor((A.length - n) / 2), offB = Math.floor((B.length - n) / 2);
    for (let i = 0; i < n; i++) connect(pa, A[offA + i], pb, B[offB + i], 8);
  }
  function nearestFree(part, x, y) {
    let best = null, bd = Infinity;
    for (const p of part.pins) { if (p.net) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  }

  // a small circuit: MCU, decoupling caps, crystal, a second chip and a connector
  function cluster(cx, cy) {
    let mcu = null;
    for (let t = 0; t < 6 && !mcu; t++) mcu = makePart('qfp', cx + randInt(-2, 2), cy + randInt(-2, 2));
    if (!mcu) return null;
    const side = () => pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const near = (type, dmin, dmax, opt) => {
      for (let t = 0; t < 14; t++) {
        const [sx, sy] = side(), d = randInt(dmin, dmax);
        const x = sx ? (sx > 0 ? mcu.x0 + mcu.pw + d : mcu.x0 - d - 2) : mcu.x0 + randInt(-1, mcu.pw);
        const y = sy ? (sy > 0 ? mcu.y0 + mcu.ph + d : mcu.y0 - d - 2) : mcu.y0 + randInt(-1, mcu.ph);
        const p = makePart(type, x, y, { ...opt, vertical: sx !== 0 && Math.random() < 0.5 });
        if (p) return p;
      }
      return null;
    };
    const chips = [];
    for (let k = randInt(1, 2); k > 0; k--) { const c = near('soic', 4, 7); if (c) chips.push(c); }
    const xtal = near('xtal', 2, 3);
    const caps = [];
    for (let k = randInt(2, 4); k > 0; k--) { const c = near('passive', 2, 3, { cap: true }); if (c) caps.push(c); }
    const res = [];
    for (let k = randInt(1, 3); k > 0; k--) { const r = near('passive', 3, 6); if (r) res.push(r); }
    let header = null;
    if (w > 700 && Math.random() < 0.8) {
      const left = (mcu.x0 + mcu.pw / 2) < cols / 2;
      const hx = left ? Math.max(1, mcu.x0 - randInt(7, 11)) : Math.min(cols - 2, mcu.x0 + mcu.pw + randInt(6, 10));
      for (let t = 0; t < 6 && !header; t++) header = makePart('header', hx, mcu.y0 + randInt(-2, 1), { side: left ? 1 : -1 });
    }
    // nets
    chips.forEach(c => bus(mcu, c));
    if (header) { const n0 = traces.length; bus(mcu, header); if (traces[n0]) traces[n0].power = true; }
    if (xtal) xtal.pins.forEach(p => { const m = nearestFree(mcu, p.x, p.y); if (m) connect(xtal, p, mcu, m, 4); });
    caps.forEach(c => {
      const [p, q] = c.pins.slice().sort((p1, p2) => Math.hypot(p1.x - mcu.x0, p1.y - mcu.y0) - Math.hypot(p2.x - mcu.x0, p2.y - mcu.y0));
      const m = nearestFree(mcu, p.x, p.y); if (m) connect(c, p, mcu, m, 4);
      stub(c, q);
    });
    res.forEach(r => {
      const target = chips.length && Math.random() < 0.5 ? pick(chips) : mcu;
      const m = nearestFree(target, r.pins[0].x, r.pins[0].y);
      if (m) connect(r, r.pins[0], target, m, 5);
      stub(r, r.pins[1]);
    });
    mcu.pins.forEach(p => { if (Math.random() < 0.8) stub(mcu, p); });
    chips.forEach(c => c.pins.forEach(p => { if (Math.random() < 0.7) stub(c, p); }));
    return { mcu, chips, header };
  }

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    H = Math.max(document.documentElement.scrollHeight, h);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    cols = Math.ceil(w / GRID); rows = Math.ceil(H / GRID);
    OW = cols + 4; OH = rows + 4; occ = new Uint8Array(OW * OH);
    traces = []; parts = []; pulses = [];
    Object.keys(counters).forEach(k => { counters[k] = 0; });

    // circuits on a jittered grid, so the board is evenly populated down the whole page
    const stepX = Math.max(13, Math.round(cols / Math.max(1, Math.round(w / 420)))), stepY = 15;
    const groups = [];
    for (let gy = 4; gy < rows - 6; gy += stepY) {
      for (let gx = Math.round(stepX / 2); gx < cols - 4; gx += stepX) {
        const c = cluster(gx + randInt(-3, 3) - 2, gy + randInt(-3, 3));
        if (c) groups.push(c);
      }
    }
    // a few long buses tie neighbouring circuits together
    groups.forEach((g, i) => {
      const next = groups.find((o, j) => j > i && o.mcu.y0 > g.mcu.y0 + 6 && Math.abs(o.mcu.x0 - g.mcu.x0) < cols / 2);
      if (!next) return;
      const from = g.chips.length ? pick(g.chips) : g.mcu;
      const A = facing(from, [0, 1]).slice(0, randInt(2, 3)), B = facing(next.mcu, [0, -1]).slice(0, A.length);
      A.forEach((p, k) => { if (B[k]) connect(from, p, next.mcu, B[k], 10); });
    });
    // leftover pins on connectors go off-board through vias
    parts.forEach(p => p.pins.forEach(q => { if (!q.net && p.type === 'header' && Math.random() < 0.7) stub(p, q); }));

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

    g.strokeStyle = colors.trace;
    for (const t of traces) {
      g.lineWidth = t.power ? 3 : 1.25;
      g.beginPath(); g.moveTo(t.poly[0][0], t.poly[0][1]);
      for (let i = 1; i < t.poly.length; i++) g.lineTo(t.poly[i][0], t.poly[i][1]);
      g.stroke();
    }
    g.fillStyle = colors.pad;
    for (const t of traces) {
      const [ex, ey] = t.poly[t.poly.length - 1];
      if (!t.via) continue;
      g.beginPath(); g.arc(ex, ey, 4, 0, Math.PI * 2); g.fill(); // via
      g.beginPath(); g.arc(ex, ey, 1.5, 0, Math.PI * 2); g.fillStyle = colors.bg; g.fill(); g.fillStyle = colors.pad; // drill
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
      } else if (p.pw === 1) { // vertical passive
        g.fillStyle = colors.pad;
        g.fillRect(x + 5, y - 4, GRID - 10, 12);
        g.fillRect(x + 5, y + ph - 8, GRID - 10, 12);
        g.strokeRect(x + 7.5, y + 10.5, GRID - 15, ph - 21);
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
      p.pw === 1 ? g.fillText(p.ref, x + GRID + 4, y + ph / 2 + 3) : g.fillText(p.ref, x + 2, y - 8);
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
      ctx.fillText(p.ref, x + 2, y - 8);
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
    const list = best ? traces.filter(t => t.part === best || t.part2 === best) : traces.filter(t => boxDist(t.box, x, y) < 140);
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
