/* NumMeter — Ceiling Fan Size Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('cf-form');
  var f = {
    l: document.getElementById('cf-l'),
    w: document.getElementById('cf-w'),
    h: document.getElementById('cf-h')
  };
  var unitEls = document.querySelectorAll('[data-u]');

  /* American Lighting Association chart (as published by ENERGY STAR) */
  var BANDS = [
    { max: 75, lo: 29, hi: 36, label: 'up to 75 sq ft' },
    { max: 144, lo: 36, hi: 42, label: '76–144 sq ft' },
    { max: 225, lo: 44, hi: 44, label: '145–225 sq ft' },
    { max: 400, lo: 50, hi: 54, label: '226–400 sq ft' }
  ];
  var EPS = 1e-9;
  var IN_TO_CM = 2.54;

  var state = { l: 16, w: 14, h: 8 };

  function pos(v) { return v > 0 ? v : 0; }

  function sanitize() {
    state.l = pos(state.l);
    state.w = pos(state.w);
    state.h = pos(state.h);
  }

  function bandFor(area) {
    for (var i = 0; i < BANDS.length; i++) {
      if (area <= BANDS[i].max + EPS) { return BANDS[i]; }
    }
    return BANDS[BANDS.length - 1];
  }

  function spanText(lo, hi, m) {
    if (m) {
      var a = Math.round(lo * IN_TO_CM);
      var b = Math.round(hi * IN_TO_CM);
      return a === b ? a + ' cm' : a + '–' + b + ' cm';
    }
    return lo === hi ? lo + ' in' : lo + '–' + hi + ' in';
  }

  function spanRange(lo, hi, m) {
    if (m) {
      var a = Math.round(lo * IN_TO_CM);
      var b = Math.round(hi * IN_TO_CM);
      return a === b ? String(a) : a + '–' + b;
    }
    return lo === hi ? String(lo) : lo + '–' + hi;
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    for (var i = 0; i < unitEls.length; i++) {
      if (unitEls[i].getAttribute('data-u') === 'big') {
        unitEls[i].textContent = m ? 'm' : 'ft';
      }
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = pos(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = pos(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.h = pos(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
  }

  function lengthText(ft, m) {
    return m ? NM.fmt(ft * K.ftToM, 2) + ' m' : NM.fmt(ft, 2) + ' ft';
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.l * state.w;                 /* sq ft */
    var areaM2 = area * K.sqftToM2;
    var longest = Math.max(state.l, state.w);
    var shortest = Math.min(state.l, state.w);

    var fans = 1;
    if (area > 400 + EPS) { fans = Math.ceil(area / 400 - EPS); }
    var perFan = fans > 0 ? area / fans : 0;
    var band = bandFor(perFan);
    var fitIn = shortest * 12 - 36;
    var fits = fitIn >= band.lo - EPS;

    var mount;
    if (state.h <= 0) {
      mount = '—';
    } else if (state.h < 8 - EPS) {
      mount = m
        ? lengthText(state.h, m) + ' — flush (hugger) mount: ceiling under 2.44 m'
        : NM.fmt(state.h, 2) + ' ft — flush (hugger) mount: ceiling under 8 ft';
    } else if (state.h <= 9 + EPS) {
      mount = m
        ? lengthText(state.h, m) + ' — standard mount (3–5 in / 8–13 cm downrod)'
        : NM.fmt(state.h, 2) + ' ft — standard mount (3–5 in downrod)';
    } else {
      var dLo = (state.h - 9) * 12;
      var dHi = (state.h - 8) * 12;
      var drop = m
        ? Math.round(dLo * IN_TO_CM) + '–' + Math.round(dHi * IN_TO_CM) + ' cm'
        : Math.round(dLo) + '–' + Math.round(dHi) + ' in';
      mount = m
        ? lengthText(state.h, m) + ' — extended downrod: hang blades ' + drop + ' below the ceiling'
        : NM.fmt(state.h, 2) + ' ft — extended downrod: hang blades ' + drop + ' below the ceiling';
    }

    document.getElementById('r-primary').textContent = area > 0 ? spanRange(band.lo, band.hi, m) : '—';
    document.getElementById('r-primary-unit').textContent = m ? 'cm blade span' : 'in blade span';
    document.getElementById('r-sub').textContent = area > 0
      ? (m
        ? NM.fmt(areaM2, 1) + ' m² room · ' + fans + ' fan' + (fans === 1 ? '' : 's') + ' · ' + spanText(band.lo, band.hi, true) + ' blade span'
        : NM.fmt(area, 0) + ' sq ft room · ' + fans + ' fan' + (fans === 1 ? '' : 's') + ' · ' + spanText(band.lo, band.hi, false) + ' blade span')
      : 'Enter room length and width.';

    document.getElementById('r-area').textContent = NM.fmt(area, 0) + ' sq ft · ' + NM.fmt(areaM2, 1) + ' m²';
    document.getElementById('r-span').textContent = m
      ? spanText(band.lo, band.hi, true) + ' (' + spanText(band.lo, band.hi, false) + ')'
      : spanText(band.lo, band.hi, false) + ' (' + spanText(band.lo, band.hi, true) + ')';
    document.getElementById('r-fans').textContent = fans === 1
      ? '1 fan'
      : fans + ' fans — each ' + spanText(bandFor(perFan).lo, bandFor(perFan).hi, m);
    document.getElementById('r-fit').textContent = fits
      ? NM.fmt(fitIn, 0) + ' in (' + NM.fmt(fitIn / 12, 2) + ' ft) — OK, 18 in from each wall'
      : NM.fmt(fitIn, 0) + ' in (' + NM.fmt(fitIn / 12, 2) + ' ft) — too narrow for ' + band.lo + ' in';
    document.getElementById('r-mount').textContent = mount;
    document.getElementById('r-height').textContent = m
      ? '2.4–2.7 m above floor (2.1 m min) · 15–25 cm below ceiling'
      : '8–9 ft above floor (7 ft min) · 6–10 in below ceiling';
    document.getElementById('r-layout').textContent = area > 0
      ? (longest > 18 + EPS
        ? 'Longest side ' + NM.fmt(longest, 2) + ' ft — over 18 ft: two or more fans spread air better'
        : 'Longest side ' + NM.fmt(longest, 2) + ' ft — under 18 ft: one fan is fine')
      : '—';

    var note = '';
    if (area <= 0) {
      note = 'Enter the room length and width to get a fan size.';
    } else if (!fits) {
      note = 'The ' + band.lo + ' in minimum span leaves less than 18 in from the walls in a ' +
        NM.fmt(shortest, 2) + ' ft wide room (max ' + NM.fmt(fitIn, 0) + ' in). Choose a smaller fan or move it — the chart band assumes a room wide enough for the blades.';
    } else if (fans > 1) {
      note = 'Over 400 sq ft: ' + fans + ' fans, each sized for about ' + NM.fmt(perFan, 0) +
        ' sq ft (' + spanText(band.lo, band.hi, m) + '). A single 54–72 in fan is the alternative for rooms just over 400 sq ft.';
    } else if (longest > 18 + EPS) {
      note = 'The room is longer than 18 ft: the American Lighting Association notes that multiple fans work best in long rooms, even when one fan covers the area.';
    } else {
      note = 'Room ' + NM.fmt(area, 0) + ' sq ft is in the ' + band.label + ' band → ' + spanText(band.lo, band.hi, m) +
        ' fan. Keep blades 8–9 ft above the floor and 18 in from the walls.';
    }
    document.getElementById('r-note').textContent = note;

    document.getElementById('f-line-1').textContent = m
      ? 'Area = ' + NM.fmt(state.l * K.ftToM, 2) + ' m × ' + NM.fmt(state.w * K.ftToM, 2) + ' m = ' + NM.fmt(areaM2, 1) + ' m² (' + NM.fmt(area, 0) + ' sq ft) → ' + band.label + ' → ' + spanText(band.lo, band.hi, true)
      : 'Area = ' + NM.fmt(state.l, 2) + ' ft × ' + NM.fmt(state.w, 2) + ' ft = ' + NM.fmt(area, 0) + ' sq ft (' + NM.fmt(areaM2, 1) + ' m²) → ' + band.label + ' → ' + spanText(band.lo, band.hi, false);
    document.getElementById('f-line-2').textContent =
      'Fans = ' + fans + ' (area ' + (area > 400 ? 'over' : 'up to') + ' 400 sq ft) · largest span that fits = ' +
      (m
        ? NM.fmt(shortest * K.ftToM, 2) + ' m × 2 − 2 × 45.7 cm = ' + NM.fmt(fitIn * IN_TO_CM, 0) + ' cm (' + NM.fmt(fitIn, 0) + ' in)'
        : NM.fmt(shortest, 2) + ' ft × 12 − 2 × 18 in = ' + NM.fmt(fitIn, 0) + ' in');
    document.getElementById('f-line-3').textContent = state.h > 0
      ? (state.h > 9 + EPS
        ? 'Mount: ceiling ' + lengthText(state.h, m) + ' → extended downrod, hang blades ' +
          (m ? Math.round((state.h - 9) * 12 * IN_TO_CM) + '–' + Math.round((state.h - 8) * 12 * IN_TO_CM) + ' cm' : Math.round((state.h - 9) * 12) + '–' + Math.round((state.h - 8) * 12) + ' in') +
          ' below the ceiling so they sit 8–9 ft above the floor'
        : 'Mount: ceiling ' + lengthText(state.h, m) + ' → ' + (state.h < 8 - EPS ? 'flush (hugger) mount' : 'standard mount, 3–5 in downrod') + '; blades 8–9 ft above the floor')
      : 'Mount: enter the ceiling height.';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('w', NM.inputValue(m ? state.w * K.ftToM : state.w, 2));
    p.set('h', NM.inputValue(m ? state.h * K.ftToM : state.h, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var hasQuery = ['l', 'w', 'h'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    var qFt = function (k) { return m0 ? NM.num(qp.get(k)) / K.ftToM : NM.num(qp.get(k)); };
    if (qp.has('l')) { state.l = qFt('l'); }
    if (qp.has('w')) { state.w = qFt('w'); }
    if (qp.has('h')) { state.h = qFt('h'); }
  } else {
    var saved = NM.load('ceilingfan');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'h'].forEach(function (k) {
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
    sanitize();
    NM.store('ceilingfan', state);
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
