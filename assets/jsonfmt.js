/* NumMeter — JSON Formatter & Validator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var form = document.getElementById('json-form');
  var f = {
    input: document.getElementById('jf-in'),
    indent: document.getElementById('jf-indent')
  };
  var out = document.getElementById('jf-output');
  var statusEl = document.getElementById('jf-status');
  var SAMPLE = '{"site":"NumMeter","tools":40,"categories":["Home & DIY","Outdoor","Money","Converters","Tools"],"free":true,"browserOnly":true,"stats":{"calculators":40,"signup":false}}';
  var lastOutput = '';
  var timer = null;

  function byteSize(str) {
    try {
      return new TextEncoder().encode(str).length;
    } catch (e) {
      return str.length;
    }
  }

  function locFromMessage(msg, text) {
    var m = /line\s+(\d+)\s+column\s+(\d+)/i.exec(msg);
    if (m) { return { line: parseInt(m[1], 10), col: parseInt(m[2], 10) }; }
    m = /position\s+(\d+)/i.exec(msg);
    if (m) {
      var pos = Math.min(parseInt(m[1], 10), text.length);
      var before = text.slice(0, pos);
      var lines = before.split('\n');
      return { line: lines.length, col: lines[lines.length - 1].length + 1 };
    }
    return null;
  }

  function walk(value, depth) {
    var keys = 0, items = 0, maxDepth = depth;
    if (Array.isArray(value)) {
      items += value.length;
      for (var i = 0; i < value.length; i++) {
        var c = value[i];
        if (c && typeof c === 'object') {
          var r = walk(c, depth + 1);
          keys += r.keys; items += r.items;
          if (r.depth > maxDepth) { maxDepth = r.depth; }
        }
      }
    } else if (value && typeof value === 'object') {
      var names = Object.keys(value);
      keys += names.length;
      for (var k = 0; k < names.length; k++) {
        var ch = value[names[k]];
        if (ch && typeof ch === 'object') {
          var r2 = walk(ch, depth + 1);
          keys += r2.keys; items += r2.items;
          if (r2.depth > maxDepth) { maxDepth = r2.depth; }
        }
      }
    }
    return { keys: keys, items: items, depth: maxDepth };
  }

  function indentValue() {
    return f.indent.value === 'tab' ? '\t' : (f.indent.value === '4' ? 4 : 2);
  }

  function showError(text, err) {
    lastOutput = '';
    out.textContent = '\u2014';
    var msg = err && err.message ? err.message : String(err);
    var loc = locFromMessage(msg, text);
    document.getElementById('r-primary').textContent = 'Invalid JSON';
    document.getElementById('r-primary-unit').textContent = '';
    document.getElementById('r-sub').textContent = msg + (loc ? ' \u00b7 line ' + loc.line + ', column ' + loc.col : '');
    document.getElementById('r-valid').textContent = 'Invalid JSON';
    document.getElementById('r-keys').textContent = '\u2014';
    document.getElementById('r-items').textContent = '\u2014';
    document.getElementById('r-depth').textContent = '\u2014';
    document.getElementById('r-insize').textContent = NM.fmt(byteSize(text), 0) + ' bytes';
    document.getElementById('r-fmtsize').textContent = '\u2014';
    document.getElementById('r-minsize').textContent = '\u2014';
    document.getElementById('r-error-loc').textContent = loc ? 'Line ' + loc.line + ', column ' + loc.col : 'Check syntax';
    document.getElementById('r-note').textContent = 'Invalid JSON \u2014 fix the syntax and it will format automatically. Nothing is uploaded.';
    document.getElementById('f-line-1').textContent = 'Parse error: ' + msg;
    document.getElementById('f-line-2').textContent = loc ? 'Error at line ' + loc.line + ', column ' + loc.col + ' of the input' : 'Error position not reported by this browser';
    document.getElementById('f-line-3').textContent = 'Strict JSON only: double quotes, no trailing commas, no comments.';
    statusEl.textContent = 'Invalid JSON: ' + msg + (loc ? ' (line ' + loc.line + ', column ' + loc.col + ')' : '');
  }

  function run(mode) {
    var text = f.input.value;
    if (!text.trim()) {
      showError(text, { message: 'Input is empty' });
      statusEl.textContent = 'Paste JSON above to validate it.';
      return;
    }
    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      showError(text, err);
      return;
    }
    var ind = indentValue();
    var formatted;
    var minified;
    try {
      formatted = JSON.stringify(parsed, null, ind);
      minified = JSON.stringify(parsed);
    } catch (err) {
      showError(text, err);
      return;
    }
    lastOutput = mode === 'minify' ? minified : formatted;
    out.textContent = lastOutput;
    var stats = walk(parsed, 1);
    var inSize = byteSize(text);
    var fmtSize = byteSize(formatted);
    var minSize = byteSize(minified);
    var savedPct = inSize > 0 ? Math.max(0, (inSize - minSize) / inSize * 100) : 0;

    document.getElementById('r-primary').textContent = 'Valid JSON';
    document.getElementById('r-primary-unit').textContent = '';
    document.getElementById('r-sub').textContent =
      'Valid JSON \u00b7 ' + NM.fmt(stats.keys, 0) + ' keys \u00b7 ' + NM.fmt(stats.items, 0) + ' array items \u00b7 depth ' +
      NM.fmt(stats.depth, 0) + ' \u00b7 minified ' + NM.fmt(minSize, 0) + ' bytes';
    document.getElementById('r-valid').textContent = 'Valid JSON';
    document.getElementById('r-keys').textContent = NM.fmt(stats.keys, 0);
    document.getElementById('r-items').textContent = NM.fmt(stats.items, 0);
    document.getElementById('r-depth').textContent = NM.fmt(stats.depth, 0);
    document.getElementById('r-insize').textContent = NM.fmt(inSize, 0) + ' bytes';
    document.getElementById('r-fmtsize').textContent = NM.fmt(fmtSize, 0) + ' bytes';
    document.getElementById('r-minsize').textContent = NM.fmt(minSize, 0) + ' bytes';
    document.getElementById('r-error-loc').textContent = '\u2014';
    document.getElementById('r-note').textContent =
      'Output is ' + (mode === 'minify' ? 'minified' : 'formatted with ' + (ind === '\t' ? 'a tab' : ind + ' spaces')) +
      ' \u00b7 JSON.stringify(JSON.parse(input)) \u00b7 nothing is uploaded or stored.';
    document.getElementById('f-line-1').textContent =
      'Parse: JSON.parse succeeded \u2192 ' + NM.fmt(stats.keys, 0) + ' keys, ' + NM.fmt(stats.items, 0) + ' array items, depth ' + NM.fmt(stats.depth, 0);
    document.getElementById('f-line-2').textContent =
      'Format: JSON.stringify(value, null, ' + (ind === '\t' ? '"\\t"' : ind) + ') = ' + NM.fmt(fmtSize, 0) + ' bytes \u00b7 minified = ' + NM.fmt(minSize, 0) + ' bytes';
    document.getElementById('f-line-3').textContent =
      'Input ' + NM.fmt(inSize, 0) + ' bytes \u2192 minified saves ' + NM.fmt(savedPct, 1) + '% (' + (inSize > minSize ? NM.fmt(inSize - minSize, 0) + ' bytes' : 'already compact') + ')';
    statusEl.textContent = mode === 'minify' ? 'Minified JSON output is ready.' : 'Formatted JSON output is ready.';
  }

  document.getElementById('jf-format').addEventListener('click', function () { run('format'); });
  document.getElementById('jf-minify').addEventListener('click', function () { run('minify'); });
  document.getElementById('jf-copy').addEventListener('click', function () {
    if (!lastOutput) {
      statusEl.textContent = 'Nothing to copy yet \u2014 fix the JSON or press Format first.';
      return;
    }
    function ok() { statusEl.textContent = 'Output copied to clipboard.'; }
    function fail() { statusEl.textContent = 'Copy failed \u2014 select the output text and copy it manually.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastOutput).then(ok, fail);
    } else {
      fail();
    }
  });
  document.getElementById('jf-sample').addEventListener('click', function () {
    f.input.value = SAMPLE;
    run('format');
  });
  document.getElementById('jf-clear').addEventListener('click', function () {
    f.input.value = '';
    lastOutput = '';
    out.textContent = '\u2014';
    statusEl.textContent = 'Cleared.';
  });

  f.input.addEventListener('input', function () {
    if (timer) { clearTimeout(timer); }
    timer = setTimeout(function () { run('format'); }, 250);
  });
  f.indent.addEventListener('change', function () { run('format'); });

  document.getElementById('copy-link').addEventListener('click', function () {
    NM.copyLink(new URLSearchParams());
  });

  run('format');
})();
