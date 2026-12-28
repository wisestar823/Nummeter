/* NumMeter — Sheathing Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('sheath-form');
  var f = {
    len: document.getElementById('sh-len'),
    wid: document.getElementById('sh-wid'),
    count: document.getElementById('sh-count'),
    sheet: document.getElementById('sh-sheet'),
    pitch: document.getElementById('sh-pitch'),
    waste: document.getElementById('sh-waste')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { length: 32, width: 24, count: 1, sheet: 32, pitch: 0, waste: 10 };
  var SHEET_LABEL = { '32': '4 \u00d7 8 ft (32 sq ft)', '36': '4 \u00d7 9 ft (36 sq ft)', '40': '4 \u00d7 10 ft (40 sq ft)', '48': '4 \u00d7 12 ft (48 sq ft)' };
  var state = { length: 32, width: 24, count: 1, sheet: 32, pitch: 0, waste: 10 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function sqft(v, d) { return NM.fmt(v, d) + ' sq ft \u00b7 ' + NM.fmt(v * K.sqftToM2, d) + ' m\u00b2'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.wid.value = NM.inputValue(m ? state.width * K.ftToM : state.width, 2);
    f.count.value = NM.inputValue(state.count, 0);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.width = clamp(m ? NM.num(f.wid.value) / K.ftToM : NM.num(f.wid.value));
    state.count = Math.max(0, Math.floor(NM.num(f.count.value)));
    state.sheet = NM.num(f.sheet.value) || DEFAULTS.sheet;
    state.pitch = NM.num(f.pitch.value);
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var slope = state.pitch / 12;
    var factor = state.pitch > 0 ? Math.sqrt(1 + slope * slope) : 1;
    var plan = state.length * state.width * state.count;
    var area = plan * factor;
    var wasteArea = area * (1 + state.waste / 100);
    var sheets = state.sheet > 0 ? ceilSafe(wasteArea / state.sheet) : 0;
    var bought = sheets * state.sheet;
    var left = Math.max(0, bought - wasteArea);

    document.getElementById('r-primary').textContent = NM.fmt(sheets, 0);
    document.getElementById('r-primary-unit').textContent = 'sheets';
    document.getElementById('r-sub').textContent =
      NM.fmt(sheets, 0) + ' sheets of ' + (SHEET_LABEL[String(state.sheet)] || (NM.fmt(state.sheet, 0) + ' sq ft')) + ' \u00b7 ' +
      NM.fmt(wasteArea, 1) + ' sq ft with ' + NM.fmt(state.waste, 1) + '% waste \u00b7 ' + NM.fmt(factor, 4) + ' slope factor';
    document.getElementById('r-area').textContent = sqft(plan, 1);
    document.getElementById('r-factor').textContent = NM.fmt(factor, 4);
    document.getElementById('r-sloped').textContent = sqft(area, 1);
    document.getElementById('r-waste-area').textContent = sqft(wasteArea, 1);
    document.getElementById('r-sheet').textContent = sqft(state.sheet, 2);
    document.getElementById('r-sheets').textContent = NM.fmt(sheets, 0);
    document.getElementById('r-bought').textContent = sqft(bought, 1);
    document.getElementById('r-left').textContent = sqft(left, 1);
    document.getElementById('r-note').textContent =
      'Area = length \u00d7 width \u00d7 count \u00d7 slope factor. Slope factor \u221a(1 + (' + NM.fmt(state.pitch, 0) + ' \u00f7 12)\u00b2) = ' + NM.fmt(factor, 4) +
      '. Sheets = ceil(area \u00d7 (1 + waste \u00f7 100) \u00f7 ' + NM.fmt(state.sheet, 0) + ' sq ft per sheet). Layout, clips and fasteners are not included.';

    document.getElementById('f-line-1').textContent =
      'Flat area: ' + NM.fmt(state.length, 2) + ' \u00d7 ' + NM.fmt(state.width, 2) + ' \u00d7 ' + NM.fmt(state.count, 0) + ' = ' + NM.fmt(plan, 1) + ' sq ft';
    document.getElementById('f-line-2').textContent =
      'Slope factor: \u221a(1 + (' + NM.fmt(state.pitch, 0) + ' \u00f7 12)\u00b2) = ' + NM.fmt(factor, 4) + ' \u2192 ' + NM.fmt(area, 1) + ' sq ft';
    document.getElementById('f-line-3').textContent =
      'With waste: ' + NM.fmt(area, 1) + ' \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' = ' + NM.fmt(wasteArea, 1) + ' sq ft';
    document.getElementById('f-line-4').textContent =
      'Sheets: ceil(' + NM.fmt(wasteArea, 1) + ' \u00f7 ' + NM.fmt(state.sheet, 0) + ') = ' + sheets + ' sheets (bought ' +
      NM.fmt(bought, 1) + ' sq ft, ' + NM.fmt(left, 1) + ' sq ft left)';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('wid', NM.inputValue(m ? state.width * K.ftToM : state.width, 2));
    p.set('count', String(state.count));
    p.set('sheet', String(state.sheet));
    p.set('pitch', String(state.pitch));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'wid', 'count', 'sheet', 'pitch', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('wid')) { state.width = clamp(m0 ? NM.num(qp.get('wid')) / K.ftToM : NM.num(qp.get('wid'))); }
    if (qp.has('count')) { state.count = Math.max(0, Math.floor(NM.num(qp.get('count')))); }
    if (qp.has('sheet')) { state.sheet = NM.num(qp.get('sheet')) || DEFAULTS.sheet; }
    if (qp.has('pitch')) { state.pitch = Math.max(0, NM.num(qp.get('pitch'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
  } else {
    var saved = NM.load('sheathing');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  f.sheet.value = String(state.sheet);
  f.pitch.value = String(state.pitch);

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.sheet) {
      state.sheet = NM.num(f.sheet.value) || DEFAULTS.sheet;
    } else if (e.target === f.pitch) {
      state.pitch = Math.max(0, NM.num(f.pitch.value));
    } else {
      readInputs();
    }
    NM.store('sheathing', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.sheet && document.activeElement !== f.pitch) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
