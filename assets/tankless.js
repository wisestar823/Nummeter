/* NumMeter — Tankless Water Heater Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('tankless-form');
  var f = {
    region: document.getElementById('tk-region'),
    inlet: document.getElementById('tk-inlet'),
    outlet: document.getElementById('tk-outlet'),
    shower: document.getElementById('tk-shower'),
    sink: document.getElementById('tk-sink'),
    tub: document.getElementById('tk-tub'),
    dish: document.getElementById('tk-dish'),
    washer: document.getElementById('tk-washer')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var REGION_F = { north: 42, central: 52, south: 62, warm: 72 };
  var FIX = { shower: 2.5, sink: 1.5, tub: 4.0, dish: 1.25, washer: 2.0 };
  var FIX_ORDER = ['shower', 'sink', 'tub', 'dish', 'washer'];
  var FIX_NAME = { shower: 'shower', sink: 'sink', tub: 'tub', dish: 'dishwasher', washer: 'washer' };
  var SIZES = [120000, 140000, 160000, 180000, 199000];
  var GPM_TO_LPM = 3.785411784;
  var BTU_TO_KW = 0.00029307107;
  var DEFAULTS = { region: 'central', inlet: 52, outlet: 120, shower: 1, sink: 1, tub: 0, dish: 0, washer: 0 };
  var state = { region: 'central', inlet: 52, outlet: 120, shower: 1, sink: 1, tub: 0, dish: 0, washer: 0 };
  var EPS = 1e-9;

  function toC(fv) { return (fv - 32) * 5 / 9; }
  function fromC(cv) { return cv * 9 / 5 + 32; }
  function clampCount(v) { return Math.max(0, Math.floor(v || 0)); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.region.value = state.region;
    f.inlet.value = NM.inputValue(m ? toC(state.inlet) : state.inlet, 2);
    f.outlet.value = NM.inputValue(m ? toC(state.outlet) : state.outlet, 2);
    f.shower.value = String(state.shower);
    f.sink.value = String(state.sink);
    f.tub.value = String(state.tub);
    f.dish.value = String(state.dish);
    f.washer.value = String(state.washer);
    for (var i = 0; i < unitEls.length; i++) {
      if (unitEls[i].getAttribute('data-u') === 'temp') {
        unitEls[i].textContent = m ? '\u00b0C' : '\u00b0F';
      }
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.inlet = m ? fromC(NM.num(f.inlet.value)) : NM.num(f.inlet.value);
    state.outlet = m ? fromC(NM.num(f.outlet.value)) : NM.num(f.outlet.value);
    state.shower = clampCount(NM.num(f.shower.value));
    state.sink = clampCount(NM.num(f.sink.value));
    state.tub = clampCount(NM.num(f.tub.value));
    state.dish = clampCount(NM.num(f.dish.value));
    state.washer = clampCount(NM.num(f.washer.value));
  }

  function countLabel(n, name) {
    return NM.fmt(n, 0) + ' \u00d7 ' + name;
  }

  function calculate() {
    var m = NM.isMetric();
    var gpm = 0;
    for (var k = 0; k < FIX_ORDER.length; k++) {
      var key = FIX_ORDER[k];
      gpm += state[key] * FIX[key];
    }
    var dtF = Math.max(0, state.outlet - state.inlet);
    var dtC = dtF * 5 / 9;
    var btu = gpm * 500 * dtF;
    var kw = btu * BTU_TO_KW;
    var amps = kw * 1000 / 240;
    var size = null;
    for (var i = 0; i < SIZES.length; i++) {
      if (SIZES[i] >= btu - EPS) { size = SIZES[i]; break; }
    }
    var maxGpm = (size && dtF > 0) ? size / (500 * dtF) : 0;
    var lpm = gpm * GPM_TO_LPM;

    document.getElementById('r-primary').textContent = m ? NM.fmt(lpm, 2) : NM.fmt(gpm, 2);
    document.getElementById('r-primary-unit').textContent = m ? 'L/min' : 'GPM';
    var clsTxt = size ? NM.fmt(size, 0) + ' BTU/h class' : 'above 199,000 BTU/h';
    document.getElementById('r-sub').textContent = m
      ? NM.fmt(lpm, 2) + ' L/min \u00b7 \u0394T ' + NM.fmt(dtC, 1) + '\u00b0C (' + NM.fmt(dtF, 1) + '\u00b0F) \u00b7 ' +
        NM.fmt(btu, 0) + ' BTU/h \u00b7 ' + NM.fmt(kw, 1) + ' kW \u00b7 ' + clsTxt
      : NM.fmt(gpm, 2) + ' GPM \u00b7 \u0394T ' + NM.fmt(dtF, 1) + '\u00b0F (' + NM.fmt(dtC, 1) + '\u00b0C) \u00b7 ' +
        NM.fmt(btu, 0) + ' BTU/h \u00b7 ' + NM.fmt(kw, 1) + ' kW \u00b7 ' + clsTxt;

    document.getElementById('r-delta').textContent = m
      ? NM.fmt(dtC, 1) + '\u00b0C \u00b7 ' + NM.fmt(dtF, 1) + '\u00b0F'
      : NM.fmt(dtF, 1) + '\u00b0F \u00b7 ' + NM.fmt(dtC, 1) + '\u00b0C';
    document.getElementById('r-gpm').textContent = m
      ? NM.fmt(lpm, 2) + ' L/min \u00b7 ' + NM.fmt(gpm, 2) + ' GPM'
      : NM.fmt(gpm, 2) + ' GPM \u00b7 ' + NM.fmt(lpm, 2) + ' L/min';
    document.getElementById('r-btu').textContent = NM.fmt(btu, 0) + ' BTU/h \u00b7 ' + NM.fmt(kw, 1) + ' kW';
    document.getElementById('r-size').textContent = size
      ? NM.fmt(size, 0) + ' BTU/h unit (' + NM.fmt(maxGpm, 2) + ' GPM at this \u0394T)'
      : 'Above 199,000 BTU/h \u2014 two units or a storage tank';

    var parts = [];
    for (var j = 0; j < FIX_ORDER.length; j++) {
      var k2 = FIX_ORDER[j];
      if (state[k2] > 0) {
        var flow = FIX[k2];
        parts.push(countLabel(state[k2], FIX_NAME[k2]) + ' (' + (m ? NM.fmt(flow * GPM_TO_LPM, 1) : NM.fmt(flow, 2)) + ')');
      }
    }
    document.getElementById('r-fixtures').textContent = parts.length
      ? parts.join(' + ') + ' = ' + (m ? NM.fmt(lpm, 2) + ' L/min' : NM.fmt(gpm, 2) + ' GPM')
      : 'No fixtures selected \u2014 enter at least one.';
    document.getElementById('r-elec').textContent = NM.fmt(kw, 1) + ' kW \u00b7 \u2248' + NM.fmt(amps, 0) + ' A at 240 V';
    document.getElementById('r-note').textContent =
      'BTU/h = GPM \u00d7 500 \u00d7 \u0394T. ' + (dtF > 0 ? '' : 'Outlet temperature is not above the inlet temperature. ') +
      'An electric tankless unit this size would draw about ' + NM.fmt(kw, 1) + ' kW (' + NM.fmt(amps, 0) +
      ' A at 240 V). Confirm gas line, venting and altitude derating with the manufacturer.';

    var terms = [];
    for (var t = 0; t < FIX_ORDER.length; t++) {
      var k3 = FIX_ORDER[t];
      if (state[k3] > 0) { terms.push(NM.fmt(state[k3], 0) + ' \u00d7 ' + NM.fmt(FIX[k3], 2)); }
    }
    document.getElementById('f-line-1').textContent = m
      ? '\u0394T = ' + NM.fmt(toC(state.outlet), 1) + '\u00b0C \u2212 ' + NM.fmt(toC(state.inlet), 1) + '\u00b0C = ' +
        NM.fmt(dtC, 1) + '\u00b0C (' + NM.fmt(dtF, 1) + '\u00b0F)'
      : '\u0394T = ' + NM.fmt(state.outlet, 1) + '\u00b0F \u2212 ' + NM.fmt(state.inlet, 1) + '\u00b0F = ' +
        NM.fmt(dtF, 1) + '\u00b0F (' + NM.fmt(dtC, 1) + '\u00b0C)';
    document.getElementById('f-line-2').textContent =
      'Flow = ' + (terms.length ? terms.join(' + ') : '0') + ' = ' + NM.fmt(gpm, 2) + ' GPM (' + NM.fmt(lpm, 2) + ' L/min)';
    document.getElementById('f-line-3').textContent =
      'Heat = ' + NM.fmt(gpm, 2) + ' GPM \u00d7 500 \u00d7 ' + NM.fmt(dtF, 1) + '\u00b0F = ' + NM.fmt(btu, 0) +
      ' BTU/h (' + NM.fmt(kw, 1) + ' kW)';
    document.getElementById('f-line-4').textContent = size
      ? 'Smallest standard tankless \u2265 ' + NM.fmt(btu, 0) + ' BTU/h = ' + NM.fmt(size, 0) + ' BTU/h (' +
        NM.fmt(maxGpm, 2) + ' GPM at \u0394T ' + NM.fmt(dtF, 1) + '\u00b0F)'
      : 'Required ' + NM.fmt(btu, 0) + ' BTU/h is above the largest standard residential size (199,000 BTU/h) \u2014 use two units or a storage tank.';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('region', state.region);
    p.set('inlet', NM.inputValue(m ? toC(state.inlet) : state.inlet, 2));
    p.set('outlet', NM.inputValue(m ? toC(state.outlet) : state.outlet, 2));
    p.set('shower', String(state.shower));
    p.set('sink', String(state.sink));
    p.set('tub', String(state.tub));
    p.set('dish', String(state.dish));
    p.set('washer', String(state.washer));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['region', 'inlet', 'outlet', 'shower', 'sink', 'tub', 'dish', 'washer'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('region') && REGION_F.hasOwnProperty(qp.get('region'))) { state.region = qp.get('region'); }
    if (qp.has('inlet')) {
      state.inlet = m0 ? fromC(NM.num(qp.get('inlet'))) : NM.num(qp.get('inlet'));
      if (qp.has('region') && REGION_F.hasOwnProperty(qp.get('region')) &&
          Math.abs(state.inlet - REGION_F[qp.get('region')]) > 0.01) { state.region = 'custom'; }
    }
    if (qp.has('outlet')) { state.outlet = m0 ? fromC(NM.num(qp.get('outlet'))) : NM.num(qp.get('outlet')); }
    ['shower', 'sink', 'tub', 'dish', 'washer'].forEach(function (k) {
      if (qp.has(k)) { state[k] = clampCount(NM.num(qp.get(k))); }
    });
  } else {
    var saved = NM.load('tankless');
    if (saved && typeof saved === 'object') {
      if (saved.region === 'custom' || REGION_F.hasOwnProperty(saved.region)) { state.region = saved.region; }
      ['inlet', 'outlet'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      ['shower', 'sink', 'tub', 'dish', 'washer'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = clampCount(saved[k]); }
      });
    }
  }
  if (!isFinite(state.inlet)) { state.inlet = DEFAULTS.inlet; }
  if (!isFinite(state.outlet)) { state.outlet = DEFAULTS.outlet; }
  if (state.region === 'custom') {
    var presets = ['north', 'central', 'south', 'warm'];
    for (var pi = 0; pi < presets.length; pi++) {
      if (Math.abs(state.inlet - REGION_F[presets[pi]]) <= 0.01) { state.region = presets[pi]; break; }
    }
  }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.region) {
      var rv = f.region.value;
      if (REGION_F.hasOwnProperty(rv)) { state.region = rv; state.inlet = REGION_F[rv]; }
      else { state.region = 'custom'; }
      syncDisplay();
    } else {
      if (e.target === f.inlet) { state.region = 'custom'; f.region.value = 'custom'; }
      readInputs();
    }
    NM.store('tankless', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.region) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
