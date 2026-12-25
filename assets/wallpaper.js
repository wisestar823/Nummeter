/* NumMeter — Wallpaper Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('wallpaper-form');
  var f = {
    l: document.getElementById('w-l'),
    w: document.getElementById('w-w'),
    h: document.getElementById('w-h'),
    doors: document.getElementById('w-doors'),
    windows: document.getElementById('w-windows'),
    rw: document.getElementById('w-rw'),
    rl: document.getElementById('w-rl'),
    repeat: document.getElementById('w-repeat'),
    waste: document.getElementById('w-waste')
  };
  var unitEls = document.querySelectorAll('#wallpaper-form [data-u]');
  var DEFAULTS = { l: 12, w: 12, h: 8, doors: 1, windows: 1, rw: 20.5, rl: 33, repeat: 0, waste: 5 };
  var state = { l: 12, w: 12, h: 8, doors: 1, windows: 1, rw: 20.5, rl: 33, repeat: 0, waste: 5 };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.l = clamp(state.l);
    state.w = clamp(state.w);
    state.h = clamp(state.h);
    state.doors = Math.max(0, Math.round(state.doors));
    state.windows = Math.max(0, Math.round(state.windows));
    state.rw = state.rw > 0 ? state.rw : DEFAULTS.rw;
    state.rl = state.rl > 0 ? state.rl : DEFAULTS.rl;
    state.repeat = Math.max(0, state.repeat);
    state.waste = Math.max(0, state.waste);
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'door') { return m ? '\u00d7 1.95 m\u00b2' : '\u00d7 21 sq ft'; }
    if (kind === 'window') { return m ? '\u00d7 1.39 m\u00b2' : '\u00d7 15 sq ft'; }
    if (kind === 'rollw') { return m ? 'cm' : 'in'; }
    if (kind === 'rolll') { return m ? 'm' : 'ft'; }
    if (kind === 'repeat') { return m ? 'cm' : 'in'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    f.doors.value = String(state.doors);
    f.windows.value = String(state.windows);
    f.rw.value = NM.inputValue(m ? state.rw * 2.54 : state.rw, 2);
    f.rl.value = NM.inputValue(m ? state.rl * K.ftToM : state.rl, 2);
    f.repeat.value = NM.inputValue(m ? state.repeat * 2.54 : state.repeat, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitText(unitEls[i].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.h = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.doors = Math.max(0, Math.round(NM.num(f.doors.value)));
    state.windows = Math.max(0, Math.round(NM.num(f.windows.value)));
    state.rw = clamp(m ? NM.num(f.rw.value) / 2.54 : NM.num(f.rw.value));
    state.rl = clamp(m ? NM.num(f.rl.value) / K.ftToM : NM.num(f.rl.value));
    state.repeat = Math.max(0, m ? NM.num(f.repeat.value) / 2.54 : NM.num(f.repeat.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var openings = state.doors * 21 + state.windows * 15;
    var wallArea = Math.max(0, 2 * (state.l + state.w) * state.h - openings);
    var cutFt = state.h + state.repeat / 12;
    var stripArea = (state.rw / 12) * cutFt;
    var wasteFactor = 1 + state.waste / 100;
    var stripsRaw = stripArea > 0 ? (wallArea * wasteFactor) / stripArea : 0;
    var strips = Math.ceil(stripsRaw - 1e-9);
    var perRoll = cutFt > 0 ? Math.floor(state.rl / cutFt + 1e-9) : 0;
    var rolls = perRoll > 0 ? Math.ceil(strips / perRoll - 1e-9) : 0;
    var usable = perRoll * stripArea;
    var areaM2 = wallArea * K.sqftToM2;

    document.getElementById('r-primary').textContent = rolls > 0 ? NM.fmt(rolls, 0) : '\u2014';
    document.getElementById('r-primary-unit').textContent = 'rolls';
    if (perRoll <= 0) {
      document.getElementById('r-sub').textContent = 'The cut length (' + NM.fmt(cutFt, 2) + ' ft) is longer than the roll — use a longer roll or check the wall height.';
    } else if (m) {
      document.getElementById('r-sub').textContent = rolls + ' rolls \u00b7 ' + strips + ' strips \u00b7 ' + perRoll +
        ' strips per roll \u00b7 ' + NM.fmt(state.waste, 1) + '% waste';
    } else {
      document.getElementById('r-sub').textContent = rolls + ' rolls \u00b7 ' + strips + ' strips \u00b7 ' + perRoll +
        ' strips per roll \u00b7 ' + NM.fmt(state.waste, 1) + '% waste';
    }
    document.getElementById('r-area').textContent = NM.fmt(wallArea, 1) + ' sq ft \u00b7 ' + NM.fmt(areaM2, 2) + ' m\u00b2';
    document.getElementById('r-strips').textContent = strips + ' strips';
    document.getElementById('r-cut').textContent = m
      ? NM.fmt(cutFt * K.ftToM, 2) + ' m'
      : NM.fmt(cutFt, 2) + ' ft';
    document.getElementById('r-perroll').textContent = perRoll + ' strips';
    document.getElementById('r-cover').textContent = m
      ? NM.fmt(usable * K.sqftToM2, 2) + ' m\u00b2'
      : NM.fmt(usable, 1) + ' sq ft';
    document.getElementById('r-roll').textContent = m
      ? NM.fmt(state.rw * 2.54, 1) + ' cm \u00d7 ' + NM.fmt(state.rl * K.ftToM, 2) + ' m'
      : NM.fmt(state.rw, 2) + ' in \u00d7 ' + NM.fmt(state.rl, 2) + ' ft';
    document.getElementById('r-note').textContent = state.repeat > 0
      ? 'Pattern repeat adds ' + (m ? NM.fmt(state.repeat * 2.54, 1) + ' cm' : NM.fmt(state.repeat, 2) + ' in') + ' to every strip cut.'
      : 'No pattern repeat: each strip is cut to the wall height.';

    var line1;
    var line2;
    var line3;
    if (!m) {
      line1 = 'Wall area: 2 \u00d7 (' + NM.fmt(state.l, 2) + ' + ' + NM.fmt(state.w, 2) + ') \u00d7 ' + NM.fmt(state.h, 2) +
        ' = ' + NM.fmt(2 * (state.l + state.w) * state.h, 1) + ' sq ft \u2212 ' + openings + ' openings = ' + NM.fmt(wallArea, 1) + ' sq ft';
      line2 = 'Strip: (' + NM.fmt(state.rw, 2) + ' in \u00f7 12) \u00d7 ' + NM.fmt(cutFt, 2) + ' ft cut = ' + NM.fmt(stripArea, 2) +
        ' sq ft \u2192 ' + NM.fmt(wallArea, 1) + ' \u00d7 ' + NM.fmt(wasteFactor, 2) + ' \u00f7 ' + NM.fmt(stripArea, 2) +
        ' = ' + NM.fmt(stripsRaw, 1) + ' \u2192 ' + strips + ' strips';
      line3 = 'Per roll: ' + NM.fmt(state.rl, 2) + ' ft \u00f7 ' + NM.fmt(cutFt, 2) + ' ft cut = ' + perRoll +
        ' strips \u2192 rolls = ' + strips + ' \u00f7 ' + perRoll + ' = ' + (perRoll > 0 ? NM.fmt(strips / perRoll, 2) : '\u2014') + ' \u2192 ' + rolls + ' rolls';
    } else {
      line1 = 'Wall area: 2 \u00d7 (' + NM.fmt(state.l * K.ftToM, 2) + ' + ' + NM.fmt(state.w * K.ftToM, 2) + ') \u00d7 ' +
        NM.fmt(state.h * K.ftToM, 2) + ' = ' + NM.fmt(2 * (state.l + state.w) * state.h * K.sqftToM2, 2) + ' m\u00b2 \u2212 ' +
        NM.fmt(openings * K.sqftToM2, 2) + ' openings = ' + NM.fmt(areaM2, 2) + ' m\u00b2';
      line2 = 'Strip: (' + NM.fmt(state.rw * 2.54, 1) + ' cm) \u00d7 ' + NM.fmt(cutFt * K.ftToM, 2) + ' m cut = ' + NM.fmt(stripArea * K.sqftToM2, 3) +
        ' m\u00b2 \u2192 ' + NM.fmt(areaM2, 2) + ' \u00d7 ' + NM.fmt(wasteFactor, 2) + ' \u00f7 ' + NM.fmt(stripArea * K.sqftToM2, 3) +
        ' = ' + NM.fmt(stripsRaw, 1) + ' \u2192 ' + strips + ' strips';
      line3 = 'Per roll: ' + NM.fmt(state.rl * K.ftToM, 2) + ' m \u00f7 ' + NM.fmt(cutFt * K.ftToM, 2) + ' m cut = ' + perRoll +
        ' strips \u2192 rolls = ' + strips + ' \u00f7 ' + perRoll + ' = ' + (perRoll > 0 ? NM.fmt(strips / perRoll, 2) : '\u2014') + ' \u2192 ' + rolls + ' rolls';
    }
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
    document.getElementById('f-line-3').textContent = line3;
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('h', NM.inputValue(m ? state.h * K.ftToM : state.h, 2));
    p.set('doors', String(state.doors));
    p.set('windows', String(state.windows));
    p.set('rw', NM.inputValue(m ? state.rw * 2.54 : state.rw, 2));
    p.set('rl', NM.inputValue(m ? state.rl * K.ftToM : state.rl, 2));
    p.set('repeat', NM.inputValue(m ? state.repeat * 2.54 : state.repeat, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var keys = ['l', 'w', 'h', 'doors', 'windows', 'rw', 'rl', 'repeat', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('l')) { state.l = m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l')); }
    if (qp.has('w')) { state.w = m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w')); }
    if (qp.has('h')) { state.h = m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h')); }
    if (qp.has('doors')) { state.doors = NM.num(qp.get('doors')); }
    if (qp.has('windows')) { state.windows = NM.num(qp.get('windows')); }
    if (qp.has('rw')) { state.rw = m0 ? NM.num(qp.get('rw')) / 2.54 : NM.num(qp.get('rw')); }
    if (qp.has('rl')) { state.rl = m0 ? NM.num(qp.get('rl')) / K.ftToM : NM.num(qp.get('rl')); }
    if (qp.has('repeat')) { state.repeat = m0 ? NM.num(qp.get('repeat')) / 2.54 : NM.num(qp.get('repeat')); }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
  } else {
    var saved = NM.load('wallpaper');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    NM.store('wallpaper', state);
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
