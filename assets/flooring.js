/* NumMeter — Flooring Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('flooring-form');
  var f = {
    l: document.getElementById('fl-l'),
    w: document.getElementById('fl-w'),
    type: document.getElementById('fl-type'),
    cov: document.getElementById('fl-cov'),
    waste: document.getElementById('fl-waste'),
    stick: document.getElementById('fl-stick')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { l: 14, w: 12, cov: 20, waste: 8, stick: 8 };
  var state = { l: 14, w: 12, cov: 20, waste: 8, stick: 8 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.cov.value = NM.inputValue(m ? state.cov * K.sqftToM2 : state.cov, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.stick.value = NM.inputValue(m ? state.stick * K.ftToM : state.stick, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'sqft' ? (m ? 'm\u00b2' : 'sq ft') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.cov = clamp(m ? NM.num(f.cov.value) / K.sqftToM2 : NM.num(f.cov.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.stick = clamp(m ? NM.num(f.stick.value) / K.ftToM : NM.num(f.stick.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.l * state.w;
    var withWaste = area * (1 + state.waste / 100);
    var boxes = state.cov > 0 ? ceilSafe(withWaste / state.cov) : 0;
    var bought = boxes * state.cov;
    var left = Math.max(0, bought - withWaste);
    var perim = 2 * (state.l + state.w);
    var sticks = state.stick > 0 ? ceilSafe(perim / state.stick) : 0;

    document.getElementById('r-primary').textContent = NM.fmt(boxes, 0);
    document.getElementById('r-primary-unit').textContent = 'boxes';
    document.getElementById('r-sub').textContent =
      NM.fmt(boxes, 0) + ' boxes \u00b7 ' + NM.fmt(withWaste, 2) + ' sq ft with ' + NM.fmt(state.waste, 1) + '% waste \u00b7 ' +
      NM.fmt(area, 1) + ' sq ft room \u00b7 ' + NM.fmt(perim, 1) + ' ft perimeter';
    document.getElementById('r-area').textContent = m
      ? NM.fmt(area * K.sqftToM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(area, 1) + ' sq ft'
      : NM.fmt(area, 1) + ' sq ft \u00b7 ' + NM.fmt(area * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-waste-area').textContent = m
      ? NM.fmt(withWaste * K.sqftToM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(withWaste, 2) + ' sq ft'
      : NM.fmt(withWaste, 2) + ' sq ft \u00b7 ' + NM.fmt(withWaste * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-boxes').textContent = NM.fmt(boxes, 0);
    document.getElementById('r-bought').textContent = m
      ? NM.fmt(bought * K.sqftToM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(bought, 1) + ' sq ft'
      : NM.fmt(bought, 1) + ' sq ft \u00b7 ' + NM.fmt(bought * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-left').textContent = m
      ? NM.fmt(left * K.sqftToM2, 2) + ' m\u00b2'
      : NM.fmt(left, 2) + ' sq ft';
    document.getElementById('r-perim').textContent = m
      ? NM.fmt(perim * K.ftToM, 2) + ' m \u00b7 ' + NM.fmt(perim, 1) + ' ft'
      : NM.fmt(perim, 1) + ' ft \u00b7 ' + NM.fmt(perim * K.ftToM, 2) + ' m';
    document.getElementById('r-sticks').textContent = NM.fmt(sticks, 0) + ' (' + NM.fmt(state.stick * (m ? K.ftToM : 1), 2) + (m ? ' m' : ' ft') + ' each)';
    document.getElementById('r-cov').textContent = m
      ? NM.fmt(state.cov * K.sqftToM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(state.cov, 1) + ' sq ft'
      : NM.fmt(state.cov, 1) + ' sq ft \u00b7 ' + NM.fmt(state.cov * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-note').textContent =
      'Boxes are rounded up to whole cartons. Molding sticks cover the full perimeter — subtract door openings yourself.';

    document.getElementById('f-line-1').textContent = m
      ? 'Room area: ' + NM.fmt(state.l * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(state.w * K.ftToM, 2) + ' m = ' + NM.fmt(area * K.sqftToM2, 2) + ' m\u00b2'
      : 'Room area: ' + NM.fmt(state.l, 2) + ' ft \u00d7 ' + NM.fmt(state.w, 2) + ' ft = ' + NM.fmt(area, 1) + ' sq ft';
    document.getElementById('f-line-2').textContent =
      'With waste: ' + NM.fmt(area, 1) + ' \u00d7 (1 + ' + NM.fmt(state.waste, 1) + ' \u00f7 100) = ' + NM.fmt(withWaste, 2) + ' sq ft';
    document.getElementById('f-line-3').textContent =
      'Boxes: ceil(' + NM.fmt(withWaste, 2) + ' sq ft \u00f7 ' + NM.fmt(state.cov, 1) + ' sq ft/box) = ' + NM.fmt(boxes, 0) + ' boxes (' + NM.fmt(bought, 1) + ' sq ft bought)';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('cov', NM.inputValue(m ? state.cov * K.sqftToM2 : state.cov, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('stick', NM.inputValue(m ? state.stick * K.ftToM : state.stick, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['l', 'w', 'cov', 'waste', 'stick'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('l')) { state.l = clamp(m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l'))); }
    if (qp.has('w')) { state.w = clamp(m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w'))); }
    if (qp.has('cov')) { state.cov = clamp(m0 ? NM.num(qp.get('cov')) / K.sqftToM2 : NM.num(qp.get('cov'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    if (qp.has('stick')) { state.stick = clamp(m0 ? NM.num(qp.get('stick')) / K.ftToM : NM.num(qp.get('stick'))); }
    f.type.value = '20';
  } else {
    var saved = NM.load('flooring');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'cov', 'waste', 'stick'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
    f.type.value = '20';
  }
  if (!(state.cov > 0)) { state.cov = DEFAULTS.cov; }
  if (!(state.stick > 0)) { state.stick = DEFAULTS.stick; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  f.type.addEventListener('change', function () {
    var v = NM.num(f.type.value);
    if (v > 0) { state.cov = v; syncDisplay(); calculate(); NM.store('flooring', state); }
  });

  function onInput(e) {
    if (e.target === f.type) { return; }
    readInputs();
    NM.store('flooring', state);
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
