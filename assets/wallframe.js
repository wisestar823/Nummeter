/* NumMeter — Wall Framing Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('wallframe-form');
  var f = {
    len: document.getElementById('wf-len'),
    h: document.getElementById('wf-h'),
    spacing: document.getElementById('wf-spacing'),
    extra: document.getElementById('wf-extra'),
    openings: document.getElementById('wf-openings'),
    plates: document.getElementById('wf-plates'),
    stock: document.getElementById('wf-stock'),
    waste: document.getElementById('wf-waste')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { length: 20, height: 8, spacing: 16, extra: 2, openings: 1, plates: 2, stock: 12, waste: 10 };
  var state = { length: 20, height: 8, spacing: 16, extra: 2, openings: 1, plates: 2, stock: 12, waste: 10 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function lft(ft, d) { return NM.fmt(ft, d) + ' ft \u00b7 ' + NM.fmt(ft * K.ftToM, d) + ' m'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.h.value = NM.inputValue(m ? state.height * K.ftToM : state.height, 2);
    f.extra.value = NM.inputValue(state.extra, 0);
    f.openings.value = NM.inputValue(state.openings, 0);
    f.stock.value = NM.inputValue(m ? state.stock * K.ftToM : state.stock, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.height = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.extra = Math.max(0, Math.floor(NM.num(f.extra.value)));
    state.openings = Math.max(0, Math.floor(NM.num(f.openings.value)));
    state.stock = clamp(m ? NM.num(f.stock.value) / K.ftToM : NM.num(f.stock.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.spacing = NM.num(f.spacing.value) || DEFAULTS.spacing;
    state.plates = NM.num(f.plates.value) || DEFAULTS.plates;
  }

  function calculate() {
    var spFt = state.spacing / 12;
    var base = spFt > 0 ? ceilSafe(state.length / spFt) + 1 : 0;
    var openStuds = state.openings * 4;
    var core = base + state.extra + openStuds;
    var studs = ceilSafe(core * (1 + state.waste / 100));
    var bottom = state.length;
    var top = state.length * state.plates;
    var plateTotal = bottom + top;
    var boards = state.stock > 0 ? ceilSafe(plateTotal / state.stock) : 0;
    var wallArea = state.length * state.height;
    var sheathArea = wallArea * (1 + state.waste / 100);
    var sheets = wallArea > 0 ? ceilSafe(sheathArea / 32) : 0;

    document.getElementById('r-primary').textContent = NM.fmt(studs, 0);
    document.getElementById('r-primary-unit').textContent = 'studs';
    document.getElementById('r-sub').textContent =
      NM.fmt(studs, 0) + ' studs at ' + NM.fmt(state.spacing, 0) + ' in o.c. \u00b7 ' + NM.fmt(bottom, 1) + ' ft bottom + ' +
      NM.fmt(top, 1) + ' ft top plates \u00b7 ' + NM.fmt(boards, 0) + ' \u00d7 ' + NM.fmt(state.stock, 2) + ' ft plate boards';
    document.getElementById('r-base').textContent = NM.fmt(base, 0);
    document.getElementById('r-extra').textContent = NM.fmt(state.extra, 0);
    document.getElementById('r-open').textContent = NM.fmt(openStuds, 0);
    document.getElementById('r-stud-h').textContent = lft(state.height, 2);
    document.getElementById('r-studs').textContent = NM.fmt(studs, 0);
    document.getElementById('r-bottom').textContent = lft(bottom, 2);
    document.getElementById('r-top').textContent = lft(top, 2);
    document.getElementById('r-plate-total').textContent = lft(plateTotal, 2);
    document.getElementById('r-boards').textContent = NM.fmt(boards, 0);
    document.getElementById('r-sheath').textContent = NM.fmt(sheets, 0) + ' sheets (' + NM.fmt(sheathArea, 1) +
      ' sq ft \u00b7 ' + NM.fmt(sheathArea * K.sqftToM2, 1) + ' m\u00b2)';
    document.getElementById('r-note').textContent =
      'Base studs = ceil(length \u00f7 spacing) + 1 (a stud at each end). Add ' + NM.fmt(state.extra, 0) + ' extra studs and 4 per rough opening (2 king + 2 jack). ' +
      'Plates = one bottom plate + ' + NM.fmt(state.plates, 0) + ' top plate' + (state.plates === 1 ? '' : 's') + '. Headers, sills and cripples are not included.';

    document.getElementById('f-line-1').textContent =
      'Base studs: ceil(' + NM.fmt(state.length, 2) + ' \u00f7 ' + NM.fmt(spFt, 3) + ') + 1 = ' + base + ' studs (one at each end)';
    document.getElementById('f-line-2').textContent =
      'Add-ons: ' + NM.fmt(state.extra, 0) + ' extra + ' + NM.fmt(state.openings, 0) + ' opening' + (state.openings === 1 ? '' : 's') + ' \u00d7 4 = ' +
      (state.extra + openStuds) + ' \u2192 ' + core + ' studs before waste';
    document.getElementById('f-line-3').textContent =
      'With ' + NM.fmt(state.waste, 1) + '% waste: ceil(' + core + ' \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ') = ' + studs +
      ' studs, each ' + NM.fmt(state.height, 2) + ' ft (' + NM.fmt(state.height * K.ftToM, 2) + ' m)';
    document.getElementById('f-line-4').textContent =
      'Plates: ' + NM.fmt(bottom, 2) + ' + ' + NM.fmt(state.plates, 0) + ' \u00d7 ' + NM.fmt(state.length, 2) + ' = ' + NM.fmt(plateTotal, 2) +
      ' ft \u00f7 ' + NM.fmt(state.stock, 2) + ' ft boards = ' + boards + ' boards';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('h', NM.inputValue(m ? state.height * K.ftToM : state.height, 2));
    p.set('spacing', String(state.spacing));
    p.set('extra', String(state.extra));
    p.set('openings', String(state.openings));
    p.set('plates', String(state.plates));
    p.set('stock', NM.inputValue(m ? state.stock * K.ftToM : state.stock, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'h', 'spacing', 'extra', 'openings', 'plates', 'stock', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('h')) { state.height = clamp(m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h'))); }
    if (qp.has('spacing')) { state.spacing = NM.num(qp.get('spacing')) || DEFAULTS.spacing; }
    if (qp.has('extra')) { state.extra = Math.max(0, Math.floor(NM.num(qp.get('extra')))); }
    if (qp.has('openings')) { state.openings = Math.max(0, Math.floor(NM.num(qp.get('openings')))); }
    if (qp.has('plates')) { state.plates = NM.num(qp.get('plates')) || DEFAULTS.plates; }
    if (qp.has('stock')) { state.stock = clamp(m0 ? NM.num(qp.get('stock')) / K.ftToM : NM.num(qp.get('stock'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
  } else {
    var saved = NM.load('wallframe');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.stock > 0)) { state.stock = DEFAULTS.stock; }
  f.spacing.value = String(state.spacing);
  f.plates.value = String(state.plates);

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.spacing) {
      state.spacing = NM.num(f.spacing.value) || DEFAULTS.spacing;
    } else if (e.target === f.plates) {
      state.plates = NM.num(f.plates.value) || DEFAULTS.plates;
    } else {
      readInputs();
    }
    NM.store('wallframe', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.spacing && document.activeElement !== f.plates) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
