/* NumMeter — Electricity Cost Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var form = document.getElementById('elec-form');
  var f = {
    preset: document.getElementById('e-preset'),
    watts: document.getElementById('e-watts'),
    qty: document.getElementById('e-qty'),
    hours: document.getElementById('e-hours'),
    days: document.getElementById('e-days'),
    rate: document.getElementById('e-rate'),
    cur: document.getElementById('e-cur')
  };
  var DEFAULTS = { watts: 1200, qty: 1, hours: 6, days: 30, rate: 0.17, cur: 'USD' };
  var state = { watts: 1200, qty: 1, hours: 6, days: 30, rate: 0.17, cur: 'USD' };

  function clamp(v) {
    return v > 0 ? v : 0;
  }

  function money(v, digits) {
    var d = digits == null ? 2 : digits;
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: state.cur,
        minimumFractionDigits: 2,
        maximumFractionDigits: d
      }).format(v);
    } catch (e) {
      return '$' + NM.fmt(v, d);
    }
  }

  function sanitize() {
    state.watts = clamp(state.watts);
    state.qty = Math.max(1, Math.round(state.qty || 1));
    state.hours = Math.min(24, clamp(state.hours));
    state.days = Math.min(31, Math.max(1, Math.round(state.days || 1)));
    state.rate = clamp(state.rate);
    var ok = false;
    for (var i = 0; i < f.cur.options.length; i++) {
      if (f.cur.options[i].value === state.cur) { ok = true; }
    }
    if (!ok) { state.cur = DEFAULTS.cur; }
  }

  function syncPreset() {
    var match = 'custom';
    for (var i = 0; i < f.preset.options.length; i++) {
      var v = f.preset.options[i].value;
      if (v !== 'custom' && Math.abs(NM.num(v) - state.watts) < 1e-9) { match = v; }
    }
    f.preset.value = match;
  }

  function syncDisplay() {
    f.watts.value = NM.inputValue(state.watts, 2);
    f.qty.value = String(state.qty);
    f.hours.value = NM.inputValue(state.hours, 2);
    f.days.value = String(state.days);
    f.rate.value = NM.inputValue(state.rate, 4);
    f.cur.value = state.cur;
    syncPreset();
  }

  function readInputs() {
    state.watts = clamp(NM.num(f.watts.value));
    state.qty = Math.max(1, Math.round(NM.num(f.qty.value) || 1));
    state.hours = Math.min(24, clamp(NM.num(f.hours.value)));
    state.days = Math.min(31, Math.max(1, Math.round(NM.num(f.days.value) || 1)));
    state.rate = clamp(NM.num(f.rate.value));
    state.cur = f.cur.value || DEFAULTS.cur;
  }

  function calculate() {
    var daily = (state.watts * state.qty * state.hours) / 1000;
    var monthly = daily * state.days;
    var yearly = daily * 365;
    var cHour = (state.watts * state.qty / 1000) * state.rate;
    var cDay = daily * state.rate;
    var cMonth = monthly * state.rate;
    var cYear = yearly * state.rate;

    document.getElementById('r-primary').textContent = money(cMonth);
    document.getElementById('r-primary-unit').textContent = 'per month';
    document.getElementById('r-sub').textContent =
      money(cDay) + ' per day \u00b7 ' + money(cYear) + ' per year \u00b7 ' + NM.fmt(monthly, 1) + ' kWh per month';
    document.getElementById('r-day').textContent = NM.fmt(daily, 2) + ' kWh';
    document.getElementById('r-month').textContent = NM.fmt(monthly, 1) + ' kWh';
    document.getElementById('r-year').textContent = NM.fmt(yearly, 0) + ' kWh';
    document.getElementById('r-hourcost').textContent = money(cHour);
    document.getElementById('r-daycost').textContent = money(cDay);
    document.getElementById('r-monthcost').textContent = money(cMonth);
    document.getElementById('r-yearcost').textContent = money(cYear);
    document.getElementById('r-rate').textContent = money(state.rate, 4) + ' / kWh';
    document.getElementById('r-note').textContent =
      state.qty > 1
        ? state.qty + ' units \u00d7 ' + NM.fmt(state.watts, 0) + ' W each, running ' + NM.fmt(state.hours, 1) + ' h/day.'
        : NM.fmt(state.watts, 0) + ' W running ' + NM.fmt(state.hours, 1) + ' h/day at ' + money(state.rate, 4) + ' per kWh.';

    document.getElementById('f-line-1').textContent =
      'Energy: ' + NM.fmt(state.watts, 0) + ' W \u00d7 ' + state.qty + ' \u00d7 ' + NM.fmt(state.hours, 2) +
      ' h \u00f7 1,000 = ' + NM.fmt(daily, 2) + ' kWh per day';
    document.getElementById('f-line-2').textContent =
      'Monthly: ' + NM.fmt(daily, 2) + ' kWh \u00d7 ' + state.days + ' days = ' + NM.fmt(monthly, 1) + ' kWh \u00d7 ' +
      money(state.rate, 4) + ' = ' + money(cMonth);
    document.getElementById('f-line-3').textContent =
      'Yearly: ' + NM.fmt(daily, 2) + ' kWh \u00d7 365 days = ' + NM.fmt(yearly, 0) + ' kWh \u00d7 ' +
      money(state.rate, 4) + ' = ' + money(cYear);
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('w', NM.inputValue(state.watts, 2));
    p.set('qty', String(state.qty));
    p.set('h', NM.inputValue(state.hours, 2));
    p.set('days', String(state.days));
    p.set('rate', NM.inputValue(state.rate, 4));
    p.set('cur', state.cur);
    return p;
  }

  var qp = NM.params();
  var keys = ['w', 'qty', 'h', 'days', 'rate', 'cur'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('w')) { state.watts = NM.num(qp.get('w')); }
    if (qp.has('qty')) { state.qty = NM.num(qp.get('qty')); }
    if (qp.has('h')) { state.hours = NM.num(qp.get('h')); }
    if (qp.has('days')) { state.days = NM.num(qp.get('days')); }
    if (qp.has('rate')) { state.rate = NM.num(qp.get('rate')); }
    if (qp.has('cur')) { state.cur = qp.get('cur'); }
  } else {
    var saved = NM.load('electricity');
    if (saved && typeof saved === 'object') {
      ['watts', 'qty', 'hours', 'days', 'rate'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (typeof saved.cur === 'string') { state.cur = saved.cur; }
    }
  }
  sanitize();

  function onInput() {
    readInputs();
    sanitize();
    NM.store('electricity', state);
    syncPreset();
    calculate();
  }

  f.preset.addEventListener('change', function () {
    var v = f.preset.value;
    if (v !== 'custom') {
      f.watts.value = v;
    }
    onInput();
  });
  form.addEventListener('input', function (e) {
    if (e.target === f.preset) { return; }
    onInput();
  });
  form.addEventListener('change', function (e) {
    if (e.target === f.preset) { return; }
    onInput();
  });

  document.getElementById('copy-link').addEventListener('click', function () {
    readInputs();
    sanitize();
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  sanitize();
  calculate();
})();
