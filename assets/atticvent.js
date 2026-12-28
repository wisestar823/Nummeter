/* NumMeter — Attic Ventilation Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('attic-form');
  var f = {
    area: document.getElementById('av-area'),
    ratio: document.getElementById('av-ratio'),
    ridge: document.getElementById('av-ridge'),
    soffit: document.getElementById('av-soffit')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { area: 1500, ratio: 150, ridge: 12, soffit: 40 };
  var state = { area: 1500, ratio: 150, ridge: 12, soffit: 40 };
  var SQIN_CM2 = 6.4516;
  var RATE_CM2_M = SQIN_CM2 / K.ftToM; /* sq in/ft -> cm2/m */

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function sqin(v) { return NM.fmt(v, 0) + ' sq in \u00b7 ' + NM.fmt(v * SQIN_CM2, 0) + ' cm\u00b2'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.area.value = NM.inputValue(m ? state.area * K.sqftToM2 : state.area, 2);
    f.ridge.value = NM.inputValue(m ? state.ridge * RATE_CM2_M : state.ridge, 2);
    f.soffit.value = NM.inputValue(m ? state.soffit * SQIN_CM2 : state.soffit, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'sqft' ? (m ? 'm\u00b2' : 'sq ft')
        : kind === 'nfaRate' ? (m ? 'cm\u00b2/m' : 'sq in/ft')
        : kind === 'sqin' ? (m ? 'cm\u00b2' : 'sq in') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.area = clamp(m ? NM.num(f.area.value) / K.sqftToM2 : NM.num(f.area.value));
    state.ratio = NM.num(f.ratio.value) || DEFAULTS.ratio;
    state.ridge = clamp(m ? NM.num(f.ridge.value) / RATE_CM2_M : NM.num(f.ridge.value));
    state.soffit = clamp(m ? NM.num(f.soffit.value) / SQIN_CM2 : NM.num(f.soffit.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var reqSqft = state.area / state.ratio;
    var reqSqin = reqSqft * 144;
    var intake = reqSqin * 0.5;
    var exhaust = reqSqin * 0.5;
    var soffitCount = state.soffit > 0 ? ceilSafe(intake / state.soffit) : 0;
    var ridgeFt = state.ridge > 0 ? exhaust / state.ridge : 0;
    var upperMin = reqSqin * 0.4;
    var upperMax = reqSqin * 0.5;

    document.getElementById('r-primary').textContent = m ? NM.fmt(reqSqin * SQIN_CM2, 0) : NM.fmt(reqSqin, 0);
    document.getElementById('r-primary-unit').textContent = m ? 'cm\u00b2 NFA' : 'sq in NFA';
    document.getElementById('r-sub').textContent = m
      ? NM.fmt(reqSqin * SQIN_CM2, 0) + ' cm\u00b2 NFA (' + NM.fmt(reqSqft * K.sqftToM2, 2) + ' m\u00b2) \u00b7 ' + soffitCount + ' soffit vents + ' +
        NM.fmt(ridgeFt * K.ftToM, 1) + ' m ridge vent \u00b7 ratio 1/' + NM.fmt(state.ratio, 0)
      : NM.fmt(reqSqin, 0) + ' sq in NFA (' + NM.fmt(reqSqft, 2) + ' sq ft) \u00b7 ' + soffitCount + ' soffit vents + ' +
        NM.fmt(ridgeFt, 1) + ' ft ridge vent \u00b7 ratio 1/' + NM.fmt(state.ratio, 0);
    document.getElementById('r-area').textContent =
      NM.fmt(state.area, 0) + ' sq ft \u00b7 ' + NM.fmt(state.area * K.sqftToM2, 1) + ' m\u00b2';
    document.getElementById('r-req').textContent =
      NM.fmt(reqSqft, 2) + ' sq ft \u00b7 ' + NM.fmt(reqSqin, 0) + ' sq in \u00b7 ' + NM.fmt(reqSqft * K.sqftToM2, 2) + ' m\u00b2';
    document.getElementById('r-intake').textContent = sqin(intake);
    document.getElementById('r-exhaust').textContent = sqin(exhaust);
    document.getElementById('r-soffit').textContent = soffitCount + ' vents';
    document.getElementById('r-ridge').textContent =
      NM.fmt(ridgeFt, 1) + ' ft \u00b7 ' + NM.fmt(ridgeFt * K.ftToM, 1) + ' m';
    document.getElementById('r-upper').textContent = NM.fmt(upperMin, 0) + ' \u2013 ' + NM.fmt(upperMax, 0) + ' sq in';
    document.getElementById('r-note').textContent =
      'Required NFA = attic area \u00f7 ' + NM.fmt(state.ratio, 0) + ' = ' + NM.fmt(reqSqft, 2) + ' sq ft (' + NM.fmt(reqSqin, 0) +
      ' sq in). Balanced 50/50 intake and exhaust; IRC R806.2 allows 40\u201350% at upper vents for the 1/300 reduction. Use each vent\u2019s rated net free area.';

    document.getElementById('f-line-1').textContent =
      'Required NFA: ' + NM.fmt(state.area, 0) + ' sq ft \u00f7 ' + NM.fmt(state.ratio, 0) + ' = ' + NM.fmt(reqSqft, 2) +
      ' sq ft \u00d7 144 = ' + NM.fmt(reqSqin, 0) + ' sq in';
    document.getElementById('f-line-2').textContent =
      'Split 50/50: intake ' + NM.fmt(intake, 0) + ' sq in \u00b7 exhaust ' + NM.fmt(exhaust, 0) + ' sq in (upper vents 40\u201350% = ' +
      NM.fmt(upperMin, 0) + '\u2013' + NM.fmt(upperMax, 0) + ' sq in)';
    document.getElementById('f-line-3').textContent =
      'Soffit vents: ceil(' + NM.fmt(intake, 0) + ' \u00f7 ' + NM.fmt(state.soffit, 0) + ' sq in per vent) = ' + soffitCount + ' vents';
    document.getElementById('f-line-4').textContent =
      'Ridge vent: ' + NM.fmt(exhaust, 0) + ' sq in \u00f7 ' + NM.fmt(state.ridge, 1) + ' sq in per ft = ' + NM.fmt(ridgeFt, 1) + ' linear ft';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('area', NM.inputValue(m ? state.area * K.sqftToM2 : state.area, 2));
    p.set('ratio', String(state.ratio));
    p.set('ridge', NM.inputValue(m ? state.ridge * RATE_CM2_M : state.ridge, 2));
    p.set('soffit', NM.inputValue(m ? state.soffit * SQIN_CM2 : state.soffit, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['area', 'ratio', 'ridge', 'soffit'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('area')) { state.area = clamp(m0 ? NM.num(qp.get('area')) / K.sqftToM2 : NM.num(qp.get('area'))); }
    if (qp.has('ratio')) { state.ratio = NM.num(qp.get('ratio')) || DEFAULTS.ratio; }
    if (qp.has('ridge')) { state.ridge = clamp(m0 ? NM.num(qp.get('ridge')) / RATE_CM2_M : NM.num(qp.get('ridge'))); }
    if (qp.has('soffit')) { state.soffit = clamp(m0 ? NM.num(qp.get('soffit')) / SQIN_CM2 : NM.num(qp.get('soffit'))); }
  } else {
    var saved = NM.load('atticvent');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.ridge > 0)) { state.ridge = DEFAULTS.ridge; }
  if (!(state.soffit > 0)) { state.soffit = DEFAULTS.soffit; }
  f.ratio.value = String(state.ratio);

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.ratio) {
      state.ratio = NM.num(f.ratio.value) || DEFAULTS.ratio;
    } else {
      readInputs();
    }
    NM.store('atticvent', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.ratio) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
