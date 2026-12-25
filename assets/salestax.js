/* NumMeter — Sales Tax Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var SYM = { USD: '$', GBP: '\u00a3', EUR: '\u20ac', CAD: 'C$', AUD: 'A$' };
  var form = document.getElementById('tax-form');
  var f = {
    mode: document.getElementById('st-mode'),
    cur: document.getElementById('st-cur'),
    amt: document.getElementById('st-amt'),
    rate: document.getElementById('st-rate')
  };
  var amtLabel = form.querySelector('label[for="st-amt"]');
  var hint = document.getElementById('st-hint');
  var DEFAULTS = { mode: 'add', cur: 'USD', amt: 100, rate: 8.25 };
  var state = { mode: 'add', cur: 'USD', amt: 100, rate: 8.25 };

  function cur(v, sym) {
    if (!isFinite(v)) { return '\u2014'; }
    return (v < 0 ? '-' : '') + sym + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function syncDisplay() {
    f.mode.value = state.mode;
    f.cur.value = state.cur;
    f.amt.value = NM.inputValue(state.amt, 2);
    f.rate.value = NM.inputValue(state.rate, 3);
    if (amtLabel) {
      amtLabel.textContent = state.mode === 'add' ? 'Amount before tax' : 'Total with tax';
    }
    if (hint) {
      hint.textContent = state.mode === 'add'
        ? 'In add mode the amount is the pre-tax price. Switch to remove mode and enter a tax-included total to back out the tax.'
        : 'In remove mode the amount is the tax-included total. Switch to add mode and enter a pre-tax price to add tax.';
    }
  }

  function readInputs() {
    state.mode = f.mode.value === 'remove' ? 'remove' : 'add';
    state.cur = SYM[f.cur.value] ? f.cur.value : 'USD';
    state.amt = Math.max(0, NM.num(f.amt.value));
    state.rate = Math.max(0, NM.num(f.rate.value));
  }

  function calculate() {
    var sym = SYM[state.cur];
    var r = state.rate / 100;
    var pretax, tax, total;
    if (state.mode === 'add') {
      pretax = state.amt;
      tax = state.amt * r;
      total = state.amt + tax;
    } else {
      total = state.amt;
      pretax = total / (1 + r);
      tax = total - pretax;
    }
    var share = total > 0 ? tax / total * 100 : 0;
    var per100 = 100 * r;
    var per1000 = 1000 * r;

    document.getElementById('r-primary').textContent = cur(total, sym);
    document.getElementById('r-primary-unit').textContent = 'total with tax';
    document.getElementById('r-sub').textContent = state.mode === 'add'
      ? cur(pretax, sym) + ' before tax + ' + cur(tax, sym) + ' tax (' + NM.fmt(state.rate, 2) + '%) = ' + cur(total, sym) + ' total'
      : cur(total, sym) + ' total = ' + cur(pretax, sym) + ' before tax + ' + cur(tax, sym) + ' tax (' + NM.fmt(state.rate, 2) + '%)';
    document.getElementById('r-pretax').textContent = cur(pretax, sym);
    document.getElementById('r-tax').textContent = cur(tax, sym);
    document.getElementById('r-total').textContent = cur(total, sym);
    document.getElementById('r-rate').textContent = NM.fmt(state.rate, 2) + '%';
    document.getElementById('r-share').textContent = NM.fmt(share, 2) + '%';
    document.getElementById('r-per100').textContent = cur(per100, sym);
    document.getElementById('r-per1000').textContent = cur(per1000, sym);
    document.getElementById('r-mode').textContent = state.mode === 'add' ? 'Add tax' : 'Remove tax';
    document.getElementById('r-note').textContent = state.mode === 'add'
      ? 'Tax = amount \u00d7 rate \u00f7 100; total = amount + tax. Tax as share of the amount shows the tax divided by the total.'
      : 'Pre-tax = total \u00f7 (1 + rate \u00f7 100); tax = total \u2212 pre-tax. Do not subtract the rate directly from the total.';

    if (state.mode === 'add') {
      document.getElementById('f-line-1').textContent =
        'Tax: ' + cur(pretax, sym) + ' \u00d7 ' + NM.fmt(state.rate, 2) + '% = ' + cur(tax, sym);
      document.getElementById('f-line-2').textContent =
        'Total: ' + cur(pretax, sym) + ' + ' + cur(tax, sym) + ' = ' + cur(total, sym) + ' (= ' + cur(pretax, sym) + ' \u00d7 ' + NM.fmt(1 + r, 4) + ')';
      document.getElementById('f-line-3').textContent =
        'Tax as share of total: ' + cur(tax, sym) + ' \u00f7 ' + cur(total, sym) + ' \u00d7 100 = ' + NM.fmt(share, 2) + '%';
    } else {
      document.getElementById('f-line-1').textContent =
        'Pre-tax: ' + cur(total, sym) + ' \u00f7 ' + NM.fmt(1 + r, 4) + ' = ' + cur(pretax, sym);
      document.getElementById('f-line-2').textContent =
        'Tax: ' + cur(total, sym) + ' \u2212 ' + cur(pretax, sym) + ' = ' + cur(tax, sym);
      document.getElementById('f-line-3').textContent =
        'Tax as share of total: ' + cur(tax, sym) + ' \u00f7 ' + cur(total, sym) + ' \u00d7 100 = ' + NM.fmt(share, 2) + '%';
    }
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('mode', state.mode);
    p.set('amt', NM.inputValue(state.amt, 2));
    p.set('rate', NM.inputValue(state.rate, 3));
    p.set('cur', state.cur);
    return p;
  }

  var qp = NM.params();
  var keys = ['mode', 'amt', 'rate', 'cur'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('mode')) { state.mode = qp.get('mode') === 'remove' ? 'remove' : 'add'; }
    if (qp.has('amt')) { state.amt = Math.max(0, NM.num(qp.get('amt'))); }
    if (qp.has('rate')) { state.rate = Math.max(0, NM.num(qp.get('rate'))); }
    if (qp.has('cur') && SYM[qp.get('cur')]) { state.cur = qp.get('cur'); }
  } else {
    var saved = NM.load('salestax');
    if (saved && typeof saved === 'object') {
      if (saved.mode === 'add' || saved.mode === 'remove') { state.mode = saved.mode; }
      ['amt', 'rate'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (SYM[saved.cur]) { state.cur = saved.cur; }
    }
  }

  function onInput() {
    readInputs();
    syncDisplay();
    NM.store('salestax', state);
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
