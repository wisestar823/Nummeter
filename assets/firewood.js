/* NumMeter — Firewood Cord Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('fw-form');
  var f = {
    l: document.getElementById('fw-l'),
    h: document.getElementById('fw-h'),
    d: document.getElementById('fw-d')
  };
  var unitEls = document.querySelectorAll('[data-u]');

  var CUFT_PER_CORD = 128;       /* 8 ft × 4 ft × 4 ft */
  var CUFT_TO_M3 = 0.028316846592;
  var LB_TO_KG = 0.45359237;
  var LB_PER_CORD_LO = 3500;     /* seasoned hardwood, typical */
  var LB_PER_CORD_HI = 4000;
  var FACE_SQFT = 32;            /* 8 ft × 4 ft face */

  var state = { l: 8, h: 4, d: 1.33 };

  function pos(v) { return v > 0 ? v : 0; }

  function sanitize() {
    state.l = pos(state.l);
    state.h = pos(state.h);
    state.d = pos(state.d);
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.h.value = NM.inputValue(m ? state.h * K.ftToM : state.h, 2);
    f.d.value = NM.inputValue(m ? state.d * K.ftToM : state.d, 2);
    for (var i = 0; i < unitEls.length; i++) {
      if (unitEls[i].getAttribute('data-u') === 'big') {
        unitEls[i].textContent = m ? 'm' : 'ft';
      }
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = pos(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.h = pos(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.d = pos(m ? NM.num(f.d.value) / K.ftToM : NM.num(f.d.value));
  }

  function plural(n, one, many) {
    var r = NM.round(n, 2);
    return NM.fmt(r, 2) + ' ' + (Math.abs(r - 1) < 1e-9 ? one : many);
  }

  function calculate() {
    var m = NM.isMetric();
    var l = state.l, h = state.h, d = state.d;
    var vol = l * h * d;                    /* ft³ */
    var m3 = vol * CUFT_TO_M3;
    var cords = vol / CUFT_PER_CORD;
    var face = (l * h) / FACE_SQFT;
    var ok = vol > 0;
    var logsIn = d * 12;

    document.getElementById('r-primary').textContent = ok ? NM.fmt(cords, 2) : '—';
    document.getElementById('r-primary-unit').textContent = Math.abs(NM.round(cords, 2) - 1) < 1e-9 ? 'cord' : 'cords';
    document.getElementById('r-sub').textContent = ok
      ? (m
        ? NM.fmt(l * K.ftToM, 2) + ' × ' + NM.fmt(h * K.ftToM, 2) + ' × ' + NM.fmt(d * K.ftToM, 2) + ' m = ' + NM.fmt(m3, 2) + ' m³ (' + NM.fmt(vol, 1) + ' ft³) · ' + plural(cords, 'cord', 'cords') + ' · ' + plural(face, 'face cord', 'face cords')
        : NM.fmt(l, 2) + ' × ' + NM.fmt(h, 2) + ' × ' + NM.fmt(d, 2) + ' ft = ' + NM.fmt(vol, 1) + ' ft³ (' + NM.fmt(m3, 2) + ' m³) · ' + plural(cords, 'cord', 'cords') + ' · ' + plural(face, 'face cord', 'face cords'))
      : 'Enter the stack length, height and average log length.';

    document.getElementById('r-vol').textContent = NM.fmt(vol, 1) + ' ft³ · ' + NM.fmt(m3, 2) + ' m³';
    document.getElementById('r-cords').textContent = plural(cords, 'cord', 'cords');
    document.getElementById('r-face').textContent = plural(face, 'face cord', 'face cords');
    document.getElementById('r-stack').textContent = m
      ? NM.fmt(l * K.ftToM, 2) + ' × ' + NM.fmt(h * K.ftToM, 2) + ' × ' + NM.fmt(d * K.ftToM, 2) + ' m (' + NM.fmt(logsIn, 1) + ' in / ' + NM.fmt(logsIn * 2.54, 0) + ' cm logs)'
      : NM.fmt(l, 2) + ' × ' + NM.fmt(h, 2) + ' × ' + NM.fmt(d, 2) + ' ft (' + NM.fmt(logsIn, 1) + ' in logs)';
    document.getElementById('r-per').textContent = d > 0
      ? (m
        ? '1 cord = ' + NM.fmt(4 / d, 1) + ' face cords at ' + NM.fmt(d * K.ftToM, 2) + ' m logs'
        : '1 cord = ' + NM.fmt(4 / d, 1) + ' face cords at ' + NM.fmt(d, 2) + ' ft logs')
      : '—';
    document.getElementById('r-weight').textContent = ok
      ? '≈ ' + NM.fmt(cords * LB_PER_CORD_LO, 0) + '–' + NM.fmt(cords * LB_PER_CORD_HI, 0) + ' lb (' +
        NM.fmt(cords * LB_PER_CORD_LO * LB_TO_KG, 0) + '–' + NM.fmt(cords * LB_PER_CORD_HI * LB_TO_KG, 0) + ' kg)'
      : '—';
    document.getElementById('r-m3').textContent = NM.fmt(m3, 2) + ' m³';

    document.getElementById('r-note').textContent = ok
      ? 'Cords = volume ÷ 128 ft³ (1 cord = 8 × 4 × 4 ft = 3.62 m³). Face cords = (length × height) ÷ 32 sq ft — the 8 ft × 4 ft front faces, whatever the log length. A 16 in log stack has 3 face cords per cord; 24 in logs have 2.'
      : 'Enter the stack length, height and log length. The stack is measured as piled, including the air gaps between the split logs.';

    document.getElementById('f-line-1').textContent = m
      ? 'Volume = ' + NM.fmt(l * K.ftToM, 2) + ' m × ' + NM.fmt(h * K.ftToM, 2) + ' m × ' + NM.fmt(d * K.ftToM, 2) + ' m = ' + NM.fmt(m3, 2) + ' m³ (' + NM.fmt(vol, 1) + ' ft³)'
      : 'Volume = ' + NM.fmt(l, 2) + ' ft × ' + NM.fmt(h, 2) + ' ft × ' + NM.fmt(d, 2) + ' ft = ' + NM.fmt(vol, 1) + ' ft³ (' + NM.fmt(m3, 2) + ' m³)';
    document.getElementById('f-line-2').textContent =
      'Cords = ' + NM.fmt(vol, 1) + ' ft³ ÷ 128 ft³ per cord = ' + plural(cords, 'cord', 'cords');
    document.getElementById('f-line-3').textContent = m
      ? 'Face cords = (' + NM.fmt(l * K.ftToM, 2) + ' m × ' + NM.fmt(h * K.ftToM, 2) + ' m) ÷ 2.97 m² (8 ft × 4 ft) = ' + plural(face, 'face cord', 'face cords')
      : 'Face cords = (' + NM.fmt(l, 2) + ' ft × ' + NM.fmt(h, 2) + ' ft) ÷ 32 sq ft = ' + plural(face, 'face cord', 'face cords');
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('l', NM.inputValue(m ? state.l * K.ftToM : state.l, 2));
    p.set('h', NM.inputValue(m ? state.h * K.ftToM : state.h, 2));
    p.set('d', NM.inputValue(m ? state.d * K.ftToM : state.d, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var hasQuery = ['l', 'h', 'd'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    var qFt = function (k) { return m0 ? NM.num(qp.get(k)) / K.ftToM : NM.num(qp.get(k)); };
    if (qp.has('l')) { state.l = qFt('l'); }
    if (qp.has('h')) { state.h = qFt('h'); }
    if (qp.has('d')) { state.d = qFt('d'); }
  } else {
    var saved = NM.load('firewood');
    if (saved && typeof saved === 'object') {
      ['l', 'h', 'd'].forEach(function (k) {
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
    NM.store('firewood', state);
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
