/* NumMeter — Auto Loan Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var SYM = { USD: '$', GBP: '\u00a3', EUR: '\u20ac', CAD: 'C$', AUD: 'A$' };
  var form = document.getElementById('auto-form');
  var f = {
    price: document.getElementById('al-price'),
    down: document.getElementById('al-down'),
    trade: document.getElementById('al-trade'),
    owed: document.getElementById('al-owed'),
    tax: document.getElementById('al-tax'),
    fees: document.getElementById('al-fees'),
    cur: document.getElementById('al-cur'),
    apr: document.getElementById('al-apr'),
    term: document.getElementById('al-term')
  };
  var DEFAULTS = { price: 32000, down: 4000, trade: 6000, owed: 2000, tax: 6.5, fees: 500, cur: 'USD', apr: 6.9, term: 60 };
  var state = { price: 32000, down: 4000, trade: 6000, owed: 2000, tax: 6.5, fees: 500, cur: 'USD', apr: 6.9, term: 60 };

  function max0(v) { return v > 0 ? v : 0; }
  function cur(v, sym) {
    if (!isFinite(v)) { return '\u2014'; }
    var body = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (v < 0 ? '-' : '') + sym + body;
  }

  function syncDisplay() {
    f.price.value = NM.inputValue(state.price, 2);
    f.down.value = NM.inputValue(state.down, 2);
    f.trade.value = NM.inputValue(state.trade, 2);
    f.owed.value = NM.inputValue(state.owed, 2);
    f.tax.value = NM.inputValue(state.tax, 3);
    f.fees.value = NM.inputValue(state.fees, 2);
    f.cur.value = state.cur;
    f.apr.value = NM.inputValue(state.apr, 3);
    f.term.value = String(state.term);
  }

  function readInputs() {
    state.price = max0(NM.num(f.price.value));
    state.down = max0(NM.num(f.down.value));
    state.trade = max0(NM.num(f.trade.value));
    state.owed = max0(NM.num(f.owed.value));
    state.tax = Math.max(0, NM.num(f.tax.value));
    state.fees = Math.max(0, NM.num(f.fees.value));
    state.cur = SYM[f.cur.value] ? f.cur.value : 'USD';
    state.apr = Math.max(0, NM.num(f.apr.value));
    state.term = NM.num(f.term.value) || DEFAULTS.term;
  }

  function calculate() {
    var sym = SYM[state.cur];
    var taxable = Math.max(0, state.price - state.trade);
    var tax = taxable * state.tax / 100;
    var equity = state.trade - state.owed;
    var financed = Math.max(0, state.price + tax + state.fees - state.down - state.trade + state.owed);
    var n = state.term;
    var i = state.apr / 100 / 12;
    var payment;
    if (financed <= 0) {
      payment = 0;
    } else if (i === 0) {
      payment = financed / n;
    } else {
      var p = Math.pow(1 + i, n);
      payment = financed * i * p / (p - 1);
    }
    var totalPay = payment * n;
    var interest = totalPay - financed;
    var totalCost = state.down + totalPay;
    var interestPct = financed > 0 ? interest / financed * 100 : 0;

    document.getElementById('r-primary').textContent = cur(payment, sym);
    document.getElementById('r-primary-unit').textContent = 'per month';
    document.getElementById('r-sub').textContent =
      cur(payment, sym) + ' per month \u00b7 ' + cur(financed, sym) + ' financed \u00b7 ' + cur(interest, sym) + ' total interest over ' +
      NM.fmt(n, 0) + ' months';
    document.getElementById('r-financed').textContent = cur(financed, sym);
    document.getElementById('r-tax').textContent = cur(tax, sym);
    document.getElementById('r-equity').textContent = cur(equity, sym);
    document.getElementById('r-interest').textContent = cur(interest, sym);
    document.getElementById('r-total-pay').textContent = cur(totalPay, sym);
    document.getElementById('r-total-cost').textContent = cur(totalCost, sym);
    document.getElementById('r-interest-pct').textContent = NM.fmt(interestPct, 1) + '%';
    document.getElementById('r-terms').textContent = NM.fmt(state.apr, 2) + '% \u00b7 ' + NM.fmt(n, 0) + ' months';
    document.getElementById('r-note').textContent =
      'Sales tax is applied to price \u2212 trade-in (' + cur(taxable, sym) + '). The payment is principal and interest only; insurance, fuel and maintenance are extra.';

    document.getElementById('f-line-1').textContent =
      'Sales tax: (' + cur(state.price, sym) + ' \u2212 ' + cur(state.trade, sym) + ') \u00d7 ' + NM.fmt(state.tax, 2) + '% = ' + cur(tax, sym);
    document.getElementById('f-line-2').textContent =
      'Financed: ' + cur(state.price, sym) + ' + ' + cur(tax, sym) + ' + ' + cur(state.fees, sym) + ' \u2212 ' + cur(state.down, sym) +
      ' \u2212 ' + cur(state.trade, sym) + ' + ' + cur(state.owed, sym) + ' = ' + cur(financed, sym);
    document.getElementById('f-line-3').textContent = i === 0
      ? 'Payment: ' + cur(financed, sym) + ' \u00f7 ' + NM.fmt(n, 0) + ' months = ' + cur(payment, sym) + ' (0% APR)'
      : 'Payment: P \u00d7 i \u00d7 (1 + i)\u207f \u00f7 ((1 + i)\u207f \u2212 1) with i = ' + NM.fmt(i, 6) + ', n = ' + NM.fmt(n, 0) + ' \u2192 ' + cur(payment, sym);
    document.getElementById('f-line-4').textContent =
      'Total of payments: ' + cur(payment, sym) + ' \u00d7 ' + NM.fmt(n, 0) + ' = ' + cur(totalPay, sym) + ' \u00b7 interest = ' + cur(interest, sym);
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('price', NM.inputValue(state.price, 2));
    p.set('down', NM.inputValue(state.down, 2));
    p.set('trade', NM.inputValue(state.trade, 2));
    p.set('owed', NM.inputValue(state.owed, 2));
    p.set('tax', NM.inputValue(state.tax, 3));
    p.set('fees', NM.inputValue(state.fees, 2));
    p.set('cur', state.cur);
    p.set('apr', NM.inputValue(state.apr, 3));
    p.set('term', String(state.term));
    return p;
  }

  var qp = NM.params();
  var keys = ['price', 'down', 'trade', 'owed', 'tax', 'fees', 'cur', 'apr', 'term'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('price')) { state.price = max0(NM.num(qp.get('price'))); }
    if (qp.has('down')) { state.down = max0(NM.num(qp.get('down'))); }
    if (qp.has('trade')) { state.trade = max0(NM.num(qp.get('trade'))); }
    if (qp.has('owed')) { state.owed = max0(NM.num(qp.get('owed'))); }
    if (qp.has('tax')) { state.tax = Math.max(0, NM.num(qp.get('tax'))); }
    if (qp.has('fees')) { state.fees = Math.max(0, NM.num(qp.get('fees'))); }
    if (qp.has('cur') && SYM[qp.get('cur')]) { state.cur = qp.get('cur'); }
    if (qp.has('apr')) { state.apr = Math.max(0, NM.num(qp.get('apr'))); }
    if (qp.has('term')) { state.term = NM.num(qp.get('term')) || DEFAULTS.term; }
  } else {
    var saved = NM.load('autoloan');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (SYM[saved.cur]) { state.cur = saved.cur; }
    }
  }
  if (!(state.term > 0)) { state.term = DEFAULTS.term; }

  function onInput() {
    readInputs();
    NM.store('autoloan', state);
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
