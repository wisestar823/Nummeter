/* NumMeter — Unit & Area Converter (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var CATS = {
    length: {
      name: 'Length',
      defFrom: 'ft', defTo: 'm',
      units: [
        ['m', 'Meter (m)', 1, 'm'], ['cm', 'Centimeter (cm)', 0.01, 'cm'], ['mm', 'Millimeter (mm)', 0.001, 'mm'],
        ['km', 'Kilometer (km)', 1000, 'km'], ['in', 'Inch (in)', 0.0254, 'in'], ['ft', 'Foot (ft)', 0.3048, 'ft'],
        ['yd', 'Yard (yd)', 0.9144, 'yd'], ['mi', 'Mile (mi)', 1609.344, 'mi']
      ],
      alt: ['m', 'ft', 'in']
    },
    area: {
      name: 'Area',
      defFrom: 'ft2', defTo: 'm2',
      units: [
        ['m2', 'Square meter (m\u00b2)', 1, 'm\u00b2'], ['cm2', 'Square centimeter (cm\u00b2)', 0.0001, 'cm\u00b2'],
        ['km2', 'Square kilometer (km\u00b2)', 1000000, 'km\u00b2'], ['in2', 'Square inch (in\u00b2)', 0.00064516, 'in\u00b2'],
        ['ft2', 'Square foot (ft\u00b2)', 0.09290304, 'ft\u00b2'], ['yd2', 'Square yard (yd\u00b2)', 0.83612736, 'yd\u00b2'],
        ['acre', 'Acre', 4046.8564224, 'acre'], ['ha', 'Hectare (ha)', 10000, 'ha'], ['mi2', 'Square mile (mi\u00b2)', 2589988.110336, 'mi\u00b2']
      ],
      alt: ['ft2', 'm2', 'acre']
    },
    volume: {
      name: 'Volume',
      defFrom: 'gal', defTo: 'l',
      units: [
        ['l', 'Liter (L)', 1, 'L'], ['ml', 'Milliliter (mL)', 0.001, 'mL'], ['m3', 'Cubic meter (m\u00b3)', 1000, 'm\u00b3'],
        ['in3', 'Cubic inch (in\u00b3)', 0.016387064, 'in\u00b3'], ['ft3', 'Cubic foot (ft\u00b3)', 28.316846592, 'ft\u00b3'],
        ['yd3', 'Cubic yard (yd\u00b3)', 764.554857984, 'yd\u00b3'], ['gal', 'US gallon (gal)', 3.785411784, 'US gal'],
        ['qt', 'US quart (qt)', 0.946352946, 'US qt'], ['pt', 'US pint (pt)', 0.473176473, 'US pt'],
        ['cup', 'US cup', 0.2365882365, 'US cup'], ['floz', 'US fluid ounce (fl oz)', 0.0295735295625, 'US fl oz'],
        ['ukfloz', 'UK fluid ounce (imp fl oz)', 0.0284130625, 'imp fl oz'], ['ukgal', 'UK gallon (imperial gal)', 4.54609, 'UK gal']
      ],
      alt: ['l', 'gal', 'ft3']
    },
    weight: {
      name: 'Weight',
      defFrom: 'lb', defTo: 'kg',
      units: [
        ['kg', 'Kilogram (kg)', 1, 'kg'], ['g', 'Gram (g)', 0.001, 'g'], ['mg', 'Milligram (mg)', 0.000001, 'mg'],
        ['t', 'Metric tonne (t)', 1000, 't'], ['oz', 'Ounce (oz)', 0.028349523125, 'oz'], ['lb', 'Pound (lb)', 0.45359237, 'lb'],
        ['st', 'Stone (st)', 6.35029318, 'st'], ['ton', 'US short ton', 907.18474, 'US ton'], ['ukton', 'UK long ton', 1016.0469088, 'UK ton']
      ],
      alt: ['kg', 'lb', 'oz']
    },
    temperature: {
      name: 'Temperature',
      defFrom: 'f', defTo: 'c',
      units: [['c', 'Celsius (\u00b0C)', 1, '\u00b0C'], ['f', 'Fahrenheit (\u00b0F)', 1, '\u00b0F'], ['k', 'Kelvin (K)', 1, 'K']],
      alt: ['c', 'f']
    },
    speed: {
      name: 'Speed',
      defFrom: 'mph', defTo: 'kmh',
      units: [
        ['kmh', 'Kilometer per hour (km/h)', 1, 'km/h'], ['ms', 'Meter per second (m/s)', 3.6, 'm/s'],
        ['mph', 'Mile per hour (mph)', 1.609344, 'mph'], ['kn', 'Knot (kn)', 1.852, 'kn'], ['fts', 'Foot per second (ft/s)', 1.09728, 'ft/s']
      ],
      alt: ['kmh', 'mph']
    }
  };
  var ALT_VALUES = [1, 2, 5, 10, 50, 100];
  var TEMP_VALUES = [0, 10, 20, 32, 50, 100];

  var form = document.getElementById('unit-form');
  var f = {
    cats: document.getElementById('unit-cats'),
    val: document.getElementById('u-val'),
    valUnit: document.getElementById('u-val-unit'),
    from: document.getElementById('u-from'),
    to: document.getElementById('u-to'),
    swap: document.getElementById('u-swap')
  };
  var state = { cat: 'length', value: 12, from: 'ft', to: 'm' };

  function cat() {
    return CATS[state.cat] || CATS.length;
  }

  function factor(unitId) {
    var c = cat();
    for (var i = 0; i < c.units.length; i++) {
      if (c.units[i][0] === unitId) { return c.units[i][2]; }
    }
    return 1;
  }

  function label(unitId) {
    var c = cat();
    for (var i = 0; i < c.units.length; i++) {
      if (c.units[i][0] === unitId) { return c.units[i][1]; }
    }
    return unitId;
  }

  function sym(unitId) {
    var c = cat();
    for (var i = 0; i < c.units.length; i++) {
      if (c.units[i][0] === unitId) { return c.units[i][3] || c.units[i][0]; }
    }
    return unitId;
  }

  /* value in `from` unit -> value in `to` unit */
  function convert(v, fromId, toId) {
    if (state.cat === 'temperature') {
      var c;
      if (fromId === 'c') { c = v; }
      else if (fromId === 'f') { c = (v - 32) * 5 / 9; }
      else { c = v - 273.15; }
      if (toId === 'c') { return c; }
      if (toId === 'f') { return c * 9 / 5 + 32; }
      return c + 273.15;
    }
    return v * factor(fromId) / factor(toId);
  }

  function sig(v) {
    if (!isFinite(v)) { return '\u2014'; }
    if (v === 0) { return '0'; }
    var a = Math.abs(v);
    var digits = a >= 1000 ? 2 : a >= 1 ? 4 : 6;
    return NM.fmt(v, digits);
  }

  function fillSelects() {
    var c = cat();
    var optsF = '';
    var optsT = '';
    for (var i = 0; i < c.units.length; i++) {
      optsF += '<option value="' + c.units[i][0] + '">' + c.units[i][1] + '</option>';
      optsT += '<option value="' + c.units[i][0] + '">' + c.units[i][1] + '</option>';
    }
    f.from.innerHTML = optsF;
    f.to.innerHTML = optsT;
    f.from.value = state.from;
    f.to.value = state.to;
  }

  function fillTable() {
    var c = cat();
    var body = document.getElementById('unit-table-body');
    var title = document.getElementById('unit-table-title');
    var head = document.getElementById('unit-table').querySelector('thead tr');
    var values = state.cat === 'temperature' ? TEMP_VALUES : ALT_VALUES;
    var fh = '<th>' + label(state.from) + '</th>';
    var th = '<th>' + label(state.to) + '</th>';
    title.textContent = 'Common ' + c.name.toLowerCase() + ' conversions';
    head.innerHTML = fh + th;
    var html = '';
    for (var i = 0; i < values.length; i++) {
      html += '<tr><td>' + sig(values[i]) + '</td><td>' + sig(convert(values[i], state.from, state.to)) + '</td></tr>';
    }
    body.innerHTML = html;
  }

  function calculate() {
    var v = state.value;
    var res = convert(v, state.from, state.to);
    document.getElementById('r-primary').textContent = sig(res);
    document.getElementById('r-primary-unit').textContent = sym(state.to);
    document.getElementById('r-sub').textContent = sig(v) + ' ' + sym(state.from) + ' = ' + sig(res) + ' ' + sym(state.to);
    var c = cat();
    if (state.cat === 'temperature') {
      var formulas = {
        cf: '\u00b0C = (\u00b0F \u2212 32) \u00d7 5 \u00f7 9',
        fc: '\u00b0F = \u00b0C \u00d7 9 \u00f7 5 + 32',
        ck: 'K = \u00b0C + 273.15',
        kc: '\u00b0C = K \u2212 273.15',
        fk: 'K = (\u00b0F \u2212 32) \u00d7 5 \u00f7 9 + 273.15',
        kf: '\u00b0F = (K \u2212 273.15) \u00d7 9 \u00f7 5 + 32'
      };
      var key = state.from + state.to;
      document.getElementById('r-factor').textContent = formulas[key] || 'Same scale';
      document.getElementById('r-reverse').textContent = formulas[state.to + state.from] || 'Same scale';
    } else {
      var ff = factor(state.from) / factor(state.to);
      var rf = factor(state.to) / factor(state.from);
      document.getElementById('r-factor').textContent = '1 ' + sym(state.from) + ' = ' + sig(ff) + ' ' + sym(state.to);
      document.getElementById('r-reverse').textContent = '1 ' + sym(state.to) + ' = ' + sig(rf) + ' ' + sym(state.from);
    }
    var alts = [];
    for (var i = 0; i < c.alt.length; i++) {
      var u = c.alt[i];
      if (u === state.to || u === state.from) { continue; }
      alts.push(sig(convert(v, state.from, u)) + ' ' + sym(u));
    }
    document.getElementById('r-alt').textContent = alts.join(' \u00b7 ');
    document.getElementById('f-line-1').textContent = state.cat === 'temperature'
      ? sig(v) + ' ' + sym(state.from) + ' \u2192 ' + sym(state.to) + ' = ' + sig(res) + ' ' + sym(state.to)
      : sig(v) + ' ' + sym(state.from) + ' \u00d7 ' + sig(factor(state.from)) + ' \u00f7 ' + sig(factor(state.to)) + ' = ' + sig(res) + ' ' + sym(state.to);
    document.getElementById('f-line-2').textContent = 'Displayed to ' + (Math.abs(res) >= 1000 ? '2' : Math.abs(res) >= 1 ? '4' : '6') + ' decimal places; the conversion itself is exact.';
    fillTable();
  }

  function syncControls() {
    f.val.value = NM.inputValue(state.value, 6);
    f.valUnit.textContent = sym(state.from);
    var btns = f.cats.querySelectorAll('button[data-cat]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-cat') === state.cat ? 'true' : 'false');
    }
    f.from.value = state.from;
    f.to.value = state.to;
  }

  function setCategory(next, keepValue) {
    if (!CATS[next]) { return; }
    state.cat = next;
    state.from = CATS[next].defFrom;
    state.to = CATS[next].defTo;
    if (!keepValue) { state.value = 12; }
    fillSelects();
    syncControls();
    calculate();
  }

  f.cats.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-cat]') : null;
    if (!b) { return; }
    setCategory(b.getAttribute('data-cat'), false);
    NM.store('unit', state);
  });

  f.swap.addEventListener('click', function () {
    var tmp = state.from;
    state.from = state.to;
    state.to = tmp;
    syncControls();
    NM.store('unit', state);
    calculate();
  });

  form.addEventListener('input', function () {
    state.value = NM.num(f.val.value);
    NM.store('unit', state);
    calculate();
    f.valUnit.textContent = sym(state.from);
  });
  form.addEventListener('change', function (e) {
    if (e.target === f.from) { state.from = f.from.value; }
    if (e.target === f.to) { state.to = f.to.value; }
    syncControls();
    NM.store('unit', state);
    calculate();
  });

  function buildParams() {
    var p = new URLSearchParams();
    p.set('cat', state.cat);
    p.set('v', NM.inputValue(state.value, 6));
    p.set('from', state.from);
    p.set('to', state.to);
    return p;
  }

  document.getElementById('copy-link').addEventListener('click', function () {
    calculate();
    NM.copyLink(buildParams());
  });

  var qp = NM.params();
  var saved = null;
  if (!qp.has('cat') && !qp.has('v') && !qp.has('from')) {
    saved = NM.load('unit');
  }
  if (saved && typeof saved === 'object' && CATS[saved.cat]) {
    state.cat = saved.cat;
    state.value = typeof saved.value === 'number' && isFinite(saved.value) ? saved.value : 12;
    state.from = saved.from;
    state.to = saved.to;
  }
  if (qp.has('cat') && CATS[qp.get('cat')]) { state.cat = qp.get('cat'); }
  var validIds = {};
  for (var u = 0; u < cat().units.length; u++) { validIds[cat().units[u][0]] = true; }
  if (qp.has('v')) { state.value = NM.num(qp.get('v')); }
  if (qp.has('from') && validIds[qp.get('from')]) { state.from = qp.get('from'); }
  if (qp.has('to') && validIds[qp.get('to')]) { state.to = qp.get('to'); }
  if (!validIds[state.from]) { state.from = cat().defFrom; }
  if (!validIds[state.to]) { state.to = cat().defTo; }

  fillSelects();
  syncControls();
  calculate();
})();
