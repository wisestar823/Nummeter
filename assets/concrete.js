/* NumMeter — Concrete Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('concrete-form');
  var el = function (id) { return document.getElementById(id); };
  var f = {
    shape: el('c-shape'),
    waste: el('c-waste'),
    slabL: el('c-slab-l'), slabW: el('c-slab-w'), slabT: el('c-slab-t'),
    footL: el('c-foot-l'), footW: el('c-foot-w'), footD: el('c-foot-d'),
    colD: el('c-col-d'), colH: el('c-col-h'), colQ: el('c-col-q')
  };
  var shapeSections = document.querySelectorAll('.shape-fields');
  var unitEls = document.querySelectorAll('[data-u]');

  var BAGS = {
    imperial: [
      { label: '80 lb bags', yieldCuft: 0.60 },
      { label: '60 lb bags', yieldCuft: 0.45 },
      { label: '40 lb bags', yieldCuft: 0.30 }
    ],
    metric: [
      { label: '40 kg bags', yieldCuft: 0.019 / K.cuftToM3 },
      { label: '25 kg bags', yieldCuft: 0.012 / K.cuftToM3 },
      { label: '20 kg bags', yieldCuft: 0.009 / K.cuftToM3 }
    ]
  };
  var DENSITY = 145; /* lb per cubic foot of plain concrete */

  var state = {
    shape: 'slab',
    waste: true,
    slab: { l: 10, w: 10, t: 4 },
    footing: { l: 20, w: 2, d: 12 },
    column: { d: 12, h: 8, q: 2 }
  };

  function pos(v) { return v > 0 ? v : 0; }

  function sanitize() {
    state.slab = { l: pos(state.slab.l), w: pos(state.slab.w), t: pos(state.slab.t) };
    state.footing = { l: pos(state.footing.l), w: pos(state.footing.w), d: pos(state.footing.d) };
    state.column = { d: pos(state.column.d), h: pos(state.column.h), q: Math.max(0, Math.round(state.column.q)) };
    if (['slab', 'footing', 'column'].indexOf(state.shape) === -1) { state.shape = 'slab'; }
    state.waste = !!state.waste;
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'small') { return m ? 'cm' : 'in'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.slabL.value = NM.inputValue(m ? state.slab.l * K.ftToM : state.slab.l, 2);
    f.slabW.value = NM.inputValue(m ? state.slab.w * K.ftToM : state.slab.w, 2);
    f.slabT.value = NM.inputValue(m ? state.slab.t * K.inToCm : state.slab.t, 2);
    f.footL.value = NM.inputValue(m ? state.footing.l * K.ftToM : state.footing.l, 2);
    f.footW.value = NM.inputValue(m ? state.footing.w * K.ftToM : state.footing.w, 2);
    f.footD.value = NM.inputValue(m ? state.footing.d * K.inToCm : state.footing.d, 2);
    f.colD.value = NM.inputValue(m ? state.column.d * K.inToCm : state.column.d, 2);
    f.colH.value = NM.inputValue(m ? state.column.h * K.ftToM : state.column.h, 2);
    f.colQ.value = String(state.column.q);
    f.shape.value = state.shape;
    f.waste.checked = state.waste;
    for (var i = 0; i < shapeSections.length; i++) {
      shapeSections[i].hidden = shapeSections[i].getAttribute('data-shape') !== state.shape;
    }
    for (var j = 0; j < unitEls.length; j++) {
      unitEls[j].textContent = unitText(unitEls[j].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    var toFt = function (v) { return pos(m ? NM.num(v) / K.ftToM : NM.num(v)); };
    var toIn = function (v) { return pos(m ? NM.num(v) / K.inToCm : NM.num(v)); };
    state.shape = f.shape.value;
    state.waste = f.waste.checked;
    state.slab = { l: toFt(f.slabL.value), w: toFt(f.slabW.value), t: toIn(f.slabT.value) };
    state.footing = { l: toFt(f.footL.value), w: toFt(f.footW.value), d: toIn(f.footD.value) };
    state.column = { d: toIn(f.colD.value), h: toFt(f.colH.value), q: Math.max(0, Math.round(NM.num(f.colQ.value))) };
  }

  function rawVolume(shape) {
    var s = state[shape];
    if (shape === 'slab') { return s.l * s.w * (s.t / 12); }
    if (shape === 'footing') { return s.l * s.w * (s.d / 12); }
    return (Math.PI / 4) * Math.pow(s.d / 12, 2) * s.h * s.q;
  }

  function calculate() {
    var m = NM.isMetric();
    var shape = state.shape;
    var s = state[shape];
    for (var si = 0; si < shapeSections.length; si++) {
      shapeSections[si].hidden = shapeSections[si].getAttribute('data-shape') !== shape;
    }
    var raw = rawVolume(shape);
    var volFt3 = state.waste ? raw * 1.10 : raw;
    var volYd3 = volFt3 / 27;
    var volM3 = volFt3 * K.cuftToM3;
    var weightLb = volFt3 * DENSITY;
    var weightKg = weightLb * K.lbToKg;

    document.getElementById('r-primary').textContent = NM.fmt(m ? volM3 : volYd3, 2);
    document.getElementById('r-primary-unit').textContent = m ? 'cubic meters' : 'cubic yards';
    document.getElementById('r-sub').textContent = m
      ? '\u2248 ' + NM.fmt(volYd3, 2) + ' yd\u00b3 \u00b7 ' + NM.fmt(volFt3, 1) + ' ft\u00b3 \u00b7 ' + NM.fmt(weightKg, 0) + ' kg (' + NM.fmt(weightLb, 0) + ' lb)' + (state.waste ? ' \u00b7 includes 10% waste' : ' \u00b7 no waste added')
      : '\u2248 ' + NM.fmt(volM3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(volFt3, 1) + ' ft\u00b3 \u00b7 ' + NM.fmt(weightLb, 0) + ' lb (' + NM.fmt(weightKg, 0) + ' kg)' + (state.waste ? ' \u00b7 includes 10% waste' : ' \u00b7 no waste added');

    document.getElementById('r-yd3').textContent = NM.fmt(volYd3, 2) + ' yd\u00b3';
    document.getElementById('r-m3').textContent = NM.fmt(volM3, 2) + ' m\u00b3';
    document.getElementById('r-ft3').textContent = NM.fmt(volFt3, 1) + ' ft\u00b3';
    document.getElementById('r-weight').textContent = NM.fmt(weightLb, 0) + ' lb \u00b7 ' + NM.fmt(weightKg, 0) + ' kg';
    document.getElementById('r-ready').textContent = m
      ? '\u2265 ' + NM.fmt(volM3, 2) + ' m\u00b3 (' + NM.fmt(volYd3, 2) + ' yd\u00b3)'
      : '\u2265 ' + NM.fmt(volYd3, 2) + ' yd\u00b3 (' + NM.fmt(volM3, 2) + ' m\u00b3)';

    var bags = BAGS[m ? 'metric' : 'imperial'];
    for (var i = 0; i < 3; i++) {
      document.getElementById('r-bag-label-' + i).textContent = bags[i].label;
      var count = volFt3 > 0 ? Math.ceil(volFt3 / bags[i].yieldCuft - 1e-9) : 0;
      document.getElementById('r-bag-' + i).textContent = String(count);
    }
    document.getElementById('r-bag-note').textContent = m
      ? 'Yields used: 40 kg \u2248 0.019 m\u00b3 \u00b7 25 kg \u2248 0.012 m\u00b3 \u00b7 20 kg \u2248 0.009 m\u00b3 (typical general-purpose mix \u2014 check your bag).'
      : 'Yields used: 80 lb = 0.60 ft\u00b3 \u00b7 60 lb = 0.45 ft\u00b3 \u00b7 40 lb = 0.30 ft\u00b3 (general-purpose mix \u2014 check your bag).';

    var wasteFactor = state.waste ? ' \u00d7 1.10 = ' : ' = ';
    var line1;
    var line2;
    if (!m) {
      if (shape === 'slab') {
        line1 = 'Volume: ' + NM.fmt(s.l, 2) + ' ft \u00d7 ' + NM.fmt(s.w, 2) + ' ft \u00d7 (' + NM.fmt(s.t, 2) + ' in \u00f7 12) = ' +
          NM.fmt(raw, 2) + ' ft\u00b3' + (state.waste ? wasteFactor + NM.fmt(volFt3, 2) + ' ft\u00b3' : '');
      } else if (shape === 'footing') {
        line1 = 'Volume: ' + NM.fmt(s.l, 2) + ' ft \u00d7 ' + NM.fmt(s.w, 2) + ' ft \u00d7 (' + NM.fmt(s.d, 2) + ' in \u00f7 12) = ' +
          NM.fmt(raw, 2) + ' ft\u00b3' + (state.waste ? wasteFactor + NM.fmt(volFt3, 2) + ' ft\u00b3' : '');
      } else {
        line1 = 'Volume: \u03c0/4 \u00d7 (' + NM.fmt(s.d, 2) + ' in \u00f7 12)\u00b2 \u00d7 ' + NM.fmt(s.h, 2) + ' ft \u00d7 ' + s.q +
          ' column' + (s.q === 1 ? '' : 's') + ' = ' + NM.fmt(raw, 2) + ' ft\u00b3' +
          (state.waste ? wasteFactor + NM.fmt(volFt3, 2) + ' ft\u00b3' : '');
      }
      line2 = 'Bags: ' + NM.fmt(volFt3, 2) + ' ft\u00b3 \u00f7 ' + bags[0].yieldCuft.toFixed(2) + ' ft\u00b3 per ' + bags[0].label.replace(' bags', '') +
        ' bag = ' + NM.fmt(volFt3 / bags[0].yieldCuft, 1) + ' \u2192 ' + document.getElementById('r-bag-0').textContent + ' bags';
    } else {
      if (shape === 'slab') {
        line1 = 'Volume: ' + NM.fmt(s.l * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(s.w * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(s.t * K.inToCm / 100, 3) +
          ' m = ' + NM.fmt(raw * K.cuftToM3, 3) + ' m\u00b3' + (state.waste ? wasteFactor + NM.fmt(volM3, 3) + ' m\u00b3' : '');
      } else if (shape === 'footing') {
        line1 = 'Volume: ' + NM.fmt(s.l * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(s.w * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(s.d * K.inToCm / 100, 3) +
          ' m = ' + NM.fmt(raw * K.cuftToM3, 3) + ' m\u00b3' + (state.waste ? wasteFactor + NM.fmt(volM3, 3) + ' m\u00b3' : '');
      } else {
        line1 = 'Volume: \u03c0/4 \u00d7 (' + NM.fmt(s.d * K.inToCm / 100, 3) + ' m)\u00b2 \u00d7 ' + NM.fmt(s.h * K.ftToM, 2) + ' m \u00d7 ' + s.q +
          ' column' + (s.q === 1 ? '' : 's') + ' = ' + NM.fmt(raw * K.cuftToM3, 3) + ' m\u00b3' +
          (state.waste ? wasteFactor + NM.fmt(volM3, 3) + ' m\u00b3' : '');
      }
      line2 = 'Bags: ' + NM.fmt(volM3, 3) + ' m\u00b3 \u00f7 ' + (bags[0].yieldCuft * K.cuftToM3).toFixed(3) + ' m\u00b3 per ' +
        bags[0].label.replace(' bags', '') + ' bag = ' + NM.fmt(volM3 / (bags[0].yieldCuft * K.cuftToM3), 1) + ' \u2192 ' +
        document.getElementById('r-bag-0').textContent + ' bags';
    }
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('shape', state.shape);
    p.set('waste', state.waste ? '1' : '0');
    if (state.shape === 'slab') {
      p.set('l', NM.inputValue(m ? state.slab.l * K.ftToM : state.slab.l, 2));
      p.set('w', NM.inputValue(m ? state.slab.w * K.ftToM : state.slab.w, 2));
      p.set('t', NM.inputValue(m ? state.slab.t * K.inToCm : state.slab.t, 2));
    } else if (state.shape === 'footing') {
      p.set('l', NM.inputValue(m ? state.footing.l * K.ftToM : state.footing.l, 2));
      p.set('w', NM.inputValue(m ? state.footing.w * K.ftToM : state.footing.w, 2));
      p.set('d', NM.inputValue(m ? state.footing.d * K.inToCm : state.footing.d, 2));
    } else {
      p.set('d', NM.inputValue(m ? state.column.d * K.inToCm : state.column.d, 2));
      p.set('h', NM.inputValue(m ? state.column.h * K.ftToM : state.column.h, 2));
      p.set('q', String(state.column.q));
    }
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = qp.has('shape') || qp.has('l') || qp.has('d') || qp.has('h');
  if (hasQuery) {
    if (qp.has('shape')) { state.shape = qp.get('shape'); }
    if (qp.has('waste')) { state.waste = qp.get('waste') === '1' || qp.get('waste') === 'true'; }
    var qFt = function (k) { return m0 ? NM.num(qp.get(k)) / K.ftToM : NM.num(qp.get(k)); };
    var qIn = function (k) { return m0 ? NM.num(qp.get(k)) / K.inToCm : NM.num(qp.get(k)); };
    if (state.shape === 'slab') {
      if (qp.has('l')) { state.slab.l = qFt('l'); }
      if (qp.has('w')) { state.slab.w = qFt('w'); }
      if (qp.has('t')) { state.slab.t = qIn('t'); }
    } else if (state.shape === 'footing') {
      if (qp.has('l')) { state.footing.l = qFt('l'); }
      if (qp.has('w')) { state.footing.w = qFt('w'); }
      if (qp.has('d')) { state.footing.d = qIn('d'); }
    } else {
      if (qp.has('d')) { state.column.d = qIn('d'); }
      if (qp.has('h')) { state.column.h = qFt('h'); }
      if (qp.has('q')) { state.column.q = NM.num(qp.get('q')); }
    }
  } else {
    var saved = NM.load('concrete');
    if (saved && typeof saved === 'object') {
      if (typeof saved.shape === 'string') { state.shape = saved.shape; }
      if (typeof saved.waste === 'boolean') { state.waste = saved.waste; }
      if (saved.slab && typeof saved.slab === 'object') { state.slab = saved.slab; }
      if (saved.footing && typeof saved.footing === 'object') { state.footing = saved.footing; }
      if (saved.column && typeof saved.column === 'object') { state.column = saved.column; }
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    sanitize();
    NM.store('concrete', state);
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
