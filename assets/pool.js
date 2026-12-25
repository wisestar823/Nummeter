/* NumMeter — Pool Volume Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var GAL_PER_FT3 = 7.4805194805;
  var L_PER_FT3 = 28.316846592;
  var LB_PER_GAL = 8.3454;
  var form = document.getElementById('pool-form');
  var f = {
    shape: document.getElementById('pl-shape'),
    l: document.getElementById('pl-l'),
    w: document.getElementById('pl-w'),
    d: document.getElementById('pl-d'),
    shallow: document.getElementById('pl-shallow'),
    deep: document.getElementById('pl-deep')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var SHAPE_TEXT = { rect: 'Rectangular', circle: 'Round', oval: 'Oval' };
  var DEFAULTS = { shape: 'rect', l: 40, w: 20, d: 24, shallow: 3, deep: 6 };
  var state = { shape: 'rect', l: 40, w: 20, d: 24, shallow: 3, deep: 6 };

  function clamp(v) { return v > 0 ? v : 0; }

  function syncShapes() {
    var shapes = form.querySelectorAll('.shape-fields');
    for (var i = 0; i < shapes.length; i++) {
      var list = (shapes[i].getAttribute('data-shape') || '').split(' ');
      shapes[i].hidden = list.indexOf(state.shape) === -1;
    }
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.shape.value = state.shape;
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.d.value = NM.inputValue(m ? state.d * K.ftToM : state.d, 2);
    f.shallow.value = NM.inputValue(m ? state.shallow * K.ftToM : state.shallow, 2);
    f.deep.value = NM.inputValue(m ? state.deep * K.ftToM : state.deep, 2);
    syncShapes();
    for (var j = 0; j < unitEls.length; j++) {
      unitEls[j].textContent = unitEls[j].getAttribute('data-u') === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.shape = SHAPE_TEXT[f.shape.value] ? f.shape.value : 'rect';
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.d = clamp(m ? NM.num(f.d.value) / K.ftToM : NM.num(f.d.value));
    state.shallow = clamp(m ? NM.num(f.shallow.value) / K.ftToM : NM.num(f.shallow.value));
    state.deep = clamp(m ? NM.num(f.deep.value) / K.ftToM : NM.num(f.deep.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var avg = (state.shallow + state.deep) / 2;
    var area;
    var dims;
    if (state.shape === 'circle') {
      area = (Math.PI / 4) * state.d * state.d;
      dims = '\u00d8 ' + NM.fmt(state.d, 2) + ' ft';
    } else if (state.shape === 'oval') {
      area = (Math.PI / 4) * state.l * state.w;
      dims = NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' ft';
    } else {
      area = state.l * state.w;
      dims = NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' ft';
    }
    var vol = area * avg;
    var gal = vol * GAL_PER_FT3;
    var liters = vol * L_PER_FT3;
    var yd3 = vol / 27;
    var weightLb = gal * LB_PER_GAL;
    var tons = weightLb / 2000;
    var kg = liters;

    document.getElementById('r-primary').textContent = NM.fmt(gal, 0);
    document.getElementById('r-primary-unit').textContent = 'US gallons';
    document.getElementById('r-sub').textContent =
      NM.fmt(gal, 0) + ' US gallons \u00b7 ' + NM.fmt(liters, 0) + ' liters \u00b7 ' + NM.fmt(vol, 0) + ' ft\u00b3 \u00b7 ' +
      NM.fmt(vol * K.cuftToM3, 2) + ' m\u00b3 \u00b7 average depth ' + NM.fmt(avg, 2) + ' ft';
    document.getElementById('r-avg-depth').textContent = m
      ? NM.fmt(avg * K.ftToM, 2) + ' m \u00b7 ' + NM.fmt(avg, 2) + ' ft'
      : NM.fmt(avg, 2) + ' ft \u00b7 ' + NM.fmt(avg * K.ftToM, 2) + ' m';
    document.getElementById('r-vol').textContent = m
      ? NM.fmt(vol * K.cuftToM3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(vol, 0) + ' ft\u00b3'
      : NM.fmt(vol, 0) + ' ft\u00b3 \u00b7 ' + NM.fmt(vol * K.cuftToM3, 2) + ' m\u00b3';
    document.getElementById('r-gallons').textContent = NM.fmt(gal, 0) + ' gal';
    document.getElementById('r-liters').textContent = NM.fmt(liters, 0) + ' L';
    document.getElementById('r-yards').textContent = NM.fmt(yd3, 1) + ' yd\u00b3';
    document.getElementById('r-weight').textContent = NM.fmt(weightLb, 0) + ' lb \u00b7 ' + NM.fmt(tons, 1) + ' US tons';
    document.getElementById('r-weight-m').textContent = NM.fmt(kg / 1000, 1) + ' tonnes';
    document.getElementById('r-shape').textContent = SHAPE_TEXT[state.shape] + ' \u00b7 ' + dims;
    document.getElementById('r-note').textContent =
      'Average depth = (shallow + deep) \u00f7 2. Rectangular, round and oval pools only \u2014 split freeform or multi-depth pools into sections and add them.';

    var line1 = state.shape === 'circle'
      ? 'Area: \u03c0 \u00f7 4 \u00d7 ' + NM.fmt(state.d, 2) + '\u00b2 = ' + NM.fmt(area, 2) + ' sq ft'
      : state.shape === 'oval'
        ? 'Area: \u03c0 \u00f7 4 \u00d7 ' + NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' = ' + NM.fmt(area, 2) + ' sq ft'
        : 'Area: ' + NM.fmt(state.l, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' = ' + NM.fmt(area, 2) + ' sq ft';
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent =
      'Average depth: (' + NM.fmt(state.shallow, 2) + ' + ' + NM.fmt(state.deep, 2) + ') \u00f7 2 = ' + NM.fmt(avg, 3) + ' ft \u00b7 volume = ' +
      NM.fmt(area, 2) + ' \u00d7 ' + NM.fmt(avg, 3) + ' = ' + NM.fmt(vol, 1) + ' ft\u00b3';
    document.getElementById('f-line-3').textContent =
      'Gallons: ' + NM.fmt(vol, 1) + ' ft\u00b3 \u00d7 7.48052 = ' + NM.fmt(gal, 0) + ' US gal \u00b7 liters: ' + NM.fmt(vol, 1) + ' \u00d7 28.3168 = ' + NM.fmt(liters, 0) + ' L';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('shape', state.shape);
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('d', NM.inputValue(m ? state.d * K.ftToM : state.d, 2));
    p.set('shallow', NM.inputValue(m ? state.shallow * K.ftToM : state.shallow, 2));
    p.set('deep', NM.inputValue(m ? state.deep * K.ftToM : state.deep, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['shape', 'l', 'w', 'd', 'shallow', 'deep'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('shape') && SHAPE_TEXT[qp.get('shape')]) { state.shape = qp.get('shape'); }
    if (qp.has('l')) { state.l = clamp(m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l'))); }
    if (qp.has('w')) { state.w = clamp(m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w'))); }
    if (qp.has('d')) { state.d = clamp(m0 ? NM.num(qp.get('d')) / K.ftToM : NM.num(qp.get('d'))); }
    if (qp.has('shallow')) { state.shallow = clamp(m0 ? NM.num(qp.get('shallow')) / K.ftToM : NM.num(qp.get('shallow'))); }
    if (qp.has('deep')) { state.deep = clamp(m0 ? NM.num(qp.get('deep')) / K.ftToM : NM.num(qp.get('deep'))); }
  } else {
    var saved = NM.load('pool');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'd', 'shallow', 'deep'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (SHAPE_TEXT[saved.shape]) { state.shape = saved.shape; }
    }
  }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    syncShapes();
    NM.store('pool', state);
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
