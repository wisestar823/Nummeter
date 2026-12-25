/* NumMeter — Grass Seed Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('seed-form');
  var f = {
    l: document.getElementById('gs-l'),
    w: document.getElementById('gs-w'),
    rate: document.getElementById('gs-rate'),
    bag: document.getElementById('gs-bag'),
    waste: document.getElementById('gs-waste')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { l: 50, w: 40, rate: 6, bag: 10, waste: 5 };
  var state = { l: 50, w: 40, rate: 6, bag: 10, waste: 5 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.rate.value = String(state.rate);
    f.bag.value = String(state.bag);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitEls[i].getAttribute('data-u') === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.rate = NM.num(f.rate.value) || DEFAULTS.rate;
    state.bag = NM.num(f.bag.value) || DEFAULTS.bag;
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.l * state.w;
    var acres = area / 43560;
    var seed = area / 1000 * state.rate;
    var seedTotal = seed * (1 + state.waste / 100);
    var bags = state.bag > 0 ? ceilSafe(seedTotal / state.bag) : 0;
    var covPerBag = state.rate > 0 ? state.bag / state.rate * 1000 : 0;
    var gm2 = state.rate * 4.88243;
    var lb = seedTotal;
    var kg = lb * K.lbToKg;

    document.getElementById('r-primary').textContent = m ? NM.fmt(kg, 2) : NM.fmt(lb, 2);
    document.getElementById('r-primary-unit').textContent = m ? 'kg of seed' : 'lb of seed';
    document.getElementById('r-sub').textContent =
      NM.fmt(lb, 2) + ' lb (' + NM.fmt(kg, 2) + ' kg) with ' + NM.fmt(state.waste, 1) + '% extra \u00b7 ' + NM.fmt(bags, 0) + ' bags of ' +
      state.bag + ' lb \u00b7 ' + NM.fmt(area, 0) + ' sq ft \u00b7 ' + NM.fmt(state.rate, 1) + ' lb per 1,000 sq ft';
    document.getElementById('r-area').textContent = m
      ? NM.fmt(area * K.sqftToM2, 1) + ' m\u00b2 \u00b7 ' + NM.fmt(area, 0) + ' sq ft'
      : NM.fmt(area, 0) + ' sq ft \u00b7 ' + NM.fmt(area * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-acres').textContent = NM.fmt(acres, 4) + ' acre';
    document.getElementById('r-rate').textContent = NM.fmt(state.rate, 1) + ' lb / 1,000 sq ft \u00b7 ' + NM.fmt(gm2, 1) + ' g/m\u00b2';
    document.getElementById('r-seed').textContent = NM.fmt(seed, 2) + ' lb \u00b7 ' + NM.fmt(seed * K.lbToKg, 2) + ' kg';
    document.getElementById('r-seed-total').textContent = NM.fmt(seedTotal, 2) + ' lb \u00b7 ' + NM.fmt(kg, 2) + ' kg';
    document.getElementById('r-bags').textContent = NM.fmt(bags, 0) + ' bags (' + state.bag + ' lb)';
    document.getElementById('r-cov').textContent = NM.fmt(covPerBag, 0) + ' sq ft';
    document.getElementById('r-gm2').textContent = NM.fmt(gm2, 1) + ' g/m\u00b2';
    document.getElementById('r-note').textContent =
      'Rates are typical bag-label figures for the grass type chosen; the rate printed on your seed bag always takes priority.';

    document.getElementById('f-line-1').textContent =
      'Area: ' + NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' = ' + NM.fmt(area, 0) + ' sq ft (' + NM.fmt(area * K.sqftToM2, 1) + ' m\u00b2)';
    document.getElementById('f-line-2').textContent =
      'Seed: ' + NM.fmt(area, 0) + ' \u00f7 1,000 \u00d7 ' + NM.fmt(state.rate, 1) + ' lb = ' + NM.fmt(seed, 2) + ' lb \u00d7 (1 + ' + NM.fmt(state.waste, 1) + ' \u00f7 100) = ' + NM.fmt(seedTotal, 2) + ' lb';
    document.getElementById('f-line-3').textContent =
      'Bags: ceil(' + NM.fmt(seedTotal, 2) + ' lb \u00f7 ' + state.bag + ' lb) = ' + NM.fmt(bags, 0) + ' bags \u00b7 one bag covers ' + NM.fmt(covPerBag, 0) + ' sq ft at this rate';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('rate', String(state.rate));
    p.set('bag', String(state.bag));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['l', 'w', 'rate', 'bag', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('l')) { state.l = clamp(m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l'))); }
    if (qp.has('w')) { state.w = clamp(m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w'))); }
    if (qp.has('rate')) { state.rate = NM.num(qp.get('rate')) || DEFAULTS.rate; }
    if (qp.has('bag')) { state.bag = NM.num(qp.get('bag')) || DEFAULTS.bag; }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
  } else {
    var saved = NM.load('grassseed');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.rate > 0)) { state.rate = DEFAULTS.rate; }
  if (!(state.bag > 0)) { state.bag = DEFAULTS.bag; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    NM.store('grassseed', state);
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
