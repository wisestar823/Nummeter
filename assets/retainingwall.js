/* NumMeter — Retaining Wall Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('retaining-form');
  var f = {
    len: document.getElementById('rw-len'),
    h: document.getElementById('rw-h'),
    block: document.getElementById('rw-block'),
    depth: document.getElementById('rw-depth'),
    buried: document.getElementById('rw-buried'),
    base: document.getElementById('rw-base'),
    drain: document.getElementById('rw-drain'),
    outlet: document.getElementById('rw-outlet'),
    waste: document.getElementById('rw-waste'),
    cap: document.getElementById('rw-cap')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { length: 20, height: 3, block: '6|16', depth: 12, buried: 1, base: 6, drain: 12, outlet: 10, waste: 5, cap: 1 };
  var state = { length: 20, height: 3, block: '6|16', depth: 12, buried: 1, base: 6, drain: 12, outlet: 10, waste: 5, cap: 1 };
  var GRAVEL_TON_PER_YD3 = 2700 / 2000;
  var TONNE = 0.90718474;

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function lft(ft, d) { return NM.fmt(ft, d) + ' ft \u00b7 ' + NM.fmt(ft * K.ftToM, d) + ' m'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.h.value = NM.inputValue(m ? state.height * K.ftToM : state.height, 2);
    f.depth.value = NM.inputValue(m ? state.depth * K.inToCm : state.depth, 2);
    f.buried.value = NM.inputValue(state.buried, 0);
    f.base.value = NM.inputValue(m ? state.base * K.inToCm : state.base, 2);
    f.drain.value = NM.inputValue(m ? state.drain * K.inToCm : state.drain, 2);
    f.outlet.value = NM.inputValue(m ? state.outlet * K.ftToM : state.outlet, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.cap.checked = !!state.cap;
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.height = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.depth = clamp(m ? NM.num(f.depth.value) / K.inToCm : NM.num(f.depth.value));
    state.buried = Math.max(0, Math.floor(NM.num(f.buried.value)));
    state.base = clamp(m ? NM.num(f.base.value) / K.inToCm : NM.num(f.base.value));
    state.drain = Math.max(0, m ? NM.num(f.drain.value) / K.inToCm : NM.num(f.drain.value));
    state.outlet = Math.max(0, m ? NM.num(f.outlet.value) / K.ftToM : NM.num(f.outlet.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.cap = f.cap.checked ? 1 : 0;
    if (f.block.value) { state.block = f.block.value; }
  }

  function calculate() {
    var parts = state.block.split('|');
    var bhIn = parseFloat(parts[0]) || 6;
    var blIn = parseFloat(parts[1]) || 16;
    var blockH = bhIn / 12;
    var blockL = blIn / 12;
    var depthFt = state.depth / 12;
    var exposedCourses = blockH > 0 ? ceilSafe(state.height / blockH) : 0;
    var totalCourses = exposedCourses + state.buried;
    var perCourse = blockL > 0 ? ceilSafe(state.length / blockL) : 0;
    var laid = perCourse * totalCourses;
    var blocks = ceilSafe(laid * (1 + state.waste / 100));
    var caps = state.cap ? ceilSafe(perCourse * (1 + state.waste / 100)) : 0;
    var totalH = totalCourses * blockH;
    var trenchW = depthFt + 1;
    var baseCf = state.length * trenchW * (state.base / 12);
    var drainCf = state.length * (state.drain / 12) * totalH;
    var baseYd = baseCf / 27;
    var drainYd = drainCf / 27;
    var totalYd = (baseCf + drainCf) / 27;
    var tons = totalYd * GRAVEL_TON_PER_YD3;
    var pipe = state.length + state.outlet;

    document.getElementById('r-primary').textContent = NM.fmt(blocks, 0);
    document.getElementById('r-primary-unit').textContent = 'blocks';
    document.getElementById('r-sub').textContent =
      NM.fmt(blocks, 0) + ' blocks \u00b7 ' + NM.fmt(caps, 0) + ' caps \u00b7 ' + NM.fmt(totalCourses, 0) + ' courses \u00d7 ' +
      NM.fmt(perCourse, 0) + ' blocks \u00b7 ' + NM.fmt(tons, 2) + ' tons gravel \u00b7 ' + NM.fmt(pipe, 0) + ' ft drain pipe';
    document.getElementById('r-per-course').textContent = NM.fmt(perCourse, 0);
    document.getElementById('r-courses').textContent = NM.fmt(exposedCourses, 0);
    document.getElementById('r-total-courses').textContent = NM.fmt(totalCourses, 0);
    document.getElementById('r-laid').textContent = NM.fmt(laid, 0);
    document.getElementById('r-blocks').textContent = NM.fmt(blocks, 0);
    document.getElementById('r-caps').textContent = state.cap ? NM.fmt(caps, 0) : '\u2014';
    document.getElementById('r-base').textContent = NM.fmt(baseYd, 2) + ' cu yd \u00b7 ' + NM.fmt(baseCf * K.cuftToM3, 2) + ' m\u00b3';
    document.getElementById('r-drain').textContent = NM.fmt(drainYd, 2) + ' cu yd \u00b7 ' + NM.fmt(drainCf * K.cuftToM3, 2) + ' m\u00b3';
    document.getElementById('r-tons').textContent = NM.fmt(tons, 2) + ' tons \u00b7 ' + NM.fmt(tons * TONNE, 2) + ' t';
    document.getElementById('r-pipe').textContent = lft(pipe, 2);
    document.getElementById('r-height').textContent = lft(totalH, 2);
    document.getElementById('r-note').textContent =
      'Courses = ceil(exposed height \u00f7 block height) + ' + NM.fmt(state.buried, 0) + ' buried. Blocks per course = ceil(length \u00f7 block length). ' +
      'Base trench = block depth + 12 in. Gravel weight assumes 2,700 lb/yd\u00b3 (1.35 tons/yd\u00b3). Walls over 3\u20134 ft or with surcharge loads need engineered design.';

    document.getElementById('f-line-1').textContent =
      'Courses: ceil(' + NM.fmt(state.height, 2) + ' \u00f7 ' + NM.fmt(blockH, 3) + ') + ' + state.buried + ' buried = ' + totalCourses +
      ' \u00b7 blocks per course: ceil(' + NM.fmt(state.length, 2) + ' \u00f7 ' + NM.fmt(blockL, 3) + ') = ' + perCourse;
    document.getElementById('f-line-2').textContent =
      'Blocks: ' + totalCourses + ' \u00d7 ' + perCourse + ' = ' + laid + ' laid \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' = ' + blocks + ' blocks' +
      (state.cap ? ' \u00b7 caps: ceil(' + perCourse + ' \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ') = ' + caps : ' \u00b7 caps not included');
    document.getElementById('f-line-3').textContent =
      'Base gravel: ' + NM.fmt(state.length, 2) + ' \u00d7 (' + NM.fmt(depthFt, 2) + ' + 1.00) \u00d7 ' + NM.fmt(state.base / 12, 2) + ' = ' +
      NM.fmt(baseCf, 1) + ' cu ft = ' + NM.fmt(baseYd, 2) + ' cu yd';
    document.getElementById('f-line-4').textContent =
      'Drainage gravel: ' + NM.fmt(state.length, 2) + ' \u00d7 ' + NM.fmt(state.drain / 12, 2) + ' \u00d7 ' + NM.fmt(totalH, 2) + ' = ' +
      NM.fmt(drainCf, 1) + ' cu ft = ' + NM.fmt(drainYd, 2) + ' cu yd \u2192 total ' + NM.fmt(totalYd, 2) + ' cu yd \u00d7 ' +
      NM.fmt(GRAVEL_TON_PER_YD3, 2) + ' ton/yd\u00b3 = ' + NM.fmt(tons, 2) + ' tons';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('h', NM.inputValue(m ? state.height * K.ftToM : state.height, 2));
    p.set('block', state.block);
    p.set('depth', NM.inputValue(m ? state.depth * K.inToCm : state.depth, 2));
    p.set('buried', String(state.buried));
    p.set('base', NM.inputValue(m ? state.base * K.inToCm : state.base, 2));
    p.set('drain', NM.inputValue(m ? state.drain * K.inToCm : state.drain, 2));
    p.set('outlet', NM.inputValue(m ? state.outlet * K.ftToM : state.outlet, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('cap', String(state.cap));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'h', 'block', 'depth', 'buried', 'base', 'drain', 'outlet', 'waste', 'cap'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('h')) { state.height = clamp(m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h'))); }
    if (qp.has('block')) { state.block = qp.get('block') || DEFAULTS.block; }
    if (qp.has('depth')) { state.depth = clamp(m0 ? NM.num(qp.get('depth')) / K.inToCm : NM.num(qp.get('depth'))); }
    if (qp.has('buried')) { state.buried = Math.max(0, Math.floor(NM.num(qp.get('buried')))); }
    if (qp.has('base')) { state.base = clamp(m0 ? NM.num(qp.get('base')) / K.inToCm : NM.num(qp.get('base'))); }
    if (qp.has('drain')) { state.drain = Math.max(0, m0 ? NM.num(qp.get('drain')) / K.inToCm : NM.num(qp.get('drain'))); }
    if (qp.has('outlet')) { state.outlet = Math.max(0, m0 ? NM.num(qp.get('outlet')) / K.ftToM : NM.num(qp.get('outlet'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    if (qp.has('cap')) { state.cap = NM.num(qp.get('cap')) ? 1 : 0; }
  } else {
    var saved = NM.load('retainingwall');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (k === 'block') { if (typeof saved.block === 'string') { state.block = saved.block; } }
        else if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.length > 0)) { state.length = DEFAULTS.length; }
  if (!(state.height > 0)) { state.height = DEFAULTS.height; }
  f.block.value = state.block;
  f.cap.checked = !!state.cap;

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.block) {
      state.block = f.block.value || DEFAULTS.block;
    } else if (e.target === f.cap) {
      state.cap = f.cap.checked ? 1 : 0;
    } else {
      readInputs();
    }
    NM.store('retainingwall', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.block && document.activeElement !== f.cap) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
