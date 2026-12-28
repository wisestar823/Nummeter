/* NumMeter — Lumber Weight Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('lumber-form');
  var f = {
    species: document.getElementById('lw-species'),
    size: document.getElementById('lw-size'),
    t: document.getElementById('lw-t'),
    w: document.getElementById('lw-w'),
    len: document.getElementById('lw-len'),
    qty: document.getElementById('lw-qty')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { species: 'spf', t: 1.5, w: 3.5, length: 8, qty: 10 };
  var state = { species: 'spf', t: 1.5, w: 3.5, length: 8, qty: 10 };
  var SPECIES = {
    df: ['Douglas Fir-Larch', 33.6], sp: ['Southern Pine', 36.7], spf: ['Spruce-Pine-Fir (SPF)', 28.5],
    hf: ['Hem-Fir', 29.2], ewp: ['Eastern White Pine', 24.6], wrc: ['Western Red Cedar', 24.6],
    redwood: ['Redwood (close grain)', 29.8], poplar: ['Yellow Poplar', 29.2], maple: ['Mixed Maple', 36.7],
    ro: ['Red Oak', 44.1], wo: ['White Oak', 47.7], bbh: ['Beech-Birch-Hickory', 46.5]
  };
  var KGM3 = 16.018463;

  function clamp(v) { return v > 0 ? v : 0; }
  function syncDisplay() {
    var m = NM.isMetric();
    f.t.value = NM.inputValue(m ? state.t * K.inToCm : state.t, 2);
    f.w.value = NM.inputValue(m ? state.w * K.inToCm : state.w, 2);
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.qty.value = NM.inputValue(state.qty, 0);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.t = clamp(m ? NM.num(f.t.value) / K.inToCm : NM.num(f.t.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.inToCm : NM.num(f.w.value));
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.qty = Math.max(0, Math.floor(NM.num(f.qty.value)));
    if (SPECIES[f.species.value]) { state.species = f.species.value; }
  }

  function calculate() {
    var sp = SPECIES[state.species] || SPECIES.spf;
    var name = sp[0];
    var dens = sp[1];
    var volPiece = state.t * state.w * state.length / 144;
    var volTotal = volPiece * state.qty;
    var wPiece = volPiece * dens;
    var wTotal = volTotal * dens;
    var kgPiece = wPiece * K.lbToKg;
    var kgTotal = wTotal * K.lbToKg;
    var m = NM.isMetric();

    document.getElementById('r-primary').textContent = m ? NM.fmt(kgTotal, 1) : NM.fmt(wTotal, 1);
    document.getElementById('r-primary-unit').textContent = m ? 'kg' : 'lb';
    document.getElementById('r-sub').textContent =
      NM.fmt(state.qty, 0) + ' pieces \u00b7 ' + NM.fmt(wPiece, 2) + ' lb each \u00b7 ' + name + ' at ' + NM.fmt(dens, 1) +
      ' lb/ft\u00b3 (15% MC) \u00b7 ' + NM.fmt(volTotal, 3) + ' ft\u00b3';
    document.getElementById('r-size').textContent =
      NM.fmt(state.t, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' in \u00d7 ' + NM.fmt(state.length, 2) + ' ft \u00b7 ' +
      NM.fmt(state.t * K.inToCm, 1) + ' \u00d7 ' + NM.fmt(state.w * K.inToCm, 1) + ' cm \u00d7 ' + NM.fmt(state.length * K.ftToM, 2) + ' m';
    document.getElementById('r-piece').textContent = NM.fmt(wPiece, 2) + ' lb \u00b7 ' + NM.fmt(kgPiece, 2) + ' kg';
    document.getElementById('r-vol').textContent = NM.fmt(volPiece, 3) + ' ft\u00b3 \u00b7 ' + NM.fmt(volPiece * K.cuftToM3, 5) + ' m\u00b3';
    document.getElementById('r-vol-total').textContent = NM.fmt(volTotal, 3) + ' ft\u00b3 \u00b7 ' + NM.fmt(volTotal * K.cuftToM3, 4) + ' m\u00b3';
    document.getElementById('r-density').textContent = NM.fmt(dens, 1) + ' lb/ft\u00b3 \u00b7 ' + NM.fmt(dens * KGM3, 0) + ' kg/m\u00b3';
    document.getElementById('r-total-lb').textContent = NM.fmt(wTotal, 1) + ' lb';
    document.getElementById('r-total-kg').textContent = NM.fmt(kgTotal, 1) + ' kg';
    document.getElementById('r-note').textContent =
      'Weight = actual volume \u00d7 species density at 15% moisture. Dressed sizes are used (2\u00d74 = 1.5 \u00d7 3.5 in). Individual boards vary about \u00b110%; green or treated lumber can be 30\u201350% heavier.';

    document.getElementById('f-line-1').textContent =
      'Volume per piece: ' + NM.fmt(state.t, 2) + ' \u00d7 ' + NM.fmt(state.w, 2) + ' \u00d7 ' + NM.fmt(state.length * 12, 0) +
      ' in \u00f7 1,728 = ' + NM.fmt(volPiece, 3) + ' ft\u00b3 (actual dressed size)';
    document.getElementById('f-line-2').textContent =
      'Total volume: ' + NM.fmt(volPiece, 3) + ' \u00d7 ' + NM.fmt(state.qty, 0) + ' = ' + NM.fmt(volTotal, 3) + ' ft\u00b3';
    document.getElementById('f-line-3').textContent =
      'Density: ' + name + ' at 15% moisture = ' + NM.fmt(dens, 1) + ' lb/ft\u00b3 (' + NM.fmt(dens * KGM3, 0) + ' kg/m\u00b3)';
    document.getElementById('f-line-4').textContent =
      'Weight: ' + NM.fmt(volTotal, 3) + ' ft\u00b3 \u00d7 ' + NM.fmt(dens, 1) + ' lb/ft\u00b3 = ' + NM.fmt(wTotal, 1) + ' lb (' +
      NM.fmt(kgTotal, 1) + ' kg)';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('species', state.species);
    p.set('t', NM.inputValue(m ? state.t * K.inToCm : state.t, 2));
    p.set('w', NM.inputValue(m ? state.w * K.inToCm : state.w, 2));
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('qty', String(state.qty));
    return p;
  }

  function setSizeFromSelect(val) {
    if (val === 'custom') { return; }
    var parts = val.split('|');
    var t = parseFloat(parts[0]);
    var w = parseFloat(parts[1]);
    if (isFinite(t) && isFinite(w)) { state.t = t; state.w = w; }
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['species', 't', 'w', 'len', 'qty'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('species') && SPECIES[qp.get('species')]) { state.species = qp.get('species'); }
    if (qp.has('t')) { state.t = clamp(m0 ? NM.num(qp.get('t')) / K.inToCm : NM.num(qp.get('t'))); }
    if (qp.has('w')) { state.w = clamp(m0 ? NM.num(qp.get('w')) / K.inToCm : NM.num(qp.get('w'))); }
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('qty')) { state.qty = Math.max(0, Math.floor(NM.num(qp.get('qty')))); }
  } else {
    var saved = NM.load('lumberweight');
    if (saved && typeof saved === 'object') {
      if (typeof saved.species === 'string' && SPECIES[saved.species]) { state.species = saved.species; }
      ['t', 'w', 'length', 'qty'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  f.species.value = state.species;
  var preset = null;
  for (var i = 0; i < f.size.options.length; i++) {
    var v = f.size.options[i].value;
    if (v === 'custom') { continue; }
    var pp = v.split('|');
    if (Math.abs(parseFloat(pp[0]) - state.t) < 1e-6 && Math.abs(parseFloat(pp[1]) - state.w) < 1e-6) { preset = v; break; }
  }
  f.size.value = preset || 'custom';

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.species) {
      state.species = SPECIES[f.species.value] ? f.species.value : DEFAULTS.species;
    } else if (e.target === f.size) {
      setSizeFromSelect(f.size.value);
      syncDisplay();
    } else {
      readInputs();
      if (e.target === f.t || e.target === f.w) { f.size.value = 'custom'; }
    }
    NM.store('lumberweight', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.species && document.activeElement !== f.size) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
