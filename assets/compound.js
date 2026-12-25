/* NumMeter — Compound Interest Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var form = document.getElementById('comp-form');
  var f = {
    start: document.getElementById('ci-start'),
    monthly: document.getElementById('ci-monthly'),
    rate: document.getElementById('ci-rate'),
    years: document.getElementById('ci-years'),
    cur: document.getElementById('ci-cur')
  };
  var DEFAULTS = { start: 10000, monthly: 200, rate: 7, years: 20, cur: 'USD' };
  var state = { start: 10000, monthly: 200, rate: 7, years: 20, cur: 'USD' };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function money(v) {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: state.cur,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(v);
    } catch (e) {
      return '$' + NM.fmt(v, 2);
    }
  }

  function sanitize() {
    state.start = clamp(state.start);
    state.monthly = clamp(state.monthly);
    state.rate = Math.max(0, state.rate);
    state.years = Math.min(80, state.years > 0 ? state.years : DEFAULTS.years);
    var ok = false;
    for (var i = 0; i < f.cur.options.length; i++) {
      if (f.cur.options[i].value === state.cur) { ok = true; }
    }
    if (!ok) { state.cur = DEFAULTS.cur; }
  }

  function syncDisplay() {
    f.start.value = NM.inputValue(state.start, 2);
    f.monthly.value = NM.inputValue(state.monthly, 2);
    f.rate.value = NM.inputValue(state.rate, 3);
    f.years.value = NM.inputValue(state.years, 1);
    f.cur.value = state.cur;
  }

  function readInputs() {
    state.start = clamp(NM.num(f.start.value));
    state.monthly = clamp(NM.num(f.monthly.value));
    state.rate = Math.max(0, NM.num(f.rate.value));
    state.years = clamp(NM.num(f.years.value)) || DEFAULTS.years;
    state.cur = f.cur.value || DEFAULTS.cur;
  }

  function simulate() {
    var i = state.rate / 100 / 12;
    var months = Math.round(state.years * 12);
    var bal = state.start;
    var contrib = state.start;
    var rows = [];
    for (var m = 1; m <= months; m++) {
      bal = bal * (1 + i) + state.monthly;
      contrib += state.monthly;
      if (m % 12 === 0) {
        rows.push({ year: m / 12, contrib: contrib, interest: bal - contrib, balance: bal });
      }
    }
    return { bal: bal, contrib: contrib, interest: bal - contrib, rows: rows, months: months };
  }

  function calculate() {
    var r = simulate();
    var multiple = r.contrib > 0 ? r.bal / r.contrib : 0;
    var share = r.bal > 0 ? (r.interest / r.bal) * 100 : 0;
    var i = state.rate / 100 / 12;

    document.getElementById('r-primary').textContent = money(r.bal);
    document.getElementById('r-primary-unit').textContent = 'after ' + NM.fmt(state.years, 0) + ' years';
    document.getElementById('r-sub').textContent =
      money(r.bal) + ' after ' + NM.fmt(state.years, 0) + ' years \u00b7 ' + money(r.contrib) + ' contributed \u00b7 ' + money(r.interest) + ' interest';
    document.getElementById('r-contrib').textContent = money(r.contrib);
    document.getElementById('r-interest').textContent = money(r.interest);
    document.getElementById('r-balance').textContent = money(r.bal);
    document.getElementById('r-multiple').textContent = NM.fmt(multiple, 2) + '\u00d7';
    document.getElementById('r-share').textContent = NM.fmt(share, 1) + '%';
    document.getElementById('r-rate').textContent = (i * 100).toFixed(4) + '% / month';
    document.getElementById('r-note').textContent =
      state.monthly > 0
        ? money(state.start) + ' to start plus ' + money(state.monthly) + ' a month for ' + NM.fmt(state.years, 0) + ' years at ' + NM.fmt(state.rate, 2) + '% a year.'
        : money(state.start) + ' growing with no further contributions for ' + NM.fmt(state.years, 0) + ' years at ' + NM.fmt(state.rate, 2) + '% a year.';

    var power = Math.pow(1 + i, r.months);
    document.getElementById('f-line-1').textContent =
      'Monthly rate: ' + NM.fmt(state.rate, 2) + '% \u00f7 12 = ' + (i * 100).toFixed(4) + '% \u2192 i = ' + i.toFixed(6) +
      ' \u00b7 n = ' + NM.fmt(state.years, 0) + ' \u00d7 12 = ' + r.months + ' months';
    document.getElementById('f-line-2').textContent = i === 0
      ? 'Balance: ' + money(state.start) + ' + ' + money(state.monthly) + ' \u00d7 ' + r.months + ' = ' + money(r.bal) + ' (no interest)'
      : 'Balance: ' + money(state.start) + ' \u00d7 ' + power.toFixed(4) + ' + ' + money(state.monthly) + ' \u00d7 (' +
        power.toFixed(4) + ' \u2212 1) \u00f7 ' + i.toFixed(6) + ' = ' + money(r.bal);
    document.getElementById('f-line-3').textContent =
      'Contributed: ' + money(state.start) + ' + ' + money(state.monthly) + ' \u00d7 ' + r.months + ' = ' + money(r.contrib) +
      ' \u00b7 interest = ' + money(r.bal) + ' \u2212 ' + money(r.contrib) + ' = ' + money(r.interest);

    var body = document.getElementById('comp-body');
    if (body) {
      var html = '';
      for (var k = 0; k < r.rows.length; k++) {
        var row = r.rows[k];
        html += '<tr><td>' + row.year + '</td><td>' + money(row.contrib) + '</td><td>' + money(row.interest) + '</td><td>' + money(row.balance) + '</td></tr>';
      }
      body.innerHTML = html;
    }
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('start', NM.inputValue(state.start, 2));
    p.set('monthly', NM.inputValue(state.monthly, 2));
    p.set('rate', NM.inputValue(state.rate, 3));
    p.set('years', NM.inputValue(state.years, 1));
    p.set('cur', state.cur);
    return p;
  }

  var qp = NM.params();
  var keys = ['start', 'monthly', 'rate', 'years', 'cur'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('start')) { state.start = NM.num(qp.get('start')); }
    if (qp.has('monthly')) { state.monthly = NM.num(qp.get('monthly')); }
    if (qp.has('rate')) { state.rate = NM.num(qp.get('rate')); }
    if (qp.has('years')) { state.years = NM.num(qp.get('years')); }
    if (qp.has('cur')) { state.cur = qp.get('cur'); }
  } else {
    var saved = NM.load('compound');
    if (saved && typeof saved === 'object') {
      ['start', 'monthly', 'rate', 'years'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (typeof saved.cur === 'string') { state.cur = saved.cur; }
    }
  }
  sanitize();

  function onInput() {
    readInputs();
    sanitize();
    NM.store('compound', state);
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
