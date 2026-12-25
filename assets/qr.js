/* NumMeter — QR Code Generator (ISO/IEC 18004 Model 2, byte mode, versions 1-10, ECC L/M/Q/H).
 * Self-contained encoder + UI. Everything runs in the browser; nothing is uploaded. */
(function () {
  'use strict';
  var NM = window.NumMeter;

  /* ------------------------------------------------------------ QR encoder core */

  /* ECC codewords per block and number of blocks, indexed by version 1..10. */
  var EC_CW = {
    L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
    M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
    H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28]
  };
  var NUM_BLOCKS = {
    L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4],
    M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
    Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
    H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8]
  };
  var ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
    7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
  };
  var ECL_FORMAT = { L: 1, M: 0, Q: 3, H: 2 };
  var ECL_PCT = { L: '7%', M: '15%', Q: '25%', H: '30%' };
  var MAX_VERSION = 10;

  function rawModules(v) {
    var result = (16 * v + 128) * v + 64;
    if (v >= 2) {
      var numAlign = Math.floor(v / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if (v >= 7) { result -= 36; }
    }
    return result;
  }

  function totalCodewords(v) {
    return Math.floor(rawModules(v) / 8);
  }

  function dataCodewords(v, ecl) {
    return totalCodewords(v) - EC_CW[ecl][v] * NUM_BLOCKS[ecl][v];
  }

  function gfMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xFF;
  }

  function rsDivisor(degree) {
    var result = [];
    for (var i = 0; i < degree; i++) { result.push(0); }
    result[degree - 1] = 1;
    var root = 1;
    for (var k = 0; k < degree; k++) {
      for (var j = 0; j < degree; j++) {
        result[j] = gfMul(result[j], root);
        if (j + 1 < degree) { result[j] ^= result[j + 1]; }
      }
      root = gfMul(root, 0x02);
    }
    return result;
  }

  function rsRemainder(data, divisor) {
    var result = [];
    for (var i = 0; i < divisor.length; i++) { result.push(0); }
    for (var k = 0; k < data.length; k++) {
      var factor = data[k] ^ result.shift();
      result.push(0);
      for (var j = 0; j < divisor.length; j++) {
        result[j] ^= gfMul(divisor[j], factor);
      }
    }
    return result;
  }

  function utf8Bytes(str) {
    if (window.TextEncoder) {
      return Array.prototype.slice.call(new TextEncoder().encode(str));
    }
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
      } else {
        out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
      }
    }
    return out;
  }

  function pickVersion(byteLen, ecl) {
    for (var v = 1; v <= MAX_VERSION; v++) {
      var countBits = v < 10 ? 8 : 16;
      var capBits = dataCodewords(v, ecl) * 8 - 4 - countBits;
      if (byteLen * 8 <= capBits) { return v; }
    }
    return 0;
  }

  function capacityFor(ecl, v) {
    var countBits = v < 10 ? 8 : 16;
    return Math.floor((dataCodewords(v, ecl) * 8 - 4 - countBits) / 8);
  }

  function buildCodewords(bytes, v, ecl) {
    var dataCw = dataCodewords(v, ecl);
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) { bits.push((val >>> i) & 1); }
    }
    pushBits(4, 4);
    pushBits(bytes.length, v < 10 ? 8 : 16);
    for (var i = 0; i < bytes.length; i++) { pushBits(bytes[i], 8); }
    var capBits = dataCw * 8;
    var term = Math.min(4, capBits - bits.length);
    for (var t = 0; t < term; t++) { bits.push(0); }
    while (bits.length % 8 !== 0) { bits.push(0); }
    var data = [];
    for (var p = 0; p < bits.length; p += 8) {
      var b = 0;
      for (var k = 0; k < 8; k++) { b = (b << 1) | bits[p + k]; }
      data.push(b);
    }
    var pad = [0xEC, 0x11];
    var pi = 0;
    while (data.length < dataCw) {
      data.push(pad[pi]);
      pi = 1 - pi;
    }
    /* split into blocks, compute ECC, interleave */
    var numBlocks = NUM_BLOCKS[ecl][v];
    var eccLen = EC_CW[ecl][v];
    var shortLen = Math.floor(dataCw / numBlocks);
    var numShort = numBlocks - (dataCw % numBlocks);
    var blocks = [];
    var pos = 0;
    for (var bi = 0; bi < numBlocks; bi++) {
      var len = shortLen + (bi < numShort ? 0 : 1);
      var block = data.slice(pos, pos + len);
      pos += len;
      blocks.push({ data: block, ecc: rsRemainder(block, rsDivisor(eccLen)) });
    }
    var out = [];
    for (var c = 0; c < shortLen + 1; c++) {
      for (var bj = 0; bj < blocks.length; bj++) {
        if (c < blocks[bj].data.length) { out.push(blocks[bj].data[c]); }
      }
    }
    for (var e = 0; e < eccLen; e++) {
      for (var bk = 0; bk < blocks.length; bk++) { out.push(blocks[bk].ecc[e]); }
    }
    return out;
  }

  function encode(text, ecl) {
    if (!EC_CW[ecl]) { ecl = 'M'; }
    var bytes = utf8Bytes(String(text == null ? '' : text));
    if (bytes.length === 0) { return null; }
    var v = pickVersion(bytes.length, ecl);
    if (!v) { return null; }
    var codewords = buildCodewords(bytes, v, ecl);
    var size = v * 4 + 17;
    var modules = [];
    var isFn = [];
    for (var y = 0; y < size; y++) {
      modules.push(new Array(size).fill(0));
      isFn.push(new Array(size).fill(false));
    }
    function setFn(x, y, dark) {
      if (x < 0 || y < 0 || x >= size || y >= size) { return; }
      modules[y][x] = dark ? 1 : 0;
      isFn[y][x] = true;
    }
    function getBit(val, i) { return ((val >>> i) & 1) !== 0; }

    function drawFormatBits(mask) {
      var data = (ECL_FORMAT[ecl] << 3) | mask;
      var rem = data;
      for (var i = 0; i < 10; i++) { rem = (rem << 1) ^ ((rem >>> 9) * 0x537); }
      var bits = ((data << 10) | rem) ^ 0x5412;
      for (i = 0; i <= 5; i++) { setFn(8, i, getBit(bits, i)); }
      setFn(8, 7, getBit(bits, 6));
      setFn(8, 8, getBit(bits, 7));
      setFn(7, 8, getBit(bits, 8));
      for (i = 9; i < 15; i++) { setFn(14 - i, 8, getBit(bits, i)); }
      for (i = 0; i < 8; i++) { setFn(size - 1 - i, 8, getBit(bits, i)); }
      for (i = 8; i < 15; i++) { setFn(8, size - 15 + i, getBit(bits, i)); }
      setFn(8, size - 8, true);
    }

    function drawVersion() {
      var rem = v;
      for (var i = 0; i < 12; i++) { rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25); }
      var bits = (v << 12) | rem;
      var bit = 0;
      for (i = 0; i < 6; i++) {
        for (var j = 0; j < 3; j++) {
          setFn(size - 11 + j, i, getBit(bits, bit));
          bit++;
        }
      }
      for (i = 0; i < 6; i++) {
        for (j = 0; j < 3; j++) {
          setFn(i, size - 11 + j, getBit(bits, bit));
          bit++;
        }
      }
    }

    /* timing patterns */
    for (var i = 0; i < size; i++) {
      setFn(6, i, i % 2 === 0);
      setFn(i, 6, i % 2 === 0);
    }
    /* finder patterns with separators */
    var finders = [[3, 3], [size - 4, 3], [3, size - 4]];
    for (var fi = 0; fi < finders.length; fi++) {
      var fx = finders[fi][0];
      var fy = finders[fi][1];
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFn(fx + dx, fy + dy, dist !== 2 && dist !== 4);
        }
      }
    }
    /* alignment patterns */
    var ac = ALIGN[v];
    for (var ai = 0; ai < ac.length; ai++) {
      for (var aj = 0; aj < ac.length; aj++) {
        if ((ai === 0 && aj === 0) || (ai === 0 && aj === ac.length - 1) || (ai === ac.length - 1 && aj === 0)) { continue; }
        var cx = ac[ai];
        var cy = ac[aj];
        for (dy = -2; dy <= 2; dy++) {
          for (dx = -2; dx <= 2; dx++) {
            setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        }
      }
    }
    drawFormatBits(0);
    if (v >= 7) { drawVersion(); }

    /* place data bits in two-module columns, right to left */
    var bitIndex = 0;
    var totalBits = codewords.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) { right = 5; }
      for (var vert = 0; vert < size; vert++) {
        for (var jj = 0; jj < 2; jj++) {
          var x = right - jj;
          var upward = ((right + 1) & 2) === 0;
          var yy = upward ? size - 1 - vert : vert;
          if (!isFn[yy][x] && bitIndex < totalBits) {
            modules[yy][x] = (codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1;
            bitIndex++;
          }
        }
      }
    }

    function maskBit(mask, x, y) {
      switch (mask) {
        case 0: return (x + y) % 2 === 0;
        case 1: return y % 2 === 0;
        case 2: return x % 3 === 0;
        case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
        case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
        case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
        default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
      }
    }
    function applyMask(mask) {
      for (var y2 = 0; y2 < size; y2++) {
        for (var x2 = 0; x2 < size; x2++) {
          if (!isFn[y2][x2] && maskBit(mask, x2, y2)) { modules[y2][x2] ^= 1; }
        }
      }
    }
    function penalty() {
      var result = 0;
      var y3;
      var x3;
      var run;
      var prev;
      /* rule 1: runs of 5+ in rows and columns */
      for (y3 = 0; y3 < size; y3++) {
        run = 1;
        prev = modules[y3][0];
        for (x3 = 1; x3 < size; x3++) {
          if (modules[y3][x3] === prev) {
            run++;
          } else {
            if (run >= 5) { result += 3 + (run - 5); }
            prev = modules[y3][x3];
            run = 1;
          }
        }
        if (run >= 5) { result += 3 + (run - 5); }
      }
      for (x3 = 0; x3 < size; x3++) {
        run = 1;
        prev = modules[0][x3];
        for (y3 = 1; y3 < size; y3++) {
          if (modules[y3][x3] === prev) {
            run++;
          } else {
            if (run >= 5) { result += 3 + (run - 5); }
            prev = modules[y3][x3];
            run = 1;
          }
        }
        if (run >= 5) { result += 3 + (run - 5); }
      }
      /* rule 2: 2x2 blocks of one colour */
      for (y3 = 0; y3 < size - 1; y3++) {
        for (x3 = 0; x3 < size - 1; x3++) {
          var c0 = modules[y3][x3];
          if (c0 === modules[y3][x3 + 1] && c0 === modules[y3 + 1][x3] && c0 === modules[y3 + 1][x3 + 1]) {
            result += 3;
          }
        }
      }
      /* rule 3: finder-like patterns 10111010000 / 00001011101 */
      var patA = '10111010000';
      var patB = '00001011101';
      for (y3 = 0; y3 < size; y3++) {
        var rows = '';
        for (x3 = 0; x3 < size; x3++) { rows += modules[y3][x3] ? '1' : '0'; }
        for (var p3 = 0; p3 + 11 <= rows.length; p3++) {
          var w3 = rows.substr(p3, 11);
          if (w3 === patA || w3 === patB) { result += 40; }
        }
      }
      for (x3 = 0; x3 < size; x3++) {
        var col = '';
        for (y3 = 0; y3 < size; y3++) { col += modules[y3][x3] ? '1' : '0'; }
        for (var q3 = 0; q3 + 11 <= col.length; q3++) {
          var v3 = col.substr(q3, 11);
          if (v3 === patA || v3 === patB) { result += 40; }
        }
      }
      /* rule 4: dark/light balance */
      var dark = 0;
      for (y3 = 0; y3 < size; y3++) {
        for (x3 = 0; x3 < size; x3++) { dark += modules[y3][x3]; }
      }
      var total = size * size;
      var k4 = Math.floor(Math.abs(dark * 100 / total - 50) / 5);
      result += k4 * 10;
      return result;
    }

    var bestMask = 0;
    var bestPenalty = Infinity;
    for (var m = 0; m < 8; m++) {
      applyMask(m);
      drawFormatBits(m);
      var p = penalty();
      if (p < bestPenalty) {
        bestPenalty = p;
        bestMask = m;
      }
      applyMask(m);
    }
    applyMask(bestMask);
    drawFormatBits(bestMask);

    return {
      version: v,
      size: size,
      ecl: ecl,
      mask: bestMask,
      bytes: bytes.length,
      modules: modules
    };
  }

  /* ------------------------------------------------------------ rendering helpers */

  function svgString(qr, fg, bg) {
    var border = 4;
    var n = qr.size;
    var total = n + border * 2;
    var d = '';
    for (var y = 0; y < n; y++) {
      var x = 0;
      while (x < n) {
        if (qr.modules[y][x]) {
          var start = x;
          while (x < n && qr.modules[y][x]) { x++; }
          d += 'M' + (start + border) + ' ' + (y + border) + 'h' + (x - start) + 'v1h-' + (x - start) + 'z';
        } else {
          x++;
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="' + total * 8 +
      '" height="' + total * 8 + '" shape-rendering="crispEdges" role="img" aria-label="QR code">' +
      '<rect width="' + total + '" height="' + total + '" fill="' + bg + '"/>' +
      '<path d="' + d + '" fill="' + fg + '"/></svg>';
  }

  function drawToCanvas(qr, px, fg, bg) {
    var border = 4;
    var n = qr.size;
    var total = n + border * 2;
    var mod = Math.max(1, Math.floor(px / total));
    var actual = mod * total;
    var canvas = document.createElement('canvas');
    canvas.width = actual;
    canvas.height = actual;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, actual, actual);
    ctx.fillStyle = fg;
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (qr.modules[y][x]) {
          ctx.fillRect((x + border) * mod, (y + border) * mod, mod, mod);
        }
      }
    }
    return { canvas: canvas, actual: actual, mod: mod };
  }

  function pngDataUrl(qr, px, fg, bg) {
    return drawToCanvas(qr, px, fg, bg).canvas.toDataURL('image/png');
  }

  window.NumMeterQR = {
    encode: encode,
    svgString: svgString,
    drawToCanvas: drawToCanvas,
    pngDataUrl: pngDataUrl,
    capacity: capacityFor,
    maxVersion: MAX_VERSION
  };

  /* ------------------------------------------------------------ page UI */

  var form = document.getElementById('qr-form');
  if (!form) { return; }
  var textEl = document.getElementById('qr-text');
  var eclEl = document.getElementById('qr-ecl');
  var sizeEl = document.getElementById('qr-size');
  var fgEl = document.getElementById('qr-fg');
  var bgEl = document.getElementById('qr-bg');
  var box = document.getElementById('qr-box');
  var statusEl = document.getElementById('qr-status');
  var svgBtn = document.getElementById('qr-svg');
  var pngBtn = document.getElementById('qr-png');
  var current = null;

  function setStatus(msg) {
    statusEl.textContent = msg || '';
  }

  function update(initial) {
    var text = textEl.value;
    if (!text) {
      box.innerHTML = '';
      current = null;
      document.getElementById('r-primary').textContent = '\u2014';
      document.getElementById('r-primary-unit').textContent = 'enter a link or text';
      document.getElementById('r-sub').textContent = 'Type a link or some text above to generate a QR code.';
      setStatus('');
      return;
    }
    var ecl = eclEl.value;
    var qr = encode(text, ecl);
    if (!qr) {
      box.innerHTML = '';
      current = null;
      var maxM = capacityFor(ecl, MAX_VERSION);
      document.getElementById('r-primary').textContent = '\u2014';
      document.getElementById('r-primary-unit').textContent = 'too long';
      document.getElementById('r-sub').textContent = 'That text is too long for a QR code at level ' + ecl + ' — the limit is ' + maxM +
        ' characters. Shorten the link or choose a lower error-correction level (L holds the most).';
      setStatus('');
      return;
    }
    current = qr;
    var fg = fgEl.value || '#000000';
    var bg = bgEl.value || '#ffffff';
    box.innerHTML = svgString(qr, fg, bg);
    document.getElementById('r-primary').textContent = qr.size + ' \u00d7 ' + qr.size;
    document.getElementById('r-primary-unit').textContent = 'modules \u00b7 version ' + qr.version;
    document.getElementById('r-sub').textContent = 'Error correction ' + ecl + ' (' + ECL_PCT[ecl] + ') \u00b7 ' + qr.bytes +
      ' bytes \u00b7 ' + sizeEl.value + ' px PNG';
    document.getElementById('r-version').textContent = 'Version ' + qr.version;
    document.getElementById('r-modules').textContent = qr.size + ' \u00d7 ' + qr.size;
    document.getElementById('r-ecl').textContent = ecl + ' \u2014 ' + ECL_PCT[ecl];
    document.getElementById('r-chars').textContent = String(qr.bytes) + ' bytes';
    if (!initial) { setStatus(''); }
  }

  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  svgBtn.addEventListener('click', function () {
    if (!current) { setStatus('Generate a QR code first.'); return; }
    var svg = svgString(current, fgEl.value || '#000000', bgEl.value || '#ffffff');
    download(new Blob([svg], { type: 'image/svg+xml' }), 'nummeter-qr.svg');
    setStatus('SVG downloaded (vector — scales to any print size).');
  });

  pngBtn.addEventListener('click', function () {
    if (!current) { setStatus('Generate a QR code first.'); return; }
    var px = Number(sizeEl.value) || 512;
    var res = drawToCanvas(current, px, fgEl.value || '#000000', bgEl.value || '#ffffff');
    res.canvas.toBlob(function (blob) {
      if (!blob) { setStatus('Could not create the PNG in this browser.'); return; }
      download(blob, 'nummeter-qr-' + res.actual + 'px.png');
      setStatus('PNG downloaded: ' + res.actual + ' \u00d7 ' + res.actual + ' px (' + res.mod + ' px per module, 4-module quiet zone).');
    }, 'image/png');
  });

  form.addEventListener('input', function () { update(false); });
  form.addEventListener('change', function () { update(false); });

  update(true);
})();
