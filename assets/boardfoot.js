/* NumMeter — Board Foot Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('board-foot-form');
  var f = {
    qty: document.getElementById('bf-qty'),
    thick: document.getElementById('bf-thick'),
    width: document.getElementById('bf-width'),
    len: document.getElementById('bf-len'),
    price: document.getElementById('bf-price')
  };
  var DEFAULTS = { qty: 10, thick: 1, width: 6, len: 8, price: 5.5 };
  var state = { qty: 10, thick: 1, width: 6, len: 8, price: 5.5 };

  function clamp(v) { return v > 0 ? v : 0; }
  function money(v) { return (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  function syncDisplay() {
    f.qty.value = NM.inputValue(state.qty, 0);
    f.thick.value = String(state.thick);
    f.width.value = NM.inputValue(state.width, 2);
    f.len.value = NM.inputValue(state.len, 2);
    f.price.value = NM.inputValue(state.price, 2);
  }

  function readInputs() {
    state.qty = Math.max(0, Math.floor(NM.num(f.qty.value)));
    state.thick = NM.num(f.thick.value) || DEFAULTS.thick;
    state.width = clamp(NM.num(f.width.value));
    state.len = clamp(NM.num(f.len.value));
    state.price = Math.max(0, NM.num(f.price.value));
  }

  function calculate() {
    var bfPiece = state.thick * state.width * state.len / 12;
    var bf = bfPiece * state.qty;
    var volIn = bf * 144;
    var volFt = volIn / 1728;
    var volM = volFt * 0.0283168;
    var cost = bf * state.price;
    var costPiece = cost / (state.qty || 1);

    document.getElementById('r-primary').textContent = NM.fmt(bf, 2);
    document.getElementById('r-primary-unit').textContent = 'board feet';
    document.getElementById('r-sub').textContent =
      NM.fmt(bf, 2) + ' board feet \u00b7 ' + NM.fmt(volIn, 0) + ' in\u00b3 (' + NM.fmt(volFt, 2) + ' ft\u00b3) \u00b7 ' + money(cost) +
      ' at ' + money(state.price) + ' per board foot';
    document.getElementById('r-bf').textContent = NM.fmt(bf, 2) + ' BF';
    document.getElementById('r-bf-piece').textContent = NM.fmt(bfPiece, 2) + ' BF';
    document.getElementById('r-vol').textContent = NM.fmt(volIn, 0) + ' in\u00b3 \u00b7 ' + NM.fmt(volFt, 2) + ' ft\u00b3';
    document.getElementById('r-vol-m').textContent = NM.fmt(volM, 4) + ' m\u00b3';
    document.getElementById('r-cost').textContent = money(cost);
    document.getElementById('r-cost-piece').textContent = money(costPiece);
    document.getElementById('r-price').textContent = money(state.price);
    document.getElementById('r-qty').textContent = NM.fmt(state.qty, 0);
    document.getElementById('r-note').textContent =
      'Board feet use nominal dimensions (a 1\u00d76 counts as 1 in \u00d7 6 in). 1 board foot = 144 in\u00b3 = 1/12 ft\u00b3.';

    document.getElementById('f-line-1').textContent =
      'Board feet per piece: ' + NM.fmt(state.thick, 2) + ' \u00d7 ' + NM.fmt(state.width, 2) + ' \u00d7 ' + NM.fmt(state.len, 2) + ' \u00f7 12 = ' + NM.fmt(bfPiece, 2) + ' BF';
    document.getElementById('f-line-2').textContent =
      'Total: ' + NM.fmt(bfPiece, 2) + ' BF \u00d7 ' + NM.fmt(state.qty, 0) + ' pieces = ' + NM.fmt(bf, 2) + ' board feet \u00b7 volume ' + NM.fmt(bf, 2) + ' \u00d7 144 = ' + NM.fmt(volIn, 0) + ' in\u00b3';
    document.getElementById('f-line-3').textContent =
      'Cost: ' + NM.fmt(bf, 2) + ' BF \u00d7 ' + money(state.price) + ' = ' + money(cost) + ' (' + money(costPiece) + ' per piece)';
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('qty', NM.inputValue(state.qty, 0));
    p.set('thick', NM.inputValue(state.thick, 2));
    p.set('width', NM.inputValue(state.width, 2));
    p.set('len', NM.inputValue(state.len, 2));
    p.set('price', NM.inputValue(state.price, 2));
    return p;
  }

  var qp = NM.params();
  var keys = ['qty', 'thick', 'width', 'len', 'price'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('qty')) { state.qty = Math.max(0, Math.floor(NM.num(qp.get('qty')))); }
    if (qp.has('thick')) { state.thick = NM.num(qp.get('thick')) || DEFAULTS.thick; }
    if (qp.has('width')) { state.width = clamp(NM.num(qp.get('width'))); }
    if (qp.has('len')) { state.len = clamp(NM.num(qp.get('len'))); }
    if (qp.has('price')) { state.price = Math.max(0, NM.num(qp.get('price'))); }
  } else {
    var saved = NM.load('boardfoot');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.thick > 0)) { state.thick = DEFAULTS.thick; }

  function onInput() {
    readInputs();
    NM.store('boardfoot', state);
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
