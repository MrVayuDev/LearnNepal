/* LearnNepal — Compulsory Math JSXGraph Upgraded Global Style & Helpers (39 Sets)
   Crisp axes with arrowheads, legible numbering, haloed labels, high-contrast vertices & angles,
   plus NE / ARC / PIE / JXC helpers compatible with all seemath39 diagrams. */
window.COL = {
  black:  '#0f172a',
  blue:   '#1d4ed8',
  red:    '#dc2626',
  orange: '#d97706',
  green:  '#059669',
  purple: '#7c3aed',
  gray:   '#475569',
  grid:   '#e2e8f0',
  page:   '#f8fafc',
  accent: '#2563eb'
};
window.JXC = window.COL;

(function () {
  if (!window.JXG) return;
  const O = JXG.Options;
  const K = window.COL.black;
  const LABEL_PILL = 'background:rgba(255,255,255,0.92);padding:1px 4px;border-radius:3px;white-space:nowrap;line-height:1.2;font-weight:600;box-shadow:0 0 0 1px rgba(255,255,255,0.5);';
  const TICK_PILL  = 'background:rgba(255,255,255,0.88);padding:0 2px;border-radius:2px;white-space:nowrap;line-height:1.1;font-weight:600;';

  Object.assign(O.board, {
    showNavigation: false,
    showCopyright: false,
    keepAspectRatio: true,
    axis: false,
    grid: false,
    showInfobox: false
  });
  O.board.zoom.enabled = false;
  O.board.pan.enabled = false;

  Object.assign(O.elements, { strokeWidth: 1.8, strokeColor: K, fixed: true, highlight: false, showInfobox: false });
  ['line', 'segment', 'circle', 'curve', 'arc', 'sector', 'angle', 'conic', 'ellipse', 'functiongraph', 'arrow'].forEach(function (k) {
    if (!O[k]) return;
    O[k].strokeWidth = (k === 'functiongraph' || k === 'curve' || k === 'circle') ? 2.1 : 1.85;
    O[k].strokeColor = (k === 'functiongraph') ? COL.blue : K;
    O[k].highlight = false;
    O[k].fixed = true;
  });
  O.circle.fillColor = 'none';
  ['arc', 'sector', 'circle', 'semicircle', 'circumcircle', 'minorarc', 'majorarc'].forEach(function (k) {
    if (!O[k]) return;
    ['center', 'radiusPoint', 'anglePoint', 'point', 'point2'].forEach(function (s) {
      O[k][s] = Object.assign(O[k][s] || {}, { visible: false, withLabel: false });
    });
  });

  const POINTS = ['point', 'glider', 'intersection', 'otherintersection', 'midpoint', 'mirrorpoint', 'reflection'];
  POINTS.forEach(function (k) {
    if (!O[k]) return;
    Object.assign(O[k], {
      size: 3.3,
      face: 'o',
      fillColor: COL.blue,
      strokeColor: '#ffffff',
      strokeWidth: 1.3,
      highlight: false,
      fixed: true,
      withLabel: true,
      label: { fontSize: 13.5, offset: [6, 8], strokeColor: K, cssStyle: LABEL_PILL, highlight: false }
    });
  });

  Object.assign(O.polygon, { fillColor: 'none', fillOpacity: 0, highlight: false, withLines: true });
  Object.assign(O.polygon.borders, { strokeWidth: 1.9, strokeColor: K, highlight: false, fixed: true });
  O.polygon.vertices = Object.assign(O.polygon.vertices || {}, { visible: false });

  Object.assign(O.text, {
    fontSize: 13.5,
    strokeColor: K,
    display: 'html',
    useMathJax: false,
    highlight: false,
    fixed: true,
    anchorX: 'left',
    anchorY: 'middle',
    cssStyle: LABEL_PILL,
    cssDefaultStyle: 'font-family:inherit'
  });
  if (O.label) O.label.cssDefaultStyle = 'font-family:inherit';

  if (O.angle) {
    Object.assign(O.angle, {
      fillColor: COL.red,
      fillOpacity: 0.14,
      strokeColor: COL.red,
      strokeWidth: 1.8,
      radius: 0.9,
      withLabel: false,
      label: { fontSize: 13, strokeColor: COL.red, cssStyle: LABEL_PILL }
    });
  }

  const nice = function (n) {
    return (typeof n === 'string' && /^[A-Za-z](_?\d+|'{1,2})?$/.test(n))
      ? '<i>' + n[0] + '</i>' + n.slice(1).replace(/^_?(\d+)$/, '<sub>$1</sub>').replace(/'/g, '′')
      : n;
  };
  const create = JXG.Board.prototype.create;
  JXG.Board.prototype.create = function (type, parents, attr) {
    if (attr && attr.name) attr = Object.assign({}, attr, { name: nice(attr.name) });
    else if (POINTS.indexOf(type) !== -1 && !(attr && 'name' in attr)) attr = Object.assign({}, attr, { name: '' });
    return create.call(this, type, parents, attr);
  };

  // Upgraded book-style graph paper with arrowed axes, bold X/Y/O, and haloed tick numbers
  const init = JXG.JSXGraph.initBoard;
  window._cmBoards = [];
  JXG.JSXGraph.initBoard = function (id, attr) {
    attr = attr || {};
    let bb = attr.boundingbox;
    if (attr.axis && bb) bb = [bb[0], bb[1] + 0.4, bb[2] + 0.35, bb[3]];
    const b = init.call(this, id, Object.assign({}, attr, { axis: false, grid: false, boundingbox: bb }));
    b._bb0 = bb;
    window._cmBoards.push(b);
    if (attr.axis || attr.grid) {
      const x1 = attr.boundingbox[0], y2 = attr.boundingbox[1], x2 = attr.boundingbox[2], y1 = attr.boundingbox[3];
      const st = attr.step || 1;
      const gx1 = Math.ceil(x1 + 0.25), gx2 = Math.floor(x2 - 0.6), gy1 = Math.ceil(y1 + 0.25), gy2 = Math.floor(y2 - 0.6);
      const L = function (p, q, o) { return b.create('segment', [p, q], o || {}); };
      const T = function (x, y, t, ax, ay, o) { return b.create('text', [x, y, t], Object.assign({ anchorX: ax, anchorY: ay }, o || {})); };
      if (attr.grid) {
        for (let x = gx1; x <= gx2; x++) L([x, gy1], [x, gy2], { strokeColor: COL.grid, strokeWidth: 0.85, layer: 1 });
        for (let y = gy1; y <= gy2; y++) L([gx1, y], [gx2, y], { strokeColor: COL.grid, strokeWidth: 0.85, layer: 1 });
      }
      if (attr.axis) {
        const ex = gx2 + 0.45, ey = gy2 + 0.45;
        const fmt = function (v) { return String(v).replace('-', '−'); };
        L([Math.min(0, gx1), 0], [ex, 0], { strokeColor: '#1e293b', strokeWidth: 1.5, lastArrow: { type: 2, size: 6 } });
        L([0, Math.min(0, gy1)], [0, ey], { strokeColor: '#1e293b', strokeWidth: 1.5, lastArrow: { type: 2, size: 6 } });
        T(function () { return ex + 5 / b.unitX; }, 0, attr.xname || '<b><i>X</i></b>', 'left', 'middle', { fontSize: 14.5, cssStyle: TICK_PILL });
        T(0, function () { return ey + 5 / b.unitY; }, attr.yname || '<b><i>Y</i></b>', 'middle', 'bottom', { fontSize: 14.5, cssStyle: TICK_PILL });
        if (attr.origin !== false) {
          T(function () { return -5 / b.unitX; }, function () { return -5 / b.unitY; }, '<i>O</i>', 'right', 'top', { fontSize: 12.5, cssStyle: TICK_PILL });
        }
        if (attr.ticks !== false) {
          for (let x = Math.ceil(gx1 / st) * st; x <= gx2; x += st) {
            if (x) T(x, function () { return -6 / b.unitY; }, fmt(x), 'middle', 'top', { fontSize: 11.5, strokeColor: '#334155', cssStyle: TICK_PILL });
          }
          for (let y = Math.ceil(gy1 / st) * st; y <= gy2; y += st) {
            if (y) T(function () { return -6 / b.unitX; }, y, fmt(y), 'right', 'middle', { fontSize: 11.5, strokeColor: '#334155', cssStyle: TICK_PILL });
          }
        }
      }
    }
    return b;
  };
})();

window.NE = function (en, np) {
  return '<span class="ln-ne-lbl">' + np + '</span><span class="ln-en-lbl">' + en + '</span>';
};

window.ARC = function (board, c, r, s, e, attr) {
  const a = s * Math.PI / 180, b = e * Math.PI / 180;
  return board.create('curve', [
    function (t) { return c[0] + r * Math.cos(t); },
    function (t) { return c[1] + r * Math.sin(t); },
    a, b
  ], Object.assign({ strokeColor: COL.red, strokeWidth: 1.8 }, attr || {}));
};

window.PIE = function (board, values, labels, r, at) {
  const tot = values.reduce(function (x, y) { return x + y; }, 0);
  const palette = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];
  let a = 0;
  values.forEach(function (v, i) {
    const b = a + v / tot * 2 * Math.PI, m = (a + b) / 2, deg = Math.round(v / tot * 360);
    const pts = [[0, 0]];
    for (let k = 0; k <= 40; k++) {
      const t = a + (b - a) * k / 40;
      pts.push([r * Math.cos(t), r * Math.sin(t)]);
    }
    board.create('polygon', pts, {
      fillColor: palette[i % palette.length],
      fillOpacity: 0.22,
      borders: { strokeColor: '#1e293b', strokeWidth: 1.6 }
    });
    const d = (at && at[i]) || 0.63 * r;
    board.create('text', [d * Math.cos(m), d * Math.sin(m), (labels[i] || '') + '<br><b>' + deg + '°</b>'], {
      anchorX: 'middle',
      cssStyle: 'text-align:center;white-space:nowrap;line-height:1.2;background:rgba(255,255,255,0.88);padding:1px 4px;border-radius:3px;font-weight:600;'
    });
    a = b;
  });
};
