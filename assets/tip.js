/* NumMeter — Tip Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var SYM = { USD: '$', GBP: '\u00a3', EUR: '\u20ac', CAD: 'C$', AUD: 'A$' };
  var form = document.getElementById('tip-form');
  var f = {
    bill: document.getElementById('tp-bill'),
    cur: document.getElementById('tp-cur'),
    pct: document.getElementById('tp-pct'),
    people: document.getElementById('tp-people'),
    round: document.getElementById('tp-round')
  };
  var tabs = form.querySelectorAll('.tab[data-tip]');
  var ROUND_LABEL = { none: 'None', '1': 'Total rounded up to next $1', '5': 'Total rounded up to next $5', per: 'Each share rounded up to next $1' };
  var DEFAULTS = { bill: 86.5, pct: 18, people: 2, round: 'none', cur: 'USD' };
  var state = { bill: 86.5, pct: 18, people: 2, round: 'none', cur: 'USD' };

  function cur(v, sym) {
    if (!isFinite(v)) { return '\u2014'; }
    return (v < 0 ? '-' : '') + sym + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncTabs() {
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute('aria-pressed', NM.num(tabs[i].getAttribute('data-tip')) === state.pct ? 'true' : 'false');
    }
  }

  function syncDisplay() {
    f.bill.value = NM.inputValue(state.bill, 2);
    f.cur.value = state.cur;
    f.pct.value = NM.inputValue(state.pct, 2);
    f.people.value = NM.inputValue(state.people, 0);
    f.round.value = state.round;
    syncTabs();
  }

  function readInputs() {
    state.bill = Math.max(0, NM.num(f.bill.value));
    state.cur = SYM[f.cur.value] ? f.cur.value : 'USD';
    state.pct = Math.max(0, NM.num(f.pct.value));
    state.people = Math.max(1, Math.floor(NM.num(f.people.value)));
    state.round = ROUND_LABEL[f.round.value] ? f.round.value : 'none';
  }

  function calculate() {
    var sym = SYM[state.cur];
    var baseTip = state.bill * state.pct / 100;
    var baseTotal = state.bill + baseTip;
    var total = baseTotal;
    var per = baseTotal / state.people;
    if (state.round === '1') {
      total = ceilSafe(baseTotal);
    } else if (state.round === '5') {
      total = ceilSafe(baseTotal / 5) * 5;
    } else if (state.round === 'per') {
      per = ceilSafe(baseTotal / state.people);
      total = per * state.people;
    }
    var tip = total - state.bill;
    var tipPer = tip / state.people;
    var perFinal = total / state.people;
    var eff = state.bill > 0 ? tip / state.bill * 100 : 0;

    document.getElementById('r-primary').textContent = cur(tip, sym);
    document.getElementById('r-primary-unit').textContent = 'tip';
    document.getElementById('r-sub').textContent =
      'Tip ' + cur(tip, sym) + ' \u00b7 total ' + cur(total, sym) + ' \u00b7 ' + cur(perFinal, sym) + ' per person for ' +
      NM.fmt(state.people, 0) + (state.people === 1 ? ' person' : ' people');
    document.getElementById('r-tip').textContent = cur(tip, sym);
    document.getElementById('r-total').textContent = cur(total, sym);
    document.getElementById('r-tip-pp').textContent = cur(tipPer, sym);
    document.getElementById('r-total-pp').textContent = cur(perFinal, sym);
    document.getElementById('r-people').textContent = NM.fmt(state.people, 0);
    document.getElementById('r-eff-pct').textContent = NM.fmt(eff, 1) + '%';
    document.getElementById('r-round-label').textContent = ROUND_LABEL[state.round];
    document.getElementById('r-bill').textContent = cur(state.bill, sym);
    document.getElementById('r-note').textContent =
      'Exact tip at ' + NM.fmt(state.pct, 2) + '% would be ' + cur(baseTip, sym) + ' (total ' + cur(baseTotal, sym) + ').' +
      (state.round === 'none' ? ' No rounding applied.' : ' Rounding added ' + cur(tip - baseTip, sym) + ' to the tip.');

    document.getElementById('f-line-1').textContent =
      'Tip: ' + cur(state.bill, sym) + ' \u00d7 ' + NM.fmt(state.pct, 2) + '% = ' + cur(baseTip, sym) + ' \u00b7 total ' + cur(baseTotal, sym);
    document.getElementById('f-line-2').textContent =
      'Split: ' + cur(total, sym) + ' \u00f7 ' + NM.fmt(state.people, 0) + ' = ' + cur(perFinal, sym) + ' per person';
    document.getElementById('f-line-3').textContent =
      state.round === 'none'
        ? 'Rounding: none \u2014 totals in exact cents'
        : 'Rounding: ' + ROUND_LABEL[state.round] + ' \u2192 total ' + cur(total, sym) + ', effective tip ' + NM.fmt(eff, 1) + '%';
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('bill', NM.inputValue(state.bill, 2));
    p.set('pct', NM.inputValue(state.pct, 2));
    p.set('people', String(state.people));
    p.set('round', state.round);
    p.set('cur', state.cur);
    return p;
  }

  var qp = NM.params();
  var keys = ['bill', 'pct', 'people', 'round', 'cur'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('bill')) { state.bill = Math.max(0, NM.num(qp.get('bill'))); }
    if (qp.has('pct')) { state.pct = Math.max(0, NM.num(qp.get('pct'))); }
    if (qp.has('people')) { state.people = Math.max(1, Math.floor(NM.num(qp.get('people')))); }
    if (qp.has('round') && ROUND_LABEL[qp.get('round')]) { state.round = qp.get('round'); }
    if (qp.has('cur') && SYM[qp.get('cur')]) { state.cur = qp.get('cur'); }
  } else {
    var saved = NM.load('tip');
    if (saved && typeof saved === 'object') {
      ['bill', 'pct', 'people'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (ROUND_LABEL[saved.round]) { state.round = saved.round; }
      if (SYM[saved.cur]) { state.cur = saved.cur; }
    }
  }
  if (!(state.people >= 1)) { state.people = DEFAULTS.people; }

  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener('click', function () {
      state.pct = NM.num(this.getAttribute('data-tip'));
      f.pct.value = NM.inputValue(state.pct, 2);
      syncTabs();
      NM.store('tip', state);
      calculate();
    });
  }

  function onInput() {
    readInputs();
    syncTabs();
    NM.store('tip', state);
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
