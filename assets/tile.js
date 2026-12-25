/* NumMeter — Tile Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('tile-form');
  var f = {
    l: document.getElementById('t-l'),
    w: document.getElementById('t-w'),
    tw: document.getElementById('t-tw'),
    th: document.getElementById('t-th'),
    gap: document.getElementById('t-gap'),
    thick: document.getElementById('t-thick'),
    waste: document.getElementById('t-waste'),
    box: document.getElementById('t-box')
  };
  var unitEls = document.querySelectorAll('[data-u]');

  var state = { l: 12, w: 10, tw: 12, th: 12, gap: 0.125, thick: 0.3, waste: 10, perBox: 10 };

  function pos(v) { return v > 0 ? v : 0; }

  function sanitize() {
    state.l = pos(state.l);
    state.w = pos(state.w);
    state.tw = pos(state.tw);
    state.th = pos(state.th);
    state.gap = pos(state.gap);
    state.thick = pos(state.thick);
    state.waste = pos(state.waste);
    state.perBox = Math.max(1, Math.round(state.perBox) || 1);
  }

  function unitText(kind, m) {
    if (kind === 'big') { return m ? 'm' : 'ft'; }
    if (kind === 'small') { return m ? 'cm' : 'in'; }
    return '';
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.l.value = NM.inputValue(m ? state.l * K.ftToM : state.l, 2);
    f.w.value = NM.inputValue(m ? state.w * K.ftToM : state.w, 2);
    f.tw.value = NM.inputValue(m ? state.tw * K.inToCm : state.tw, 2);
    f.th.value = NM.inputValue(m ? state.th * K.inToCm : state.th, 2);
    f.gap.value = NM.inputValue(m ? state.gap * K.inToCm : state.gap, m ? 2 : 3);
    f.thick.value = NM.inputValue(m ? state.thick * K.inToCm : state.thick, 2);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.box.value = String(state.perBox);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitText(unitEls[i].getAttribute('data-u'), m);
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    var toFt = function (v) { return pos(m ? NM.num(v) / K.ftToM : NM.num(v)); };
    var toIn = function (v) { return pos(m ? NM.num(v) / K.inToCm : NM.num(v)); };
    state.l = toFt(f.l.value);
    state.w = toFt(f.w.value);
    state.tw = toIn(f.tw.value);
    state.th = toIn(f.th.value);
    state.gap = toIn(f.gap.value);
    state.thick = toIn(f.thick.value);
    state.waste = pos(NM.num(f.waste.value));
    state.perBox = Math.max(1, Math.round(NM.num(f.box.value)) || 1);
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.l * state.w; /* sq ft */
    var areaM2 = area * K.sqftToM2;
    var tileAreaSqft = (state.tw * state.th) / 144;
    var waste = state.waste;
    var perBox = state.perBox;
    var tiles = tileAreaSqft > 0 ? Math.ceil((area * (1 + waste / 100)) / tileAreaSqft - 1e-9) : 0;
    var boxes = tiles > 0 ? Math.ceil(tiles / perBox - 1e-9) : 0;

    var twMm = state.tw * 25.4;
    var thMm = state.th * 25.4;
    var gapMm = state.gap * 25.4;
    var thickMm = state.thick * 25.4;
    /* Grout manufacturers' consumption formula: kg/m2 = ((L+W)/(L*W)) * joint * depth * 1.6 (mm, cement grout). */
    var groutPerM2 = (twMm > 0 && thMm > 0) ? ((twMm + thMm) / (twMm * thMm)) * gapMm * thickMm * 1.6 : 0;
    var groutKg = groutPerM2 * areaM2;
    var groutLb = groutKg / K.lbToKg;

    var tileSizeText = state.tw > 0 && state.th > 0
      ? (m
          ? NM.fmt(state.tw * K.inToCm, 2) + ' \u00d7 ' + NM.fmt(state.th * K.inToCm, 2) + ' cm'
          : NM.fmt(state.tw, 2) + ' \u00d7 ' + NM.fmt(state.th, 2) + ' in')
      : '\u2014';
    var jointText = m ? NM.fmt(gapMm, 2) + ' mm joints' : NM.fmt(state.gap, 3) + ' in joints';

    document.getElementById('r-primary').textContent = String(tiles);
    document.getElementById('r-primary-unit').textContent = 'tiles';
    document.getElementById('r-sub').textContent = boxes + ' box' + (boxes === 1 ? '' : 'es') + ' of ' + perBox + ' \u00b7 ' +
      tileSizeText + ' tiles \u00b7 ' + jointText + ' \u00b7 ' + NM.fmt(waste, 1) + '% waste';

    document.getElementById('r-area').textContent = m
      ? NM.fmt(areaM2, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(area, 1) + ' sq ft'
      : NM.fmt(area, 1) + ' sq ft \u00b7 ' + NM.fmt(areaM2, 2) + ' m\u00b2';
    document.getElementById('r-size').textContent = tileSizeText;
    document.getElementById('r-tiles').textContent = String(tiles);
    document.getElementById('r-boxes').textContent = boxes + ' box' + (boxes === 1 ? '' : 'es') + ' (' + boxes * perBox + ' tiles)';
    document.getElementById('r-grout').textContent = m
      ? NM.fmt(groutKg, 2) + ' kg \u00b7 ' + NM.fmt(groutLb, 1) + ' lb'
      : NM.fmt(groutLb, 1) + ' lb \u00b7 ' + NM.fmt(groutKg, 2) + ' kg';
    document.getElementById('r-groutm2').textContent = NM.fmt(groutPerM2, 2) + ' kg/m\u00b2';

    var line1;
    var line2;
    var line3;
    if (!m) {
      line1 = 'Floor: ' + NM.fmt(state.l, 2) + ' ft \u00d7 ' + NM.fmt(state.w, 2) + ' ft = ' + NM.fmt(area, 2) + ' sq ft \u00b7 Tile: (' +
        NM.fmt(state.tw, 2) + ' in \u00d7 ' + NM.fmt(state.th, 2) + ' in) \u00f7 144 = ' + NM.fmt(tileAreaSqft, 3) + ' sq ft';
      line2 = 'Tiles: ' + NM.fmt(area, 2) + ' sq ft \u00d7 ' + NM.fmt(1 + waste / 100, 2) + ' waste = ' + NM.fmt(area * (1 + waste / 100), 2) +
        ' sq ft \u00f7 ' + NM.fmt(tileAreaSqft, 3) + ' sq ft per tile = ' + (tileAreaSqft > 0 ? NM.fmt((area * (1 + waste / 100)) / tileAreaSqft, 1) : '\u2014') +
        ' \u2192 ' + tiles + ' tiles \u2192 ' + boxes + ' boxes of ' + perBox;
    } else {
      line1 = 'Floor: ' + NM.fmt(state.l * K.ftToM, 2) + ' m \u00d7 ' + NM.fmt(state.w * K.ftToM, 2) + ' m = ' + NM.fmt(areaM2, 2) + ' m\u00b2 \u00b7 Tile: ' +
        NM.fmt(twMm / 1000, 3) + ' m \u00d7 ' + NM.fmt(thMm / 1000, 3) + ' m = ' + NM.fmt(tileAreaSqft * K.sqftToM2, 4) + ' m\u00b2';
      line2 = 'Tiles: ' + NM.fmt(areaM2, 2) + ' m\u00b2 \u00d7 ' + NM.fmt(1 + waste / 100, 2) + ' waste = ' + NM.fmt(areaM2 * (1 + waste / 100), 2) +
        ' m\u00b2 \u00f7 ' + NM.fmt(tileAreaSqft * K.sqftToM2, 4) + ' m\u00b2 per tile = ' + (tileAreaSqft > 0 ? NM.fmt((area * (1 + waste / 100)) / tileAreaSqft, 1) : '\u2014') +
        ' \u2192 ' + tiles + ' tiles \u2192 ' + boxes + ' boxes of ' + perBox;
    }
    line3 = 'Grout: ((' + NM.fmt(twMm, 1) + ' + ' + NM.fmt(thMm, 1) + ') \u00f7 (' + NM.fmt(twMm, 1) + ' \u00d7 ' + NM.fmt(thMm, 1) + ')) \u00d7 ' +
      NM.fmt(gapMm, 2) + ' mm \u00d7 ' + NM.fmt(thickMm, 2) + ' mm \u00d7 1.6 = ' + NM.fmt(groutPerM2, 3) + ' kg/m\u00b2 \u00d7 ' + NM.fmt(areaM2, 2) + ' m\u00b2 = ' +
      NM.fmt(groutKg, 2) + ' kg';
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
    p.set('tw', NM.inputValue(m ? state.tw * K.inToCm : state.tw, 2));
    p.set('th', NM.inputValue(m ? state.th * K.inToCm : state.th, 2));
    p.set('gap', NM.inputValue(m ? state.gap * K.inToCm : state.gap, m ? 2 : 3));
    p.set('thick', NM.inputValue(m ? state.thick * K.inToCm : state.thick, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('box', String(state.perBox));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') {
    NM.setUnits(qp.get('u'));
  }
  var m0 = NM.isMetric();
  var hasQuery = ['l', 'w', 'tw', 'th', 'gap', 'thick', 'waste', 'box'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    var qFt = function (k) { return m0 ? NM.num(qp.get(k)) / K.ftToM : NM.num(qp.get(k)); };
    var qIn = function (k) { return m0 ? NM.num(qp.get(k)) / K.inToCm : NM.num(qp.get(k)); };
    if (qp.has('l')) { state.l = qFt('l'); }
    if (qp.has('w')) { state.w = qFt('w'); }
    if (qp.has('tw')) { state.tw = qIn('tw'); }
    if (qp.has('th')) { state.th = qIn('th'); }
    if (qp.has('gap')) { state.gap = qIn('gap'); }
    if (qp.has('thick')) { state.thick = qIn('thick'); }
    if (qp.has('waste')) { state.waste = NM.num(qp.get('waste')); }
    if (qp.has('box')) { state.perBox = NM.num(qp.get('box')); }
  } else {
    var saved = NM.load('tile');
    if (saved && typeof saved === 'object') {
      ['l', 'w', 'tw', 'th', 'gap', 'thick', 'waste', 'perBox'].forEach(function (k) {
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
    NM.store('tile', state);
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
