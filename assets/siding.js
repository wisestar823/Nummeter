/* NumMeter — Siding Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('siding-form');
  var f = {
    len: document.getElementById('sd-len'),
    h: document.getElementById('sd-h'),
    walls: document.getElementById('sd-walls'),
    doors: document.getElementById('sd-doors'),
    windows: document.getElementById('sd-windows'),
    type: document.getElementById('sd-type'),
    cov: document.getElementById('sd-cov'),
    waste: document.getElementById('sd-waste')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DOOR_SQFT = 21;
  var WINDOW_SQFT = 15;
  var DEFAULTS = { len: 40, h: 8, walls: 4, doors: 2, windows: 6, cov: 100, waste: 10 };
  var state = { len: 40, h: 8, walls: 4, doors: 2, windows: 6, cov: 100, waste: 10 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.len * K.ftToM : state.len, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    f.walls.value = NM.inputValue(state.walls, 0);
    f.doors.value = NM.inputValue(state.doors, 0);
    f.windows.value = NM.inputValue(state.windows, 0);
    f.cov.value = NM.inputValue(m ? state.cov * K.sqftToM2 : state.cov, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'sqft' ? (m ? 'm\u00b2' : 'sq ft') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.len = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.h = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.walls = Math.max(0, Math.floor(NM.num(f.walls.value)));
    state.doors = Math.max(0, Math.floor(NM.num(f.doors.value)));
    state.windows = Math.max(0, Math.floor(NM.num(f.windows.value)));
    state.cov = clamp(m ? NM.num(f.cov.value) / K.sqftToM2 : NM.num(f.cov.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var gross = state.len * state.h * state.walls;
    var open = state.doors * DOOR_SQFT + state.windows * WINDOW_SQFT;
    var net = Math.max(0, gross - open);
    var withWaste = net * (1 + state.waste / 100);
    var squares = withWaste / 100;
    var boxes = state.cov > 0 ? ceilSafe(withWaste / state.cov) : 0;
    var bought = boxes * state.cov;
    var left = Math.max(0, bought - withWaste);
    var starterFt = Math.max(0, state.len * state.walls - state.doors * 3);

    document.getElementById('r-primary').textContent = NM.fmt(boxes, 0);
    document.getElementById('r-primary-unit').textContent = 'boxes / panels';
    document.getElementById('r-sub').textContent =
      NM.fmt(boxes, 0) + ' boxes \u00b7 ' + NM.fmt(squares, 2) + ' squares \u00b7 ' + NM.fmt(withWaste, 1) + ' sq ft with ' +
      NM.fmt(state.waste, 1) + '% waste \u00b7 ' + NM.fmt(net, 1) + ' sq ft net';
    document.getElementById('r-gross').textContent = m
      ? NM.fmt(gross * K.sqftToM2, 1) + ' m\u00b2 \u00b7 ' + NM.fmt(gross, 0) + ' sq ft'
      : NM.fmt(gross, 0) + ' sq ft \u00b7 ' + NM.fmt(gross * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-open').textContent = m
      ? NM.fmt(open * K.sqftToM2, 1) + ' m\u00b2 \u00b7 ' + NM.fmt(open, 0) + ' sq ft'
      : NM.fmt(open, 0) + ' sq ft \u00b7 ' + NM.fmt(open * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-net').textContent = m
      ? NM.fmt(net * K.sqftToM2, 1) + ' m\u00b2 \u00b7 ' + NM.fmt(net, 1) + ' sq ft'
      : NM.fmt(net, 1) + ' sq ft \u00b7 ' + NM.fmt(net * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-waste-area').textContent = m
      ? NM.fmt(withWaste * K.sqftToM2, 1) + ' m\u00b2 \u00b7 ' + NM.fmt(withWaste, 1) + ' sq ft'
      : NM.fmt(withWaste, 1) + ' sq ft \u00b7 ' + NM.fmt(withWaste * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-squares').textContent = NM.fmt(squares, 2) + ' squares';
    document.getElementById('r-boxes').textContent = NM.fmt(boxes, 0);
    document.getElementById('r-cov').textContent = m
      ? NM.fmt(state.cov * K.sqftToM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(state.cov, 1) + ' sq ft'
      : NM.fmt(state.cov, 1) + ' sq ft \u00b7 ' + NM.fmt(state.cov * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-left').textContent = m
      ? NM.fmt(left * K.sqftToM2, 2) + ' m\u00b2'
      : NM.fmt(left, 1) + ' sq ft';
    document.getElementById('r-starter').textContent = m
      ? NM.fmt(starterFt * K.ftToM, 1) + ' m \u00b7 ' + NM.fmt(starterFt, 0) + ' ft'
      : NM.fmt(starterFt, 0) + ' ft \u00b7 ' + NM.fmt(starterFt * K.ftToM, 1) + ' m';
    document.getElementById('r-note').textContent =
      'Doors are deducted at ' + DOOR_SQFT + ' sq ft and windows at ' + WINDOW_SQFT + ' sq ft each. Add gable triangles or oversized openings as extra wall area.';

    document.getElementById('f-line-1').textContent = m
      ? 'Gross area: ' + NM.fmt(state.len * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(state.h * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(state.walls, 0) +
        ' walls = ' + NM.fmt(gross * K.sqftToM2, 1) + ' m\u00b2'
      : 'Gross area: ' + NM.fmt(state.len, 2) + ' ft \u00d7 ' + NM.fmt(state.h, 2) + ' ft \u00d7 ' + NM.fmt(state.walls, 0) + ' walls = ' + NM.fmt(gross, 0) + ' sq ft';
    document.getElementById('f-line-2').textContent =
      'Openings: ' + NM.fmt(state.doors, 0) + ' \u00d7 ' + DOOR_SQFT + ' + ' + NM.fmt(state.windows, 0) + ' \u00d7 ' + WINDOW_SQFT + ' = ' + NM.fmt(open, 0) +
      ' sq ft \u2192 net ' + NM.fmt(net, 1) + ' sq ft';
    document.getElementById('f-line-3').textContent =
      'With waste: ' + NM.fmt(net, 1) + ' \u00d7 (1 + ' + NM.fmt(state.waste, 1) + ' \u00f7 100) = ' + NM.fmt(withWaste, 1) + ' sq ft = ' + NM.fmt(squares, 2) + ' squares';
    document.getElementById('f-line-4').textContent =
      'Boxes: ceil(' + NM.fmt(withWaste, 1) + ' sq ft \u00f7 ' + NM.fmt(state.cov, 1) + ' sq ft/box) = ' + NM.fmt(boxes, 0) + ' boxes (' + NM.fmt(bought, 1) + ' sq ft bought)';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.len * K.ftToM : state.len, 2));
    p.set('h', NM.inputValue(m ? state.h * K.ftToM : state.h, 2));
    p.set('walls', String(state.walls));
    p.set('doors', String(state.doors));
    p.set('windows', String(state.windows));
    p.set('cov', NM.inputValue(m ? state.cov * K.sqftToM2 : state.cov, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'h', 'walls', 'doors', 'windows', 'cov', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.len = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('h')) { state.h = clamp(m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h'))); }
    if (qp.has('walls')) { state.walls = Math.max(0, Math.floor(NM.num(qp.get('walls')))); }
    if (qp.has('doors')) { state.doors = Math.max(0, Math.floor(NM.num(qp.get('doors')))); }
    if (qp.has('windows')) { state.windows = Math.max(0, Math.floor(NM.num(qp.get('windows')))); }
    if (qp.has('cov')) { state.cov = clamp(m0 ? NM.num(qp.get('cov')) / K.sqftToM2 : NM.num(qp.get('cov'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    f.type.value = '20';
  } else {
    var saved = NM.load('siding');
    if (saved && typeof saved === 'object') {
      ['len', 'h', 'walls', 'doors', 'windows', 'cov', 'waste'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
    f.type.value = '20';
  }
  if (!(state.cov > 0)) { state.cov = DEFAULTS.cov; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  f.type.addEventListener('change', function () {
    var v = NM.num(f.type.value);
    if (v > 0) { state.cov = v; syncDisplay(); calculate(); NM.store('siding', state); }
  });

  function onInput(e) {
    if (e.target === f.type) { return; }
    readInputs();
    NM.store('siding', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    readInputs();
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
