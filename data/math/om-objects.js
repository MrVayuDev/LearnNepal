/* SEE OPT Math 55 Sets (V2) – real-object library (plain JSXGraph). Load after jsxgraphcore.js and jsx-global.js.
   Each function draws one object; (x, y) = where it stands on the ground (bottom middle), sizes in board units.
   Objects lie UNDER the maths (layer 2); points, lines and labels of the figure are drawn above them.
   The library grows as new figures need new objects.

   drawGround(board, x1, x2, y)            drawWater(board, x1, x2, y)
   drawHouse(board, x, y, w, h, {storeys, flat})   -> {top}
   drawTemple(board, x, y, w, h)           -> {top}     Nepali pagoda temple
   drawTree(board, x, y, h)                drawPerson(board, x, y, h, {flip}) -> {eye}
   drawPole(board, x, y, h, {flag})        drawLamp(board, x, y, h)
   drawSlide(board, x1, y1, x2, y2)        chute from (x1, y1) up to (x2, y2), ladder behind
   drawPond(board, cx, cy, r)              drawBench(board, x, y, s)      drawGate(board, x, y, s)
   drawTank(board, x, y, s) -> {out}       drawTap(board, x, y, s)        spout end at (x, y)
   drawScreen(board, x1, y1, x2, y2)       computer screen around a box
   drawWall(board, x1, x2, y, h)           drawFence(board, [[x,y], ...], step)
   drawSun(board, x, y, r)                 drawBox(board, x, y, w, h, d)
   drawClockTower(board, x, y, w, h)       drawLadder(board, x1, y1, x2, y2, n)
   drawBoat(board, x, y, w, h)             drawSign(board, x, y, h, s)      triangular road sign on a post
   drawAxes(board, {x: [x1, x2, step], y: [y1, y2, step], ys, names, grid})   axes for a graph with Y drawn at 1/ys   */
(function () {
  const C = { wall: '#FFF4C2', roof: '#E8705A', door: '#B07A4A', win: '#BDE6F5', wood: '#B98A5A', leaf: '#5DBB63', leafLine: '#2E7D32',
    trunk: '#8B5A2B', water: '#7EC8E3', waterLine: '#1D4ED8', grass: '#8FD18F', metal: '#A9A9A9', skin: '#F2C29B', shirt: '#3B6FD8',
    stone: '#D9D2C3', temple: '#F3D7A6', templeRoof: '#A0522D', gold: '#E5B80B', flag: '#DC2626', slide: '#F59E0B', brick: '#C8553D',
    mortar: '#F5E6DA', post: '#6B6B6B', glow: '#FFE27A', tank: '#3B82F6', box: '#E0B07A' };
  const OBJ = { fixed: true, highlight: false, layer: 2 };
  const line = (b, p, q, o) => b.create('segment', [p, q], Object.assign({}, OBJ, { strokeColor: '#000', strokeWidth: 1 }, o || {}));
  const pathc = (b, pts, o) => b.create('curve', [pts.map(p => p[0]), pts.map(p => p[1])], Object.assign({}, OBJ, { strokeColor: '#000', strokeWidth: 1 }, o || {}));
  const shape = (b, pts, fill, op, edge) => b.create('polygon', pts, Object.assign({}, OBJ, {
    fillColor: fill, fillOpacity: op === undefined ? 0.85 : op, highlightFillOpacity: op === undefined ? 0.85 : op, vertices: { visible: false },
    borders: { strokeColor: edge || '#000', strokeWidth: edge === 'none' ? 0 : 1, highlight: false, fixed: true, layer: 2 } }));
  const box = (b, x1, y1, x2, y2, fill, op, edge) => shape(b, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, op, edge);
  const disc = (b, x, y, r, fill, edge, op) => b.create('curve', [t => x + r * Math.cos(t), t => y + r * Math.sin(t), 0, 2 * Math.PI],
    Object.assign({}, OBJ, { fillColor: fill, fillOpacity: op === undefined ? 1 : op, strokeColor: edge || '#000', strokeWidth: 1 }));
  const oval = (b, x, y, a, c, fill) => b.create('curve', [t => x + a * Math.cos(t), t => y + c * Math.sin(t), 0, 2 * Math.PI],
    Object.assign({}, OBJ, { fillColor: fill, fillOpacity: 1, strokeColor: '#000', strokeWidth: 1 }));
  const arcc = (b, x, y, r, s, e, o) => b.create('curve', [t => x + r * Math.cos(t), t => y + r * Math.sin(t), s * Math.PI / 180, e * Math.PI / 180],
    Object.assign({}, OBJ, { strokeColor: '#000', strokeWidth: 1 }, o || {}));

  window.drawGround = function (b, x1, x2, y = 0, d = 0.25) { box(b, x1, y - d, x2, y, C.grass, 0.6, 'none'); line(b, [x1, y], [x2, y]); };
  window.drawWater = function (b, x1, x2, y = 0, d = 0.3) { box(b, x1, y - d, x2, y, C.water, 0.7, 'none'); line(b, [x1, y], [x2, y], { strokeColor: C.waterLine }); };

  window.drawHouse = function (b, x, y, w, h, o = {}) {
    const s = o.storeys || 1, x1 = x - w / 2, x2 = x + w / 2, rh = o.flat ? 0.08 * w : (o.roofH || 0.35 * w);
    box(b, x1, y, x2, y + h, C.wall);
    if (o.flat) box(b, x1 - 0.08 * w, y + h, x2 + 0.08 * w, y + h + rh, C.stone);
    else shape(b, [[x1 - 0.08 * w, y + h], [x2 + 0.08 * w, y + h], [x, y + h + rh]], C.roof);
    const dw = 0.18 * w, dh = Math.min(0.7 * h / s, 0.55 * h);
    box(b, x - dw / 2, y, x + dw / 2, y + dh, C.door);
    const ww = 0.16 * w, wh = 0.28 * h / s;
    for (let k = 0; k < s; k++) {
      const yy = y + (k + 0.5) * h / s - wh / 2 + (k === 0 ? 0.08 * h / s : 0);
      [x1 + 0.2 * w, x2 - 0.2 * w].forEach(cx => { box(b, cx - ww / 2, yy, cx + ww / 2, yy + wh, C.win); line(b, [cx, yy], [cx, yy + wh]); });
    }
    return { top: [x, y + h + rh] };
  };

  window.drawTemple = function (b, x, y, w, h) {
    const u = h / 10;
    box(b, x - 0.5 * w, y, x + 0.5 * w, y + 0.6 * u, C.stone); box(b, x - 0.42 * w, y + 0.6 * u, x + 0.42 * w, y + 1.2 * u, C.stone);
    box(b, x - 0.28 * w, y + 1.2 * u, x + 0.28 * w, y + 4 * u, C.temple); box(b, x - 0.08 * w, y + 1.2 * u, x + 0.08 * w, y + 2.8 * u, C.door);
    shape(b, [[x - 0.5 * w, y + 4 * u], [x + 0.5 * w, y + 4 * u], [x + 0.3 * w, y + 5.2 * u], [x - 0.3 * w, y + 5.2 * u]], C.templeRoof);
    box(b, x - 0.2 * w, y + 5.2 * u, x + 0.2 * w, y + 6.4 * u, C.temple);
    shape(b, [[x - 0.38 * w, y + 6.4 * u], [x + 0.38 * w, y + 6.4 * u], [x + 0.2 * w, y + 7.4 * u], [x - 0.2 * w, y + 7.4 * u]], C.templeRoof);
    box(b, x - 0.13 * w, y + 7.4 * u, x + 0.13 * w, y + 8.2 * u, C.temple);
    shape(b, [[x - 0.27 * w, y + 8.2 * u], [x + 0.27 * w, y + 8.2 * u], [x, y + 9.2 * u]], C.templeRoof);
    line(b, [x, y + 9.2 * u], [x, y + h - 0.3 * u], { strokeWidth: 2.5, strokeColor: C.gold });
    disc(b, x, y + h - 0.15 * u, 0.15 * u, C.gold);
    return { top: [x, y + h] };
  };

  window.drawTree = function (b, x, y, h) {
    shape(b, [[x - 0.06 * h, y], [x + 0.06 * h, y], [x + 0.035 * h, y + 0.45 * h], [x - 0.035 * h, y + 0.45 * h]], C.trunk);
    [[-0.17, 0.55, 0.2], [0.17, 0.55, 0.2], [0, 0.75, 0.25]].forEach(([dx, dy, r]) => disc(b, x + dx * h, y + dy * h, r * h, C.leaf, C.leafLine, 0.85));
    return { top: [x, y + h] };
  };

  window.drawPerson = function (b, x, y, h, o = {}) {
    const f = o.flip ? -1 : 1, u = h / 10;
    pathc(b, [[x - 0.9 * u, y], [x, y + 4.5 * u], [x + 0.9 * u, y]], { strokeWidth: 2 });
    line(b, [x, y + 4.5 * u], [x, y + 8 * u], { strokeWidth: 4, strokeColor: C.shirt });
    pathc(b, [[x - 1.3 * u * f, y + 5.2 * u], [x, y + 7.4 * u], [x + 1.4 * u * f, y + 6.2 * u]], { strokeWidth: 2 });
    disc(b, x, y + 8.9 * u, 0.9 * u, C.skin);
    return { eye: [x + 0.3 * u * f, y + 9 * u] };
  };

  window.drawPole = function (b, x, y, h, o = {}) {
    line(b, [x, y], [x, y + h], { strokeWidth: 4, strokeColor: C.post });
    if (o.flag) shape(b, [[x, y + h], [x + 0.35 * h, y + 0.9 * h], [x, y + 0.8 * h]], C.flag);
    else { line(b, [x - 0.12 * h, y + 0.93 * h], [x + 0.12 * h, y + 0.93 * h], { strokeWidth: 3, strokeColor: C.trunk });
      [-0.1, 0.1].forEach(dx => disc(b, x + dx * h, y + 0.96 * h, 0.02 * h, '#FFFFFF')); }
    return { top: [x, y + h] };
  };

  window.drawLamp = function (b, x, y, h) {
    line(b, [x, y], [x, y + h], { strokeWidth: 2.5, strokeColor: '#444' }); line(b, [x, y + h], [x + 0.25 * h, y + h], { strokeWidth: 2.5, strokeColor: '#444' });
    disc(b, x + 0.25 * h, y + 0.92 * h, 0.08 * h, C.glow);
  };

  window.drawSlide = function (b, x1, y1, x2, y2) {
    const t = 0.18, ld = 0.25 * (x2 - x1);
    shape(b, [[x1, y1], [x2, y2], [x2, y2 + t], [x1, y1 + t]], C.slide);
    line(b, [x2, y2 + t], [x2 + 0.3, y2 + t], { strokeWidth: 2.5 });
    line(b, [x2 + 0.3, y2 + t], [x2 + 0.3 + ld, y1], { strokeWidth: 2 }); line(b, [x2, y2], [x2 + 0.7 * ld, y1], { strokeWidth: 2 });
    for (let k = 1; k < 5; k++) { const s = k / 5; line(b, [x2 + 0.7 * ld * s, y2 * (1 - s) + y1 * s], [x2 + 0.3 + ld * s, (y2 + t) * (1 - s) + y1 * s]); }
  };

  window.drawPond = function (b, cx, cy, r) {
    disc(b, cx, cy, r, C.water, C.waterLine, 0.3);
    [0.45, 0.7].forEach(k => arcc(b, cx - 0.1 * r, cy + 0.05 * r, k * r, 200, 250, { strokeColor: '#FFFFFF', strokeWidth: 1.5 }));
  };
  /* park bench seen from above: centre (x, y), length 2s, turned through `deg` degrees (0 = along the X-axis) */
  window.drawBench = function (b, x, y, s = 0.6, deg = 0) {
    const a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], v = [-Math.sin(a), Math.cos(a)];
    const P = (p, q) => [x + p * u[0] + q * v[0], y + p * u[1] + q * v[1]], w = 0.28 * s;
    shape(b, [P(-s, -w), P(s, -w), P(s, w), P(-s, w)], C.wood);                    // seat
    [-w / 3, w / 3].forEach(q => line(b, P(-s, q), P(s, q), { strokeColor: '#7A5230' }));   // slats
    shape(b, [P(-s, w), P(s, w), P(s, w + 0.12 * s), P(-s, w + 0.12 * s)], '#7A5230');      // backrest
    [-0.8 * s, 0.8 * s].forEach(p => box(b, ...P(p - 0.06 * s, -w - 0.1 * s), ...P(p + 0.06 * s, -w), '#555555'));  // legs
  };
  window.drawGate = function (b, x, y, s = 0.5) {
    box(b, x - s, y - 0.15 * s, x - 0.7 * s, y + s, '#9C6B3F'); box(b, x + 0.7 * s, y - 0.15 * s, x + s, y + s, '#9C6B3F');
    line(b, [x - 0.7 * s, y + 0.75 * s], [x + 0.7 * s, y + 0.75 * s], { strokeWidth: 3, strokeColor: '#9C6B3F' });
  };
  window.drawTank = function (b, x, y, s = 1) {
    line(b, [x - 0.4 * s, y], [x - 0.3 * s, y + 0.6 * s], { strokeWidth: 2 }); line(b, [x + 0.4 * s, y], [x + 0.3 * s, y + 0.6 * s], { strokeWidth: 2 });
    box(b, x - 0.45 * s, y + 0.6 * s, x + 0.45 * s, y + 1.4 * s, C.tank, 0.55);
    oval(b, x, y + 1.4 * s, 0.45 * s, 0.1 * s, '#93C5FD');
    return { out: [x + 0.45 * s, y + 0.8 * s] };
  };
  window.drawTap = function (b, x, y, s = 0.5) {
    box(b, x - 0.9 * s, y, x - 0.1 * s, y + 0.35 * s, C.metal); box(b, x - 0.1 * s, y - 0.25 * s, x, y, C.metal);
    line(b, [x - 0.55 * s, y + 0.35 * s], [x - 0.55 * s, y + 0.6 * s], { strokeWidth: 3 }); line(b, [x - 0.75 * s, y + 0.6 * s], [x - 0.35 * s, y + 0.6 * s], { strokeWidth: 3 });
  };
  window.drawScreen = function (b, x1, y1, x2, y2) {
    box(b, x1 - 0.4, y1 - 0.4, x2 + 0.4, y2 + 0.4, '#333333', 0.95); box(b, x1, y1, x2, y2, '#FFFFFF', 1, '#333333');
    const m = (x1 + x2) / 2; shape(b, [[m - 0.8, y1 - 0.4], [m + 0.8, y1 - 0.4], [m + 1.3, y1 - 1.1], [m - 1.3, y1 - 1.1]], '#555555', 0.95);
  };
  window.drawWall = function (b, x1, x2, y, h) {
    box(b, x1, y, x2, y + h, C.brick, 0.75);
    const n = Math.max(2, Math.round(h / 0.3));
    for (let k = 1; k < n; k++) line(b, [x1, y + k * h / n], [x2, y + k * h / n], { strokeColor: C.mortar });
    for (let k = 0; k < n; k++) for (let xx = x1 + (k % 2 ? 0.3 : 0.6); xx < x2; xx += 0.6) line(b, [xx, y + k * h / n], [xx, y + (k + 1) * h / n], { strokeColor: C.mortar });
  };
  window.drawFence = function (b, pts, step = 0.6) {
    pathc(b, pts, { strokeWidth: 2, strokeColor: C.trunk });
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], q = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(q[0] - a[0], q[1] - a[1]) / step));
      for (let k = 0; k <= n; k++) disc(b, a[0] + (q[0] - a[0]) * k / n, a[1] + (q[1] - a[1]) * k / n, 0.07, C.trunk, C.trunk);
    }
  };
  window.drawSun = function (b, x, y, r) {
    disc(b, x, y, r, '#FFD43B', '#F59F00');
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line(b, [x + 1.3 * r * Math.cos(a), y + 1.3 * r * Math.sin(a)], [x + 1.7 * r * Math.cos(a), y + 1.7 * r * Math.sin(a)], { strokeColor: '#F59F00', strokeWidth: 1.5 }); }
  };
  window.drawBox = function (b, x, y, w, h, d) {
    const dx = 0.5 * d, dy = 0.35 * d;
    box(b, x, y, x + w, y + h, C.box);
    shape(b, [[x, y + h], [x + w, y + h], [x + w + dx, y + h + dy], [x + dx, y + h + dy]], '#F0CC9A');
    shape(b, [[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]], '#C99560');
    for (let k = 1; k < 4; k++) line(b, [x, y + k * h / 4], [x + w, y + k * h / 4], { strokeColor: C.door, strokeWidth: 0.6 });
  };
  // Clock tower (Ghantaghar style): stepped base, white shaft, clock face, small roof.
  window.drawClockTower = function (b, x, y, w, h) {
    const u = h / 10;
    box(b, x - 0.6 * w, y, x + 0.6 * w, y + 0.5 * u, C.stone);
    box(b, x - 0.5 * w, y + 0.5 * u, x + 0.5 * w, y + 8 * u, '#FFFFFF');
    box(b, x - 0.15 * w, y + 0.5 * u, x + 0.15 * w, y + 2 * u, C.door);
    for (let k = 3; k <= 5; k += 2) box(b, x - 0.12 * w, y + k * u, x + 0.12 * w, y + (k + 0.8) * u, C.win);
    disc(b, x, y + 7 * u, 0.32 * w, '#FFFFFF');
    line(b, [x, y + 7 * u], [x, y + 7 * u + 0.22 * w], { strokeWidth: 1.5 }); line(b, [x, y + 7 * u], [x + 0.16 * w, y + 7 * u], { strokeWidth: 1.5 });
    shape(b, [[x - 0.65 * w, y + 8 * u], [x + 0.65 * w, y + 8 * u], [x, y + h]], C.roof);
    return { top: [x, y + h] };
  };

  // Ladder from foot (x1, y1) to top (x2, y2): two rails and rungs.
  window.drawLadder = function (b, x1, y1, x2, y2, n = 8) {
    const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * 0.18, ny = (x2 - x1) / L * 0.18;
    line(b, [x1, y1], [x2, y2], { strokeWidth: 2.5, strokeColor: C.wood }); line(b, [x1 + nx, y1 + ny], [x2 + nx, y2 + ny], { strokeWidth: 2.5, strokeColor: C.wood });
    for (let k = 1; k < n; k++) { const t = k / n, px = x1 + t * (x2 - x1), py = y1 + t * (y2 - y1); line(b, [px, py], [px + nx, py + ny], { strokeWidth: 2, strokeColor: C.wood }); }
  };

  // Small boat with a cabin; (x, y) = middle of the water line, w = length, h = height of the top.
  window.drawBoat = function (b, x, y, w, h) {
    shape(b, [[x - 0.5 * w, y + 0.3 * h], [x + 0.5 * w, y + 0.3 * h], [x + 0.38 * w, y], [x - 0.38 * w, y]], C.brick);
    box(b, x - 0.25 * w, y + 0.3 * h, x + 0.25 * w, y + h, C.wall);
    box(b, x - 0.15 * w, y + 0.55 * h, x + 0.15 * w, y + 0.8 * h, C.win);
  };

  // Triangular warning road sign on a post; (x, y) = foot of the post, s = side of the sign.
  window.drawSign = function (b, x, y, h, s) {
    line(b, [x, y], [x, y + h], { strokeWidth: 3, strokeColor: C.post });
    const t = y + h, r = s * Math.sqrt(3) / 2;
    shape(b, [[x - s / 2, t], [x + s / 2, t], [x, t + r]], '#FFFFFF', 1, C.flag);
    b.create('polygon', [[x - s / 2, t], [x + s / 2, t], [x, t + r]], Object.assign({}, OBJ, { fillOpacity: 0, vertices: { visible: false },
      borders: { strokeColor: C.flag, strokeWidth: 4, fixed: true, highlight: false, layer: 2 } }));
  };
  // Axes for a graph whose Y values are drawn at 1/ys (e.g. Rs or large heights): arrows, ticks, HTML labels, optional grid.
  // drawAxes(board, {x: [x1, x2, step], y: [y1, y2, step], ys: 1, names: ['x', 'y'], grid: true})  (x, y in real units)
  window.drawAxes = function (b, o) {
    const [x1, x2, xs] = o.x, [y1, y2, yst] = o.y, k = o.ys || 1, nm = o.names || ['<i>X</i>', '<i>Y</i>'];
    const mt = (v) => String(v).replace('-', '−');
    if (o.grid) {
      for (let u = Math.ceil(x1 / xs) * xs; u <= x2; u += xs) if (u !== 0) line(b, [u, y1 / k], [u, y2 / k], { strokeColor: '#D2D2D2', strokeWidth: 0.6, layer: 1 });
      for (let v = Math.ceil(y1 / yst) * yst; v <= y2; v += yst) if (v !== 0) line(b, [x1, v / k], [x2, v / k], { strokeColor: '#D2D2D2', strokeWidth: 0.6, layer: 1 });
    }
    b.create('arrow', [[x1, 0], [x2, 0]], { strokeColor: '#000', strokeWidth: 1, fixed: true, highlight: false });
    b.create('arrow', [[0, y1 / k], [0, y2 / k]], { strokeColor: '#000', strokeWidth: 1, fixed: true, highlight: false });
    const ux = (x2 - x1) / 120, uy = (y2 - y1) / k / 120;
    for (let u = Math.ceil(x1 / xs) * xs; u < x2; u += xs) if (u !== 0) {
      line(b, [u, -uy * 1.5], [u, uy * 1.5], { layer: 9 });
      b.create('text', [u, -uy * 3, mt(u)], { anchorX: 'middle', anchorY: 'top', fontSize: 10 });
    }
    for (let v = Math.ceil(y1 / yst) * yst; v < y2; v += yst) if (v !== 0) {
      line(b, [-ux * 1.5, v / k], [ux * 1.5, v / k], { layer: 9 });
      b.create('text', [-ux * 3, v / k, mt(v)], { anchorX: 'right', fontSize: 10 });
    }
    b.create('text', [x2, uy * 4, nm[0]], { anchorX: 'right', anchorY: 'bottom' });
    b.create('text', [ux * 4, y2 / k, nm[1]], { anchorY: 'top' });
    b.create('text', [-ux * 2, -uy * 2, '<i>O</i>'], { anchorX: 'right', anchorY: 'top', fontSize: 12 });
  };
})();
