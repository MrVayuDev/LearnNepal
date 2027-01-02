/* LearnNepal — Upgraded Technical JSXGraph Global Style (Sets 6–55)
   Crisp axes with arrowheads, legible numbering, haloed labels, high-contrast vertices & angles */
if (window.JXG) {
  JXG.Options.board.showNavigation  = false;
  JXG.Options.board.showCopyright   = false;
  JXG.Options.board.keepAspectRatio = true;
  JXG.Options.board.zoom.enabled    = false;
  JXG.Options.board.pan.enabled     = false;
  JXG.Options.board.showInfobox     = false;
  JXG.Options.board.axis            = false;
  JXG.Options.board.grid            = false;
  JXG.Options.board.defaultAxes.x.name      = '<b><i>X</i></b>';
  JXG.Options.board.defaultAxes.x.withLabel = true;
  JXG.Options.board.defaultAxes.x.label     = {
    position: 'rt', offset: [-10, 14], fontSize: 15, strokeColor: '#0f172a',
    cssStyle: 'background:rgba(255,255,255,0.92);padding:0 3px;border-radius:3px;font-weight:700;white-space:nowrap;'
  };
  JXG.Options.board.defaultAxes.y.name      = '<b><i>Y</i></b>';
  JXG.Options.board.defaultAxes.y.withLabel = true;
  JXG.Options.board.defaultAxes.y.label     = {
    position: 'rt', offset: [12, -4], fontSize: 15, strokeColor: '#0f172a',
    cssStyle: 'background:rgba(255,255,255,0.92);padding:0 3px;border-radius:3px;font-weight:700;white-space:nowrap;'
  };

  window.COL = {
    black:  '#0f172a',
    blue:   '#1d4ed8',
    red:    '#dc2626',
    orange: '#d97706',
    green:  '#059669',
    purple: '#7c3aed',
    gray:   '#475569',
    grid:   '#e2e8f0',
    page:   '#f8fafc'
  };

  var LABEL_PILL = 'background:rgba(255,255,255,0.9);padding:1px 4px;border-radius:3px;white-space:nowrap;line-height:1.2;font-weight:600;box-shadow:0 0 0 1px rgba(255,255,255,0.5);';
  var TICK_PILL  = 'background:rgba(255,255,255,0.85);padding:0 2px;border-radius:2px;white-space:nowrap;line-height:1.1;font-weight:600;';

  JXG.Options.elements.strokeWidth = 1.8;
  JXG.Options.elements.strokeColor = COL.black;
  JXG.Options.elements.fixed       = true;
  JXG.Options.elements.highlight   = false;
  JXG.Options.elements.showInfobox = false;

  ['line', 'segment', 'circle', 'curve', 'arc', 'functiongraph'].forEach(function (k) {
    if (!JXG.Options[k]) return;
    JXG.Options[k].strokeWidth = (k === 'functiongraph' || k === 'curve' || k === 'circle') ? 2.2 : 1.9;
    JXG.Options[k].strokeColor = (k === 'functiongraph') ? COL.blue : COL.black;
    JXG.Options[k].highlight   = false;
  });
  if (JXG.Options.arrow) {
    JXG.Options.arrow.strokeWidth = 2;
    JXG.Options.arrow.strokeColor = COL.black;
    JXG.Options.arrow.highlight   = false;
  }
  JXG.Options.circle.fillColor = 'none';

  // Crisp, prominent points with subtle white halo
  JXG.Options.point.size        = 3.4;
  JXG.Options.point.face        = 'o';
  JXG.Options.point.fillColor   = COL.blue;
  JXG.Options.point.strokeColor = '#ffffff';
  JXG.Options.point.strokeWidth = 1.4;
  JXG.Options.point.withLabel   = true;
  JXG.Options.point.highlight   = false;

  // Clear, haloed labels & math text symbols
  JXG.Options.label.fontSize    = 13.5;
  JXG.Options.label.strokeColor = COL.black;
  JXG.Options.label.cssStyle    = LABEL_PILL;
  JXG.Options.label.highlight   = false;

  JXG.Options.text.fontSize    = 13.5;
  JXG.Options.text.strokeColor = COL.black;
  JXG.Options.text.display     = 'html';
  JXG.Options.text.cssStyle    = LABEL_PILL;
  JXG.Options.text.highlight   = false;
  JXG.Options.text.useMathJax  = false;
  JXG.Options.text.anchorX     = 'left';
  JXG.Options.text.anchorY     = 'middle';

  // Clean polygon shading & crisp borders
  JXG.Options.polygon.fillColor            = COL.blue;
  JXG.Options.polygon.fillOpacity          = 0.16;
  JXG.Options.polygon.highlightFillOpacity = 0.16;
  JXG.Options.polygon.vertices             = { visible: false };
  JXG.Options.polygon.borders              = { strokeWidth: 1.9, strokeColor: COL.black, highlight: false, fixed: true };

  // Prominent angle arcs with soft fill & clear labels
  JXG.Options.angle.fillColor   = COL.red;
  JXG.Options.angle.fillOpacity = 0.14;
  JXG.Options.angle.strokeColor = COL.red;
  JXG.Options.angle.strokeWidth = 1.8;
  JXG.Options.angle.radius      = 0.95;
  JXG.Options.angle.withLabel   = false;
  JXG.Options.angle.label       = { fontSize: 13, strokeColor: COL.red, cssStyle: LABEL_PILL };

  // Crisp drafting grid & numbered axes with arrowheads
  JXG.Options.grid.strokeColor   = COL.grid;
  JXG.Options.grid.strokeOpacity = 1;
  JXG.Options.grid.strokeWidth   = 0.85;
  JXG.Options.axis.strokeColor   = '#1e293b';
  JXG.Options.axis.strokeWidth   = 1.5;
  JXG.Options.axis.highlight     = false;
  JXG.Options.axis.lastArrow     = { type: 2, size: 6 };
  JXG.Options.axis.firstArrow    = false;

  Object.assign(JXG.Options.axis.ticks, {
    strokeColor: '#334155',
    strokeWidth: 1.2,
    minorTicks: 0,
    majorHeight: 7,
    insertTicks: false,
    ticksDistance: 1,
    drawLabels: true,
    drawZero: false
  });
  JXG.Options.axis.ticks.label = Object.assign({}, JXG.Options.axis.ticks.label, {
    fontSize: 11.5,
    strokeColor: '#334155',
    cssStyle: TICK_PILL,
    display: 'html',
    offset: [0, -12],
    anchorX: 'middle'
  });
  if (JXG.Options.ticks) {
    JXG.Options.ticks.label = Object.assign({}, JXG.Options.ticks.label, {
      display: 'html',
      fontSize: 11.5,
      strokeColor: '#334155',
      cssStyle: TICK_PILL
    });
  }
}
