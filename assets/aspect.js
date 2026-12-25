/* NumMeter — Aspect Ratio Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('aspect-form');
  var f = {
    w: document.getElementById('as-w'),
    h: document.getElementById('as-h'),
    nw: document.getElementById('as-nw'),
    nh: document.getElementById('as-nh')
  };
  var tabs = form.querySelectorAll('.tab[data-preset]');
  var DEFAULTS = { w: 1920, h: 1080, nw: 1280, nh: 1440 };
  var state = { w: 1920, h: 1080, nw: 1280, nh: 1440 };

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a;
  }

  function syncTabs() {
    for (var i = 0; i < tabs.length; i++) {
      var parts = tabs[i].getAttribute('data-preset').split('x');
      var match = NM.num(parts[0]) === state.w && NM.num(parts[1]) === state.h;
      tabs[i].setAttribute('aria-pressed', match ? 'true' : 'false');
    }
  }

  function syncDisplay() {
    f.w.value = NM.inputValue(state.w, 0);
    f.h.value = NM.inputValue(state.h, 0);
    f.nw.value = NM.inputValue(state.nw, 0);
    f.nh.value = NM.inputValue(state.nh, 0);
    syncTabs();
  }

  function readInputs() {
    state.w = Math.max(0, NM.round(NM.num(f.w.value), 0));
    state.h = Math.max(0, NM.round(NM.num(f.h.value), 0));
    state.nw = Math.max(0, NM.round(NM.num(f.nw.value), 0));
    state.nh = Math.max(0, NM.round(NM.num(f.nh.value), 0));
  }

  function calculate() {
    var w = state.w, h = state.h;
    var g = w > 0 && h > 0 ? gcd(w, h) : 0;
    var rw = g > 0 ? w / g : 0;
    var rh = g > 0 ? h / g : 0;
    var ratio = g > 0 ? rw + ':' + rh : '\u2014';
    var decimal = h > 0 ? w / h : 0;
    var mp = w * h / 1e6;
    var h2 = (w > 0 && state.nw > 0) ? Math.round(state.nw * h / w) : 0;
    var w2 = (h > 0 && state.nh > 0) ? Math.round(state.nh * w / h) : 0;
    var orient = w > h && h > 0 ? 'Landscape' : (h > w && w > 0 ? 'Portrait' : (w === h && w > 0 ? 'Square' : '\u2014'));

    document.getElementById('r-primary').textContent = ratio;
    document.getElementById('r-primary-unit').textContent = 'aspect ratio';
    document.getElementById('r-sub').textContent =
      ratio + ' (' + NM.fmt(decimal, 4) + ') \u00b7 GCD ' + NM.fmt(g, 0) + ' \u00b7 ' + NM.fmt(mp, 2) + ' MP \u00b7 ' +
      NM.fmt(state.nw, 0) + ' wide \u2192 ' + NM.fmt(h2, 0) + ' high \u00b7 ' + NM.fmt(state.nh, 0) + ' high \u2192 ' + NM.fmt(w2, 0) + ' wide';
    document.getElementById('r-ratio').textContent = ratio;
    document.getElementById('r-decimal').textContent = NM.fmt(decimal, 4);
    document.getElementById('r-gcd').textContent = NM.fmt(g, 0);
    document.getElementById('r-mp').textContent = NM.fmt(mp, 2) + ' MP';
    document.getElementById('r-resize-w').textContent = state.nw > 0 && h2 > 0 ? NM.fmt(state.nw, 0) + ' \u00d7 ' + NM.fmt(h2, 0) : '\u2014';
    document.getElementById('r-resize-h').textContent = state.nh > 0 && w2 > 0 ? NM.fmt(w2, 0) + ' \u00d7 ' + NM.fmt(state.nh, 0) : '\u2014';
    document.getElementById('r-orient').textContent = orient;
    document.getElementById('r-percent').textContent = h > 0 ? 'Width is ' + NM.fmt(decimal * 100, 1) + '% of height' : '\u2014';
    document.getElementById('r-note').textContent =
      w > 0 && h > 0
        ? 'Resized dimensions keep the aspect ratio of ' + NM.fmt(w, 0) + ' \u00d7 ' + NM.fmt(h, 0) + '; values are rounded to whole pixels.'
        : 'Enter a width and height greater than zero.';

    document.getElementById('f-line-1').textContent =
      g > 0
        ? 'Ratio: gcd(' + NM.fmt(w, 0) + ', ' + NM.fmt(h, 0) + ') = ' + NM.fmt(g, 0) + ' \u2192 ' + NM.fmt(w, 0) + ' \u00f7 ' + NM.fmt(g, 0) +
          ' : ' + NM.fmt(h, 0) + ' \u00f7 ' + NM.fmt(g, 0) + ' = ' + ratio
        : 'Ratio: enter width and height greater than zero.';
    document.getElementById('f-line-2').textContent =
      'Resize: ' + NM.fmt(state.nw, 0) + ' \u00d7 ' + NM.fmt(h, 0) + ' \u00f7 ' + NM.fmt(w, 0) + ' = ' + NM.fmt(h2, 0) +
      ' high \u00b7 ' + NM.fmt(state.nh, 0) + ' \u00d7 ' + NM.fmt(w, 0) + ' \u00f7 ' + NM.fmt(h, 0) + ' = ' + NM.fmt(w2, 0) + ' wide';
    document.getElementById('f-line-3').textContent =
      'Megapixels: ' + NM.fmt(w, 0) + ' \u00d7 ' + NM.fmt(h, 0) + ' \u00f7 1,000,000 = ' + NM.fmt(mp, 2) + ' MP \u00b7 decimal ratio ' + NM.fmt(decimal, 4) + ' \u00b7 ' + orient;
  }

  function buildParams() {
    var p = new URLSearchParams();
    p.set('w', NM.inputValue(state.w, 0));
    p.set('h', NM.inputValue(state.h, 0));
    p.set('nw', NM.inputValue(state.nw, 0));
    p.set('nh', NM.inputValue(state.nh, 0));
    return p;
  }

  var qp = NM.params();
  var keys = ['w', 'h', 'nw', 'nh'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    keys.forEach(function (k) {
      if (qp.has(k)) { state[k] = Math.max(0, NM.round(NM.num(qp.get(k)), 0)); }
    });
  } else {
    var saved = NM.load('aspect');
    if (saved && typeof saved === 'object') {
      keys.forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
    }
  }

  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener('click', function () {
      var parts = this.getAttribute('data-preset').split('x');
      state.w = NM.num(parts[0]);
      state.h = NM.num(parts[1]);
      syncDisplay();
      NM.store('aspect', state);
      calculate();
    });
  }

  function onInput() {
    readInputs();
    syncTabs();
    NM.store('aspect', state);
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
