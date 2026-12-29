/* NumMeter — Gravel & Mulch Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var CUFT_TO_M3 = K.cuftToM3;
  var LB_PER_SHORT_TON = 2000;

  var form = document.getElementById('gravel-form');
  var f = {
    mat: document.getElementById('g-mat'),
    shape: document.getElementById('g-shape'),
    l: document.getElementById('g-l'),
    w: document.getElementById('g-w'),
    d: document.getElementById('g-d'),
    depth: document.getElementById('g-depth'),
    waste: document.getElementById('g-waste')
  };
  var unitEls = document.querySelectorAll('#gravel-form [data-u]');
  var DEFAULTS = { mat: 1.4, shape: 'rect', l: 10, w: 10, d: 10, depth: 2, waste: 10 };
  var state = { mat: 1.4, shape: 'rect', l: 10, w: 10, d: 10, depth: 2, waste: 10 };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.l = clamp(state.l);
    state.w = clamp(state.w);
    state.d = clamp(state.d);
    state.depth = clamp(state.depth);
    state.waste = Math.max(0, state.waste);
    state.shape = state.shape === 'circle' ? 'circle' : 'rect';
    if (!(state.mat > 0)) { state.mat = DEFAULTS.mat; }
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'small') { return m ? 'cm' : 'in'; }
    return '';
  }

  function syncShapes() {
    var shapes = form.querySelectorAll('.shape-fields');
    for (var i = 0; i < shapes.length; i++) {
      shapes[i].hidden = shapes[i].getAttribute('data-shape') !== state.shape;
    }
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.mat.value = String(state.mat);
    f.shape.value = state.shape;
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.d.value = NM.inputValue(m ? state.d * K.ftToM : state.d, 2);
    f.depth.value = NM.inputValue(m ? state.depth * 2.54 : state.depth, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    syncShapes();
    for (var j = 0; j < unitEls.length; j++) {
      unitEls[j].textContent = unitText(unitEls[j].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.mat = NM.num(f.mat.value) || DEFAULTS.mat;
    state.shape = f.shape.value === 'circle' ? 'circle' : 'rect';
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.d = clamp(m ? NM.num(f.d.value) / K.ftToM : NM.num(f.d.value));
    state.depth = clamp(m ? NM.num(f.depth.value) / 2.54 : NM.num(f.depth.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var areaFt2 = state.shape === 'circle' ? (Math.PI / 4) * state.d * state.d : state.l * state.w;
    var rawFt3 = areaFt2 * (state.depth / 12);
    var volFt3 = rawFt3 * (1 + state.waste / 100);
    var yd3 = volFt3 / 27;
    var m3 = volFt3 * CUFT_TO_M3;
    var tons = yd3 * state.mat;
    var kg = tons * LB_PER_SHORT_TON * K.lbToKg;
    var tonnes = kg / 1000;
    var bagsSmall = Math.ceil(volFt3 / 0.5 - 1e-9);
    var bagsMid = Math.ceil(volFt3 / 1.5 - 1e-9);
    var bagsBig = Math.ceil(volFt3 / 2 - 1e-9);
    var areaM2 = areaFt2 * K.sqftToM2;
    var depthCm = state.depth * 2.54;

    document.getElementById('r-primary').textContent = m ? NM.fmt(m3, 2) : NM.fmt(yd3, 2);
    document.getElementById('r-primary-unit').textContent = m ? 'cubic meters' : 'cubic yards';
    document.getElementById('r-sub').textContent = m
      ? NM.fmt(m3, 2) + ' m\u00b3 (' + NM.fmt(yd3, 2) + ' yd\u00b3) \u00b7 ' + NM.fmt(tonnes, 2) + ' tonnes (' + NM.fmt(kg, 0) +
        ' kg) \u00b7 ' + NM.fmt(bagsBig, 0) + ' \u00d7 2 ft\u00b3 bags \u00b7 includes ' + NM.fmt(state.waste, 1) + '% waste'
      : NM.fmt(yd3, 2) + ' yd\u00b3 \u00b7 ' + NM.fmt(volFt3, 1) + ' ft\u00b3 \u00b7 ' + NM.fmt(tons, 2) + ' US ton \u00b7 ' +
        NM.fmt(bagsSmall, 0) + ' \u00d7 0.5 ft\u00b3 bags \u00b7 includes ' + NM.fmt(state.waste, 1) + '% waste';
    document.getElementById('r-area').textContent = NM.fmt(areaFt2, 1) + ' sq ft \u00b7 ' + NM.fmt(areaM2, 2) + ' m\u00b2';
    document.getElementById('r-vol').textContent =
      NM.fmt(yd3, 2) + ' yd\u00b3 \u00b7 ' + NM.fmt(m3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(volFt3, 1) + ' ft\u00b3';
    document.getElementById('r-weight').textContent = m
      ? NM.fmt(tonnes, 2) + ' tonnes \u00b7 ' + NM.fmt(kg, 0) + ' kg (' + NM.fmt(tons, 2) + ' US ton)'
      : NM.fmt(tons, 2) + ' US ton \u00b7 ' + NM.fmt(kg, 0) + ' kg';
    document.getElementById('r-bag-small').textContent = NM.fmt(bagsSmall, 0) + ' bags';
    document.getElementById('r-bag-mid').textContent = NM.fmt(bagsMid, 0) + ' bags';
    document.getElementById('r-bag-big').textContent = NM.fmt(bagsBig, 0) + ' bags';
    document.getElementById('r-depth').textContent = m
      ? NM.fmt(depthCm, 1) + ' cm \u00b7 ' + NM.fmt(state.depth, 2) + ' in'
      : NM.fmt(state.depth, 2) + ' in \u00b7 ' + NM.fmt(depthCm, 1) + ' cm';
    document.getElementById('r-note').textContent =
      'Bulk weight uses a typical density for the material chosen; bags are counted at 0.5 ft\u00b3 (14 L), 1.5 ft\u00b3 (42 L) and 2 ft\u00b3 (57 L).';

    var line1;
    var line2;
    var line3;
    if (!m) {
      line1 = state.shape === 'circle'
        ? 'Area: \u03c0 \u00f7 4 \u00d7 ' + NM.fmt(state.d, 2) + '\u00b2 = ' + NM.fmt(areaFt2, 1) + ' sq ft'
        : 'Area: ' + NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' = ' + NM.fmt(areaFt2, 1) + ' sq ft';
      line2 = 'Volume: ' + NM.fmt(areaFt2, 1) + ' sq ft \u00d7 ' + NM.fmt(state.depth, 2) + ' in \u00f7 12 = ' +
        NM.fmt(rawFt3, 2) + ' ft\u00b3 \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' waste = ' + NM.fmt(volFt3, 2) +
        ' ft\u00b3 = ' + NM.fmt(yd3, 2) + ' yd\u00b3 (' + NM.fmt(m3, 2) + ' m\u00b3)';
      line3 = 'Weight: ' + NM.fmt(yd3, 2) + ' yd\u00b3 \u00d7 ' + NM.fmt(state.mat, 2) + ' ton/yd\u00b3 = ' + NM.fmt(tons, 2) +
        ' US ton (' + NM.fmt(kg, 0) + ' kg) \u00b7 bags: ' + NM.fmt(volFt3, 1) + ' ft\u00b3 \u00f7 0.5 = ' + NM.fmt(bagsSmall, 0);
    } else {
      line1 = state.shape === 'circle'
        ? 'Area: \u03c0 \u00f7 4 \u00d7 ' + NM.fmt(state.d * K.ftToM, 2) + '\u00b2 = ' + NM.fmt(areaM2, 2) + ' m\u00b2'
        : 'Area: ' + NM.fmt(state.l * K.ftToM, 2) + ' \u00d7 ' + NM.fmt(state.w * K.ftToM, 2) + ' = ' + NM.fmt(areaM2, 2) + ' m\u00b2';
      line2 = 'Volume: ' + NM.fmt(areaM2, 2) + ' m\u00b2 \u00d7 ' + NM.fmt(depthCm, 1) + ' cm \u00f7 100 = ' +
        NM.fmt(rawFt3 * CUFT_TO_M3, 2) + ' m\u00b3 \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' waste = ' +
        NM.fmt(m3, 2) + ' m\u00b3 (' + NM.fmt(yd3, 2) + ' yd\u00b3)';
      line3 = 'Weight: ' + NM.fmt(yd3, 2) + ' yd\u00b3 \u00d7 ' + NM.fmt(state.mat, 2) + ' ton/yd\u00b3 = ' + NM.fmt(tons, 2) +
        ' US ton = ' + NM.fmt(tonnes, 2) + ' tonnes (' + NM.fmt(kg, 0) + ' kg) \u00b7 bags: ' + NM.fmt(volFt3, 1) + ' ft\u00b3 \u00f7 2 = ' + NM.fmt(bagsBig, 0);
    }
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
    document.getElementById('f-line-3').textContent = line3;
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('mat', String(state.mat));
    p.set('shape', state.shape);
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('d', NM.inputValue(m ? state.d * K.ftToM : state.d, 2));
    p.set('depth', NM.inputValue(m ? state.depth * 2.54 : state.depth, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = ['mat', 'shape', 'l', 'w', 'd', 'depth', 'waste'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('mat')) { state.mat = NM.num(qp.get('mat')) || DEFAULTS.mat; }
    if (qp.has('shape')) { state.shape = qp.get('shape') === 'circle' ? 'circle' : 'rect'; }
    if (qp.has('l')) { state.l = m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l')); }
    if (qp.has('w')) { state.w = m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w')); }
    if (qp.has('d')) { state.d = m0 ? NM.num(qp.get('d')) / K.ftToM : NM.num(qp.get('d')); }
    if (qp.has('depth')) { state.depth = m0 ? NM.num(qp.get('depth')) / 2.54 : NM.num(qp.get('depth')); }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
  } else {
    var saved = NM.load('gravel');
    if (saved && typeof saved === 'object') {
      ['mat', 'l', 'w', 'd', 'depth', 'waste'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (saved.shape === 'circle' || saved.shape === 'rect') { state.shape = saved.shape; }
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    syncShapes();
    NM.store('gravel', state);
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
