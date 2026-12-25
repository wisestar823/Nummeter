/* NumMeter — Hourly to Salary Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var SYM = { USD: '$', GBP: '\u00a3', EUR: '\u20ac', CAD: 'C$', AUD: 'A$' };
  var form = document.getElementById('hourly-form');
  var f = {
    hourly: document.getElementById('hs-hourly'),
    annual: document.getElementById('hs-annual'),
    hours: document.getElementById('hs-hours'),
    weeks: document.getElementById('hs-weeks'),
    cur: document.getElementById('hs-cur')
  };
  var DEFAULTS = { hourly: 25, annual: 52000, hours: 40, weeks: 52, cur: 'USD' };
  var state = { hourly: 25, annual: 52000, hours: 40, weeks: 52, cur: 'USD' };

  function max0(v) { return v > 0 ? v : 0; }
  function cur(v, sym) {
    if (!isFinite(v)) { return '\u2014'; }
    return (v < 0 ? '-' : '') + sym + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function syncDisplay() {
    f.hourly.value = NM.inputValue(state.hourly, 2);
    f.annual.value = NM.inputValue(state.annual, 2);
    f.hours.value = NM.inputValue(state.hours, 2);
    f.weeks.value = NM.inputValue(state.weeks, 2);
    f.cur.value = state.cur;
  }

  function calculate() {
    var sym = SYM[state.cur];
    var annual = state.hourly * state.hours * state.weeks;
    var hoursYear = state.hours * state.weeks;
    var monthly = annual / 12;
    var semi = annual / 24;
    var biweekly = annual / 26;
    var weekly = annual / 52;
    var daily = state.hourly * 8;

    document.getElementById('r-primary').textContent = cur(annual, sym);
    document.getElementById('r-primary-unit').textContent = 'per year';
    document.getElementById('r-sub').textContent =
      cur(state.hourly, sym) + '/hour \u00d7 ' + NM.fmt(state.hours, 2) + ' hrs \u00d7 ' + NM.fmt(state.weeks, 2) + ' weeks = ' +
      cur(annual, sym) + ' a year \u00b7 ' + cur(monthly, sym) + '/month \u00b7 ' + cur(biweekly, sym) + ' biweekly';
    document.getElementById('r-annual').textContent = cur(annual, sym);
    document.getElementById('r-monthly').textContent = cur(monthly, sym);
    document.getElementById('r-semimonthly').textContent = cur(semi, sym);
    document.getElementById('r-biweekly').textContent = cur(biweekly, sym);
    document.getElementById('r-weekly').textContent = cur(weekly, sym);
    document.getElementById('r-daily').textContent = cur(daily, sym);
    document.getElementById('r-hourly').textContent = cur(state.hourly, sym);
    document.getElementById('r-hours-year').textContent = NM.fmt(hoursYear, 0) + ' hrs';
    document.getElementById('r-note').textContent =
      'All figures are gross pay before income tax, payroll tax and deductions. Hours per year = ' + NM.fmt(state.hours, 2) + ' \u00d7 ' + NM.fmt(state.weeks, 2) + ' = ' + NM.fmt(hoursYear, 0) + '.';

    document.getElementById('f-line-1').textContent =
      'Annual: ' + cur(state.hourly, sym) + '/hr \u00d7 ' + NM.fmt(state.hours, 2) + ' hrs \u00d7 ' + NM.fmt(state.weeks, 2) + ' weeks = ' + cur(annual, sym);
    document.getElementById('f-line-2').textContent =
      'Monthly: ' + cur(annual, sym) + ' \u00f7 12 = ' + cur(monthly, sym) + ' \u00b7 biweekly \u00f7 26 = ' + cur(biweekly, sym) + ' \u00b7 weekly \u00f7 52 = ' + cur(weekly, sym);
    document.getElementById('f-line-3').textContent =
      'Hourly from salary: ' + cur(annual, sym) + ' \u00f7 (' + NM.fmt(state.hours, 2) + ' \u00d7 ' + NM.fmt(state.weeks, 2) + ') = ' + cur(state.hourly, sym) + '/hr';
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('hourly', NM.inputValue(state.hourly, 2));
    p.set('hours', NM.inputValue(state.hours, 2));
    p.set('weeks', NM.inputValue(state.weeks, 2));
    p.set('cur', state.cur);
    return p;
  }

  var qp = NM.params();
  var keys = ['hourly', 'annual', 'hours', 'weeks', 'cur'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('hourly')) { state.hourly = max0(NM.num(qp.get('hourly'))); }
    if (qp.has('hours')) { state.hours = max0(NM.num(qp.get('hours'))); }
    if (qp.has('weeks')) { state.weeks = max0(NM.num(qp.get('weeks'))); }
    if (qp.has('cur') && SYM[qp.get('cur')]) { state.cur = qp.get('cur'); }
    state.annual = state.hourly * state.hours * state.weeks;
  } else {
    var saved = NM.load('hourly');
    if (saved && typeof saved === 'object') {
      ['hourly', 'hours', 'weeks'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (SYM[saved.cur]) { state.cur = saved.cur; }
    }
    state.annual = state.hourly * state.hours * state.weeks;
  }
  if (!(state.hours > 0)) { state.hours = DEFAULTS.hours; }
  if (!(state.weeks > 0)) { state.weeks = DEFAULTS.weeks; }

  function onInput(e) {
    state.hours = max0(NM.num(f.hours.value));
    state.weeks = max0(NM.num(f.weeks.value));
    state.cur = SYM[f.cur.value] ? f.cur.value : 'USD';
    if (e.target === f.annual) {
      state.annual = max0(NM.num(f.annual.value));
      var denom = state.hours * state.weeks;
      state.hourly = denom > 0 ? state.annual / denom : 0;
      f.hourly.value = NM.inputValue(state.hourly, 2);
    } else {
      state.hourly = max0(NM.num(f.hourly.value));
      state.annual = state.hourly * state.hours * state.weeks;
      f.annual.value = NM.inputValue(state.annual, 2);
    }
    NM.store('hourly', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    onInput({ target: f.hourly });
    NM.copyLink(buildParams());
  });

  syncDisplay();
  state.annual = state.hourly * state.hours * state.weeks;
  calculate();
})();
