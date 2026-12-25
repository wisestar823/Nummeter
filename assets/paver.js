/* NumMeter — Paver Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('paver-form');
  var f = {
    l: document.getElementById('pv-l'),
    w: document.getElementById('pv-w'),
    size: document.getElementById('pv-size'),
    waste: document.getElementById('pv-waste'),
    sand: document.getElementById('pv-sand'),
    base: document.getElementById('pv-base')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  // paver area in square inches
  var PAVER_IN2 = { '4x8': 32, '6x9': 54, '6x12': 72, '12x12': 144, '24x24': 576 };
  var DEFAULTS = { l: 10, w: 10, size: '6x9', waste: 7, sand: 1, base: 4 };
  var state = { l: 10, w: 10, size: '6x9', waste: 7, sand: 1, base: 4 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.size.value = state.size;
    f.waste.value = NM.inputValue(state.waste, 2);
    f.sand.value = NM.inputValue(m ? state.sand * 2.54 : state.sand, 2);
    f.base.value = NM.inputValue(m ? state.base * 2.54 : state.base, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.size = PAVER_IN2[f.size.value] ? f.size.value : '6x9';
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.sand = Math.max(0, m ? NM.num(f.sand.value) / 2.54 : NM.num(f.sand.value));
    state.base = Math.max(0, m ? NM.num(f.base.value) / 2.54 : NM.num(f.base.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.l * state.w;
    var withWaste = area * (1 + state.waste / 100);
    var paverFt2 = PAVER_IN2[state.size] / 144;
    var paverCm2 = PAVER_IN2[state.size] * 6.4516;
    var pavers = paverFt2 > 0 ? ceilSafe(withWaste / paverFt2) : 0;
    var sandRaw = area * state.sand / 12;
    var sandBags = ceilSafe(sandRaw / 0.5);
    var baseCompact = area * state.base / 12;
    var baseLoose = baseCompact * 1.25;
    var baseYd3 = baseLoose / 27;
    var baseTons = baseYd3 * 1.4;
    var baseM3 = baseLoose * K.cuftToM3;

    document.getElementById('r-primary').textContent = NM.fmt(pavers, 0);
    document.getElementById('r-primary-unit').textContent = 'pavers';
    document.getElementById('r-sub').textContent =
      NM.fmt(pavers, 0) + ' pavers \u00b7 ' + NM.fmt(withWaste, 1) + ' sq ft with ' + NM.fmt(state.waste, 1) + '% waste \u00b7 ' +
      NM.fmt(sandRaw, 2) + ' ft\u00b3 sand (' + NM.fmt(sandBags, 0) + ' bags) \u00b7 ' + NM.fmt(baseYd3, 2) + ' yd\u00b3 gravel base';
    document.getElementById('r-area').textContent = m
      ? NM.fmt(area * K.sqftToM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(area, 1) + ' sq ft'
      : NM.fmt(area, 1) + ' sq ft \u00b7 ' + NM.fmt(area * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-pavers').textContent = NM.fmt(pavers, 0);
    document.getElementById('r-waste-area').textContent = m
      ? NM.fmt(withWaste * K.sqftToM2, 1) + ' m\u00b2 \u00b7 ' + NM.fmt(withWaste, 1) + ' sq ft'
      : NM.fmt(withWaste, 1) + ' sq ft \u00b7 ' + NM.fmt(withWaste * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-paver-area').textContent =
      NM.fmt(paverFt2, 3) + ' sq ft \u00b7 ' + NM.fmt(paverCm2, 0) + ' cm\u00b2';
    document.getElementById('r-sand').textContent = m
      ? NM.fmt(sandRaw * K.cuftToM3, 3) + ' m\u00b3 \u00b7 ' + NM.fmt(sandBags, 0) + ' bags (50 lb)'
      : NM.fmt(sandRaw, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(sandBags, 0) + ' bags (50 lb)';
    document.getElementById('r-base').textContent = m
      ? NM.fmt(baseM3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(baseYd3, 2) + ' yd\u00b3 (' + NM.fmt(baseLoose, 1) + ' ft\u00b3 loose)'
      : NM.fmt(baseLoose, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(baseYd3, 2) + ' yd\u00b3';
    document.getElementById('r-base-weight').textContent = NM.fmt(baseTons, 2) + ' US tons (' + NM.fmt(baseTons * 0.9072, 2) + ' t)';
    document.getElementById('r-base-compact').textContent = m
      ? NM.fmt(baseCompact * K.cuftToM3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(baseCompact, 1) + ' ft\u00b3'
      : NM.fmt(baseCompact, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(baseCompact * K.cuftToM3, 2) + ' m\u00b3';
    document.getElementById('r-note').textContent =
      'Sand bags assume 50 lb \u2248 0.5 ft\u00b3. Gravel base loose volume includes a 25% compaction allowance; weight uses 1.4 US tons per yd\u00b3.';

    document.getElementById('f-line-1').textContent =
      'Area: ' + NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' = ' + NM.fmt(area, 1) + ' sq ft \u00d7 (1 + ' + NM.fmt(state.waste, 1) + ' \u00f7 100) = ' + NM.fmt(withWaste, 1) + ' sq ft';
    document.getElementById('f-line-2').textContent =
      'Pavers: ceil(' + NM.fmt(withWaste, 1) + ' sq ft \u00f7 ' + NM.fmt(paverFt2, 4) + ' sq ft each) = ' + NM.fmt(pavers, 0);
    document.getElementById('f-line-3').textContent =
      'Sand: ' + NM.fmt(area, 1) + ' sq ft \u00d7 ' + NM.fmt(state.sand, 2) + ' in \u00f7 12 = ' + NM.fmt(sandRaw, 2) + ' ft\u00b3 \u00f7 0.5 = ' + NM.fmt(sandBags, 0) + ' bags';
    document.getElementById('f-line-4').textContent =
      'Gravel: ' + NM.fmt(area, 1) + ' \u00d7 ' + NM.fmt(state.base, 2) + ' in \u00f7 12 = ' + NM.fmt(baseCompact, 2) + ' ft\u00b3 compacted \u00d7 1.25 = ' +
      NM.fmt(baseLoose, 2) + ' ft\u00b3 = ' + NM.fmt(baseYd3, 2) + ' yd\u00b3 \u00d7 1.4 = ' + NM.fmt(baseTons, 2) + ' tons';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('size', state.size);
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('sand', NM.inputValue(m ? state.sand * 2.54 : state.sand, 2));
    p.set('base', NM.inputValue(m ? state.base * 2.54 : state.base, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['l', 'w', 'size', 'waste', 'sand', 'base'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('l')) { state.l = clamp(m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l'))); }
    if (qp.has('w')) { state.w = clamp(m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w'))); }
    if (qp.has('size') && PAVER_IN2[qp.get('size')]) { state.size = qp.get('size'); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    if (qp.has('sand')) { state.sand = Math.max(0, m0 ? NM.num(qp.get('sand')) / 2.54 : NM.num(qp.get('sand'))); }
    if (qp.has('base')) { state.base = Math.max(0, m0 ? NM.num(qp.get('base')) / 2.54 : NM.num(qp.get('base'))); }
  } else {
    var saved = NM.load('paver');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'waste', 'sand', 'base'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (PAVER_IN2[saved.size]) { state.size = saved.size; }
    }
  }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    NM.store('paver', state);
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
