/* NumMeter — Rafter Length Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('rafter-form');
  var f = {
    width: document.getElementById('rf-width'),
    pitch: document.getElementById('rf-pitch'),
    overhang: document.getElementById('rf-overhang'),
    ridge: document.getElementById('rf-ridge'),
    plate: document.getElementById('rf-plate'),
    spacing: document.getElementById('rf-spacing'),
    length: document.getElementById('rf-length')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { width: 24, pitch: 6, overhang: 12, ridge: 1.5, plate: 3.5, spacing: 16, length: 32 };
  var state = { width: 24, pitch: 6, overhang: 12, ridge: 1.5, plate: 3.5, spacing: 16, length: 32 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function lft(ft, d) { return NM.fmt(ft, d) + ' ft \u00b7 ' + NM.fmt(ft * K.ftToM, d) + ' m'; }
  function inch(v, d) { return NM.fmt(v, d) + ' in \u00b7 ' + NM.fmt(v * K.inToCm, d) + ' cm'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.width.value = NM.inputValue(m ? state.width * K.ftToM : state.width, 2);
    f.overhang.value = NM.inputValue(m ? state.overhang * K.inToCm : state.overhang, 2);
    f.ridge.value = NM.inputValue(m ? state.ridge * K.inToCm : state.ridge, 2);
    f.spacing.value = NM.inputValue(m ? state.spacing * K.inToCm : state.spacing, 2);
    f.length.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.width = clamp(m ? NM.num(f.width.value) / K.ftToM : NM.num(f.width.value));
    state.overhang = clamp(m ? NM.num(f.overhang.value) / K.inToCm : NM.num(f.overhang.value));
    state.ridge = Math.max(0, m ? NM.num(f.ridge.value) / K.inToCm : NM.num(f.ridge.value));
    state.spacing = clamp(m ? NM.num(f.spacing.value) / K.inToCm : NM.num(f.spacing.value));
    state.length = clamp(m ? NM.num(f.length.value) / K.ftToM : NM.num(f.length.value));
    state.pitch = NM.num(f.pitch.value) || DEFAULTS.pitch;
    state.plate = Math.max(0, NM.num(f.plate.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var slope = state.pitch / 12;
    var factor = Math.sqrt(1 + slope * slope);
    var run = state.width / 2 + state.overhang / 12 - state.ridge / 24;
    var wallRun = state.width / 2 - state.ridge / 24;
    var rafter = run * factor;
    var wallLen = wallRun * factor;
    var tail = (state.overhang / 12) * factor;
    var heel = state.plate * slope;
    var rise = wallRun * slope;
    var angle = Math.atan(slope) * 180 / Math.PI;
    var perSide = state.spacing > 0 ? ceilSafe(state.length / (state.spacing / 12)) + 1 : 0;
    var rafters = 2 * perSide;
    var total = rafters * rafter;
    var lengthUnit = m ? 'm' : 'ft';

    document.getElementById('r-primary').textContent = NM.fmt(m ? rafter * K.ftToM : rafter, 2);
    document.getElementById('r-primary-unit').textContent = lengthUnit;
    document.getElementById('r-sub').textContent =
      NM.fmt(state.pitch, 0) + '/12 pitch \u00b7 ' + NM.fmt(angle, 1) + '\u00b0 \u00b7 ' +
      (m ? NM.fmt(run * K.ftToM, 2) + ' m run' : NM.fmt(run, 2) + ' ft run') + ' \u00b7 ' +
      NM.fmt(rafters, 0) + ' rafters \u00b7 ' +
      (m ? NM.fmt(wallLen * K.ftToM, 2) + ' m to wall line' : NM.fmt(wallLen, 2) + ' ft to wall line');
    document.getElementById('r-run').textContent = lft(run, 2);
    document.getElementById('r-factor').textContent = NM.fmt(factor, 4);
    document.getElementById('r-wall').textContent = lft(wallLen, 2);
    document.getElementById('r-tail').textContent = lft(tail, 2);
    document.getElementById('r-seat').textContent = inch(state.plate, 3);
    document.getElementById('r-heel').textContent = inch(heel, 2);
    document.getElementById('r-rise').textContent = lft(rise, 2);
    document.getElementById('r-angle').textContent = NM.fmt(angle, 1) + '\u00b0';
    document.getElementById('r-count').textContent = NM.fmt(rafters, 0);
    document.getElementById('r-total').textContent = lft(total, 1);
    document.getElementById('r-note').textContent =
      'Run = width \u00f7 2 + overhang \u2212 ridge \u00f7 2 = ' + NM.fmt(run, 2) + ' ft. Slope factor \u221a(1 + (' +
      NM.fmt(state.pitch, 0) + '/12)\u00b2) = ' + NM.fmt(factor, 4) + '. The ridge deduction removes half the ridge board; rafters = 2 \u00d7 (ceil(length \u00f7 spacing) + 1).';

    document.getElementById('f-line-1').textContent =
      'Run: ' + NM.fmt(state.width, 2) + ' \u00f7 2 + ' + NM.fmt(state.overhang / 12, 2) + ' \u2212 ' + NM.fmt(state.ridge / 24, 4) +
      ' = ' + NM.fmt(run, 2) + ' ft' + (m ? ' (' + NM.fmt(run * K.ftToM, 2) + ' m)' : '');
    document.getElementById('f-line-2').textContent =
      'Slope: ' + NM.fmt(state.pitch, 0) + '/12 = ' + NM.fmt(slope, 3) + ' \u00b7 factor \u221a(1 + ' + NM.fmt(slope, 3) + '\u00b2) = ' +
      NM.fmt(factor, 4) + ' \u00b7 angle ' + NM.fmt(angle, 1) + '\u00b0';
    document.getElementById('f-line-3').textContent =
      'Rafter: ' + NM.fmt(run, 2) + ' \u00d7 ' + NM.fmt(factor, 4) + ' = ' + NM.fmt(rafter, 2) + ' ft (' +
      NM.fmt(rafter * K.ftToM, 2) + ' m) \u00b7 tail ' + NM.fmt(tail, 2) + ' ft';
    document.getElementById('f-line-4').textContent =
      'Rafters: 2 \u00d7 (ceil(' + NM.fmt(state.length, 2) + ' \u00f7 ' + NM.fmt(state.spacing / 12, 3) + ') + 1) = ' +
      NM.fmt(rafters, 0) + ' \u00b7 total ' + NM.fmt(total, 1) + ' ft \u00b7 heel cut ' + NM.fmt(heel, 2) + ' in';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('width', NM.inputValue(m ? state.width * K.ftToM : state.width, 2));
    p.set('pitch', String(state.pitch));
    p.set('overhang', NM.inputValue(m ? state.overhang * K.inToCm : state.overhang, 2));
    p.set('ridge', NM.inputValue(m ? state.ridge * K.inToCm : state.ridge, 2));
    p.set('plate', String(state.plate));
    p.set('spacing', NM.inputValue(m ? state.spacing * K.inToCm : state.spacing, 2));
    p.set('length', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['width', 'pitch', 'overhang', 'ridge', 'plate', 'spacing', 'length'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('width')) { state.width = clamp(m0 ? NM.num(qp.get('width')) / K.ftToM : NM.num(qp.get('width'))); }
    if (qp.has('pitch')) { state.pitch = NM.num(qp.get('pitch')) || DEFAULTS.pitch; }
    if (qp.has('overhang')) { state.overhang = clamp(m0 ? NM.num(qp.get('overhang')) / K.inToCm : NM.num(qp.get('overhang'))); }
    if (qp.has('ridge')) { state.ridge = Math.max(0, m0 ? NM.num(qp.get('ridge')) / K.inToCm : NM.num(qp.get('ridge'))); }
    if (qp.has('plate')) { state.plate = Math.max(0, NM.num(qp.get('plate'))); }
    if (qp.has('spacing')) { state.spacing = clamp(m0 ? NM.num(qp.get('spacing')) / K.inToCm : NM.num(qp.get('spacing'))); }
    if (qp.has('length')) { state.length = clamp(m0 ? NM.num(qp.get('length')) / K.ftToM : NM.num(qp.get('length'))); }
    f.pitch.value = String(state.pitch);
    f.plate.value = String(state.plate);
  } else {
    var saved = NM.load('rafter');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.spacing > 0)) { state.spacing = DEFAULTS.spacing; }
  if (!(state.width > 0)) { state.width = DEFAULTS.width; }
  if (!(state.length > 0)) { state.length = DEFAULTS.length; }
  f.pitch.value = String(state.pitch);
  f.plate.value = String(state.plate);

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.pitch) {
      state.pitch = NM.num(f.pitch.value) || DEFAULTS.pitch;
    } else if (e.target === f.plate) {
      state.plate = Math.max(0, NM.num(f.plate.value));
    } else {
      readInputs();
    }
    NM.store('rafter', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.pitch && document.activeElement !== f.plate) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
