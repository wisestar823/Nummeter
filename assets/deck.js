/* NumMeter — Decking Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var IN_TO_MM = 25.4;

  var form = document.getElementById('deck-form');
  var f = {
    l: document.getElementById('k-l'),
    w: document.getElementById('k-w'),
    bw: document.getElementById('k-bw'),
    gap: document.getElementById('k-gap'),
    blen: document.getElementById('k-blen'),
    sp: document.getElementById('k-sp'),
    waste: document.getElementById('k-waste')
  };
  var unitEls = document.querySelectorAll('#deck-form [data-u]');
  var DEFAULTS = { l: 16, w: 12, bw: 5.5, gap: 0.125, blen: 12, sp: 16, waste: 10 };
  var state = { l: 16, w: 12, bw: 5.5, gap: 0.125, blen: 12, sp: 16, waste: 10 };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function sanitize() {
    state.l = clamp(state.l);
    state.w = clamp(state.w);
    state.bw = clamp(state.bw);
    state.gap = Math.max(0, state.gap);
    state.blen = state.blen > 0 ? state.blen : DEFAULTS.blen;
    state.sp = state.sp > 0 ? state.sp : DEFAULTS.sp;
    state.waste = Math.max(0, state.waste);
  }

  function unitText(kind, m) {
    if (kind === 'big' || kind === 'blen') { return m ? 'm' : 'ft'; }
    if (kind === 'bw' || kind === 'gap' || kind === 'spacing') { return m ? 'mm' : 'in'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.bw.value = NM.inputValue(m ? state.bw * IN_TO_MM : state.bw, 2);
    f.gap.value = NM.inputValue(m ? state.gap * IN_TO_MM : state.gap, 3);
    f.blen.value = NM.inputValue(m ? state.blen * K.ftToM : state.blen, 2);
    f.sp.value = NM.inputValue(m ? state.sp * IN_TO_MM : state.sp, 1);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitText(unitEls[i].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.l = clamp(m ? NM.num(f.l.value) / K.ftToM : NM.num(f.l.value));
    state.w = clamp(m ? NM.num(f.w.value) / K.ftToM : NM.num(f.w.value));
    state.bw = clamp(m ? NM.num(f.bw.value) / IN_TO_MM : NM.num(f.bw.value));
    state.gap = Math.max(0, m ? NM.num(f.gap.value) / IN_TO_MM : NM.num(f.gap.value));
    state.blen = clamp(m ? NM.num(f.blen.value) / K.ftToM : NM.num(f.blen.value));
    state.sp = clamp(m ? NM.num(f.sp.value) / IN_TO_MM : NM.num(f.sp.value));
    state.waste = Math.max(0, NM.num(f.waste.value));
  }

  function calculate() {
    var m = NM.isMetric();
    var l = state.l;
    var w = state.w;
    var coverIn = state.bw + state.gap;
    var coverFt = coverIn / 12;
    var rows = coverFt > 0 ? Math.ceil(w / coverFt - 1e-9) : 0;
    var boardLf = rows * l;
    var wasteFactor = 1 + state.waste / 100;
    var needLf = boardLf * wasteFactor;
    var boards = state.blen > 0 ? Math.ceil(needLf / state.blen - 1e-9) : 0;
    var chain = boards * state.blen;
    var joists = state.sp > 0 ? Math.floor((l * 12) / state.sp + 1e-9) + 1 : 0;
    var joistLf = joists * w;
    var screws = rows * joists * 2;
    var area = l * w;
    var areaM2 = area * K.sqftToM2;

    document.getElementById('r-primary').textContent = NM.fmt(boards, 0);
    document.getElementById('r-primary-unit').textContent = 'boards';
    if (m) {
      document.getElementById('r-sub').textContent =
        boards + ' \u00d7 ' + NM.fmt(state.blen * K.ftToM, 2) + ' m boards \u00b7 ' + rows + ' rows \u00b7 ' +
        joists + ' joists at ' + NM.fmt(state.sp * IN_TO_MM, 1) + ' mm o.c. \u00b7 ' + NM.fmt(state.waste, 1) + '% waste';
    } else {
      document.getElementById('r-sub').textContent =
        boards + ' \u00d7 ' + NM.fmt(state.blen, 2) + ' ft boards \u00b7 ' + rows + ' rows \u00b7 ' +
        joists + ' joists at ' + NM.fmt(state.sp, 2) + ' in o.c. \u00b7 ' + NM.fmt(state.waste, 1) + '% waste';
    }
    document.getElementById('r-area').textContent = NM.fmt(area, 1) + ' sq ft \u00b7 ' + NM.fmt(areaM2, 1) + ' m\u00b2';
    document.getElementById('r-rows').textContent = rows + ' rows';
    document.getElementById('r-boards').textContent = m
      ? boards + ' \u00d7 ' + NM.fmt(state.blen * K.ftToM, 2) + ' m (' + NM.fmt(chain * K.ftToM, 1) + ' m)'
      : boards + ' \u00d7 ' + NM.fmt(state.blen, 2) + ' ft (' + NM.fmt(chain, 0) + ' linear ft)';
    document.getElementById('r-joists').textContent = m
      ? joists + ' joists \u00b7 ' + NM.fmt(joistLf * K.ftToM, 1) + ' m'
      : joists + ' joists \u00b7 ' + NM.fmt(joistLf, 0) + ' linear ft';
    document.getElementById('r-cover').textContent = m
      ? NM.fmt(coverIn * IN_TO_MM, 1) + ' mm'
      : NM.fmt(coverIn, 3) + ' in';
    document.getElementById('r-screws').textContent = '\u2248 ' + NM.fmt(screws, 0);
    document.getElementById('r-note').textContent =
      'Boards are counted running across the deck width (perpendicular to the joists). Beams, posts, footings, stairs and guard rails are not included.';

    var line1;
    var line2;
    var line3;
    if (!m) {
      line1 = 'Rows: ' + NM.fmt(w, 2) + ' ft width \u00f7 (' + NM.fmt(state.bw, 2) + ' in board + ' + NM.fmt(state.gap, 3) +
        ' in gap) = ' + NM.fmt(w / coverFt, 1) + ' \u2192 ' + rows + ' rows';
      line2 = 'Boards: ' + rows + ' rows \u00d7 ' + NM.fmt(l, 2) + ' ft = ' + NM.fmt(boardLf, 0) + ' linear ft \u00d7 ' +
        NM.fmt(wasteFactor, 2) + ' waste = ' + NM.fmt(needLf, 1) + ' linear ft \u00f7 ' + NM.fmt(state.blen, 2) +
        ' ft boards = ' + NM.fmt(needLf / state.blen, 1) + ' \u2192 ' + boards + ' boards';
      line3 = 'Joists: ' + NM.fmt(l, 2) + ' ft \u00f7 ' + NM.fmt(state.sp, 2) + ' in o.c. + 1 = ' + joists + ' joists \u00d7 ' +
        NM.fmt(w, 2) + ' ft = ' + NM.fmt(joistLf, 0) + ' linear ft \u00b7 screws: ' + rows + ' \u00d7 ' + joists + ' \u00d7 2 = ' + NM.fmt(screws, 0);
    } else {
      line1 = 'Rows: ' + NM.fmt(w * K.ftToM, 2) + ' m width \u00f7 (' + NM.fmt(state.bw * IN_TO_MM, 1) + ' mm board + ' +
        NM.fmt(state.gap * IN_TO_MM, 1) + ' mm gap) = ' + NM.fmt(w / coverFt, 1) + ' \u2192 ' + rows + ' rows';
      line2 = 'Boards: ' + rows + ' rows \u00d7 ' + NM.fmt(l * K.ftToM, 2) + ' m = ' + NM.fmt(boardLf * K.ftToM, 1) + ' m \u00d7 ' +
        NM.fmt(wasteFactor, 2) + ' waste = ' + NM.fmt(needLf * K.ftToM, 1) + ' m \u00f7 ' + NM.fmt(state.blen * K.ftToM, 2) +
        ' m boards = ' + NM.fmt(needLf / state.blen, 1) + ' \u2192 ' + boards + ' boards';
      line3 = 'Joists: ' + NM.fmt(l * K.ftToM, 2) + ' m \u00f7 ' + NM.fmt(state.sp * IN_TO_MM, 1) + ' mm o.c. + 1 = ' + joists +
        ' joists \u00d7 ' + NM.fmt(w * K.ftToM, 2) + ' m = ' + NM.fmt(joistLf * K.ftToM, 1) + ' m \u00b7 screws: ' + rows + ' \u00d7 ' + joists + ' \u00d7 2 = ' + NM.fmt(screws, 0);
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
    p.set('bw', NM.inputValue(m ? state.bw * IN_TO_MM : state.bw, 2));
    p.set('gap', NM.inputValue(m ? state.gap * IN_TO_MM : state.gap, 3));
    p.set('blen', NM.inputValue(m ? state.blen * K.ftToM : state.blen, 2));
    p.set('sp', NM.inputValue(m ? state.sp * IN_TO_MM : state.sp, 1));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var keys = ['l', 'w', 'bw', 'gap', 'blen', 'sp', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('l')) { state.l = m0 ? NM.num(qp.get('l')) / K.ftToM : NM.num(qp.get('l')); }
    if (qp.has('w')) { state.w = m0 ? NM.num(qp.get('w')) / K.ftToM : NM.num(qp.get('w')); }
    if (qp.has('bw')) { state.bw = m0 ? NM.num(qp.get('bw')) / IN_TO_MM : NM.num(qp.get('bw')); }
    if (qp.has('gap')) { state.gap = m0 ? NM.num(qp.get('gap')) / IN_TO_MM : NM.num(qp.get('gap')); }
    if (qp.has('blen')) { state.blen = m0 ? NM.num(qp.get('blen')) / K.ftToM : NM.num(qp.get('blen')); }
    if (qp.has('sp')) { state.sp = m0 ? NM.num(qp.get('sp')) / IN_TO_MM : NM.num(qp.get('sp')); }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
  } else {
    var saved = NM.load('deck');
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
    NM.store('deck', state);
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
