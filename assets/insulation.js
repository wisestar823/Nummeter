/* NumMeter — Insulation R-Value Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var RSI_PER_R = 1 / 5.678;

  var MATS = {
    'fiberglass-batt': { r: 3.2, label: 'Fiberglass batt', unit: 'piece' },
    'mineral-wool': { r: 3.7, label: 'Mineral wool batt', unit: 'piece' },
    'fiberglass-loose': { r: 2.5, label: 'Loose-fill fiberglass', unit: 'bag', bagVol: 20 },
    'cellulose': { r: 3.7, label: 'Blown-in cellulose', unit: 'bag', bagVol: 12.5 },
    'spray-closed': { r: 6.5, label: 'Closed-cell spray foam', unit: 'boardft' },
    'spray-open': { r: 3.6, label: 'Open-cell spray foam', unit: 'boardft' },
    'eps': { r: 4.0, label: 'EPS rigid foam board', unit: 'sheet' },
    'xps': { r: 5.0, label: 'XPS rigid foam board', unit: 'sheet' },
    'polyiso': { r: 6.0, label: 'Polyiso rigid foam board', unit: 'sheet' }
  };
  var ORDER = ['fiberglass-batt', 'mineral-wool', 'fiberglass-loose', 'cellulose', 'spray-closed', 'spray-open', 'eps', 'xps', 'polyiso'];

  var form = document.getElementById('ins-form');
  var f = {
    area: document.getElementById('i-area'),
    cur: document.getElementById('i-cur'),
    target: document.getElementById('i-target'),
    mat: document.getElementById('i-mat')
  };
  var unitEls = document.querySelectorAll('#ins-form [data-u]');
  var DEFAULTS = { area: 1000, cur: 13, target: 49, mat: 'fiberglass-batt' };
  var state = { area: 1000, cur: 13, target: 49, mat: 'fiberglass-batt' };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.area = clamp(state.area);
    state.cur = Math.max(0, state.cur);
    state.target = Math.max(0, state.target);
    if (!MATS[state.mat]) { state.mat = DEFAULTS.mat; }
  }

  function unitText(kind, m) {
    if (kind === 'area') { return m ? 'm\u00b2' : 'sq ft'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.area.value = NM.inputValue(m ? state.area * K.sqftToM2 : state.area, 1);
    f.cur.value = NM.inputValue(state.cur, 1);
    f.target.value = NM.inputValue(state.target, 1);
    f.mat.value = state.mat + '|' + MATS[state.mat].r.toFixed(1);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitText(unitEls[i].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.area = clamp(m ? NM.num(f.area.value) / K.sqftToM2 : NM.num(f.area.value));
    state.cur = Math.max(0, NM.num(f.cur.value));
    state.target = Math.max(0, NM.num(f.target.value));
    var v = (f.mat.value || '').split('|')[0];
    state.mat = MATS[v] ? v : DEFAULTS.mat;
  }

  function calculate() {
    var m = NM.isMetric();
    var mat = MATS[state.mat];
    var need = Math.max(0, state.target - state.cur);
    var thickIn = need / mat.r;
    var thickCm = thickIn * 2.54;
    var volFt3 = state.area * (thickIn / 12);
    var volM3 = volFt3 * K.cuftToM3;
    var areaM2 = state.area * K.sqftToM2;

    document.getElementById('r-primary').textContent = m ? NM.fmt(thickCm, 1) : NM.fmt(thickIn, 2);
    document.getElementById('r-primary-unit').textContent = m ? 'centimeters' : 'inches';
    document.getElementById('r-sub').textContent = need <= 0
      ? 'Your existing R-' + NM.fmt(state.cur, 0) + ' already meets the target R-' + NM.fmt(state.target, 0) + '.'
      : 'R-' + NM.fmt(need, 1) + ' to add (R-' + NM.fmt(state.cur, 0) + ' \u2192 R-' + NM.fmt(state.target, 0) + ') \u00b7 ' +
        NM.fmt(state.area, 0) + ' sq ft \u00b7 ' + mat.label + ' at R-' + mat.r.toFixed(1) + ' per inch';
    document.getElementById('r-need').textContent = m
      ? NM.fmt(need, 1) + ' \u00b7 RSI ' + NM.fmt(need * RSI_PER_R, 2)
      : NM.fmt(need, 1);
    document.getElementById('r-thick').textContent =
      NM.fmt(thickIn, 2) + ' in \u00b7 ' + NM.fmt(thickCm, 1) + ' cm';
    document.getElementById('r-vol').textContent =
      NM.fmt(volFt3, 1) + ' ft\u00b3 \u00b7 ' + NM.fmt(volM3, 2) + ' m\u00b3';
    document.getElementById('r-mat').textContent = mat.label + ' (R-' + mat.r.toFixed(1) + '/in)';
    var qty;
    if (need <= 0) {
      qty = 'Nothing to add';
    } else if (mat.unit === 'piece') {
      qty = '\u2248 ' + NM.fmt(Math.ceil(state.area / 5 - 1e-9), 0) + ' batts (5 sq ft / 0.46 m\u00b2 each)';
    } else if (mat.unit === 'bag') {
      qty = '\u2248 ' + NM.fmt(Math.ceil(volFt3 / mat.bagVol - 1e-9), 0) + ' bags of 25 lb (11.3 kg)';
    } else if (mat.unit === 'boardft') {
      qty = '\u2248 ' + NM.fmt(state.area * thickIn, 0) + ' board-ft (1 sq ft \u00d7 1 in)';
    } else {
      qty = '\u2248 ' + NM.fmt(Math.ceil(state.area / 32 - 1e-9), 0) + ' sheets (4 \u00d7 8 ft / 1.22 \u00d7 2.44 m)';
    }
    document.getElementById('r-qty').textContent = qty;
    document.getElementById('r-after').textContent = 'R-' + NM.fmt(state.cur + need, 0) + ' (RSI ' + NM.fmt((state.cur + need) * RSI_PER_R, 2) + ')';
    document.getElementById('r-note').textContent = need <= 0
      ? 'The existing insulation already meets or exceeds the target R-value.'
      : 'Cavity insulation R-value only \u2014 framing, thermal bridging and air leakage are not included.';

    var line1 = 'R to add: ' + NM.fmt(state.target, 1) + ' target \u2212 ' + NM.fmt(state.cur, 1) + ' existing = ' + NM.fmt(need, 1) + ' R';
    var line2 = 'Thickness: ' + NM.fmt(need, 1) + ' R \u00f7 ' + mat.r.toFixed(1) + ' R/in = ' + NM.fmt(thickIn, 2) +
      ' in (' + NM.fmt(thickCm, 1) + ' cm)';
    var line3;
    if (!m) {
      line3 = 'Volume: ' + NM.fmt(state.area, 0) + ' sq ft \u00d7 ' + NM.fmt(thickIn, 2) + ' in \u00f7 12 = ' +
        NM.fmt(volFt3, 1) + ' ft\u00b3 (' + NM.fmt(volM3, 2) + ' m\u00b3) \u00b7 ' + mat.label;
    } else {
      line3 = 'Volume: ' + NM.fmt(areaM2, 1) + ' m\u00b2 \u00d7 ' + NM.fmt(thickCm, 1) + ' cm \u00f7 100 = ' +
        NM.fmt(volM3, 2) + ' m\u00b3 (' + NM.fmt(volFt3, 1) + ' ft\u00b3) \u00b7 ' + mat.label;
    }
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
    document.getElementById('f-line-3').textContent = line3;
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('area', NM.inputValue(m ? state.area * K.sqftToM2 : state.area, 1));
    p.set('cur', NM.inputValue(state.cur, 1));
    p.set('target', NM.inputValue(state.target, 1));
    p.set('mat', state.mat);
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = ['area', 'cur', 'target', 'mat'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('area')) { state.area = m0 ? NM.num(qp.get('area')) / K.sqftToM2 : NM.num(qp.get('area')); }
    if (qp.has('cur')) { state.cur = NM.num(qp.get('cur')); }
    if (qp.has('target')) { state.target = NM.num(qp.get('target')); }
    if (qp.has('mat') && MATS[qp.get('mat')]) { state.mat = qp.get('mat'); }
  } else {
    var saved = NM.load('insulation');
    if (saved && typeof saved === 'object') {
      ['area', 'cur', 'target'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (MATS[saved.mat]) { state.mat = saved.mat; }
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    NM.store('insulation', state);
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
