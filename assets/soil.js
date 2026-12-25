/* NumMeter — Soil & Compost Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('soil-form');
  var f = {
    shape: document.getElementById('sc-shape'),
    l: document.getElementById('sc-l'),
    w: document.getElementById('sc-w'),
    d: document.getElementById('sc-d'),
    depth: document.getElementById('sc-depth'),
    waste: document.getElementById('sc-waste'),
    bag: document.getElementById('sc-bag'),
    top: document.getElementById('sc-top'),
    comp: document.getElementById('sc-comp')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { l: 20, w: 4, d: 10, depth: 6, waste: 10, bag: 1.5, top: 60, comp: 40 };
  var state = { shape: 'rect', l: 20, w: 4, d: 10, depth: 6, waste: 10, bag: 1.5, top: 60, comp: 40 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncShapes() {
    var shapes = form.querySelectorAll('.shape-fields');
    for (var i = 0; i < shapes.length; i++) {
      shapes[i].hidden = shapes[i].getAttribute('data-shape') !== state.shape;
    }
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.shape.value = state.shape;
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.d.value = NM.inputValue(m ? state.d * K.ftToM : state.d, 2);
    f.depth.value = NM.inputValue(m ? state.depth * 2.54 : state.depth, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.bag.value = String(state.bag);
    f.top.value = NM.inputValue(state.top, 1);
    f.comp.value = NM.inputValue(state.comp, 1);
    syncShapes();
    for (var j = 0; j < unitEls.length; j++) {
      var kind = unitEls[j].getAttribute('data-u');
      unitEls[j].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.shape = f.shape.value === 'circle' ? 'circle' : 'rect';
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.d = clamp(m ? NM.num(f.d.value) / K.ftToM : NM.num(f.d.value));
    state.depth = clamp(m ? NM.num(f.depth.value) / 2.54 : NM.num(f.depth.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.bag = NM.num(f.bag.value) || DEFAULTS.bag;
    state.top = Math.max(0, NM.num(f.top.value));
    state.comp = Math.max(0, NM.num(f.comp.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var areaFt2 = state.shape === 'circle' ? (Math.PI / 4) * state.d * state.d : state.l * state.w;
    var rawFt3 = areaFt2 * (state.depth / 12);
    var volFt3 = rawFt3 * (1 + state.waste / 100);
    var yd3 = volFt3 / 27;
    var m3 = volFt3 * K.cuftToM3;
    var bags = state.bag > 0 ? ceilSafe(volFt3 / state.bag) : 0;
    var totalShare = state.top + state.comp;
    var topShare = totalShare > 0 ? state.top / totalShare : 1;
    var compShare = 1 - topShare;
    var topFt3 = volFt3 * topShare;
    var compFt3 = volFt3 * compShare;
    var topBags = state.bag > 0 ? ceilSafe(topFt3 / state.bag) : 0;
    var compBags = state.bag > 0 ? ceilSafe(compFt3 / state.bag) : 0;
    var areaM2 = areaFt2 * K.sqftToM2;
    var depthCm = state.depth * 2.54;

    document.getElementById('r-primary').textContent = m ? NM.fmt(m3, 2) : NM.fmt(volFt3, 2);
    document.getElementById('r-primary-unit').textContent = m ? 'cubic meters' : 'cubic feet';
    document.getElementById('r-sub').textContent =
      NM.fmt(volFt3, 2) + ' ft\u00b3 with ' + NM.fmt(state.waste, 1) + '% settling \u00b7 ' + NM.fmt(yd3, 2) + ' yd\u00b3 \u00b7 ' +
      NM.fmt(bags, 0) + ' bags \u00b7 ' + NM.fmt(topBags, 0) + ' topsoil + ' + NM.fmt(compBags, 0) + ' compost';
    document.getElementById('r-area').textContent = m
      ? NM.fmt(areaM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(areaFt2, 1) + ' sq ft'
      : NM.fmt(areaFt2, 1) + ' sq ft \u00b7 ' + NM.fmt(areaM2, 2) + ' m\u00b2';
    document.getElementById('r-vol').textContent = m
      ? NM.fmt(rawFt3 * K.cuftToM3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(rawFt3, 2) + ' ft\u00b3'
      : NM.fmt(rawFt3, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(rawFt3 / 27, 2) + ' yd\u00b3';
    document.getElementById('r-waste-area').textContent = m
      ? NM.fmt(m3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(volFt3, 2) + ' ft\u00b3'
      : NM.fmt(volFt3, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(m3, 2) + ' m\u00b3';
    document.getElementById('r-yards').textContent = NM.fmt(yd3, 2) + ' yd\u00b3';
    document.getElementById('r-bags').textContent = NM.fmt(bags, 0) + ' bags (' + NM.fmt(state.bag, 2) + ' ft\u00b3)';
    document.getElementById('r-top').textContent = NM.fmt(topFt3, 1) + ' ft\u00b3 \u00b7 ' + NM.fmt(topBags, 0) + ' bags (' + NM.fmt(topShare * 100, 0) + '%)';
    document.getElementById('r-comp').textContent = NM.fmt(compFt3, 1) + ' ft\u00b3 \u00b7 ' + NM.fmt(compBags, 0) + ' bags (' + NM.fmt(compShare * 100, 0) + '%)';
    document.getElementById('r-depth').textContent = m
      ? NM.fmt(depthCm, 1) + ' cm \u00b7 ' + NM.fmt(state.depth, 2) + ' in'
      : NM.fmt(state.depth, 2) + ' in \u00b7 ' + NM.fmt(depthCm, 1) + ' cm';
    document.getElementById('r-note').textContent =
      'Mix shares are normalised to 100% and bag counts are rounded up separately for topsoil and compost.';

    var line1 = state.shape === 'circle'
      ? 'Area: \u03c0 \u00f7 4 \u00d7 ' + NM.fmt(state.d, 2) + '\u00b2 = ' + NM.fmt(areaFt2, 1) + ' sq ft'
      : 'Area: ' + NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' = ' + NM.fmt(areaFt2, 1) + ' sq ft';
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent =
      'Volume: ' + NM.fmt(areaFt2, 1) + ' sq ft \u00d7 ' + NM.fmt(state.depth, 2) + ' in \u00f7 12 = ' + NM.fmt(rawFt3, 2) + ' ft\u00b3 \u00d7 (1 + ' +
      NM.fmt(state.waste, 1) + ' \u00f7 100) = ' + NM.fmt(volFt3, 2) + ' ft\u00b3 = ' + NM.fmt(yd3, 2) + ' yd\u00b3 (' + NM.fmt(m3, 2) + ' m\u00b3)';
    document.getElementById('f-line-3').textContent =
      'Bags: ' + NM.fmt(volFt3, 2) + ' ft\u00b3 \u00f7 ' + NM.fmt(state.bag, 2) + ' ft\u00b3 = ' + NM.fmt(bags, 0) +
      ' \u00b7 topsoil ' + NM.fmt(topFt3, 1) + ' ft\u00b3 \u2192 ' + NM.fmt(topBags, 0) + ' bags, compost ' + NM.fmt(compFt3, 1) + ' ft\u00b3 \u2192 ' + NM.fmt(compBags, 0) + ' bags';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('shape', state.shape);
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('d', NM.inputValue(m ? state.d * K.ftToM : state.d, 2));
    p.set('depth', NM.inputValue(m ? state.depth * 2.54 : state.depth, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('bag', NM.inputValue(state.bag, 2));
    p.set('top', NM.inputValue(state.top, 1));
    p.set('comp', NM.inputValue(state.comp, 1));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['shape', 'l', 'w', 'd', 'depth', 'waste', 'bag', 'top', 'comp'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('shape')) { state.shape = qp.get('shape') === 'circle' ? 'circle' : 'rect'; }
    if (qp.has('l')) { state.l = clamp(m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l'))); }
    if (qp.has('w')) { state.w = clamp(m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w'))); }
    if (qp.has('d')) { state.d = clamp(m0 ? NM.num(qp.get('d')) / K.ftToM : NM.num(qp.get('d'))); }
    if (qp.has('depth')) { state.depth = clamp(m0 ? NM.num(qp.get('depth')) / 2.54 : NM.num(qp.get('depth'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    if (qp.has('bag')) { state.bag = NM.num(qp.get('bag')) || DEFAULTS.bag; }
    if (qp.has('top')) { state.top = Math.max(0, NM.num(qp.get('top'))); }
    if (qp.has('comp')) { state.comp = Math.max(0, NM.num(qp.get('comp'))); }
  } else {
    var saved = NM.load('soil');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'd', 'depth', 'waste', 'bag', 'top', 'comp'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (saved.shape === 'circle' || saved.shape === 'rect') { state.shape = saved.shape; }
    }
  }
  if (!(state.bag > 0)) { state.bag = DEFAULTS.bag; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    syncShapes();
    NM.store('soil', state);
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
