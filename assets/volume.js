/* NumMeter — Volume Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('volume-form');
  var SHAPE_NAME = { rect: 'Box', cylinder: 'Cylinder', sphere: 'Sphere', cone: 'Cone', trap: 'Trapezoid prism' };
  var FORMULA = {
    rect: 'L \u00d7 W \u00d7 H',
    cylinder: '\u03c0 \u00f7 4 \u00d7 D\u00b2 \u00d7 H',
    sphere: '\u03c0 \u00f7 6 \u00d7 D\u00b3',
    cone: '\u03c0 \u00f7 12 \u00d7 D\u00b2 \u00d7 H',
    trap: '(top + bottom) \u00f7 2 \u00d7 depth \u00d7 length'
  };
  var FT = { ft: 1, in: 1 / 12, yd: 3, m: 3.280839895013123, cm: 0.03280839895013123 };
  var tabs = document.querySelectorAll('#vol-shapes .tab[data-shape]');
  var f = {
    unit: document.getElementById('vo-unit'),
    l: document.getElementById('vo-l'),
    w: document.getElementById('vo-w'),
    h: document.getElementById('vo-h'),
    d: document.getElementById('vo-d'),
    ch: document.getElementById('vo-ch'),
    sd: document.getElementById('vo-sd'),
    tl: document.getElementById('vo-tl'),
    tt: document.getElementById('vo-tt'),
    tb: document.getElementById('vo-tb'),
    td: document.getElementById('vo-td')
  };
  var unitEls = form.querySelectorAll('[data-u="unit"]');
  var state = { shape: 'rect', unit: 'ft' };

  function volCuft() {
    var k = FT[state.unit] || 1;
    var v = function (el) { return NM.num(el.value) * k; };
    var vol = 0;
    var desc = '';
    if (state.shape === 'cylinder') {
      var d = v(f.d), h = v(f.ch);
      vol = Math.PI / 4 * d * d * h;
      desc = '\u03c0 \u00f7 4 \u00d7 ' + NM.fmt(d, 2) + '\u00b2 \u00d7 ' + NM.fmt(h, 2) + ' = ' + NM.fmt(vol, 3) + ' ft\u00b3';
    } else if (state.shape === 'sphere') {
      var sd = v(f.sd);
      vol = Math.PI / 6 * sd * sd * sd;
      desc = '\u03c0 \u00f7 6 \u00d7 ' + NM.fmt(sd, 2) + '\u00b3 = ' + NM.fmt(vol, 3) + ' ft\u00b3';
    } else if (state.shape === 'cone') {
      var cd = v(f.d), ch = v(f.ch);
      vol = Math.PI / 12 * cd * cd * ch;
      desc = '\u03c0 \u00f7 12 \u00d7 ' + NM.fmt(cd, 2) + '\u00b2 \u00d7 ' + NM.fmt(ch, 2) + ' = ' + NM.fmt(vol, 3) + ' ft\u00b3';
    } else if (state.shape === 'trap') {
      var tl = v(f.tl), tt = v(f.tt), tb = v(f.tb), td = v(f.td);
      vol = (tt + tb) / 2 * td * tl;
      desc = '(' + NM.fmt(tt, 2) + ' + ' + NM.fmt(tb, 2) + ') \u00f7 2 \u00d7 ' + NM.fmt(td, 2) + ' \u00d7 ' + NM.fmt(tl, 2) + ' = ' + NM.fmt(vol, 3) + ' ft\u00b3';
    } else {
      var l = v(f.l), w = v(f.w), h = v(f.h);
      vol = l * w * h;
      desc = NM.fmt(l, 2) + ' \u00d7 ' + NM.fmt(w, 2) + ' \u00d7 ' + NM.fmt(h, 2) + ' = ' + NM.fmt(vol, 3) + ' ft\u00b3';
    }
    return { vol: vol, desc: desc };
  }

  function syncShape() {
    var groups = form.querySelectorAll('.shape-fields');
    for (var i = 0; i < groups.length; i++) {
      var list = (groups[i].getAttribute('data-shape') || '').split(' ');
      groups[i].hidden = list.indexOf(state.shape) === -1;
    }
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].setAttribute('aria-pressed', tabs[t].getAttribute('data-shape') === state.shape ? 'true' : 'false');
    }
  }

  function syncUnit() {
    for (var i = 0; i < unitEls.length; i++) { unitEls[i].textContent = state.unit; }
  }

  function calculate() {
    var res = volCuft();
    var cuft = res.vol;
    var cum = cuft * 0.028316846592;
    var cuyd = cuft / 27;
    var cuin = cuft * 1728;
    var gal = cuft * 7.4805194805;
    var liters = cuft * 28.316846592;
    var u = state.unit;

    document.getElementById('r-primary').textContent = NM.fmt(cuft, 2);
    document.getElementById('r-primary-unit').textContent = 'cubic feet';
    document.getElementById('r-sub').textContent =
      NM.fmt(cuft, 2) + ' ft\u00b3 \u00b7 ' + NM.fmt(cum, 4) + ' m\u00b3 \u00b7 ' + NM.fmt(cuyd, 4) + ' yd\u00b3 \u00b7 ' +
      NM.fmt(gal, 2) + ' US gallons \u00b7 ' + NM.fmt(liters, 2) + ' liters';
    document.getElementById('r-cuft').textContent = NM.fmt(cuft, 2) + ' ft\u00b3';
    document.getElementById('r-cum').textContent = NM.fmt(cum, 4) + ' m\u00b3';
    document.getElementById('r-cuyd').textContent = NM.fmt(cuyd, 4) + ' yd\u00b3';
    document.getElementById('r-cuin').textContent = NM.fmt(cuin, 0) + ' in\u00b3';
    document.getElementById('r-gal').textContent = NM.fmt(gal, 2) + ' gal';
    document.getElementById('r-liters').textContent = NM.fmt(liters, 2) + ' L';
    document.getElementById('r-shape').textContent = SHAPE_NAME[state.shape] + ' \u00b7 ' + u + ' units';
    document.getElementById('r-formula').textContent = FORMULA[state.shape];
    document.getElementById('r-note').textContent =
      'Lengths entered in ' + u + ' and converted to feet: 1 in = 0.083333 ft, 1 yd = 3 ft, 1 m = 3.28084 ft, 1 cm = 0.0328084 ft.';

    document.getElementById('f-line-1').textContent = SHAPE_NAME[state.shape] + ': ' + res.desc;
    document.getElementById('f-line-2').textContent =
      'Volume: ' + NM.fmt(cuft, 2) + ' ft\u00b3 \u00d7 0.0283168 = ' + NM.fmt(cum, 4) + ' m\u00b3 \u00b7 \u00f7 27 = ' + NM.fmt(cuyd, 4) +
      ' yd\u00b3 \u00b7 \u00d7 7.48052 = ' + NM.fmt(gal, 2) + ' gal \u00b7 \u00d7 28.3168 = ' + NM.fmt(liters, 2) + ' L';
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
  form.addEventListener('input', function () { calculate(); });

  document.getElementById('copy-link').addEventListener('click', function () {
    calculate();
    var p = new URLSearchParams();
    p.set('shape', state.shape);
    p.set('unit', state.unit);
    ['l', 'w', 'h', 'd', 'ch', 'sd', 'tl', 'tt', 'tb', 'td'].forEach(function (k) {
      p.set(k, NM.inputValue(NM.num(f[k].value), 3));
    });
    NM.copyLink(p);
  });
})();
