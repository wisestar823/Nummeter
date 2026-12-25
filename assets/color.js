/* NumMeter — Color Converter & Contrast Checker (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('color-form');
  var f = {
    hex: document.getElementById('cc-hex'),
    r: document.getElementById('cc-r'),
    g: document.getElementById('cc-g'),
    b: document.getElementById('cc-b'),
    h: document.getElementById('cc-h'),
    s: document.getElementById('cc-s'),
    l: document.getElementById('cc-l'),
    c: document.getElementById('cc-c'),
    m: document.getElementById('cc-m'),
    y: document.getElementById('cc-y'),
    k: document.getElementById('cc-k'),
    bg: document.getElementById('cc-bg')
  };
  var swatch = document.getElementById('cc-swatch');
  var state = { rgb: [13, 116, 102], bg: [255, 255, 255] };

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function hexToRgb(hex) {
    var h = String(hex == null ? '' : hex).trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(h)) { h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; }
    if (!/^[0-9a-fA-F]{6}$/.test(h)) { return null; }
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function rgbToHex(rgb) {
    return '#' + rgb.map(function (v) {
      var s = clamp(Math.round(v), 0, 255).toString(16);
      return (s.length < 2 ? '0' + s : s).toUpperCase();
    }).join('');
  }

  function rgbToHsl(rgb) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    var h = 0, s = 0, l = (max + min) / 2;
    if (d !== 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) { h = 60 * (((g - b) / d) % 6); }
      else if (max === g) { h = 60 * ((b - r) / d + 2); }
      else { h = 60 * ((r - g) / d + 4); }
      if (h < 0) { h += 360; }
    }
    return [h, s * 100, l * 100];
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function rgbToCmyk(rgb) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
    var k = 1 - Math.max(r, g, b);
    if (k >= 1 - 1e-9) { return [0, 0, 0, 100]; }
    return [(1 - r - k) / (1 - k) * 100, (1 - g - k) / (1 - k) * 100, (1 - b - k) / (1 - k) * 100, k * 100];
  }

  function cmykToRgb(c, m, y, k) {
    c = clamp(c, 0, 100) / 100;
    m = clamp(m, 0, 100) / 100;
    y = clamp(y, 0, 100) / 100;
    k = clamp(k, 0, 100) / 100;
    return [
      Math.round(255 * (1 - c) * (1 - k)),
      Math.round(255 * (1 - m) * (1 - k)),
      Math.round(255 * (1 - y) * (1 - k))
    ];
  }

  function luminance(rgb) {
    var a = rgb.map(function (v) {
      v = v / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  function contrast(fg, bg) {
    var l1 = luminance(fg), l2 = luminance(bg);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function drawSwatch() {
    if (!swatch || !swatch.getContext) { return; }
    var ctx = swatch.getContext('2d');
    var w = swatch.width, h = swatch.height;
    var fg = rgbToHex(state.rgb);
    var bg = rgbToHex(state.bg);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w / 2, h);
    ctx.fillStyle = bg;
    ctx.fillRect(w / 2, 0, w / 2, h);
    ctx.textBaseline = 'middle';
    ctx.fillStyle = bg;
    ctx.font = 'bold 44px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText('Aa', w * 0.25 - 34, h / 2);
    ctx.fillStyle = fg;
    ctx.fillText('Aa', w * 0.75 - 34, h / 2);
    ctx.font = '14px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillStyle = bg;
    ctx.fillText('Text on color', 12, h - 14);
    ctx.fillStyle = fg;
    ctx.fillText('Color on background', w / 2 + 12, h - 14);
  }

  function render(source) {
    var rgb = state.rgb;
    var hsl = rgbToHsl(rgb);
    var cmyk = rgbToCmyk(rgb);
    var hex = rgbToHex(rgb);
    var cr = contrast(rgb, state.bg);
    var aa = cr >= 4.5, aaa = cr >= 7, aaLarge = cr >= 3, aaaLarge = cr >= 4.5;

    if (source !== 'hex') { f.hex.value = hex; }
    if (source !== 'rgb') {
      f.r.value = String(rgb[0]);
      f.g.value = String(rgb[1]);
      f.b.value = String(rgb[2]);
    }
    if (source !== 'hsl') {
      f.h.value = NM.inputValue(hsl[0], 1);
      f.s.value = NM.inputValue(hsl[1], 1);
      f.l.value = NM.inputValue(hsl[2], 1);
    }
    if (source !== 'cmyk') {
      f.c.value = NM.inputValue(cmyk[0], 1);
      f.m.value = NM.inputValue(cmyk[1], 1);
      f.y.value = NM.inputValue(cmyk[2], 1);
      f.k.value = NM.inputValue(cmyk[3], 1);
    }

    document.getElementById('r-primary').textContent = hex;
    document.getElementById('r-primary-unit').textContent = 'hex';
    document.getElementById('r-sub').textContent =
      hex + ' \u00b7 rgb(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ') \u00b7 hsl(' + NM.fmt(hsl[0], 1) + ', ' + NM.fmt(hsl[1], 1) + '%, ' +
      NM.fmt(hsl[2], 1) + '%) \u00b7 cmyk(' + NM.fmt(cmyk[0], 1) + '%, ' + NM.fmt(cmyk[1], 1) + '%, ' + NM.fmt(cmyk[2], 1) + '%, ' +
      NM.fmt(cmyk[3], 1) + '%) \u00b7 contrast ' + NM.fmt(cr, 2) + ':1 on ' + rgbToHex(state.bg);
    document.getElementById('r-hex').textContent = hex;
    document.getElementById('r-rgb').textContent = 'rgb(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')';
    document.getElementById('r-hsl').textContent = 'hsl(' + NM.fmt(hsl[0], 1) + ', ' + NM.fmt(hsl[1], 1) + '%, ' + NM.fmt(hsl[2], 1) + '%)';
    document.getElementById('r-cmyk').textContent = 'cmyk(' + NM.fmt(cmyk[0], 1) + '%, ' + NM.fmt(cmyk[1], 1) + '%, ' + NM.fmt(cmyk[2], 1) + '%, ' + NM.fmt(cmyk[3], 1) + '%)';
    document.getElementById('r-contrast').textContent = cr.toFixed(2) + ':1';
    document.getElementById('r-aa').textContent = aa ? 'Pass' : 'Fail';
    document.getElementById('r-aaa').textContent = aaa ? 'Pass' : 'Fail';
    document.getElementById('r-large').textContent = (aaLarge ? 'Pass' : 'Fail') + ' / ' + (aaaLarge ? 'Pass' : 'Fail');
    document.getElementById('r-note').textContent =
      'Background ' + rgbToHex(state.bg) + ' \u00b7 WCAG AA normal text needs 4.5:1, AAA normal 7:1, AA large 3:1, AAA large 4.5:1.';

    document.getElementById('f-line-1').textContent =
      'RGB \u2192 HSL: max ' + NM.fmt(Math.max(rgb[0], rgb[1], rgb[2]) / 255, 3) + ', min ' + NM.fmt(Math.min(rgb[0], rgb[1], rgb[2]) / 255, 3) +
      ' \u2192 H ' + NM.fmt(hsl[0], 1) + '\u00b0, S ' + NM.fmt(hsl[1], 1) + '%, L ' + NM.fmt(hsl[2], 1) + '%';
    document.getElementById('f-line-2').textContent =
      'RGB \u2192 CMYK: K = 1 \u2212 ' + NM.fmt(Math.max(rgb[0], rgb[1], rgb[2]) / 255, 3) + ' = ' + NM.fmt(cmyk[3], 1) + '% \u2192 C ' +
      NM.fmt(cmyk[0], 1) + '%, M ' + NM.fmt(cmyk[1], 1) + '%, Y ' + NM.fmt(cmyk[2], 1) + '%';
    document.getElementById('f-line-3').textContent =
      'Contrast: (L1 + 0.05) \u00f7 (L2 + 0.05) = ' + NM.fmt(cr, 2) + ':1 \u2192 AA ' + (aa ? 'pass' : 'fail') + ' \u00b7 AAA ' + (aaa ? 'pass' : 'fail');

    drawSwatch();
  }

  function parseRgbInputs() {
    var r = clamp(Math.round(NM.num(f.r.value)), 0, 255);
    var g = clamp(Math.round(NM.num(f.g.value)), 0, 255);
    var b = clamp(Math.round(NM.num(f.b.value)), 0, 255);
    state.rgb = [r, g, b];
  }

  f.hex.addEventListener('input', function () {
    var rgb = hexToRgb(f.hex.value);
    if (rgb) {
      state.rgb = rgb;
      render('hex');
      NM.store('color', { rgb: state.rgb, bg: state.bg });
    }
  });
  [f.r, f.g, f.b].forEach(function (el) {
    el.addEventListener('input', function () {
      parseRgbInputs();
      render('rgb');
      NM.store('color', { rgb: state.rgb, bg: state.bg });
    });
  });
  [f.h, f.s, f.l].forEach(function (el) {
    el.addEventListener('input', function () {
      state.rgb = hslToRgb(NM.num(f.h.value), NM.num(f.s.value), NM.num(f.l.value));
      render('hsl');
      NM.store('color', { rgb: state.rgb, bg: state.bg });
    });
  });
  [f.c, f.m, f.y, f.k].forEach(function (el) {
    el.addEventListener('input', function () {
      state.rgb = cmykToRgb(NM.num(f.c.value), NM.num(f.m.value), NM.num(f.y.value), NM.num(f.k.value));
      render('cmyk');
      NM.store('color', { rgb: state.rgb, bg: state.bg });
    });
  });
  f.bg.addEventListener('input', function () {
    var rgb = hexToRgb(f.bg.value);
    if (rgb) {
      state.bg = rgb;
      render('');
      NM.store('color', { rgb: state.rgb, bg: state.bg });
    }
  });

  var qp = NM.params();
  if (qp.has('hex')) {
    var qrgb = hexToRgb(qp.get('hex'));
    if (qrgb) { state.rgb = qrgb; }
  }
  if (qp.has('bg')) {
    var qbg = hexToRgb(qp.get('bg'));
    if (qbg) { state.bg = qbg; }
  }
  if (!qp.has('hex') && !qp.has('bg')) {
    var saved = NM.load('color');
    if (saved && typeof saved === 'object') {
      if (Array.isArray(saved.rgb) && saved.rgb.length === 3) { state.rgb = saved.rgb.map(function (v) { return clamp(Math.round(NM.num(v)), 0, 255); }); }
      if (Array.isArray(saved.bg) && saved.bg.length === 3) { state.bg = saved.bg.map(function (v) { return clamp(Math.round(NM.num(v)), 0, 255); }); }
    }
  }
  f.bg.value = rgbToHex(state.bg);

  document.getElementById('copy-link').addEventListener('click', function () {
    render('');
    var p = new URLSearchParams();
    p.set('hex', rgbToHex(state.rgb));
    p.set('bg', rgbToHex(state.bg));
    NM.copyLink(p);
  });

  render('');
})();
