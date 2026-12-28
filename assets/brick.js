/* NumMeter — Brick Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('brick-form');
  var f = {
    len: document.getElementById('br-len'),
    h: document.getElementById('br-h'),
    type: document.getElementById('br-type'),
    doors: document.getElementById('br-doors'),
    windows: document.getElementById('br-windows'),
    waste: document.getElementById('br-waste')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var DEFAULTS = { length: 10, height: 8, brick: 'modular', doors: 1, windows: 1, waste: 5 };
  var state = { length: 10, height: 8, brick: 'modular', doors: 1, windows: 1, waste: 5 };
  var BRICKS = {
    modular: { name: 'modular brick', per100: 675, mortar1000: 8.1, perBag: 37 },
    engineer: { name: 'engineer modular brick', per100: 563, mortar1000: 8.5, perBag: 37 * 8.1 / 8.5 },
    closure: { name: 'closure modular brick', per100: 450, mortar1000: 9.1, perBag: 37 * 8.1 / 9.1 },
    roman: { name: 'Roman brick', per100: 600, mortar1000: 10.7, perBag: 37 * 8.1 / 10.7 }
  };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }
  function sqft(v, d) { return NM.fmt(v, d) + ' sq ft \u00b7 ' + NM.fmt(v * K.sqftToM2, d) + ' m\u00b2'; }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.length * K.ftToM : state.length, 2);
    f.h.value = NM.inputValue(m ? state.height * K.ftToM : state.height, 2);
    f.doors.value = NM.inputValue(state.doors, 0);
    f.windows.value = NM.inputValue(state.windows, 0);
    f.waste.value = NM.inputValue(state.waste, 2);
    for (var i = 0; i < unitEls.length; i++) {
      var kind = unitEls[i].getAttribute('data-u');
      unitEls[i].textContent = kind === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.length = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.height = clamp(m ? NM.num(f.h.value) / K.ftToM : NM.num(f.h.value));
    state.doors = Math.max(0, Math.floor(NM.num(f.doors.value)));
    state.windows = Math.max(0, Math.floor(NM.num(f.windows.value)));
    state.waste = Math.max(0, NM.num(f.waste.value));
    state.brick = BRICKS[f.type.value] ? f.type.value : DEFAULTS.brick;
  }

  function calculate() {
    var t = BRICKS[state.brick] || BRICKS.modular;
    var gross = state.length * state.height;
    var opening = state.doors * 21 + state.windows * 15;
    var net = Math.max(0, gross - opening);
    var perSqft = t.per100 / 100;
    var netBricks = net * perSqft;
    var bricks = ceilSafe(netBricks * (1 + state.waste / 100));
    var mortar = netBricks / 1000 * t.mortar1000 * 1.2;
    var bags = ceilSafe(bricks / t.perBag);

    document.getElementById('r-primary').textContent = NM.fmt(bricks, 0);
    document.getElementById('r-primary-unit').textContent = t.name;
    document.getElementById('r-sub').textContent =
      NM.fmt(bricks, 0) + ' ' + t.name + ' \u00b7 ' + NM.fmt(net, 1) + ' sq ft net \u00b7 ' + NM.fmt(mortar, 2) + ' cu ft mortar \u00b7 ' +
      bags + ' \u00d7 80 lb bags';
    document.getElementById('r-gross').textContent = sqft(gross, 1);
    document.getElementById('r-open').textContent = sqft(opening, 1);
    document.getElementById('r-net').textContent = sqft(net, 1);
    document.getElementById('r-per').textContent = NM.fmt(perSqft, 2) + ' per sq ft \u00b7 ' + NM.fmt(perSqft * K.sqmToSqft, 1) + ' per m\u00b2';
    document.getElementById('r-netbricks').textContent = NM.fmt(netBricks, 0);
    document.getElementById('r-bricks').textContent = NM.fmt(bricks, 0);
    document.getElementById('r-mortar').textContent = NM.fmt(mortar, 2) + ' cu ft \u00b7 ' + NM.fmt(mortar * K.cuftToM3, 3) + ' m\u00b3';
    document.getElementById('r-bags').textContent = bags + ' bags';
    document.getElementById('r-note').textContent =
      'Net area = ' + NM.fmt(gross, 1) + ' \u2212 ' + NM.fmt(opening, 1) + ' = ' + NM.fmt(net, 1) + ' sq ft \u00d7 ' + NM.fmt(perSqft, 2) +
      ' bricks/sq ft = ' + NM.fmt(netBricks, 0) + ' \u00d7 ' + NM.fmt(1 + state.waste / 100, 2) + ' = ' + bricks +
      ' bricks. Mortar uses BIA TN 10 joint volume (' + NM.fmt(t.mortar1000, 1) + ' cu ft per 1,000) + 20% waste; bags use the bag label (' +
      NM.fmt(t.perBag, 1) + ' bricks per 80 lb bag).';

    document.getElementById('f-line-1').textContent =
      'Wall area: ' + NM.fmt(state.length, 2) + ' \u00d7 ' + NM.fmt(state.height, 2) + ' = ' + NM.fmt(gross, 1) + ' sq ft \u2212 ' +
      NM.fmt(state.doors, 0) + ' \u00d7 21 \u2212 ' + NM.fmt(state.windows, 0) + ' \u00d7 15 = ' + NM.fmt(net, 1) + ' sq ft net';
    document.getElementById('f-line-2').textContent =
      'Bricks: ' + NM.fmt(net, 1) + ' \u00d7 ' + NM.fmt(perSqft, 2) + ' = ' + NM.fmt(netBricks, 0) + ' \u00b7 \u00d7 ' +
      NM.fmt(1 + state.waste / 100, 2) + ' waste = ' + bricks + ' bricks';
    document.getElementById('f-line-3').textContent =
      'Mortar: ' + NM.fmt(netBricks, 0) + ' \u00f7 1,000 \u00d7 ' + NM.fmt(t.mortar1000, 1) + ' cu ft \u00d7 1.20 = ' + NM.fmt(mortar, 2) + ' cu ft';
    document.getElementById('f-line-4').textContent =
      '80 lb bags: ceil(' + bricks + ' \u00f7 ' + NM.fmt(t.perBag, 1) + ' bricks per bag) = ' + bags + ' bags';
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.length * K.ftToM : state.length, 2));
    p.set('h', NM.inputValue(m ? state.height * K.ftToM : state.height, 2));
    p.set('type', state.brick);
    p.set('doors', String(state.doors));
    p.set('windows', String(state.windows));
    p.set('waste', NM.inputValue(state.waste, 2));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'h', 'type', 'doors', 'windows', 'waste'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.length = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('h')) { state.height = clamp(m0 ? NM.num(qp.get('h')) / K.ftToM : NM.num(qp.get('h'))); }
    if (qp.has('type')) { state.brick = BRICKS[qp.get('type')] ? qp.get('type') : DEFAULTS.brick; }
    if (qp.has('doors')) { state.doors = Math.max(0, Math.floor(NM.num(qp.get('doors')))); }
    if (qp.has('windows')) { state.windows = Math.max(0, Math.floor(NM.num(qp.get('windows')))); }
    if (qp.has('waste')) { state.waste = Math.max(0, NM.num(qp.get('waste'))); }
  } else {
    var saved = NM.load('brick');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (k === 'type') { if (BRICKS[saved.type]) { state.brick = saved.type; } }
        else if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }
  f.type.value = state.brick;

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput(e) {
    if (e.target === f.type) {
      state.brick = BRICKS[f.type.value] ? f.type.value : DEFAULTS.brick;
    } else {
      readInputs();
    }
    NM.store('brick', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    if (document.activeElement !== f.type) { readInputs(); }
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
