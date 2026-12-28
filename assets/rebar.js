/* NumMeter — Rebar Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('rebar-form');
  var f = {
    len: document.getElementById('rb-len'),
    wid: document.getElementById('rb-wid'),
    space: document.getElementById('rb-space'),
    size: document.getElementById('rb-size'),
    cover: document.getElementById('rb-cover'),
    waste: document.getElementById('rb-waste')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { length: 20, width: 20, spacing: 12, bar: 0.668, cover: 3, waste: 10 };
  var state = { length: 20, width: 20, spacing: 12, bar: 0.668, cover: 3, waste: 10 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function lft(ft, d) { return NM.fmt(ft, d) + ' ft \u00b7 ' + NM.fmt(ft * K.ftToM, d) + ' m'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.wid.value = NM.inputValue(m ? state.width * K.ftToM : state.width, 2);
    f.space.value = NM.inputValue(m ? state.spacing * K.inToCm : state.spacing, 2);
    f.cover.value = NM.inputValue(m ? state.cover * K.inToCm : state.cover, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.width = clamp(m ? NM.num(f.wid.value) / K.ftToM : NM.num(f.wid.value));
    state.spacing = clamp(m ? NM.num(f.space.value) / K.inToCm : NM.num(f.space.value));
    state.bar = NM.num(f.size.value) || DEFAULTS.bar;
    state.cover = Math.max(0, m ? NM.num(f.cover.value) / K.inToCm : NM.num(f.cover.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var coverFt = state.cover / 12;
    var usableL = Math.max(0, state.length - 2 * coverFt);
    var usableW = Math.max(0, state.width - 2 * coverFt);
    var spFt = state.spacing / 12;
    var barsLen = spFt > 0 && usableW > 0 ? Math.floor(usableW / spFt + 1e-9) + 1 : 0;
    var barsWid = spFt > 0 && usableL > 0 ? Math.floor(usableL / spFt + 1e-9) + 1 : 0;
    var lenA = usableL;
    var lenB = usableW;
    var linear = barsLen * lenA + barsWid * lenB;
    var total = linear * (1 + state.waste / 100);
    var weightLb = total * state.bar;
    var weightKg = weightLb * K.lbToKg;
    var stock = total > 0 ? ceilSafe(total / 20) : 0;
    var kgPerM = state.bar * K.lbToKg / K.ftToM;
    var totalBars = barsLen + barsWid;

    document.getElementById('r-primary').textContent = NM.fmt(totalBars, 0);
    document.getElementById('r-primary-unit').textContent = 'bars';
    document.getElementById('r-sub').textContent =
      NM.fmt(totalBars, 0) + ' bars \u00b7 ' + NM.fmt(total, 0) + ' ft total \u00b7 ' + NM.fmt(weightLb, 0) + ' lb \u00b7 ' +
      NM.fmt(state.bar, 3) + ' lb/ft bar at ' + NM.fmt(state.spacing, 0) + ' in o.c. \u00b7 ' + NM.fmt(lenA, 2) + ' ft each way';
    document.getElementById('r-bars-len').textContent = barsLen + ' bars \u00d7 ' + NM.fmt(lenA, 2) + ' ft';
    document.getElementById('r-bars-wid').textContent = barsWid + ' bars \u00d7 ' + NM.fmt(lenB, 2) + ' ft';
    document.getElementById('r-linear').textContent = lft(linear, 1);
    document.getElementById('r-total').textContent = lft(total, 1);
    document.getElementById('r-weight').textContent = NM.fmt(weightLb, 0) + ' lb \u00b7 ' + NM.fmt(weightKg, 1) + ' kg';
    document.getElementById('r-unit').textContent = NM.fmt(state.bar, 3) + ' lb/ft \u00b7 ' + NM.fmt(kgPerM, 3) + ' kg/m';
    document.getElementById('r-stock').textContent = NM.fmt(stock, 0) + ' bars';
    document.getElementById('r-note').textContent =
      'Bars each way = floor((dimension \u2212 2 \u00d7 cover) \u00f7 spacing) + 1. Each bar is cut to the dimension minus cover on both ends. ' +
      'The ' + NM.fmt(state.waste, 0) + '% allowance covers lap splices and cutting waste; stock-bar count rounds total length up to 20 ft (6.1 m) bars.';

    document.getElementById('f-line-1').textContent =
      'Bars along the length: floor((' + NM.fmt(state.width, 2) + ' \u2212 2 \u00d7 ' + NM.fmt(coverFt, 2) + ') \u00f7 ' + NM.fmt(spFt, 2) + ') + 1 = ' +
      barsLen + ' bars, each ' + NM.fmt(lenA, 2) + ' ft';
    document.getElementById('f-line-2').textContent =
      'Bars across the width: floor((' + NM.fmt(state.length, 2) + ' \u2212 2 \u00d7 ' + NM.fmt(coverFt, 2) + ') \u00f7 ' + NM.fmt(spFt, 2) + ') + 1 = ' +
      barsWid + ' bars, each ' + NM.fmt(lenB, 2) + ' ft';
    document.getElementById('f-line-3').textContent =
      'Total length: ((' + barsLen + ' \u00d7 ' + NM.fmt(lenA, 2) + ') + (' + barsWid + ' \u00d7 ' + NM.fmt(lenB, 2) + ')) = ' +
      NM.fmt(linear, 1) + ' ft \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' = ' + NM.fmt(total, 1) + ' ft';
    document.getElementById('f-line-4').textContent =
      'Weight: ' + NM.fmt(total, 1) + ' ft \u00d7 ' + NM.fmt(state.bar, 3) + ' lb/ft = ' + NM.fmt(weightLb, 1) + ' lb (' +
      NM.fmt(weightKg, 1) + ' kg) \u00b7 ' + NM.fmt(stock, 0) + ' \u00d7 20 ft stock bars';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('wid', NM.inputValue(m ? state.width * K.ftToM : state.width, 2));
    p.set('space', NM.inputValue(m ? state.spacing * K.inToCm : state.spacing, 2));
    p.set('size', String(state.bar));
    p.set('cover', NM.inputValue(m ? state.cover * K.inToCm : state.cover, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'wid', 'space', 'size', 'cover', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('wid')) { state.width = clamp(m0 ? NM.num(qp.get('wid')) / K.ftToM : NM.num(qp.get('wid'))); }
    if (qp.has('space')) { state.spacing = clamp(m0 ? NM.num(qp.get('space')) / K.inToCm : NM.num(qp.get('space'))); }
    if (qp.has('size')) { state.bar = NM.num(qp.get('size')) || DEFAULTS.bar; }
    if (qp.has('cover')) { state.cover = Math.max(0, m0 ? NM.num(qp.get('cover')) / K.inToCm : NM.num(qp.get('cover'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    f.size.value = String(state.bar);
  } else {
    var saved = NM.load('rebar');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.spacing > 0)) { state.spacing = DEFAULTS.spacing; }
  f.size.value = String(state.bar);

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.size) {
      state.bar = NM.num(f.size.value) || DEFAULTS.bar;
    } else {
      readInputs();
    }
    NM.store('rebar', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.size) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
