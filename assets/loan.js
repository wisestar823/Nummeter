/* NumMeter — Loan & Mortgage Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var form = document.getElementById('loan-form');
  var f = {
    amount: document.getElementById('ln-amount'),
    rate: document.getElementById('ln-rate'),
    years: document.getElementById('ln-years'),
    extra: document.getElementById('ln-extra'),
    cur: document.getElementById('ln-cur')
  };
  var DEFAULTS = { amount: 300000, rate: 6.5, years: 30, extra: 0, cur: 'USD' };
  var state = { amount: 300000, rate: 6.5, years: 30, extra: 0, cur: 'USD' };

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
    state.amount = clamp(state.amount);
    state.rate = Math.max(0, state.rate);
    state.years = state.years > 0 ? state.years : DEFAULTS.years;
    state.extra = Math.max(0, state.extra);
    var ok = false;
    for (var i = 0; i < f.cur.options.length; i++) {
      if (f.cur.options[i].value === state.cur) { ok = true; }
    }
    if (!ok) { state.cur = DEFAULTS.cur; }
  }

  function fmtMonths(m) {
    var y = Math.floor(m / 12);
    var mm = m % 12;
    if (y === 0) { return mm + ' mo'; }
    return y + ' yr' + (mm ? ' ' + mm + ' mo' : '');
  }

  function simulate(P, annual, years, extra) {
    var n = Math.max(1, Math.round(years * 12));
    var i = annual / 100 / 12;
    var power = Math.pow(1 + i, n);
    var pay = i === 0 ? P / n : (P * i * power) / (power - 1);
    var bal = P;
    var totalInt = 0;
    var months = 0;
    var rows = [];
    var yInt = 0;
    var yPrin = 0;
    var yPaid = 0;
    var limit = n + 720;
    while (bal > 0.005 && months < limit) {
      var interest = bal * i;
      var basePart = Math.min(Math.max(pay - interest, 0), bal);
      var extraPart = Math.min(extra, Math.max(0, bal - basePart));
      var principalPaid = basePart + extraPart;
      var paid = principalPaid + interest;
      bal = bal - principalPaid;
      totalInt += interest;
      yInt += interest;
      yPrin += principalPaid;
      yPaid += paid;
      months += 1;
      if (months % 12 === 0 || bal <= 0.005) {
        rows.push({
          year: Math.ceil(months / 12),
          paid: yPaid,
          interest: yInt,
          principal: yPrin,
          balance: Math.max(0, bal)
        });
        yInt = 0;
        yPrin = 0;
        yPaid = 0;
      }
    }
    return { payment: pay, totalInterest: totalInt, months: months, rows: rows, totalPaid: P + totalInt };
  }

  function syncDisplay() {
    f.amount.value = NM.inputValue(state.amount, 2);
    f.rate.value = NM.inputValue(state.rate, 3);
    f.years.value = NM.inputValue(state.years, 1);
    f.extra.value = NM.inputValue(state.extra, 2);
    f.cur.value = state.cur;
  }

  function readInputs() {
    state.amount = clamp(NM.num(f.amount.value));
    state.rate = Math.max(0, NM.num(f.rate.value));
    state.years = clamp(NM.num(f.years.value)) || DEFAULTS.years;
    state.extra = Math.max(0, NM.num(f.extra.value));
    state.cur = f.cur.value || DEFAULTS.cur;
  }

  function calculate() {
    var base = simulate(state.amount, state.rate, state.years, 0);
    var cur = state.extra > 0 ? simulate(state.amount, state.rate, state.years, state.extra) : base;
    var saved = Math.max(0, base.totalInterest - cur.totalInterest);
    var monthsSaved = Math.max(0, base.months - cur.months);
    var share = cur.totalPaid > 0 ? (cur.totalInterest / cur.totalPaid) * 100 : 0;

    document.getElementById('r-primary').textContent = money(cur.payment);
    document.getElementById('r-primary-unit').textContent = 'per month';
    document.getElementById('r-sub').textContent = state.extra > 0
      ? money(cur.payment) + ' + ' + money(state.extra) + ' extra = ' + money(cur.payment + state.extra) + ' per month \u00b7 paid off in ' + fmtMonths(cur.months) + ' \u00b7 ' + money(cur.totalInterest) + ' total interest'
      : money(cur.payment) + ' per month \u00b7 ' + money(cur.totalInterest) + ' total interest over ' + NM.fmt(state.years, 0) + ' years';
    document.getElementById('r-interest').textContent = money(cur.totalInterest);
    document.getElementById('r-total').textContent = money(cur.totalPaid);
    document.getElementById('r-term').textContent = fmtMonths(cur.months);
    document.getElementById('r-saved').textContent = state.extra > 0 ? money(saved) : money(0);
    document.getElementById('r-timesaved').textContent = state.extra > 0 ? fmtMonths(monthsSaved) : '\u2014';
    document.getElementById('r-share').textContent = NM.fmt(share, 1) + '%';
    document.getElementById('r-note').textContent = state.extra > 0
      ? 'With ' + money(state.extra) + ' extra each month the loan is paid off ' + fmtMonths(monthsSaved) + ' earlier and saves ' + money(saved) + ' in interest.'
      : 'Set an extra monthly payment to see how much time and interest it saves.';

    var i = state.rate / 100 / 12;
    var n = Math.round(state.years * 12);
    var power = Math.pow(1 + i, n);
    document.getElementById('f-line-1').textContent =
      'Monthly rate i = ' + NM.fmt(state.rate, 3) + '% \u00f7 12 = ' + (i * 100).toFixed(4) + '% (' + i.toFixed(6) + ') \u00b7 n = ' + NM.fmt(state.years, 0) + ' \u00d7 12 = ' + n + ' payments';
    document.getElementById('f-line-2').textContent = i === 0
      ? 'M = ' + money(state.amount) + ' \u00f7 ' + n + ' = ' + money(base.payment) + ' per month (0% rate)'
      : 'M = ' + money(state.amount) + ' \u00d7 ' + i.toFixed(6) + ' \u00d7 ' + power.toFixed(4) + ' \u00f7 (' + power.toFixed(4) + ' \u2212 1) = ' + money(base.payment) + ' per month';
    document.getElementById('f-line-3').textContent = state.extra > 0
      ? 'With ' + money(state.extra) + ' extra: paid off in ' + cur.months + ' months (' + fmtMonths(cur.months) + ') \u00b7 interest ' + money(cur.totalInterest) + ' \u00b7 saved ' + money(saved) + ' and ' + fmtMonths(monthsSaved)
      : 'Total: ' + money(base.payment) + ' \u00d7 ' + base.months + ' = ' + money(base.totalPaid) + ' \u00b7 interest = ' + money(base.totalInterest);

    var body = document.getElementById('amort-body');
    if (body) {
      var html = '';
      for (var r = 0; r < cur.rows.length; r++) {
        var row = cur.rows[r];
        html += '<tr><td>' + row.year + '</td><td>' + money(row.paid) + '</td><td>' + money(row.interest) + '</td><td>' +
          money(row.principal) + '</td><td>' + money(row.balance) + '</td></tr>';
      }
      body.innerHTML = html;
    }
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('amount', NM.inputValue(state.amount, 2));
    p.set('rate', NM.inputValue(state.rate, 3));
    p.set('years', NM.inputValue(state.years, 1));
    p.set('extra', NM.inputValue(state.extra, 2));
    p.set('cur', state.cur);
    return p;
  }

  var qp = NM.params();
  var keys = ['amount', 'rate', 'years', 'extra', 'cur'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('amount')) { state.amount = NM.num(qp.get('amount')); }
    if (qp.has('rate')) { state.rate = NM.num(qp.get('rate')); }
    if (qp.has('years')) { state.years = NM.num(qp.get('years')); }
    if (qp.has('extra')) { state.extra = NM.num(qp.get('extra')); }
    if (qp.has('cur')) { state.cur = qp.get('cur'); }
  } else {
    var saved = NM.load('loan');
    if (saved && typeof saved === 'object') {
      ['amount', 'rate', 'years', 'extra'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (typeof saved.cur === 'string') { state.cur = saved.cur; }
    }
  }
  sanitize();

  function onInput() {
    readInputs();
    sanitize();
    NM.store('loan', state);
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
