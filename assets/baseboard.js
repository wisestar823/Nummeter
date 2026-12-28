/* NumMeter — Baseboard Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('baseboard-form');
  var f = {
    len: document.getElementById('bb-len'),
    wid: document.getElementById('bb-wid'),
    doors: document.getElementById('bb-doors'),
    stick: document.getElementById('bb-stick'),
    waste: document.getElementById('bb-waste'),
    price: document.getElementById('bb-price')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { length: 14, width: 12, doors: 2, waste: 10, stick: 12, price: 0 };
  var state = { length: 14, width: 12, doors: 2, waste: 10, stick: 12, price: 0 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function lft(ft, d) { return NM.fmt(ft, d) + ' ft \u00b7 ' + NM.fmt(ft * K.ftToM, d) + ' m'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.wid.value = NM.inputValue(m ? state.width * K.ftToM : state.width, 2);
    f.stick.value = NM.inputValue(m ? state.stick * K.ftToM : state.stick, 2);
    f.doors.value = NM.inputValue(state.doors, 0);
    f.waste.value = NM.inputValue(state.waste, 2);
    f.price.value = NM.inputValue(state.price, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.width = clamp(m ? NM.num(f.wid.value) / K.ftToM : NM.num(f.wid.value));
    state.stick = clamp(m ? NM.num(f.stick.value) / K.ftToM : NM.num(f.stick.value));
    state.doors = Math.max(0, Math.floor(NM.num(f.doors.value)));
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.price = Math.max(0, NM.num(f.price.value));
  }

  function calculate() {
    var perim = 2 * (state.length + state.width);
    var deduct = state.doors * 2.5;
    var net = Math.max(0, perim - deduct);
    var withWaste = net * (1 + state.waste / 100);
    var sticks = state.stick > 0 ? ceilSafe(withWaste / state.stick) : 0;
    var bought = sticks * state.stick;
    var left = Math.max(0, bought - withWaste);
    var cost = sticks * state.price;

    document.getElementById('r-primary').textContent = NM.fmt(sticks, 0);
    document.getElementById('r-primary-unit').textContent = 'boards';
    document.getElementById('r-sub').textContent =
      NM.fmt(sticks, 0) + ' \u00d7 ' + NM.fmt(state.stick, 2) + ' ft boards \u00b7 ' + NM.fmt(withWaste, 1) + ' ft with ' +
      NM.fmt(state.waste, 1) + '% waste \u00b7 ' + NM.fmt(net, 0) + ' ft net (' + NM.fmt(perim, 0) + ' ft perimeter \u2212 ' +
      NM.fmt(deduct, 0) + ' ft doors)';
    document.getElementById('r-perim').textContent = lft(perim, 2);
    document.getElementById('r-deduct').textContent = lft(deduct, 2);
    document.getElementById('r-net').textContent = lft(net, 2);
    document.getElementById('r-waste-length').textContent = lft(withWaste, 2);
    document.getElementById('r-sticks').textContent = NM.fmt(sticks, 0);
    document.getElementById('r-bought').textContent = lft(bought, 2);
    document.getElementById('r-left').textContent = lft(left, 2);
    document.getElementById('r-cost').textContent = state.price > 0
      ? '$' + NM.fmt(cost, 2) + ' (' + sticks + ' \u00d7 $' + NM.fmt(state.price, 2) + ')'
      : '\u2014 (enter a price per board)';
    document.getElementById('r-note').textContent =
      'Boards = ceil(net \u00d7 (1 + waste \u00f7 100) \u00f7 board length). Doors are deducted at 2.5 ft each. A rectangular room has 4 inside corners (eight 45\u00b0 mitered ends).';

    document.getElementById('f-line-1').textContent =
      'Perimeter: 2 \u00d7 (' + NM.fmt(state.length, 2) + ' + ' + NM.fmt(state.width, 2) + ') = ' + NM.fmt(perim, 2) + ' ft';
    document.getElementById('f-line-2').textContent =
      'Net: ' + NM.fmt(perim, 2) + ' \u2212 ' + NM.fmt(state.doors, 0) + ' \u00d7 2.5 = ' + NM.fmt(net, 2) + ' ft';
    document.getElementById('f-line-3').textContent =
      'With ' + NM.fmt(state.waste, 1) + '% waste: ' + NM.fmt(net, 2) + ' \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' = ' + NM.fmt(withWaste, 1) + ' ft';
    document.getElementById('f-line-4').textContent =
      'Boards: ceil(' + NM.fmt(withWaste, 1) + ' \u00f7 ' + NM.fmt(state.stick, 2) + ') = ' + sticks + ' \u2192 ' +
      NM.fmt(bought, 1) + ' ft bought, ' + NM.fmt(left, 1) + ' ft left';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('wid', NM.inputValue(m ? state.width * K.ftToM : state.width, 2));
    p.set('doors', String(state.doors));
    p.set('stick', NM.inputValue(m ? state.stick * K.ftToM : state.stick, 2));
    p.set('waste', NM.inputValue(state.waste, 2));
    p.set('price', NM.inputValue(state.price, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'wid', 'doors', 'stick', 'waste', 'price'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('wid')) { state.width = clamp(m0 ? NM.num(qp.get('wid')) / K.ftToM : NM.num(qp.get('wid'))); }
    if (qp.has('doors')) { state.doors = Math.max(0, Math.floor(NM.num(qp.get('doors')))); }
    if (qp.has('stick')) { state.stick = clamp(m0 ? NM.num(qp.get('stick')) / K.ftToM : NM.num(qp.get('stick'))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
    if (qp.has('price')) { state.price = Math.max(0, NM.num(qp.get('price'))); }
  } else {
    var saved = NM.load('baseboard');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  if (!(state.stick > 0)) { state.stick = DEFAULTS.stick; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    if (!(state.stick > 0)) { state.stick = DEFAULTS.stick; }
    NM.store('baseboard', state);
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
