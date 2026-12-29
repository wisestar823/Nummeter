/* NumMeter — Fence Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('fence-form');
  var f = {
    len: document.getElementById('fn-len'),
    height: document.getElementById('fn-height'),
    spacing: document.getElementById('fn-spacing'),
    pw: document.getElementById('fn-pw'),
    gap: document.getElementById('fn-gap'),
    rails: document.getElementById('fn-rails'),
    railLen: document.getElementById('fn-rail-len'),
    holeD: document.getElementById('fn-hole-d'),
    holeDepth: document.getElementById('fn-hole-depth'),
    bag: document.getElementById('fn-bag'),
    gate: document.getElementById('fn-gate')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var BAG_YIELD = { '50': 0.375, '60': 0.45, '80': 0.6 };
  var GATE_FT = 4;
  var DEFAULTS = { len: 100, height: 6, spacing: 8, pw: 5.5, gap: 0.25, rails: 2, railLen: 8, holeD: 10, holeDepth: 30, bag: '50', gate: 0 };
  var state = { len: 100, height: 6, spacing: 8, pw: 5.5, gap: 0.25, rails: 2, railLen: 8, holeD: 10, holeDepth: 30, bag: '50', gate: 0 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.len * K.ftToM : state.len, 2);
    f.height.value = String(state.height);
    f.spacing.value = String(state.spacing);
    f.gate.value = String(state.gate);
    f.pw.value = NM.inputValue(m ? state.pw * 2.54 : state.pw, 2);
    f.gap.value = NM.inputValue(m ? state.gap * 2.54 : state.gap, 3);
    f.rails.value = String(state.rails);
    f.railLen.value = NM.inputValue(m ? state.railLen * K.ftToM : state.railLen, 2);
    f.holeD.value = NM.inputValue(m ? state.holeD * 2.54 : state.holeD, 2);
    f.holeDepth.value = NM.inputValue(m ? state.holeDepth * 2.54 : state.holeDepth, 2);
    f.bag.value = state.bag;
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : (kind === 'small' ? (m ? 'cm' : 'in') : '');
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.len = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.height = NM.num(f.height.value) || DEFAULTS.height;
    state.spacing = NM.num(f.spacing.value) || DEFAULTS.spacing;
    state.pw = clamp(m ? NM.num(f.pw.value) / 2.54 : NM.num(f.pw.value));
    state.gap = Math.max(0, m ? NM.num(f.gap.value) / 2.54 : NM.num(f.gap.value));
    state.rails = NM.num(f.rails.value) || DEFAULTS.rails;
    state.railLen = clamp(m ? NM.num(f.railLen.value) / K.ftToM : NM.num(f.railLen.value));
    state.holeD = clamp(m ? NM.num(f.holeD.value) / 2.54 : NM.num(f.holeD.value));
    state.holeDepth = clamp(m ? NM.num(f.holeDepth.value) / 2.54 : NM.num(f.holeDepth.value));
    state.bag = BAG_YIELD[f.bag.value] ? f.bag.value : '50';
    state.gate = Math.max(0, Math.floor(NM.num(f.gate.value) || 0));
  }

  function calculate() {
    var m = NM.isMetric();
    var spacingIn = state.spacing * 12;
    var gateLen = state.gate * GATE_FT;
    var runLen = Math.max(0, state.len - gateLen);
    var bays = (runLen > 0 && state.spacing > 0) ? ceilSafe(runLen / state.spacing) : 0;
    var posts = bays + (bays > 0 ? 1 : 0) + state.gate * 2;
    var sections = bays;
    var perSec = (state.pw + state.gap) > 0 ? Math.max(0, Math.floor((spacingIn - state.gap) / (state.pw + state.gap) + 1e-9)) : 0;
    var pickets = perSec * sections;
    var railLen = runLen * state.rails;
    var railBoards = state.railLen > 0 ? ceilSafe(railLen / state.railLen) : 0;
    var holeVol = (Math.PI / 4) * Math.pow(state.holeD / 12, 2) * (state.holeDepth / 12);
    var concrete = holeVol * posts;
    var yieldPerBag = BAG_YIELD[state.bag];
    var bags = yieldPerBag > 0 ? ceilSafe(concrete / yieldPerBag) : 0;

    document.getElementById('r-primary').textContent = NM.fmt(pickets, 0);
    document.getElementById('r-primary-unit').textContent = 'pickets';
    document.getElementById('r-sub').textContent =
      NM.fmt(posts, 0) + ' posts \u00b7 ' + NM.fmt(sections, 0) + ' sections \u00b7 ' + NM.fmt(pickets, 0) + ' pickets \u00b7 ' +
      NM.fmt(railBoards, 0) + ' rail boards \u00b7 ' + NM.fmt(bags, 0) + ' bags of concrete';
    document.getElementById('r-posts').textContent = NM.fmt(posts, 0);
    document.getElementById('r-sections').textContent = NM.fmt(sections, 0);
    document.getElementById('r-per-sec').textContent = NM.fmt(perSec, 0);
    document.getElementById('r-pickets').textContent = NM.fmt(pickets, 0);
    document.getElementById('r-rail-len').textContent = m
      ? NM.fmt(railLen * K.ftToM, 1) + ' m \u00b7 ' + NM.fmt(railLen, 1) + ' ft'
      : NM.fmt(railLen, 1) + ' ft \u00b7 ' + NM.fmt(railLen * K.ftToM, 1) + ' m';
    document.getElementById('r-rails').textContent = NM.fmt(railBoards, 0) + ' boards (' + NM.fmt(state.railLen, 1) + (m ? ' m' : ' ft') + ')';
    document.getElementById('r-holes').textContent = NM.fmt(posts, 0);
    document.getElementById('r-concrete').textContent = m
      ? NM.fmt(concrete * K.cuftToM3, 2) + ' m\u00b3 \u00b7 ' + NM.fmt(concrete, 2) + ' ft\u00b3'
      : NM.fmt(concrete, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(concrete * K.cuftToM3, 2) + ' m\u00b3';
    document.getElementById('r-bags').textContent = NM.fmt(bags, 0) + ' bags (' + state.bag + ' lb)';
    document.getElementById('r-note').textContent =
      'Picket count uses ' + NM.fmt(state.pw, 2) + (m ? ' cm' : ' in') + ' pickets with ' + NM.fmt(state.gap, 2) + (m ? ' cm' : ' in') +
      ' gaps inside ' + NM.fmt(state.spacing, 0) + ' ft bays; concrete assumes ' + NM.fmt(state.holeD, 1) + (m ? ' cm' : ' in') + ' holes ' +
      NM.fmt(state.holeDepth, 1) + (m ? ' cm' : ' in') + ' deep.' +
      (state.gate > 0 ? ' ' + NM.fmt(state.gate, 0) + ' gate' + (state.gate === 1 ? '' : 's') + ' deduct' + (state.gate === 1 ? 's' : '') +
        ' ' + NM.fmt(gateLen, 1) + ' ft (' + NM.fmt(gateLen * K.ftToM, 2) + ' m) and add' + (state.gate === 1 ? 's ' : ' ') +
        NM.fmt(state.gate * 2, 0) + ' gate posts.' : '') +
      ' Check local frost-depth and height rules.';

    var gateTxt = state.gate > 0 ? ' + 2 \u00d7 ' + NM.fmt(state.gate, 0) + ' gate posts' : '';
    document.getElementById('f-line-1').textContent =
      m
        ? 'Posts: ceil(' + NM.fmt(runLen * K.ftToM, 2) + ' m \u00f7 ' + NM.fmt(state.spacing * K.ftToM, 2) + ' m) + 1' + gateTxt + ' = ' + NM.fmt(posts, 0)
        : 'Posts: ceil(' + NM.fmt(runLen, 2) + ' ft \u00f7 ' + NM.fmt(state.spacing, 0) + ' ft) + 1' + gateTxt + ' = ' + NM.fmt(posts, 0);
    document.getElementById('f-line-2').textContent = m
      ? 'Pickets: floor((' + NM.fmt(spacingIn * 2.54, 1) + ' cm \u2212 ' + NM.fmt(state.gap * 2.54, 2) + ' cm) \u00f7 (' + NM.fmt(state.pw * 2.54, 2) + ' cm + ' +
        NM.fmt(state.gap * 2.54, 2) + ' cm)) = ' + NM.fmt(perSec, 0) + ' per section \u00d7 ' + NM.fmt(sections, 0) + ' sections = ' + NM.fmt(pickets, 0)
      : 'Pickets: floor((' + NM.fmt(spacingIn, 2) + ' in \u2212 ' + NM.fmt(state.gap, 2) + ' in) \u00f7 (' + NM.fmt(state.pw, 2) + ' in + ' +
        NM.fmt(state.gap, 2) + ' in)) = ' + NM.fmt(perSec, 0) + ' per section \u00d7 ' + NM.fmt(sections, 0) + ' sections = ' + NM.fmt(pickets, 0);
    document.getElementById('f-line-3').textContent = m
      ? 'Rails: ' + NM.fmt(runLen * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(state.rails, 0) + ' rails = ' + NM.fmt(railLen * K.ftToM, 2) + ' m \u00f7 ' +
        NM.fmt(state.railLen * K.ftToM, 2) + ' m = ' + NM.fmt(railBoards, 0) + ' boards'
      : 'Rails: ' + NM.fmt(runLen, 2) + ' ft \u00d7 ' + NM.fmt(state.rails, 0) + ' rails = ' + NM.fmt(railLen, 2) + ' ft \u00f7 ' +
        NM.fmt(state.railLen, 2) + ' ft = ' + NM.fmt(railBoards, 0) + ' boards';
    document.getElementById('f-line-4').textContent =
      'Concrete: \u03c0 \u00f7 4 \u00d7 (' + NM.fmt(state.holeD, 2) + (m ? ' cm' : ' in') + ')\u00b2 \u00d7 ' + NM.fmt(state.holeDepth, 2) + (m ? ' cm' : ' in') +
      ' = ' + NM.fmt(holeVol, 3) + ' ft\u00b3 per hole \u00d7 ' + NM.fmt(posts, 0) + ' posts = ' + NM.fmt(concrete, 2) + ' ft\u00b3 \u00f7 ' +
      NM.fmt(yieldPerBag, 3) + ' ft\u00b3/bag = ' + NM.fmt(bags, 0) + ' bags';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.len * K.ftToM : state.len, 2));
    p.set('height', String(state.height));
    p.set('spacing', String(state.spacing));
    p.set('pw', NM.inputValue(m ? state.pw * 2.54 : state.pw, 2));
    p.set('gap', NM.inputValue(m ? state.gap * 2.54 : state.gap, 3));
    p.set('rails', String(state.rails));
    p.set('railLen', NM.inputValue(m ? state.railLen * K.ftToM : state.railLen, 2));
    p.set('holeD', NM.inputValue(m ? state.holeD * 2.54 : state.holeD, 2));
    p.set('holeDepth', NM.inputValue(m ? state.holeDepth * 2.54 : state.holeDepth, 2));
    p.set('bag', state.bag);
    p.set('gate', String(state.gate));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'height', 'spacing', 'pw', 'gap', 'rails', 'railLen', 'holeD', 'holeDepth', 'bag', 'gate'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.len = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('height')) { state.height = NM.num(qp.get('height')) || DEFAULTS.height; }
    if (qp.has('spacing')) { state.spacing = NM.num(qp.get('spacing')) || DEFAULTS.spacing; }
    if (qp.has('pw')) { state.pw = clamp(m0 ? NM.num(qp.get('pw')) / 2.54 : NM.num(qp.get('pw'))); }
    if (qp.has('gap')) { state.gap = Math.max(0, m0 ? NM.num(qp.get('gap')) / 2.54 : NM.num(qp.get('gap'))); }
    if (qp.has('rails')) { state.rails = NM.num(qp.get('rails')) || DEFAULTS.rails; }
    if (qp.has('railLen')) { state.railLen = clamp(m0 ? NM.num(qp.get('railLen')) / K.ftToM : NM.num(qp.get('railLen'))); }
    if (qp.has('holeD')) { state.holeD = clamp(m0 ? NM.num(qp.get('holeD')) / 2.54 : NM.num(qp.get('holeD'))); }
    if (qp.has('holeDepth')) { state.holeDepth = clamp(m0 ? NM.num(qp.get('holeDepth')) / 2.54 : NM.num(qp.get('holeDepth'))); }
    if (qp.has('bag') && BAG_YIELD[qp.get('bag')]) { state.bag = qp.get('bag'); }
    if (qp.has('gate')) { state.gate = Math.max(0, Math.floor(NM.num(qp.get('gate')) || 0)); }
  } else {
    var saved = NM.load('fence');
    if (saved && typeof saved === 'object') {
      ['len', 'height', 'spacing', 'pw', 'gap', 'rails', 'railLen', 'holeD', 'holeDepth', 'gate'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (BAG_YIELD[saved.bag]) { state.bag = saved.bag; }
    }
  }
  if (!(state.spacing > 0)) { state.spacing = DEFAULTS.spacing; }
  if (!(state.height > 0)) { state.height = DEFAULTS.height; }
  if (!(state.rails > 0)) { state.rails = DEFAULTS.rails; }
  if (!(state.railLen > 0)) { state.railLen = DEFAULTS.railLen; }
  if (!(state.pw > 0)) { state.pw = DEFAULTS.pw; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    NM.store('fence', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    readInputs();
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
