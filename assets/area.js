/* NumMeter — Area Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('area-form');
  var shapes = ['rect', 'circle', 'triangle', 'trapezoid', 'lshape'];
  var SHAPE_NAME = { rect: 'Rectangle', circle: 'Circle', triangle: 'Triangle', trapezoid: 'Trapezoid', lshape: 'L-shape' };
  var FT = { ft: 1, in: 1 / 12, yd: 3, m: 3.280839895013123, cm: 0.03280839895013123 };
  var tabs = document.querySelectorAll('#ar-shapes .tab[data-shape]');
  var f = {
    unit: document.getElementById('ar-unit'),
    rl: document.getElementById('ar-rl'),
    rw: document.getElementById('ar-rw'),
    cd: document.getElementById('ar-cd'),
    tb: document.getElementById('ar-tb'),
    th: document.getElementById('ar-th'),
    zt: document.getElementById('ar-zt'),
    zb: document.getElementById('ar-zb'),
    zh: document.getElementById('ar-zh'),
    la: document.getElementById('ar-la'),
    lwa: document.getElementById('ar-lwa'),
    lb: document.getElementById('ar-lb'),
    lwb: document.getElementById('ar-lwb')
  };
  var unitEls = form.querySelectorAll('[data-u="unit"]');
  var state = { shape: 'rect', unit: 'ft', totals: [] };

  function areaSqft() {
    var k = FT[state.unit] || 1;
    var v = function (el) { return NM.num(el.value) * k; };
    var area = 0;
    var perim = null;
    var formula = '';
    if (state.shape === 'circle') {
      var d = v(f.cd);
      area = Math.PI / 4 * d * d;
      perim = Math.PI * d;
      formula = '\u03c0 \u00f7 4 \u00d7 ' + NM.fmt(d, 2) + ' ft\u00b2 = ' + NM.fmt(area, 2) + ' sq ft';
    } else if (state.shape === 'triangle') {
      var b = v(f.tb), h = v(f.th);
      area = b * h / 2;
      formula = NM.fmt(b, 2) + ' ft \u00d7 ' + NM.fmt(h, 2) + ' ft \u00f7 2 = ' + NM.fmt(area, 2) + ' sq ft';
    } else if (state.shape === 'trapezoid') {
      var t = v(f.zt), bo = v(f.zb), zh = v(f.zh);
      area = (t + bo) / 2 * zh;
      formula = '(' + NM.fmt(t, 2) + ' + ' + NM.fmt(bo, 2) + ') \u00f7 2 \u00d7 ' + NM.fmt(zh, 2) + ' = ' + NM.fmt(area, 2) + ' sq ft';
    } else if (state.shape === 'lshape') {
      var a1 = v(f.la) * v(f.lwa);
      var a2 = v(f.lb) * v(f.lwb);
      area = a1 + a2;
      formula = NM.fmt(a1, 2) + ' + ' + NM.fmt(a2, 2) + ' = ' + NM.fmt(area, 2) + ' sq ft';
    } else {
      var l = v(f.rl), w = v(f.rw);
      area = l * w;
      perim = 2 * (l + w);
      formula = NM.fmt(l, 2) + ' ft \u00d7 ' + NM.fmt(w, 2) + ' ft = ' + NM.fmt(area, 2) + ' sq ft';
    }
    return { area: area, perim: perim, formula: formula };
  }

  function syncShape() {
    var groups = form.querySelectorAll('.shape-fields');
    for (var i = 0; i < groups.length; i++) {
      groups[i].hidden = groups[i].getAttribute('data-shape') !== state.shape;
    }
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].setAttribute('aria-pressed', tabs[t].getAttribute('data-shape') === state.shape ? 'true' : 'false');
    }
  }

  function syncUnit() {
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = state.unit;
    }
  }

  function renderTotals() {
    var sum = 0;
    var list = document.getElementById('ar-list');
    list.innerHTML = '';
    state.totals.forEach(function (item) {
      sum += item.area;
      var li = document.createElement('li');
      li.textContent = item.label + ' \u2014 ' + NM.fmt(item.area, 2) + ' sq ft';
      list.appendChild(li);
    });
    document.getElementById('r-running').textContent =
      NM.fmt(sum, 2) + ' sq ft \u00b7 ' + NM.fmt(state.totals.length, 0) + (state.totals.length === 1 ? ' shape' : ' shapes');
    return sum;
  }

  function calculate() {
    var res = areaSqft();
    var area = res.area;
    var sqm = area * 0.09290304;
    var sqyd = area / 9;
    var sqin = area * 144;
    var acre = area / 43560;
    var hect = sqm / 10000;

    document.getElementById('r-primary').textContent = NM.fmt(area, 2);
    document.getElementById('r-primary-unit').textContent = 'sq ft';
    document.getElementById('r-sub').textContent =
      NM.fmt(area, 2) + ' sq ft \u00b7 ' + NM.fmt(sqm, 2) + ' m\u00b2 \u00b7 ' + NM.fmt(sqyd, 2) + ' sq yd \u00b7 ' + NM.fmt(acre, 6) +
      ' acres' + (res.perim === null ? '' : ' \u00b7 perimeter ' + NM.fmt(res.perim, 2) + ' ft');
    document.getElementById('r-sqft').textContent = NM.fmt(area, 2) + ' sq ft';
    document.getElementById('r-sqm').textContent = NM.fmt(sqm, 3) + ' m\u00b2';
    document.getElementById('r-sqyd').textContent = NM.fmt(sqyd, 2) + ' sq yd';
    document.getElementById('r-sqin').textContent = NM.fmt(sqin, 0) + ' sq in';
    document.getElementById('r-acre').textContent = NM.fmt(acre, 6) + ' acre';
    document.getElementById('r-hect').textContent = NM.fmt(hect, 6) + ' ha';
    document.getElementById('r-perim').textContent = res.perim === null
      ? '\u2014 (depends on slant sides)'
      : NM.fmt(res.perim, 2) + ' ft \u00b7 ' + NM.fmt(res.perim * 0.3048, 2) + ' m';
    document.getElementById('r-note').textContent =
      'Shape: ' + SHAPE_NAME[state.shape] + ' \u00b7 lengths entered in ' + state.unit + '. Add several shapes with Add to total and clear with Clear total.';

    document.getElementById('f-line-1').textContent = SHAPE_NAME[state.shape] + ': ' + res.formula +
      (res.perim === null ? '' : ' \u00b7 perimeter ' + NM.fmt(res.perim, 2) + ' ft');
    document.getElementById('f-line-2').textContent =
      'Conversions: ' + NM.fmt(area, 2) + ' sq ft \u00d7 0.092903 = ' + NM.fmt(sqm, 2) + ' m\u00b2 \u00b7 \u00f7 9 = ' + NM.fmt(sqyd, 2) +
      ' sq yd \u00b7 \u00f7 43,560 = ' + NM.fmt(acre, 6) + ' acre';
    renderTotals();
  }

  syncShape();
  syncUnit();
  calculate();

  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener('click', function () {
      state.shape = this.getAttribute('data-shape');
      syncShape();
      calculate();
    });
  }
  f.unit.addEventListener('change', function () {
    state.unit = FT[f.unit.value] ? f.unit.value : 'ft';
    syncUnit();
    calculate();
  });

  document.getElementById('ar-add').addEventListener('click', function () {
    var res = areaSqft();
    state.totals.push({ label: SHAPE_NAME[state.shape] + ' (' + NM.fmt(res.area, 2) + ' sq ft)', area: res.area });
    renderTotals();
    var status = document.getElementById('r-running');
    status.textContent = status.textContent + ' \u2014 added';
  });
  document.getElementById('ar-clear').addEventListener('click', function () {
    state.totals = [];
    renderTotals();
  });

  form.addEventListener('input', function () { calculate(); });

  document.getElementById('copy-link').addEventListener('click', function () {
    calculate();
    var p = new URLSearchParams();
    p.set('shape', state.shape);
    p.set('unit', state.unit);
    ['rl', 'rw', 'cd', 'tb', 'th', 'zt', 'zb', 'zh', 'la', 'lwa', 'lb', 'lwb'].forEach(function (k) {
      p.set(k, NM.inputValue(NM.num(f[k].value), 3));
    });
    NM.copyLink(p);
  });
})();
