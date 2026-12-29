/* NumMeter — Voltage Drop Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('vdrop-form');
  var f = {
    volt: document.getElementById('vd-volt'),
    amp: document.getElementById('vd-amp'),
    len: document.getElementById('vd-len'),
    mat: document.getElementById('vd-mat'),
    size: document.getElementById('vd-size'),
    phase: document.getElementById('vd-phase'),
    limit: document.getElementById('vd-limit')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { volts: 240, amps: 20, length: 100, mat: 'cu', size: '12', phase: 1, limit: 3 };
  var state = { volts: 240, amps: 20, length: 100, mat: 'cu', size: '12', phase: 1, limit: 3 };

  /* NEC Chapter 9, Table 8 — DC resistance at 75 deg C, stranded conductors, ohms per 1,000 ft. */
  var R_CU = {
    '14': 3.14, '12': 1.98, '10': 1.24, '8': 0.778, '6': 0.491, '4': 0.308, '3': 0.245, '2': 0.194, '1': 0.154,
    '1/0': 0.122, '2/0': 0.0967, '3/0': 0.0766, '4/0': 0.0608, '250': 0.0515, '300': 0.0429, '350': 0.0367,
    '400': 0.0321, '500': 0.0258
  };
  var R_AL = {
    '12': 3.25, '10': 2.04, '8': 1.28, '6': 0.808, '4': 0.508, '3': 0.403, '2': 0.319, '1': 0.253, '1/0': 0.201,
    '2/0': 0.159, '3/0': 0.126, '4/0': 0.1, '250': 0.0847, '300': 0.0707, '350': 0.0605, '400': 0.0529, '500': 0.0424
  };
  var SIZES = ['14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0', '250', '300', '350', '400', '500'];
  var MM2 = {
    '14': '2.08', '12': '3.31', '10': '5.26', '8': '8.37', '6': '13.3', '4': '21.2', '3': '26.7', '2': '33.6',
    '1': '42.4', '1/0': '53.5', '2/0': '67.4', '3/0': '85', '4/0': '107', '250': '127', '300': '152', '350': '177',
    '400': '203', '500': '253'
  };
  var LABEL = {};
  for (var si = 0; si < SIZES.length; si++) {
    var sz = SIZES[si];
    LABEL[sz] = (sz === '250' || sz === '300' || sz === '350' || sz === '400' || sz === '500') ? sz + ' kcmil' : sz + ' AWG';
  }

  function clamp(v) { return v > 0 ? v : 0; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.volt.value = NM.inputValue(state.volts, 2);
    f.amp.value = NM.inputValue(state.amps, 2);
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.limit.value = NM.inputValue(state.limit, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.volts = Math.max(0, NM.num(f.volt.value));
    state.amps = Math.max(0, NM.num(f.amp.value));
    state.length = Math.max(0, m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.limit = Math.max(0, NM.num(f.limit.value));
    state.mat = f.mat.value === 'al' ? 'al' : 'cu';
    state.size = LABEL[f.size.value] ? f.size.value : DEFAULTS.size;
    state.phase = NM.num(f.phase.value) === 3 ? 3 : 1;
  }

  function calculate() {
    var table = state.mat === 'cu' ? R_CU : R_AL;
    var r = table.hasOwnProperty(state.size) ? table[state.size] : null;
    var isThree = state.phase === 3;
    var mult = isThree ? Math.sqrt(3) : 2;
    var matName = state.mat === 'cu' ? 'copper' : 'aluminum';

    if (r === null) {
      document.getElementById('r-primary').textContent = '\u2014';
      document.getElementById('r-primary-unit').textContent = '% drop';
      document.getElementById('r-sub').textContent =
        'Aluminum is not listed below 12 AWG in NEC Chapter 9 Table 8 \u2014 choose 12 AWG or larger.';
      ['r-res', 'r-drop-v', 'r-drop-p', 'r-load-v', 'r-loss'].forEach(function (id) { document.getElementById(id).textContent = '\u2014'; });
      document.getElementById('r-size').textContent = LABEL[state.size] + ' \u00b7 ' + MM2[state.size] + ' mm\u00b2';
      document.getElementById('r-status').textContent = 'Not listed for aluminum';
      document.getElementById('r-best').textContent = '\u2014';
      document.getElementById('r-note').textContent = 'Aluminum conductors start at 12 AWG. Pick 12 AWG or larger for aluminum.';
      document.getElementById('f-line-1').textContent = 'R: not listed for aluminum at this size';
      document.getElementById('f-line-2').textContent = '\u2014';
      document.getElementById('f-line-3').textContent = '\u2014';
      document.getElementById('f-line-4').textContent = '\u2014';
      return;
    }

    var vd = mult * state.amps * state.length * r / 1000;
    var pct = state.volts > 0 ? vd / state.volts * 100 : 0;
    var loadV = state.volts - vd;
    var loss = (isThree ? Math.sqrt(3) : 1) * vd * state.amps;
    var ok = pct <= state.limit + 1e-9;
    var best = null;
    var bestPct = null;
    for (var i = 0; i < SIZES.length; i++) {
      var s = SIZES[i];
      if (!table.hasOwnProperty(s)) { continue; }
      var p2 = state.volts > 0 ? mult * state.amps * state.length * table[s] / 1000 / state.volts * 100 : 0;
      if (p2 <= state.limit + 1e-9) { best = s; bestPct = p2; break; }
    }

    document.getElementById('r-primary').textContent = NM.fmt(pct, 2);
    document.getElementById('r-primary-unit').textContent = '% drop';
    document.getElementById('r-sub').textContent =
      NM.fmt(pct, 2) + '% drop \u00b7 ' + NM.fmt(vd, 2) + ' V \u00b7 ' + NM.fmt(loadV, 2) + ' V at load \u00b7 ' + LABEL[state.size] + ' (' +
      MM2[state.size] + ' mm\u00b2) ' + matName + ', ' + (isThree ? 'three-phase' : 'single-phase') + ', ' + NM.fmt(state.length, 0) + ' ft, ' + NM.fmt(state.amps, 0) + ' A';
    document.getElementById('r-size').textContent = LABEL[state.size] + ' \u00b7 ' + MM2[state.size] + ' mm\u00b2';
    document.getElementById('r-res').textContent = NM.fmt(r, 3) + ' \u03a9/kft \u00b7 ' + NM.fmt(r * 3.28084, 3) + ' \u03a9/km';
    document.getElementById('r-drop-v').textContent = NM.fmt(vd, 2) + ' V';
    document.getElementById('r-drop-p').textContent = NM.fmt(pct, 2) + '%';
    document.getElementById('r-load-v').textContent = NM.fmt(loadV, 2) + ' V';
    document.getElementById('r-loss').textContent = NM.fmt(loss, 1) + ' W';
    document.getElementById('r-status').textContent = ok
      ? 'OK \u2014 within ' + NM.fmt(state.limit, 1) + '%'
      : 'Over the ' + NM.fmt(state.limit, 1) + '% limit';
    document.getElementById('r-best').textContent = best
      ? LABEL[best] + ' \u00b7 ' + MM2[best] + ' mm\u00b2 (' + NM.fmt(bestPct, 2) + '%)'
      : 'No size in the table';
    document.getElementById('r-note').textContent =
      'Resistance from NEC Chapter 9 Table 8 (stranded ' + matName + ', 75\u00b0C DC). Vd = ' + (isThree ? '\u221a3' : '2') +
      ' \u00d7 L \u00d7 I \u00d7 R \u00f7 1,000. ' + (ok ? 'Within' : 'Over') + ' the ' + NM.fmt(state.limit, 1) +
      '% limit. This tool does not check ampacity \u2014 confirm wire size for ampacity (NEC 310.16) and terminals.';

    document.getElementById('f-line-1').textContent =
      'R = ' + NM.fmt(r, 3) + ' \u03a9/kft (NEC Chapter 9 Table 8, stranded ' + (state.mat === 'cu' ? 'uncoated copper' : 'aluminum') + ', 75\u00b0C)';
    document.getElementById('f-line-2').textContent =
      'Vd = ' + (isThree ? '\u221a3' : '2') + ' \u00d7 ' + NM.fmt(state.amps, 0) + ' \u00d7 ' + NM.fmt(state.length, 0) + ' \u00d7 ' + NM.fmt(r, 3) +
      ' \u00f7 1,000 = ' + NM.fmt(vd, 2) + ' V (' + (isThree ? 'three-phase' : 'single-phase') + ')';
    document.getElementById('f-line-3').textContent =
      '% drop = ' + NM.fmt(vd, 2) + ' \u00f7 ' + NM.fmt(state.volts, 0) + ' \u00d7 100 = ' + NM.fmt(pct, 2) + '%';
    document.getElementById('f-line-4').textContent =
      'Voltage at load = ' + NM.fmt(state.volts, 0) + ' \u2212 ' + NM.fmt(vd, 2) + ' = ' + NM.fmt(loadV, 2) + ' V \u00b7 smallest size within ' +
      NM.fmt(state.limit, 1) + '%: ' + (best ? LABEL[best] + ' \u00b7 ' + MM2[best] + ' mm\u00b2 (' + NM.fmt(bestPct, 2) + '%)' : 'none in the table');
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('volt', NM.inputValue(state.volts, 2));
    p.set('amp', NM.inputValue(state.amps, 2));
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('mat', state.mat);
    p.set('size', state.size);
    p.set('phase', String(state.phase));
    p.set('limit', NM.inputValue(state.limit, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['volt', 'amp', 'len', 'mat', 'size', 'phase', 'limit'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('volt')) { state.volts = Math.max(0, NM.num(qp.get('volt'))); }
    if (qp.has('amp')) { state.amps = Math.max(0, NM.num(qp.get('amp'))); }
    if (qp.has('len')) { state.length = Math.max(0, m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('mat')) { state.mat = qp.get('mat') === 'al' ? 'al' : 'cu'; }
    if (qp.has('size') && LABEL[qp.get('size')]) { state.size = qp.get('size'); }
    if (qp.has('phase')) { state.phase = NM.num(qp.get('phase')) === 3 ? 3 : 1; }
    if (qp.has('limit')) { state.limit = Math.max(0, NM.num(qp.get('limit'))); }
  } else {
    var saved = NM.load('voltagedrop');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (k === 'mat') { if (saved.mat === 'cu' || saved.mat === 'al') { state.mat = saved.mat; } }
        else if (k === 'size') { if (LABEL[saved.size]) { state.size = saved.size; } }
        else if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.volts > 0)) { state.volts = DEFAULTS.volts; }
  f.mat.value = state.mat;
  f.size.value = state.size;
  f.phase.value = String(state.phase);

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.mat) {
      state.mat = f.mat.value === 'al' ? 'al' : 'cu';
    } else if (e.target === f.size) {
      state.size = LABEL[f.size.value] ? f.size.value : DEFAULTS.size;
    } else if (e.target === f.phase) {
      state.phase = NM.num(f.phase.value) === 3 ? 3 : 1;
    } else {
      readInputs();
    }
    NM.store('voltagedrop', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.mat && document.activeElement !== f.size && document.activeElement !== f.phase) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
