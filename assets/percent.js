/* NumMeter — Percentage Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var form = document.getElementById('pct-form');
  var f = {
    p1: document.getElementById('pc-p1'),
    v1: document.getElementById('pc-v1'),
    part: document.getElementById('pc-part'),
    whole: document.getElementById('pc-whole'),
    from: document.getElementById('pc-from'),
    to: document.getElementById('pc-to'),
    price: document.getElementById('pc-price'),
    off: document.getElementById('pc-off'),
    cost: document.getElementById('pc-cost'),
    sell: document.getElementById('pc-sell')
  };
  var KEYS = ['p1', 'v1', 'part', 'whole', 'from', 'to', 'price', 'off', 'cost', 'sell'];
  var DEFAULTS = { p1: 15, v1: 200, part: 45, whole: 60, from: 120, to: 150, price: 80, off: 25, cost: 40, sell: 60 };
  var state = { p1: 15, v1: 200, part: 45, whole: 60, from: 120, to: 150, price: 80, off: 25, cost: 40, sell: 60 };

  function signed(v, digits) {
    return (v > 0 ? '+' : '') + NM.fmt(v, digits);
  }

  function syncDisplay() {
    KEYS.forEach(function (k) {
      f[k].value = NM.inputValue(state[k], 2);
    });
  }

  function readInputs() {
    KEYS.forEach(function (k) {
      state[k] = NM.num(f[k].value);
    });
  }

  function calculate() {
    var ofResult = (state.v1 * state.p1) / 100;
    var ofWhat = state.whole !== 0 ? (state.part / state.whole) * 100 : null;
    var diff = state.to - state.from;
    var change = state.from !== 0 ? (diff / state.from) * 100 : null;
    var sale = state.price * (1 - state.off / 100);
    var saving = state.price - sale;
    var profit = state.sell - state.cost;
    var margin = state.sell !== 0 ? (profit / state.sell) * 100 : null;
    var markup = state.cost !== 0 ? (profit / state.cost) * 100 : null;

    document.getElementById('r-primary').textContent = NM.fmt(ofResult, 2);
    document.getElementById('r-primary-unit').textContent =
      '= ' + NM.fmt(state.p1, 2) + '% of ' + NM.fmt(state.v1, 2);
    document.getElementById('r-sub').textContent =
      NM.fmt(state.p1, 2) + '% of ' + NM.fmt(state.v1, 2) + ' = ' + NM.fmt(ofResult, 2) +
      (ofWhat === null ? '' : ' \u00b7 ' + NM.fmt(state.part, 2) + ' is ' + NM.fmt(ofWhat, 2) + '% of ' + NM.fmt(state.whole, 2)) +
      (change === null ? '' : ' \u00b7 ' + NM.fmt(state.from, 2) + ' \u2192 ' + NM.fmt(state.to, 2) + ' is ' + signed(change, 2) + '%') +
      ' \u00b7 ' + NM.fmt(state.price, 2) + ' \u2212 ' + NM.fmt(state.off, 2) + '% = ' + NM.fmt(sale, 2) +
      (margin === null ? '' : ' \u00b7 margin ' + NM.fmt(margin, 2) + '%');
    document.getElementById('r-of').textContent = NM.fmt(ofResult, 2);
    document.getElementById('r-ofwhat').textContent = ofWhat === null ? '\u2014' : NM.fmt(ofWhat, 2) + '%';
    document.getElementById('r-change').textContent = change === null
      ? '\u2014'
      : signed(change, 2) + '% (' + signed(diff, 2) + ')';
    document.getElementById('r-disc').textContent = NM.fmt(sale, 2) + ' (save ' + NM.fmt(saving, 2) + ')';
    document.getElementById('r-profit').textContent = NM.fmt(profit, 2);
    document.getElementById('r-margin').textContent =
      (margin === null ? '\u2014' : NM.fmt(margin, 2) + '%') + ' / ' + (markup === null ? '\u2014' : NM.fmt(markup, 2) + '%');
    document.getElementById('r-note').textContent =
      'Margin uses the selling price as its base; markup uses the cost. Prices are plain numbers — any currency works.';

    document.getElementById('f-line-1').textContent =
      NM.fmt(state.p1, 2) + '% of ' + NM.fmt(state.v1, 2) + ' = ' + NM.fmt(state.v1, 2) + ' \u00d7 ' + NM.fmt(state.p1, 2) + ' \u00f7 100 = ' + NM.fmt(ofResult, 2);
    document.getElementById('f-line-2').textContent =
      (ofWhat === null ? 'Part as a percent: whole is 0.' : NM.fmt(state.part, 2) + ' \u00f7 ' + NM.fmt(state.whole, 2) + ' \u00d7 100 = ' + NM.fmt(ofWhat, 2) + '%') +
      (change === null ? ' \u00b7 change: from is 0.' : ' \u00b7 change: (' + NM.fmt(state.to, 2) + ' \u2212 ' + NM.fmt(state.from, 2) + ') \u00f7 ' + NM.fmt(state.from, 2) + ' \u00d7 100 = ' + signed(change, 2) + '%');
    document.getElementById('f-line-3').textContent =
      'Discount: ' + NM.fmt(state.price, 2) + ' \u00d7 (1 \u2212 ' + NM.fmt(state.off, 2) + ' \u00f7 100) = ' + NM.fmt(sale, 2) + ' (save ' + NM.fmt(saving, 2) + ')';
    document.getElementById('f-line-4').textContent =
      'Profit: ' + NM.fmt(state.sell, 2) + ' \u2212 ' + NM.fmt(state.cost, 2) + ' = ' + NM.fmt(profit, 2) +
      ' \u00b7 margin = ' + NM.fmt(profit, 2) + ' \u00f7 ' + NM.fmt(state.sell, 2) + ' = ' + (margin === null ? '\u2014' : NM.fmt(margin, 2) + '%') +
      ' \u00b7 markup = ' + NM.fmt(profit, 2) + ' \u00f7 ' + NM.fmt(state.cost, 2) + ' = ' + (markup === null ? '\u2014' : NM.fmt(markup, 2) + '%');
  }

  function buildParams() {
    var p = new URLSearchParams();
    KEYS.forEach(function (k) {
      p.set(k, NM.inputValue(state[k], 2));
    });
    return p;
  }

  var qp = NM.params();
  var hasQuery = KEYS.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    KEYS.forEach(function (k) {
      if (qp.has(k)) { state[k] = NM.num(qp.get(k)); }
    });
  } else {
    var saved = NM.load('percent');
    if (saved && typeof saved === 'object') {
      KEYS.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }

  function onInput() {
    readInputs();
    NM.store('percent', state);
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
