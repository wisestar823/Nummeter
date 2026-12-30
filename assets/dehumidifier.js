/* NumMeter — Dehumidifier Size Calculator (client-side only).
 * Capacity bands: ENERGY STAR dehumidifier capacity chart (post-2019 DOE pint ratings). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;

  var form = document.getElementById('dh-form');
  var f = {
    area: document.getElementById('dh-area'),
    cond: document.getElementById('dh-cond')
  };
  var unitEls = document.querySelectorAll('[data-u]');

  var PINT_TO_L = 0.473176473;
  var PINT_TO_GAL = 0.125;
  var LARGE_LIMIT = 2000; /* sq ft — ENERGY STAR "small-medium room" is under 2,000 sq ft */

  var CHART = {
    moderate: { name: 'Slightly to moderately damp', rh: '50–75% RH', sm: [20, 30], lg: [30, null] },
    very: { name: 'Very damp', rh: '75–90% RH', sm: [25, 40], lg: [40, null] },
    wet: { name: 'Wet', rh: '90–100% RH', sm: [30, 50], lg: [50, null] }
  };

  var state = { area: 1000, cond: 'very' };

  function pos(v) { return v > 0 ? v : 0; }

  function sanitize() {
    state.area = pos(state.area);
    if (!CHART.hasOwnProperty(state.cond)) { state.cond = 'very'; }
  }

  function syncDisplay() {
    var m = NM.isMetric();
    f.area.value = NM.inputValue(m ? state.area * K.sqftToM2 : state.area, 1);
    f.cond.value = state.cond;
    for (var i = 0; i < unitEls.length; i++) {
      if (unitEls[i].getAttribute('data-u') === 'area') {
        unitEls[i].textContent = m ? 'm²' : 'sq ft';
      }
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.area = pos(m ? NM.num(f.area.value) / K.sqftToM2 : NM.num(f.area.value));
    state.cond = CHART.hasOwnProperty(f.cond.value) ? f.cond.value : 'very';
  }

  function capText(lo, hi, unit) {
    /* unit: 'pt' | 'l' | 'gal' */
    var k = unit === 'l' ? PINT_TO_L : (unit === 'gal' ? PINT_TO_GAL : 1);
    var d = unit === 'pt' ? 0 : 1;
    if (hi == null) {
      return NM.fmt(lo * k, d) + '+';
    }
    return NM.fmt(lo * k, d) + '–' + NM.fmt(hi * k, d);
  }

  function calculate() {
    var m = NM.isMetric();
    var area = state.area;
    var areaM2 = area * K.sqftToM2;
    var c = CHART[state.cond];
    var large = area > LARGE_LIMIT;
    var band = large ? c.lg : c.sm;
    var lo = band[0];
    var hi = band[1];
    var hasArea = area > 0;
    var unitWord = large ? 'over 2,000 sq ft' : 'under 2,000 sq ft';

    document.getElementById('r-primary').textContent = hasArea ? capText(lo, hi, m ? 'l' : 'pt') : '—';
    document.getElementById('r-primary-unit').textContent = m ? 'liters per day' : 'pints per day';
    document.getElementById('r-sub').textContent = hasArea
      ? (m
        ? NM.fmt(areaM2, 1) + ' m² (' + NM.fmt(area, 0) + ' sq ft) · ' + c.name + ' (' + c.rh + ') · ' + capText(lo, hi, 'l') + ' L/day · ' + capText(lo, hi, 'pt') + ' pints/day'
        : NM.fmt(area, 0) + ' sq ft · ' + c.name + ' (' + c.rh + ') · ' + capText(lo, hi, 'pt') + ' pints per day (' + capText(lo, hi, 'l') + ' L/day)')
      : 'Enter the floor area of the space.';

    document.getElementById('r-area').textContent = NM.fmt(area, 0) + ' sq ft · ' + NM.fmt(areaM2, 1) + ' m²';
    document.getElementById('r-band').textContent = large
      ? 'Large room (over 2,000 sq ft · 186 m²)'
      : 'Small–medium room (under 2,000 sq ft · 186 m²)';
    document.getElementById('r-cond').textContent = c.name + ' · ' + c.rh;
    document.getElementById('r-cap').textContent = hi == null
      ? NM.fmt(lo, 0) + '+ pints/day · ' + NM.fmt(lo * PINT_TO_L, 1) + '+ L/day'
      : NM.fmt(lo, 0) + '–' + NM.fmt(hi, 0) + ' pints/day · ' + NM.fmt(lo * PINT_TO_L, 1) + '–' + NM.fmt(hi * PINT_TO_L, 1) + ' L/day';
    document.getElementById('r-gal').textContent = hi == null
      ? NM.fmt(lo * PINT_TO_GAL, 1) + '+ US gallons/day'
      : NM.fmt(lo * PINT_TO_GAL, 1) + '–' + NM.fmt(hi * PINT_TO_GAL, 1) + ' US gallons/day';
    document.getElementById('r-rh').textContent = '30–50% RH (30–40% in heating season, cold climates)';
    document.getElementById('r-ref').textContent = hi == null
      ? 'ENERGY STAR: ' + lo + '+ pints/day for ' + c.name.toLowerCase() + ' rooms ' + unitWord
      : 'ENERGY STAR: ' + lo + '–' + hi + ' pints/day for ' + c.name.toLowerCase() + ' rooms ' + unitWord;

    var note;
    if (!hasArea) {
      note = 'Enter the floor area (the part of the space that shares air with the unit).';
    } else if (large) {
      note = 'Over 2,000 sq ft ENERGY STAR gives an open-ended range (' + lo + '+ pints/day). Pick a unit near the top of that range — or more than one unit — for an open plan with stairs or high ceilings, and set the humidistat to 50–55% RH.';
    } else if (area > 1600) {
      note = 'Close to the 2,000 sq ft break: if the space opens to stairs or has high ceilings, size toward the upper end (' + (hi == null ? lo : hi) + ' pints/day) or check the "large room" column.';
    } else {
      note = 'ENERGY STAR says it is better to oversize than undersize: choose the top of the range (' + (hi == null ? lo : hi) + ' pints/day) if the space is open to stairs or the walls feel damp.';
    }
    document.getElementById('r-note').textContent = note;

    document.getElementById('f-line-1').textContent = hasArea
      ? 'Floor area = ' + (m ? NM.fmt(areaM2, 1) + ' m² (' + NM.fmt(area, 0) + ' sq ft)' : NM.fmt(area, 0) + ' sq ft (' + NM.fmt(areaM2, 1) + ' m²)') +
        ' → ' + (large ? 'over' : 'under') + ' 2,000 sq ft: ' + (large ? 'large room' : 'small–medium room') + ' column'
      : 'Floor area: —';
    document.getElementById('f-line-2').textContent =
      'Condition "' + c.name + '" (' + c.rh + ') → ENERGY STAR chart: ' + (hi == null ? lo + '+ pints/day' : lo + '–' + hi + ' pints/day');
    document.getElementById('f-line-3').textContent = hasArea
      ? 'Liters = pints × 0.473 · gallons = pints ÷ 8 → ' +
        (hi == null ? NM.fmt(lo * PINT_TO_L, 1) + '+ L/day · ' + NM.fmt(lo * PINT_TO_GAL, 1) + '+ gal/day'
          : NM.fmt(lo * PINT_TO_L, 1) + '–' + NM.fmt(hi * PINT_TO_L, 1) + ' L/day · ' + NM.fmt(lo * PINT_TO_GAL, 1) + '–' + NM.fmt(hi * PINT_TO_GAL, 1) + ' gal/day')
      : '—';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('area', NM.inputValue(m ? state.area * K.sqftToM2 : state.area, 1));
    p.set('cond', state.cond);
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var hasQuery = ['area', 'cond'].some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('area')) { state.area = m0 ? NM.num(qp.get('area')) / K.sqftToM2 : NM.num(qp.get('area')); }
    if (qp.has('cond') && CHART.hasOwnProperty(qp.get('cond'))) { state.cond = qp.get('cond'); }
  } else {
    var saved = NM.load('dehumidifier');
    if (saved && typeof saved === 'object') {
      if (typeof saved.area === 'number' && isFinite(saved.area)) { state.area = saved.area; }
      if (CHART.hasOwnProperty(saved.cond)) { state.cond = saved.cond; }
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
    NM.store('dehumidifier', state);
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
