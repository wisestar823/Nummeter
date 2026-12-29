/* NumMeter — Roofing Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('roof-form');
  var f = {
    l: document.getElementById('r-l'),
    w: document.getElementById('r-w'),
    oh: document.getElementById('r-oh'),
    pitch: document.getElementById('r-pitch'),
    waste: document.getElementById('r-waste')
  };
  var unitEls = document.querySelectorAll('#roof-form [data-u]');
  var DEFAULTS = { l: 40, w: 30, oh: 12, pitch: 6, waste: 10 };
  var state = { l: 40, w: 30, oh: 12, pitch: 6, waste: 10 };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.l = clamp(state.l);
    state.w = clamp(state.w);
    state.oh = Math.max(0, state.oh);
    state.waste = Math.max(0, state.waste);
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'small') { return m ? 'cm' : 'in'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.oh.value = NM.inputValue(m ? state.oh * 2.54 : state.oh, 2);
    f.pitch.value = String(state.pitch);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitText(unitEls[i].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.oh = Math.max(0, m ? NM.num(f.oh.value) / 2.54 : NM.num(f.oh.value));
    state.pitch = NM.num(f.pitch.value) || DEFAULTS.pitch;
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var ohFt = state.oh / 12;
    var L = state.l + 2 * ohFt;
    var W = state.w + 2 * ohFt;
    var projected = L * W;
    var factor = Math.sqrt(144 + state.pitch * state.pitch) / 12;
    var roofArea = projected * factor;
    var wasteFactor = 1 + state.waste / 100;
    var withWaste = roofArea * wasteFactor;
    var squares = withWaste / 100;
    var bundles = Math.ceil(squares * 3 - 1e-9);
    var ridge = L;
    var ridgeBundles = ridge > 0 ? Math.ceil(ridge / 35 - 1e-9) : 0;
    var felt = Math.ceil(squares / 4 - 1e-9);
    var synth = Math.ceil(squares / 10 - 1e-9);
    var areaM2 = roofArea * K.sqftToM2;
    var withWasteM2 = withWaste * K.sqftToM2;
    var pitchLabel = NM.fmt(state.pitch, 0) + '/12';
    var pitchAngle = Math.atan(state.pitch / 12) * 180 / Math.PI;
    var slopePct = state.pitch / 12 * 100;

    document.getElementById('r-primary').textContent = NM.fmt(squares, 2);
    document.getElementById('r-primary-unit').textContent = 'squares';
    document.getElementById('r-sub').textContent = m
      ? bundles + ' bundles of shingles \u00b7 ' + NM.fmt(withWasteM2, 1) + ' m\u00b2 roof area \u00b7 ' +
        NM.fmt(ridge * K.ftToM, 1) + ' m ridge \u00b7 includes ' + NM.fmt(state.waste, 1) + '% waste'
      : bundles + ' bundles of shingles \u00b7 ' + NM.fmt(withWaste, 0) + ' sq ft roof area \u00b7 ' +
        NM.fmt(ridge, 0) + ' ft ridge \u00b7 includes ' + NM.fmt(state.waste, 1) + '% waste';
    document.getElementById('r-foot').textContent = m
      ? NM.fmt(L * K.ftToM, 2) + ' \u00d7 ' + NM.fmt(W * K.ftToM, 2) + ' m \u00b7 ' + NM.fmt(projected * K.sqftToM2, 1) + ' m\u00b2'
      : NM.fmt(L, 2) + ' \u00d7 ' + NM.fmt(W, 2) + ' ft \u00b7 ' + NM.fmt(projected, 0) + ' sq ft';
    document.getElementById('r-area').textContent =
      NM.fmt(withWaste, 0) + ' sq ft \u00b7 ' + NM.fmt(withWasteM2, 1) + ' m\u00b2';
    document.getElementById('r-squares').textContent = NM.fmt(squares, 2) + ' squares';
    document.getElementById('r-bundles').textContent = bundles + ' bundles (3 per square)';
    document.getElementById('r-ridge').textContent = m
      ? NM.fmt(ridge * K.ftToM, 1) + ' m \u2192 ' + ridgeBundles + ' bundles'
      : NM.fmt(ridge, 0) + ' ft \u2192 ' + ridgeBundles + ' bundles';
    document.getElementById('r-felt').textContent = felt + ' rolls';
    document.getElementById('r-synth').textContent = synth + ' rolls';
    document.getElementById('r-pitchinfo').textContent =
      pitchLabel + ' \u00b7 ' + pitchAngle.toFixed(1) + '\u00b0 \u00b7 ' + NM.fmt(slopePct, 1) + '% slope';
    document.getElementById('r-factor').textContent = pitchLabel + ' \u2192 ' + factor.toFixed(3);
    document.getElementById('r-note').textContent =
      'Ridge length assumes a simple gable roof. Valleys, hips, starter strips, drip edge and ventilation are not included.';

    var line1;
    var line2;
    var line3;
    if (!m) {
      line1 = 'Projected: (' + NM.fmt(state.l, 2) + ' + 2 \u00d7 ' + NM.fmt(state.oh, 2) + ' in) \u00d7 (' + NM.fmt(state.w, 2) +
        ' + 2 \u00d7 ' + NM.fmt(state.oh, 2) + ' in) = ' + NM.fmt(L, 2) + ' \u00d7 ' + NM.fmt(W, 2) + ' = ' + NM.fmt(projected, 0) + ' sq ft';
      line2 = 'Pitch ' + pitchLabel + ': factor = \u221a(144 + ' + NM.fmt(state.pitch * state.pitch, 0) + ') \u00f7 12 = ' + factor.toFixed(3) +
        ' \u2192 ' + NM.fmt(projected, 0) + ' \u00d7 ' + factor.toFixed(3) + ' = ' + NM.fmt(roofArea, 0) + ' sq ft \u00d7 ' +
        NM.fmt(wasteFactor, 2) + ' waste = ' + NM.fmt(withWaste, 0) + ' sq ft = ' + NM.fmt(squares, 2) + ' squares';
      line3 = 'Bundles: ' + NM.fmt(squares, 2) + ' \u00d7 3 = ' + bundles + ' \u00b7 ridge ' + NM.fmt(ridge, 0) + ' ft \u00f7 35 = ' +
        ridgeBundles + ' bundles \u00b7 underlayment ' + NM.fmt(squares, 2) + ' \u00f7 4 = ' + felt + ' rolls (felt)';
    } else {
      line1 = 'Projected: (' + NM.fmt(state.l * K.ftToM, 2) + ' + 2 \u00d7 ' + NM.fmt(state.oh * 2.54, 1) + ' cm) \u00d7 (' +
        NM.fmt(state.w * K.ftToM, 2) + ' + 2 \u00d7 ' + NM.fmt(state.oh * 2.54, 1) + ' cm) = ' + NM.fmt(L * K.ftToM, 2) +
        ' \u00d7 ' + NM.fmt(W * K.ftToM, 2) + ' = ' + NM.fmt(projected * K.sqftToM2, 1) + ' m\u00b2';
      line2 = 'Pitch ' + pitchLabel + ': factor = \u221a(144 + ' + NM.fmt(state.pitch * state.pitch, 0) + ') \u00f7 12 = ' + factor.toFixed(3) +
        ' \u2192 ' + NM.fmt(projected * K.sqftToM2, 1) + ' \u00d7 ' + factor.toFixed(3) + ' = ' + NM.fmt(areaM2, 1) + ' m\u00b2 \u00d7 ' +
        NM.fmt(wasteFactor, 2) + ' waste = ' + NM.fmt(withWasteM2, 1) + ' m\u00b2 = ' + NM.fmt(squares, 2) + ' squares';
      line3 = 'Bundles: ' + NM.fmt(squares, 2) + ' \u00d7 3 = ' + bundles + ' \u00b7 ridge ' + NM.fmt(ridge * K.ftToM, 1) + ' m \u00f7 10.7 m = ' +
        ridgeBundles + ' bundles \u00b7 underlayment ' + NM.fmt(squares, 2) + ' \u00f7 4 = ' + felt + ' rolls (felt)';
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
    p.set('oh', NM.inputValue(m ? state.oh * 2.54 : state.oh, 2));
    p.set('pitch', String(state.pitch));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var keys = ['l', 'w', 'oh', 'pitch', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('l')) { state.l = m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l')); }
    if (qp.has('w')) { state.w = m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w')); }
    if (qp.has('oh')) { state.oh = m0 ? NM.num(qp.get('oh')) / 2.54 : NM.num(qp.get('oh')); }
    if (qp.has('pitch')) { state.pitch = NM.num(qp.get('pitch')) || DEFAULTS.pitch; }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
  } else {
    var saved = NM.load('roofing');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    NM.store('roofing', state);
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
