/* NumMeter — Paint Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  /* 1 sq ft/gal = 0.09290304 m2 / 3.785411784 L = 0.0245425 m2/L */
  var COV_FACTOR = K.sqftToM2 / K.galToL;

  var form = document.getElementById('paint-form');
  var f = {
    l: document.getElementById('p-l'),
    w: document.getElementById('p-w'),
    h: document.getElementById('p-h'),
    doors: document.getElementById('p-doors'),
    windows: document.getElementById('p-windows'),
    coats: document.getElementById('p-coats'),
    cov: document.getElementById('p-cov'),
    waste: document.getElementById('p-waste'),
    ceiling: document.getElementById('p-ceiling')
  };
  var unitEls = document.querySelectorAll('[data-u]');
  var DEFAULTS = { l: 12, w: 12, h: 8, doors: 1, windows: 1, coats: 2, cov: 350, waste: 10, ceiling: false };
  var state = { l: 12, w: 12, h: 8, doors: 1, windows: 1, coats: 2, cov: 350, waste: 10, ceiling: false };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.l = clamp(state.l);
    state.w = clamp(state.w);
    state.h = clamp(state.h);
    state.doors = Math.max(0, Math.round(state.doors));
    state.windows = Math.max(0, Math.round(state.windows));
    state.coats = Math.max(0, Math.round(state.coats));
    state.cov = state.cov > 0 ? state.cov : DEFAULTS.cov;
    state.waste = Math.max(0, state.waste);
    state.ceiling = !!state.ceiling;
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'door') { return m ? '\u00d7 1.95 m\u00b2' : '\u00d7 21 sq ft'; }
    if (kind === 'window') { return m ? '\u00d7 1.39 m\u00b2' : '\u00d7 15 sq ft'; }
    if (kind === 'cov') { return m ? 'm\u00b2/L' : 'sq ft/gal'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    f.doors.value = String(state.doors);
    f.windows.value = String(state.windows);
    f.coats.value = String(state.coats);
    f.cov.value = NM.inputValue(m ? state.cov * COV_FACTOR : state.cov, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.ceiling.checked = state.ceiling;
    for (var i = 0; i < unitEls.length; i++) {
      var u = unitEls[i];
      u.textContent = unitText(u.getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.h = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.doors = Math.max(0, Math.round(NM.num(f.doors.value)));
    state.windows = Math.max(0, Math.round(NM.num(f.windows.value)));
    state.coats = Math.max(0, Math.round(NM.num(f.coats.value)));
    state.cov = clamp(m ? NM.num(f.cov.value) / COV_FACTOR : NM.num(f.cov.value));
    state.waste = clamp(NM.num(f.waste.value));
    state.ceiling = f.ceiling.checked;
  }

  function buyGallons(gal) {
    if (!(gal > 0)) { return { main: 'No paint needed', alt: '\u2014' }; }
    var full = Math.floor(gal + 1e-9);
    var rem = gal - full;
    var quarts = 0;
    if (rem > 1e-9) {
      if (rem <= 0.25 + 1e-9) { quarts = 1; } else { full += 1; }
    }
    var parts = [];
    if (full > 0) { parts.push(full + ' \u00d7 1-gal'); }
    if (quarts > 0) { parts.push('1 \u00d7 1-qt'); }
    var total = full + quarts * 0.25;
    var alt = '\u2014';
    if (full > 0 && quarts > 0) {
      alt = 'or ' + (full + 1) + ' \u00d7 1-gal (' + (full + 1) + ' gal)';
    }
    return { main: parts.join(' + ') + ' (' + NM.fmt(total, 2) + ' gal)', alt: alt };
  }

  function buyLiters(liters) {
    if (!(liters > 0)) { return { main: 'No paint needed', alt: '\u2014' }; }
    var cans5 = Math.floor(liters / 5 + 1e-9);
    var rem = liters - cans5 * 5;
    var cans1 = rem > 1e-9 ? Math.ceil(rem - 1e-9) : 0;
    var parts = [];
    if (cans5 > 0) { parts.push(cans5 + ' \u00d7 5 L'); }
    if (cans1 > 0) { parts.push(cans1 + ' \u00d7 1 L'); }
    var total = cans5 * 5 + cans1;
    var alt = '\u2014';
    if (cans5 > 0 && cans1 > 0) {
      alt = 'or ' + (cans5 + 1) + ' \u00d7 5 L (' + (cans5 + 1) * 5 + ' L)';
    }
    return { main: parts.join(' + ') + ' (' + total + ' L)', alt: alt };
  }

  function calculate() {
    var m = NM.isMetric();
    var l = state.l;
    var w = state.w;
    var h = state.h;
    var openings = state.doors * 21 + state.windows * 15;
    var wall = Math.max(0, 2 * (l + w) * h - openings);
    var ceilArea = state.ceiling ? l * w : 0;
    var area = wall + ceilArea;
    var areaM2 = area * K.sqftToM2;
    var coats = state.coats;
    var waste = state.waste;
    var valid = state.cov > 0;
    var needGal = valid ? (area * coats * (1 + waste / 100)) / state.cov : 0;
    var needL = needGal * K.galToL;
    var coatWord = coats === 1 ? ' coat' : ' coats';

    document.getElementById('r-primary').textContent = valid ? NM.fmt(m ? needL : needGal, 2) : '\u2014';
    document.getElementById('r-primary-unit').textContent = m ? 'liters' : 'US gallons';
    document.getElementById('r-sub').textContent = !valid
      ? 'Enter a coverage per can above 0 to see the estimate.'
      : (m
          ? '\u2248 ' + NM.fmt(needGal, 2) + ' US gal \u00b7 ' + NM.fmt(areaM2, 1) + ' m\u00b2 to paint \u00b7 ' + coats + coatWord
          : '\u2248 ' + NM.fmt(needL, 2) + ' L \u00b7 ' + NM.fmt(area, 1) + ' sq ft to paint \u00b7 ' + coats + coatWord);
    document.getElementById('r-area').textContent = m
      ? NM.fmt(areaM2, 1) + ' m\u00b2'
      : NM.fmt(area, 1) + ' sq ft';

    var buy = m ? buyLiters(needL) : buyGallons(needGal);
    document.getElementById('r-buy').textContent = valid ? buy.main : '\u2014';
    document.getElementById('r-alt').textContent = valid ? buy.alt : '\u2014';
    document.getElementById('r-coverage').textContent = m
      ? NM.fmt(state.cov * COV_FACTOR, 2) + ' m\u00b2/L'
      : NM.fmt(state.cov, 2) + ' sq ft/gal';
    document.getElementById('r-coats').textContent = coats + coatWord + ' \u00b7 ' + NM.fmt(waste, 1) + '% waste';

    var line1;
    var line2;
    if (!m) {
      line1 = 'Area: 2 \u00d7 (' + NM.fmt(l, 2) + ' + ' + NM.fmt(w, 2) + ') \u00d7 ' + NM.fmt(h, 2) +
        ' \u2212 ' + NM.fmt(openings, 1) + ' openings' +
        (state.ceiling ? ' + ' + NM.fmt(l * w, 1) + ' ceiling' : '') +
        ' = ' + NM.fmt(area, 1) + ' sq ft';
      line2 = valid
        ? 'Paint: ' + NM.fmt(area, 1) + ' sq ft \u00d7 ' + coats + coatWord + ' \u00d7 ' + NM.fmt(1 + waste / 100, 2) +
          ' waste = ' + NM.fmt(area * coats * (1 + waste / 100), 0) + ' sq ft \u00f7 ' + NM.fmt(state.cov, 2) +
          ' sq ft/gal = ' + NM.fmt(needGal, 2) + ' gal (' + NM.fmt(needL, 2) + ' L)'
        : 'Paint: enter a coverage per gallon above 0.';
    } else {
      line1 = 'Area: 2 \u00d7 (' + NM.fmt(l * K.ftToM, 2) + ' + ' + NM.fmt(w * K.ftToM, 2) + ') \u00d7 ' +
        NM.fmt(h * K.ftToM, 2) + ' \u2212 ' + NM.fmt(openings * K.sqftToM2, 2) + ' openings' +
        (state.ceiling ? ' + ' + NM.fmt(l * w * K.sqftToM2, 1) + ' ceiling' : '') +
        ' \u2248 ' + NM.fmt(areaM2, 1) + ' m\u00b2';
      line2 = valid
        ? 'Paint: ' + NM.fmt(areaM2, 1) + ' m\u00b2 \u00d7 ' + coats + coatWord + ' \u00d7 ' + NM.fmt(1 + waste / 100, 2) +
          ' waste = ' + NM.fmt(areaM2 * coats * (1 + waste / 100), 1) + ' m\u00b2 \u00f7 ' + NM.fmt(state.cov * COV_FACTOR, 2) +
          ' m\u00b2/L = ' + NM.fmt(needL, 2) + ' L (' + NM.fmt(needGal, 2) + ' gal)'
        : 'Paint: enter a coverage per liter above 0.';
    }
    document.getElementById('f-line-1').textContent = line1;
    document.getElementById('f-line-2').textContent = line2;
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
    p.set('coats', String(state.coats));
    p.set('cov', NM.inputValue(m ? state.cov * COV_FACTOR : state.cov, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('ceil', state.ceiling ? '1' : '0');
    return p;
  }

  /* ---- initial state: URL query first, then saved state, then defaults ---- */
  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = ['l', 'w', 'h', 'doors', 'windows', 'coats', 'cov', 'waste', 'ceil'].some(function (k) {
    return qp.has(k);
  });
  if (hasQuery) {
    if (qp.has('l')) { state.l = m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l')); }
    if (qp.has('w')) { state.w = m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w')); }
    if (qp.has('h')) { state.h = m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h')); }
    if (qp.has('doors')) { state.doors = NM.num(qp.get('doors')); }
    if (qp.has('windows')) { state.windows = NM.num(qp.get('windows')); }
    if (qp.has('coats')) { state.coats = NM.num(qp.get('coats')); }
    if (qp.has('cov')) { state.cov = m0 ? NM.num(qp.get('cov')) / COV_FACTOR : NM.num(qp.get('cov')); }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
    if (qp.has('ceil')) { state.ceiling = qp.get('ceil') === '1' || qp.get('ceil') === 'true'; }
  } else {
    var saved = NM.load('paint');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'h', 'doors', 'windows', 'coats', 'cov', 'waste'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (typeof saved.ceiling === 'boolean') { state.ceiling = saved.ceiling; }
    }
  }
  sanitize();

  NM.onUnits(function () {
    syncDisplay();
    calculate();
  });

  function onInput() {
    readInputs();
    NM.store('paint', state);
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
