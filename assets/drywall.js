/* NumMeter — Drywall Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('drywall-form');
  var f = {
    l: document.getElementById('d-l'),
    w: document.getElementById('d-w'),
    h: document.getElementById('d-h'),
    doors: document.getElementById('d-doors'),
    windows: document.getElementById('d-windows'),
    board: document.getElementById('d-board'),
    layers: document.getElementById('d-layers'),
    waste: document.getElementById('d-waste'),
    ceiling: document.getElementById('d-ceiling')
  };
  var unitEls = document.querySelectorAll('[data-u]');

  /* Panel sizes follow regional standards: 4x8/4x10/4x12 ft or 1200x2400/2700/3000 mm. */
  var BOARDS = {
    imperial: [
      { label: '4 \u00d7 8 ft (32 sq ft)', areaSqft: 32, areaM2: 32 * K.sqftToM2 },
      { label: '4 \u00d7 10 ft (40 sq ft)', areaSqft: 40, areaM2: 40 * K.sqftToM2 },
      { label: '4 \u00d7 12 ft (48 sq ft)', areaSqft: 48, areaM2: 48 * K.sqftToM2 }
    ],
    metric: [
      { label: '1200 \u00d7 2400 mm (2.88 m\u00b2)', areaSqft: 2.88 * K.sqmToSqft, areaM2: 2.88 },
      { label: '1200 \u00d7 2700 mm (3.24 m\u00b2)', areaSqft: 3.24 * K.sqmToSqft, areaM2: 3.24 },
      { label: '1200 \u00d7 3000 mm (3.6 m\u00b2)', areaSqft: 3.6 * K.sqmToSqft, areaM2: 3.6 }
    ]
  };

  var state = { l: 12, w: 12, h: 8, doors: 1, windows: 1, ceiling: true, board: 0, layers: 1, waste: 10 };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.l = clamp(state.l);
    state.w = clamp(state.w);
    state.h = clamp(state.h);
    state.doors = Math.max(0, Math.round(state.doors));
    state.windows = Math.max(0, Math.round(state.windows));
    state.board = Math.min(2, Math.max(0, Math.round(state.board)));
    state.layers = Math.round(state.layers) === 2 ? 2 : 1;
    state.waste = Math.max(0, state.waste);
    state.ceiling = !!state.ceiling;
  }

  function currentBoards() {
    return BOARDS[NM.isMetric() ? 'metric' : 'imperial'];
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'door') { return m ? '\u00d7 1.95 m\u00b2' : '\u00d7 21 sq ft'; }
    if (kind === 'window') { return m ? '\u00d7 1.39 m\u00b2' : '\u00d7 15 sq ft'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    f.doors.value = String(state.doors);
    f.windows.value = String(state.windows);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.ceiling.checked = state.ceiling;
    f.layers.value = String(state.layers);
    var boards = currentBoards();
    for (var i = 0; i < boards.length && i < f.board.options.length; i++) {
      f.board.options[i].textContent = boards[i].label;
    }
    f.board.value = String(state.board);
    for (var j = 0; j < unitEls.length; j++) {
      unitEls[j].textContent = unitText(unitEls[j].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.h = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.doors = Math.max(0, Math.round(NM.num(f.doors.value)));
    state.windows = Math.max(0, Math.round(NM.num(f.windows.value)));
    state.waste = clamp(NM.num(f.waste.value));
    state.ceiling = f.ceiling.checked;
    state.layers = NM.num(f.layers.value) === 2 ? 2 : 1;
    state.board = Math.min(2, Math.max(0, Math.round(NM.num(f.board.value))));
  }

  function calculate() {
    var m = NM.isMetric();
    var l = state.l;
    var w = state.w;
    var h = state.h;
    var openings = state.doors * 21 + state.windows * 15;
    var wall = Math.max(0, 2 * (l + w) * h - openings);
    var ceilArea = state.ceiling ? l * w : 0;
    var total = wall + ceilArea; /* sq ft of finished surface */
    var layers = state.layers;
    var waste = state.waste;
    var board = currentBoards()[state.board];
    var installed = total * layers; /* sq ft of board hung */
    var gross = installed * (1 + waste / 100);
    var sheets = board.areaSqft > 0 ? Math.ceil(gross / board.areaSqft - 1e-9) : 0;

    /* USG published coverage: 10 gal compound and 370 ft tape per 1,000 sq ft of board. */
    var mudGal = (installed * 10) / 1000;
    var mudL = mudGal * K.galToL;
    var pails = mudGal > 0 ? Math.ceil(mudGal / 4.5 - 1e-9) : 0;
    var tapeFt = (installed * 370) / 1000;
    var tapeM = tapeFt * K.ftToM;
    var tapeRolls = 0;
    if (tapeFt > 0) {
      tapeRolls = m ? Math.ceil(tapeM / 150 - 1e-9) : Math.ceil(tapeFt / 500 - 1e-9);
    }
    /* USG fastener table: 2.7 lb screws per 1,000 sq ft ~= 0.65 screws per sq ft. */
    var screws = Math.ceil(installed * 0.65 - 1e-9);
    var boxes1 = Math.ceil(screws / 250);
    var boxes5 = Math.ceil(screws / 1200);

    var totalM2 = total * K.sqftToM2;
    var wallM2 = wall * K.sqftToM2;
    var ceilM2 = ceilArea * K.sqftToM2;

    document.getElementById('r-primary').textContent = String(sheets);
    document.getElementById('r-primary-unit').textContent = 'sheets';
    document.getElementById('r-sub').textContent = board.label + ' \u00b7 ' + layers + (layers === 1 ? ' layer' : ' layers') +
      ' \u00b7 ' + NM.fmt(waste, 1) + '% waste \u00b7 ' + (m ? NM.fmt(totalM2, 1) + ' m\u00b2' : NM.fmt(total, 1) + ' sq ft');

    document.getElementById('r-area').textContent = m ? NM.fmt(totalM2, 1) + ' m\u00b2' : NM.fmt(total, 1) + ' sq ft';
    document.getElementById('r-wall').textContent = m ? NM.fmt(wallM2, 1) + ' m\u00b2' : NM.fmt(wall, 1) + ' sq ft';
    document.getElementById('r-ceil').textContent = state.ceiling
      ? (m ? NM.fmt(ceilM2, 1) + ' m\u00b2' : NM.fmt(ceilArea, 1) + ' sq ft')
      : 'Not included';
    document.getElementById('r-board').textContent = board.label;
    document.getElementById('r-sheets').textContent = String(sheets);
    document.getElementById('r-mud').textContent = m
      ? NM.fmt(mudL, 1) + ' L (' + NM.fmt(mudGal, 2) + ' gal) \u00b7 ' + pails + ' pails'
      : NM.fmt(mudGal, 2) + ' gal (' + NM.fmt(mudL, 1) + ' L) \u00b7 ' + pails + ' pails';
    document.getElementById('r-tape').textContent = m
      ? NM.fmt(tapeM, 1) + ' m \u00b7 ' + tapeRolls + ' \u00d7 150 m roll' + (tapeRolls === 1 ? '' : 's')
      : NM.fmt(tapeFt, 0) + ' ft \u00b7 ' + tapeRolls + ' \u00d7 500-ft roll' + (tapeRolls === 1 ? '' : 's');
    document.getElementById('r-screws').textContent = '\u2248 ' + NM.fmt(screws, 0) + ' \u00b7 ' +
      boxes1 + ' \u00d7 1-lb / ' + boxes5 + ' \u00d7 5-lb boxes';

    var line1;
    var line2;
    var line3;
    if (!m) {
      line1 = 'Walls: 2 \u00d7 (' + NM.fmt(l, 2) + ' + ' + NM.fmt(w, 2) + ') \u00d7 ' + NM.fmt(h, 2) + ' \u2212 ' + NM.fmt(openings, 1) +
        ' = ' + NM.fmt(wall, 1) + ' sq ft' +
        (state.ceiling ? ' \u00b7 Ceiling: ' + NM.fmt(l, 2) + ' \u00d7 ' + NM.fmt(w, 2) + ' = ' + NM.fmt(ceilArea, 1) + ' sq ft' : '') +
        ' \u00b7 Total: ' + NM.fmt(total, 1) + ' sq ft';
      line2 = 'Sheets: ' + NM.fmt(total, 1) + ' \u00d7 ' + layers + (layers === 1 ? ' layer' : ' layers') + ' \u00d7 ' +
        NM.fmt(1 + waste / 100, 2) + ' waste = ' + NM.fmt(gross, 1) + ' sq ft \u00f7 ' + NM.fmt(board.areaSqft, 1) +
        ' sq ft per sheet = ' + NM.fmt(gross / board.areaSqft, 2) + ' \u2192 ' + sheets + ' sheets';
      line3 = 'Compound: ' + NM.fmt(installed, 1) + ' sq ft \u00d7 10 gal/1,000 sq ft = ' + NM.fmt(mudGal, 2) + ' gal (' +
        NM.fmt(mudL, 1) + ' L) \u00b7 Tape: ' + NM.fmt(installed, 1) + ' \u00d7 370/1,000 = ' + NM.fmt(tapeFt, 0) +
        ' ft \u2192 ' + tapeRolls + ' roll' + (tapeRolls === 1 ? '' : 's');
    } else {
      line1 = 'Walls: 2 \u00d7 (' + NM.fmt(l * K.ftToM, 2) + ' + ' + NM.fmt(w * K.ftToM, 2) + ') \u00d7 ' + NM.fmt(h * K.ftToM, 2) +
        ' \u2212 ' + NM.fmt(openings * K.sqftToM2, 2) + ' = ' + NM.fmt(wallM2, 1) + ' m\u00b2' +
        (state.ceiling ? ' \u00b7 Ceiling: ' + NM.fmt(l * K.ftToM, 2) + ' \u00d7 ' + NM.fmt(w * K.ftToM, 2) + ' = ' + NM.fmt(ceilM2, 1) + ' m\u00b2' : '') +
        ' \u00b7 Total: ' + NM.fmt(totalM2, 1) + ' m\u00b2';
      line2 = 'Sheets: ' + NM.fmt(totalM2, 1) + ' m\u00b2 \u00d7 ' + layers + (layers === 1 ? ' layer' : ' layers') + ' \u00d7 ' +
        NM.fmt(1 + waste / 100, 2) + ' waste = ' + NM.fmt(totalM2 * layers * (1 + waste / 100), 1) + ' m\u00b2 \u00f7 ' +
        NM.fmt(board.areaM2, 2) + ' m\u00b2 per sheet = ' + NM.fmt(gross / board.areaSqft, 2) + ' \u2192 ' + sheets + ' sheets';
      line3 = 'Compound: ' + NM.fmt(mudL, 1) + ' L from ' + NM.fmt(totalM2, 1) + ' m\u00b2 (' + NM.fmt(installed, 0) +
        ' sq ft) \u00d7 10 gal/1,000 sq ft \u00b7 Tape: ' + NM.fmt(tapeM, 1) + ' m \u2192 ' + tapeRolls + ' roll' + (tapeRolls === 1 ? '' : 's');
    }
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
    document.getElementById('f-line-3').textContent = line3;
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('h', NM.inputValue(m ? state.h * K.ftToM : state.h, 2));
    p.set('doors', String(state.doors));
    p.set('windows', String(state.windows));
    p.set('ceil', state.ceiling ? '1' : '0');
    p.set('board', String(state.board));
    p.set('layers', String(state.layers));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = ['l', 'w', 'h', 'doors', 'windows', 'ceil', 'board', 'layers', 'waste'].some(function (k) {
    return qp.has(k);
  });
  if (hasQuery) {
    if (qp.has('l')) { state.l = m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l')); }
    if (qp.has('w')) { state.w = m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w')); }
    if (qp.has('h')) { state.h = m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h')); }
    if (qp.has('doors')) { state.doors = NM.num(qp.get('doors')); }
    if (qp.has('windows')) { state.windows = NM.num(qp.get('windows')); }
    if (qp.has('ceil')) { state.ceiling = qp.get('ceil') === '1' || qp.get('ceil') === 'true'; }
    if (qp.has('board')) { state.board = NM.num(qp.get('board')); }
    if (qp.has('layers')) { state.layers = NM.num(qp.get('layers')); }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
  } else {
    var saved = NM.load('drywall');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'h', 'doors', 'windows', 'board', 'layers', 'waste'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (typeof saved.ceiling === 'boolean') { state.ceiling = saved.ceiling; }
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    NM.store('drywall', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    readInputs();
    sanitize();
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
