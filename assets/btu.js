/* NumMeter — Room AC BTU Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('btu-form');
  var f = {
    l: document.getElementById('b-l'),
    w: document.getElementById('b-w'),
    h: document.getElementById('b-h'),
    sun: document.getElementById('b-sun'),
    insul: document.getElementById('b-insul'),
    climate: document.getElementById('b-climate'),
    occ: document.getElementById('b-occ'),
    kitchen: document.getElementById('b-kitchen')
  };
  var unitEls = document.querySelectorAll('[data-u]');

  var SUN = { shaded: 0.9, normal: 1.0, sunny: 1.15 };
  var INSUL = { good: 0.9, average: 1.0, poor: 1.15 };
  var CLIMATE = { cool: 0.9, moderate: 1.0, hot: 1.1 };
  var SIZES = [5000, 6000, 8000, 10000, 12000, 15000, 18000, 21000, 24000, 30000, 36000, 48000, 60000];
  var BASE_BTU_SQFT = 20;
  var BASE_HEIGHT_FT = 8;

  var state = { l: 20, w: 15, h: 8, sun: 'normal', insul: 'average', climate: 'moderate', occ: 2, kitchen: false };

  function pos(v) { return v > 0 ? v : 0; }

  function sanitize() {
    state.l = pos(state.l);
    state.w = pos(state.w);
    state.h = pos(state.h);
    state.occ = Math.max(0, Math.round(state.occ));
    state.kitchen = !!state.kitchen;
    if (!SUN[state.sun]) { state.sun = 'normal'; }
    if (!INSUL[state.insul]) { state.insul = 'average'; }
    if (!CLIMATE[state.climate]) { state.climate = 'moderate'; }
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    f.sun.value = state.sun;
    f.insul.value = state.insul;
    f.climate.value = state.climate;
    f.occ.value = String(state.occ);
    f.kitchen.checked = state.kitchen;
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitText(unitEls[i].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = pos(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = pos(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.h = pos(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.sun = f.sun.value;
    state.insul = f.insul.value;
    state.climate = f.climate.value;
    state.occ = Math.max(0, Math.round(NM.num(f.occ.value)));
    state.kitchen = f.kitchen.checked;
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.l * state.w; /* sq ft */
    var areaM2 = area * K.sqftToM2;
    var heightFactor = state.h > 0 ? state.h / BASE_HEIGHT_FT : 0;
    var base = area * BASE_BTU_SQFT * heightFactor;
    var sunF = SUN[state.sun];
    var insulF = INSUL[state.insul];
    var climateF = CLIMATE[state.climate];
    var adjusted = base * sunF * insulF * climateF;
    var occExtra = Math.max(0, state.occ - 2) * 600;
    var kitchenExtra = state.kitchen ? 4000 : 0;
    var total = area > 0 ? Math.round((adjusted + occExtra + kitchenExtra) / 100) * 100 : 0;
    var kw = total / K.btuPerKw;
    var tons = total / 12000;

    var rec = 0;
    for (var i = 0; i < SIZES.length; i++) {
      if (SIZES[i] >= total - 1) { rec = SIZES[i]; break; }
    }

    document.getElementById('r-primary').textContent = NM.fmt(m ? kw : total, m ? 2 : 0);
    document.getElementById('r-primary-unit').textContent = m ? 'kW' : 'BTU/h';
    var recText = rec > 0
      ? 'recommended ' + NM.fmt(rec, 0) + ' BTU/h unit'
      : (total > 0 ? 'over 60,000 BTU/h \u2014 use multiple units' : 'enter room dimensions');
    document.getElementById('r-sub').textContent = m
      ? '= ' + NM.fmt(total, 0) + ' BTU/h \u00b7 ' + NM.fmt(tons, 2) + ' ton \u00b7 ' + recText
      : '= ' + NM.fmt(kw, 2) + ' kW \u00b7 ' + NM.fmt(tons, 2) + ' ton \u00b7 ' + recText;

    document.getElementById('r-area').textContent = NM.fmt(area, 0) + ' sq ft \u00b7 ' + NM.fmt(areaM2, 1) + ' m\u00b2';
    document.getElementById('r-kw').textContent = NM.fmt(kw, 2) + ' kW';
    document.getElementById('r-btu').textContent = NM.fmt(total, 0) + ' BTU/h';
    document.getElementById('r-tons').textContent = NM.fmt(tons, 2) + ' ton';
    document.getElementById('r-base').textContent = NM.fmt(base, 0) + ' BTU/h';
    document.getElementById('r-rec').textContent = rec > 0
      ? NM.fmt(rec, 0) + ' BTU/h (' + NM.fmt(rec / 12000, 2) + ' ton)'
      : (total > 0 ? 'Multiple units' : '\u2014');

    var line1;
    var line2;
    if (!m) {
      line1 = 'Base: ' + NM.fmt(area, 0) + ' sq ft \u00d7 20 BTU/sq ft \u00d7 (' + NM.fmt(state.h, 2) + ' ft \u00f7 8 ft) = ' + NM.fmt(base, 0) + ' BTU/h';
    } else {
      line1 = 'Base: ' + NM.fmt(areaM2, 1) + ' m\u00b2 \u00d7 215 BTU/m\u00b2 \u00d7 (' + NM.fmt(state.h * K.ftToM, 2) + ' m \u00f7 2.44 m) = ' + NM.fmt(base, 0) + ' BTU/h';
    }
    line2 = 'Adjust: ' + NM.fmt(adjusted, 0) + ' (' + NM.fmt(base, 0) + ' \u00d7 sun ' + sunF.toFixed(2) + ' \u00d7 insulation ' + insulF.toFixed(2) +
      ' \u00d7 climate ' + climateF.toFixed(2) + ') + occupants ' + occExtra + ' + kitchen ' + kitchenExtra + ' = ' +
      NM.fmt(total, 0) + ' BTU/h (' + NM.fmt(kw, 2) + ' kW)';
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('h', NM.inputValue(m ? state.h * K.ftToM : state.h, 2));
    p.set('sun', state.sun);
    p.set('insul', state.insul);
    p.set('climate', state.climate);
    p.set('occ', String(state.occ));
    p.set('kitchen', state.kitchen ? '1' : '0');
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = ['l', 'w', 'h', 'sun', 'insul', 'climate', 'occ', 'kitchen'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    var qFt = function (k) { return m0 ? NM.num(qp.get(k)) / K.ftToM : NM.num(qp.get(k)); };
    if (qp.has('l')) { state.l = qFt('l'); }
    if (qp.has('w')) { state.w = qFt('w'); }
    if (qp.has('h')) { state.h = qFt('h'); }
    if (qp.has('sun')) { state.sun = qp.get('sun'); }
    if (qp.has('insul')) { state.insul = qp.get('insul'); }
    if (qp.has('climate')) { state.climate = qp.get('climate'); }
    if (qp.has('occ')) { state.occ = NM.num(qp.get('occ')); }
    if (qp.has('kitchen')) { state.kitchen = qp.get('kitchen') === '1' || qp.get('kitchen') === 'true'; }
  } else {
    var saved = NM.load('btu');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'h', 'occ'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (typeof saved.sun === 'string') { state.sun = saved.sun; }
      if (typeof saved.insul === 'string') { state.insul = saved.insul; }
      if (typeof saved.climate === 'string') { state.climate = saved.climate; }
      if (typeof saved.kitchen === 'boolean') { state.kitchen = saved.kitchen; }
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
    NM.store('btu', state);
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
