/* NumMeter — Password Generator (client-side only, crypto.getRandomValues). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('pw-form');
  var SYMBOLS = '!@#$%^&*-_=+?.,:;/~[]{}()<>|' + String.fromCharCode(34, 39);
  var SETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    num: '0123456789',
    sym: SYMBOLS
  };
  var SIMILAR = '0Oo1lI';
  var f = {
    len: document.getElementById('pw-len'),
    upper: document.getElementById('pw-upper'),
    lower: document.getElementById('pw-lower'),
    num: document.getElementById('pw-num'),
    sym: document.getElementById('pw-sym'),
    similar: document.getElementById('pw-similar')
  };
  var status = document.getElementById('pw-status');
  var current = '';

  function randInt(max) {
    var arr = new Uint32Array(1);
    var limit = Math.floor(4294967296 / max) * max;
    var v;
    do {
      crypto.getRandomValues(arr);
      v = arr[0];
    } while (v >= limit);
    return v % max;
  }

  function filterSimilar(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      if (SIMILAR.indexOf(s[i]) === -1) { out += s[i]; }
    }
    return out;
  }

  function buildPools() {
    var exclude = f.similar.checked;
    var pools = [];
    var names = [];
    if (f.upper.checked) { pools.push(exclude ? filterSimilar(SETS.upper) : SETS.upper); names.push('upper'); }
    if (f.lower.checked) { pools.push(exclude ? filterSimilar(SETS.lower) : SETS.lower); names.push('lower'); }
    if (f.num.checked) { pools.push(exclude ? filterSimilar(SETS.num) : SETS.num); names.push('number'); }
    if (f.sym.checked) { pools.push(SETS.sym); names.push('symbol'); }
    return { pools: pools, names: names };
  }

  function strengthLabel(bits) {
    if (bits < 28) { return 'Very weak'; }
    if (bits < 36) { return 'Weak'; }
    if (bits < 60) { return 'Fair'; }
    if (bits < 80) { return 'Strong'; }
    if (bits < 128) { return 'Very strong'; }
    return 'Excellent';
  }

  function crackTime(bits) {
    if (!(bits > 0)) { return '\u2014'; }
    var log10Sec = bits / Math.log2(10) - Math.log10(2) - 10;
    if (log10Sec < 0) { return 'less than a second'; }
    if (log10Sec < Math.log10(60)) { return NM.fmt(Math.pow(10, log10Sec), 1) + ' seconds'; }
    if (log10Sec < Math.log10(3600)) { return NM.fmt(Math.pow(10, log10Sec) / 60, 1) + ' minutes'; }
    if (log10Sec < Math.log10(86400)) { return NM.fmt(Math.pow(10, log10Sec) / 3600, 1) + ' hours'; }
    if (log10Sec < Math.log10(3.15576e7)) { return NM.fmt(Math.pow(10, log10Sec) / 86400, 1) + ' days'; }
    var years = Math.pow(10, log10Sec) / 3.15576e7;
    if (years < 1000) { return NM.fmt(years, 0) + ' years'; }
    if (years < 1e6) { return 'thousands of years'; }
    if (years < 1e9) { return 'millions of years'; }
    if (years < 1e12) { return 'billions of years'; }
    if (years < 1e15) { return 'trillions of years'; }
    return 'more than a quadrillion years';
  }

  function generate() {
    var len = Math.max(4, Math.min(128, Math.floor(NM.num(f.len.value) || 16)));
    var built = buildPools();
    var pools = built.pools;
    var names = built.names;
    if (pools.length === 0) {
      current = '';
      document.getElementById('r-primary').textContent = '\u2014';
      document.getElementById('r-primary-unit').textContent = '';
      document.getElementById('r-sub').textContent = 'Select at least one character set to generate a password.';
      document.getElementById('r-entropy').textContent = '\u2014';
      document.getElementById('r-strength').textContent = '\u2014';
      document.getElementById('r-pool').textContent = '0 characters';
      document.getElementById('r-length').textContent = '0';
      document.getElementById('r-sets').textContent = 'None';
      document.getElementById('r-crack').textContent = '\u2014';
      document.getElementById('r-has').textContent = '\u2014';
      document.getElementById('r-per-char').textContent = '\u2014';
      return;
    }
    var all = pools.join('');
    var chars = [];
    pools.forEach(function (p) {
      chars.push(p.charAt(randInt(p.length)));
    });
    while (chars.length < len) {
      chars.push(all.charAt(randInt(all.length)));
    }
    chars = chars.slice(0, len);
    for (var i = chars.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var tmp = chars[i];
      chars[i] = chars[j];
      chars[j] = tmp;
    }
    current = chars.join('');
    var bits = len * Math.log2(all.length);
    var present = [];
    if (f.upper.checked && /[A-Z]/.test(current)) { present.push('upper'); }
    if (f.lower.checked && /[a-z]/.test(current)) { present.push('lower'); }
    if (f.num.checked && /[0-9]/.test(current)) { present.push('number'); }
    if (f.sym.checked && /[^A-Za-z0-9]/.test(current)) { present.push('symbol'); }

    document.getElementById('r-primary').textContent = current;
    document.getElementById('r-primary-unit').textContent = '';
    document.getElementById('r-sub').textContent =
      len + ' characters \u00b7 ' + NM.fmt(bits, 1) + ' bits of entropy \u00b7 ' + strengthLabel(bits);
    document.getElementById('r-entropy').textContent = NM.fmt(bits, 1) + ' bits';
    document.getElementById('r-strength').textContent = strengthLabel(bits);
    document.getElementById('r-pool').textContent = all.length + ' characters';
    document.getElementById('r-length').textContent = String(len);
    document.getElementById('r-sets').textContent = names.map(function (n) {
      return n === 'upper' ? 'Upper' : n === 'lower' ? 'lower' : n === 'number' ? 'numbers' : 'symbols';
    }).join(', ');
    document.getElementById('r-crack').textContent = crackTime(bits);
    document.getElementById('r-has').textContent = present.length === 4 ? 'Upper, lower, number, symbol' : names.join(', ');
    document.getElementById('r-per-char').textContent = NM.fmt(Math.log2(all.length), 2) + ' bits';
    document.getElementById('r-note').textContent =
      'Generated locally with crypto.getRandomValues \u2014 never sent, logged or stored. Strength: ' + strengthLabel(bits) +
      ' \u00b7 offline crack time estimate at 10\u00b9\u2070 guesses/second: ' + crackTime(bits) + '.';

    document.getElementById('f-line-1').textContent =
      'Pool: ' + (f.upper.checked ? (f.similar.checked ? '24' : '26') + ' upper + ' : '') +
      (f.lower.checked ? (f.similar.checked ? '24' : '26') + ' lower + ' : '') +
      (f.num.checked ? (f.similar.checked ? '8' : '10') + ' numbers + ' : '') +
      (f.sym.checked ? '30 symbols + ' : '') + '0 = ' + all.length + ' characters';
    document.getElementById('f-line-2').textContent =
      'Entropy: ' + len + ' \u00d7 log\u2082(' + all.length + ') = ' + len + ' \u00d7 ' + NM.fmt(Math.log2(all.length), 2) + ' = ' + NM.fmt(bits, 1) + ' bits (' + strengthLabel(bits) + ')';
    document.getElementById('f-line-3').textContent =
      'Crack time estimate: ' + all.length + '^' + len + ' \u00f7 2 \u00f7 10\u00b9\u2070 guesses/second \u2248 ' + crackTime(bits);

    return current;
  }

  function storeSettings() {
    NM.store('password', {
      len: Math.max(4, Math.min(128, Math.floor(NM.num(f.len.value) || 16))),
      upper: f.upper.checked,
      lower: f.lower.checked,
      num: f.num.checked,
      sym: f.sym.checked,
      similar: f.similar.checked
    });
  }

  var saved = NM.load('password');
  if (saved && typeof saved === 'object') {
    if (typeof saved.len === 'number' && saved.len >= 4 && saved.len <= 128) { f.len.value = String(saved.len); }
    if (typeof saved.upper === 'boolean') { f.upper.checked = saved.upper; }
    if (typeof saved.lower === 'boolean') { f.lower.checked = saved.lower; }
    if (typeof saved.num === 'boolean') { f.num.checked = saved.num; }
    if (typeof saved.sym === 'boolean') { f.sym.checked = saved.sym; }
    if (typeof saved.similar === 'boolean') { f.similar.checked = saved.similar; }
  }

  document.getElementById('pw-gen').addEventListener('click', function () {
    generate();
    storeSettings();
    status.textContent = 'New password generated.';
  });

  form.addEventListener('input', function (e) {
    if (e.target === f.len) {
      generate();
      storeSettings();
      status.textContent = '';
    }
  });
  form.addEventListener('change', function (e) {
    if (e.target !== f.len) {
      generate();
      storeSettings();
      status.textContent = '';
    }
  });

  document.getElementById('pw-copy').addEventListener('click', function () {
    if (!current) {
      status.textContent = 'Select at least one character set first.';
      return;
    }
    function ok() { status.textContent = 'Password copied to clipboard.'; }
    function fail() { status.textContent = 'Copy failed \u2014 select the password text and copy it manually.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(current).then(ok, fail);
    } else {
      fail();
    }
  });

  generate();
})();
