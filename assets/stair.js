/* NumMeter — Stair Stringer Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('stair-form');
  var f = {
    rise: document.getElementById('st-rise'),
    run: document.getElementById('st-run'),
    riser: document.getElementById('st-riser'),
    max: document.getElementById('st-max')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { rise: 108, run: 10, riser: 7.5, max: 7.75 };
  var state = { rise: 108, run: 10, riser: 7.5, max: 7.75 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.rise.value = NM.inputValue(m ? state.rise * 2.54 : state.rise, 2);
    f.run.value = NM.inputValue(m ? state.run * 2.54 : state.run, 2);
    f.riser.value = NM.inputValue(m ? state.riser * 2.54 : state.riser, 2);
    f.max.value = String(state.max);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = m ? 'cm' : 'in';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.rise = clamp(m ? NM.num(f.rise.value) / 2.54 : NM.num(f.rise.value));
    state.run = clamp(m ? NM.num(f.run.value) / 2.54 : NM.num(f.run.value));
    state.riser = Math.max(0, m ? NM.num(f.riser.value) / 2.54 : NM.num(f.riser.value));
    state.max = NM.num(f.max.value) || DEFAULTS.max;
  }

  function calculate() {
    var m = NM.isMetric();
    var minRisers = state.max > 0 ? ceilSafe(state.rise / state.max) : 0;
    var targetRisers = state.riser > 0 ? Math.round(state.rise / state.riser) : 0;
    var risers = Math.max(minRisers, targetRisers, 1);
    var riserH = risers > 0 ? state.rise / risers : 0;
    var treads = Math.max(0, risers - 1);
    var totalRun = treads * state.run;
    var angle = totalRun > 0 ? Math.atan(state.rise / totalRun) * 180 / Math.PI : 0;
    var stringer = Math.sqrt(state.rise * state.rise + totalRun * totalRun);
    var riserOk = riserH <= state.max + 1e-9;
    var treadOk = state.run >= 10 - 1e-9;

    document.getElementById('r-primary').textContent = NM.fmt(risers, 0);
    document.getElementById('r-primary-unit').textContent = 'risers';
    document.getElementById('r-sub').textContent =
      NM.fmt(risers, 0) + ' risers at ' + NM.fmt(riserH, 2) + (m ? ' cm' : ' in') + ' \u00b7 ' + NM.fmt(treads, 0) + ' treads at ' +
      NM.fmt(state.run, 2) + (m ? ' cm' : ' in') + ' \u00b7 ' + NM.fmt(totalRun, 1) + (m ? ' cm' : ' in') + ' total run \u00b7 ' +
      NM.fmt(angle, 1) + '\u00b0 \u00b7 ' + NM.fmt(stringer, 1) + (m ? ' cm' : ' in') + ' stringer';
    document.getElementById('r-risers').textContent = NM.fmt(risers, 0);
    document.getElementById('r-riser-h').textContent = m
      ? NM.fmt(riserH * 2.54, 1) + ' cm \u00b7 ' + NM.fmt(riserH, 2) + ' in'
      : NM.fmt(riserH, 2) + ' in \u00b7 ' + NM.fmt(riserH * 2.54, 1) + ' cm';
    document.getElementById('r-treads').textContent = NM.fmt(treads, 0);
    document.getElementById('r-run-total').textContent = m
      ? NM.fmt(totalRun * 2.54, 1) + ' cm \u00b7 ' + NM.fmt(totalRun * 2.54 / 100, 2) + ' m'
      : NM.fmt(totalRun, 1) + ' in \u00b7 ' + NM.fmt(totalRun / 12, 2) + ' ft';
    document.getElementById('r-angle').textContent = NM.fmt(angle, 1) + '\u00b0';
    document.getElementById('r-stringer').textContent = m
      ? NM.fmt(stringer * 2.54, 1) + ' cm \u00b7 ' + NM.fmt(stringer * 2.54 / 100, 2) + ' m'
      : NM.fmt(stringer, 1) + ' in \u00b7 ' + NM.fmt(stringer / 12, 2) + ' ft';
    document.getElementById('r-check-riser').textContent = riserOk
      ? 'OK \u2014 ' + NM.fmt(riserH, 2) + ' in (max ' + NM.fmt(state.max, 2) + ' in)'
      : 'Over limit \u2014 ' + NM.fmt(riserH, 2) + ' in';
    document.getElementById('r-check-tread').textContent = treadOk
      ? 'OK \u2014 ' + NM.fmt(state.run, 2) + ' in'
      : 'Below 10 in minimum \u2014 ' + NM.fmt(state.run, 2) + ' in';
    document.getElementById('r-note').textContent =
      'Risers = max(ceil(rise \u00f7 ' + NM.fmt(state.max, 2) + ' in), round(rise \u00f7 target riser)). The last riser lands on the upper floor, so treads = risers \u2212 1. Local code amendments govern.';

    document.getElementById('f-line-1').textContent =
      'Risers: ceil(' + NM.fmt(state.rise, 2) + ' \u00f7 ' + NM.fmt(state.max, 2) + ') = ' + NM.fmt(minRisers, 0) +
      ' \u00b7 target ' + NM.fmt(state.riser, 2) + ' in \u2192 ' + NM.fmt(targetRisers, 0) + ' \u2192 ' + NM.fmt(risers, 0) + ' risers';
    document.getElementById('f-line-2').textContent =
      'Riser height: ' + NM.fmt(state.rise, 2) + ' \u00f7 ' + NM.fmt(risers, 0) + ' = ' + NM.fmt(riserH, 2) + ' in (' + NM.fmt(riserH * 2.54, 1) + ' cm)' +
      (riserOk ? ' \u2014 within the ' + NM.fmt(state.max, 2) + ' in limit' : ' \u2014 over the limit');
    document.getElementById('f-line-3').textContent =
      'Treads & run: ' + NM.fmt(risers, 0) + ' \u2212 1 = ' + NM.fmt(treads, 0) + ' treads \u00d7 ' + NM.fmt(state.run, 2) + ' in = ' + NM.fmt(totalRun, 1) + ' in total run';
    document.getElementById('f-line-4').textContent =
      'Angle: atan(' + NM.fmt(state.rise, 2) + ' \u00f7 ' + NM.fmt(totalRun, 1) + ') = ' + NM.fmt(angle, 1) + '\u00b0 \u00b7 stringer: \u221a(' +
      NM.fmt(state.rise, 2) + '\u00b2 + ' + NM.fmt(totalRun, 1) + '\u00b2) = ' + NM.fmt(stringer, 1) + ' in (' + NM.fmt(stringer / 12, 2) + ' ft)';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('rise', NM.inputValue(m ? state.rise * 2.54 : state.rise, 2));
    p.set('run', NM.inputValue(m ? state.run * 2.54 : state.run, 2));
    p.set('riser', NM.inputValue(m ? state.riser * 2.54 : state.riser, 2));
    p.set('max', String(state.max));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['rise', 'run', 'riser', 'max'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('rise')) { state.rise = clamp(m0 ? NM.num(qp.get('rise')) / 2.54 : NM.num(qp.get('rise'))); }
    if (qp.has('run')) { state.run = clamp(m0 ? NM.num(qp.get('run')) / 2.54 : NM.num(qp.get('run'))); }
    if (qp.has('riser')) { state.riser = Math.max(0, m0 ? NM.num(qp.get('riser')) / 2.54 : NM.num(qp.get('riser'))); }
    if (qp.has('max')) { state.max = NM.num(qp.get('max')) || DEFAULTS.max; }
  } else {
    var saved = NM.load('stair');
    if (saved && typeof saved === 'object') {
      ['rise', 'run', 'riser', 'max'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.run > 0)) { state.run = DEFAULTS.run; }
  if (!(state.max > 0)) { state.max = DEFAULTS.max; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    NM.store('stair', state);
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
