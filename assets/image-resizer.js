/* NumMeter — Image Resize & Crop (100% client-side, Canvas API). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var fileInput = document.getElementById('rz-file');
  var drop = document.getElementById('rz-drop');
  var browse = document.getElementById('rz-browse');
  var info = document.getElementById('rz-info');
  var wIn = document.getElementById('rz-w');
  var hIn = document.getElementById('rz-h');
  var modeSel = document.getElementById('rz-mode');
  var lock = document.getElementById('rz-lock');
  var fmtSel = document.getElementById('rz-fmt');
  var qIn = document.getElementById('rz-q');
  var qv = document.getElementById('rz-qv');
  var go = document.getElementById('rz-go');
  var presets = document.getElementById('rz-presets');
  var preview = document.getElementById('rz-preview');
  var previewWrap = document.getElementById('rz-preview-wrap');
  var previewCap = document.getElementById('rz-preview-cap');
  var dl = document.getElementById('rz-download');

  var src = { img: null, name: '', size: 0, w: 0, h: 0, url: '' };
  var outUrl = '';
  var lastW = 0;
  var lastH = 0;

  function fmtSize(b) {
    if (!isFinite(b)) { return '\u2014'; }
    if (b < 1024) { return b + ' B'; }
    if (b < 1024 * 1024) { return NM.fmt(b / 1024, 1) + ' KB'; }
    return NM.fmt(b / (1024 * 1024), 2) + ' MB';
  }

  function fmtLabel(mime) {
    if (mime === 'image/png') { return 'PNG'; }
    if (mime === 'image/webp') { return 'WebP'; }
    return 'JPG';
  }

  function extFor(mime) {
    if (mime === 'image/png') { return 'png'; }
    if (mime === 'image/webp') { return 'webp'; }
    return 'jpg';
  }

  function baseName(name) {
    return (name || 'image').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 40) || 'image';
  }

  function clampDim(v) {
    v = Math.round(v);
    if (!isFinite(v) || v < 1) { return 1; }
    return Math.min(8000, v);
  }

  function ratio() {
    return src.w > 0 && src.h > 0 ? src.w / src.h : 1;
  }

  function setInfo(msg) {
    info.textContent = msg;
  }

  function resetOutput() {
    if (outUrl) {
      try { URL.revokeObjectURL(outUrl); } catch (e) { /* ignore */ }
      outUrl = '';
    }
  }

  function loadFile(file) {
    if (!file) { return; }
    if (!/^image\//.test(file.type || '') && !/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name || '')) {
      setInfo('That file does not look like an image. Choose a JPG, PNG, WebP or GIF file.');
      return;
    }
    resetOutput();
    if (src.url) {
      try { URL.revokeObjectURL(src.url); } catch (e) { /* ignore */ }
    }
    src.url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      src.img = img;
      src.name = file.name || 'image';
      src.size = file.size || 0;
      src.w = img.naturalWidth || img.width;
      src.h = img.naturalHeight || img.height;
      setInfo(src.name + ' \u00b7 ' + src.w + ' \u00d7 ' + src.h + ' px \u00b7 ' + fmtSize(src.size));
      wIn.value = String(clampDim(src.w));
      hIn.value = String(clampDim(src.h));
      document.getElementById('r-orig').textContent = src.w + ' \u00d7 ' + src.h + ' px';
      document.getElementById('r-origsize').textContent = fmtSize(src.size);
      resize();
    };
    img.onerror = function () {
      setInfo('Could not open that image. Try a JPG, PNG or WebP file.');
    };
    img.src = src.url;
  }

  function draw() {
    var w = clampDim(Number(wIn.value));
    var h = clampDim(Number(hIn.value));
    var mode = modeSel.value;
    var mime = fmtSel.value;
    var q = Math.max(10, Math.min(100, Number(qIn.value) || 85)) / 100;
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }
    var img = src.img;
    var sw = src.w;
    var sh = src.h;
    if (mode === 'stretch') {
      ctx.drawImage(img, 0, 0, sw, sh, 0, 0, w, h);
    } else if (mode === 'fit') {
      var scale = Math.min(w / sw, h / sh);
      var dw = sw * scale;
      var dh = sh * scale;
      ctx.drawImage(img, 0, 0, sw, sh, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      var srcAspect = sw / sh;
      var tgtAspect = w / h;
      var cx = 0;
      var cy = 0;
      var cw = sw;
      var ch = sh;
      if (srcAspect > tgtAspect) {
        cw = sh * tgtAspect;
        cx = (sw - cw) / 2;
      } else if (srcAspect < tgtAspect) {
        ch = sw / tgtAspect;
        cy = (sh - ch) / 2;
      }
      ctx.drawImage(img, cx, cy, cw, ch, 0, 0, w, h);
    }
    lastW = w;
    lastH = h;
    var cb = function (blob) {
      if (!blob) {
        setInfo('This browser could not encode the image in that format. Try JPG.');
        return;
      }
      resetOutput();
      outUrl = URL.createObjectURL(blob);
      var size = blob.size;
      var pct = src.size > 0 ? (1 - size / src.size) * 100 : 0;
      document.getElementById('r-primary').textContent = fmtSize(size);
      document.getElementById('r-primary-unit').textContent = fmtLabel(mime) + ' \u00b7 ' + w + ' \u00d7 ' + h + ' px';
      var up = w > src.w || h > src.h;
      document.getElementById('r-sub').textContent =
        'Original ' + src.w + ' \u00d7 ' + src.h + ' px (' + fmtSize(src.size) + ') \u2192 ' + w + ' \u00d7 ' + h + ' px (' + fmtSize(size) + ')' +
        (up ? ' \u00b7 scaled up from the original' : '');
      document.getElementById('r-dims').textContent = w + ' \u00d7 ' + h + ' px';
      document.getElementById('r-size').textContent = fmtSize(size);
      document.getElementById('r-change').textContent = pct >= 0
        ? NM.fmt(pct, 0) + '% smaller'
        : NM.fmt(-pct, 0) + '% larger';
      document.getElementById('r-exif').textContent = 'Removed (redrawn on canvas)';
      preview.src = outUrl;
      previewWrap.hidden = false;
      previewCap.textContent = 'Preview \u00b7 ' + fmtLabel(mime) + ' \u00b7 ' + w + ' \u00d7 ' + h + ' px \u00b7 ' + fmtSize(size) +
        (mime === 'image/png' ? ' (lossless)' : ' \u00b7 quality ' + Math.round(q * 100) + '%');
      dl.href = outUrl;
      dl.download = 'nummeter-' + baseName(src.name) + '-' + w + 'x' + h + '.' + extFor(mime);
      dl.hidden = false;
    };
    if (mime === 'image/png') {
      canvas.toBlob(cb, mime);
    } else {
      canvas.toBlob(cb, mime, q);
    }
  }

  function resize() {
    if (!src.img) {
      setInfo('Choose an image first \u2014 drop a file above or press Choose image.');
      return;
    }
    draw();
  }

  browse.addEventListener('click', function () {
    fileInput.click();
  });
  drop.addEventListener('click', function (e) {
    if (e.target === fileInput) { return; }
    if (e.target === browse || browse.contains(e.target)) { return; }
    fileInput.click();
  });
  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) {
      loadFile(fileInput.files[0]);
    }
  });
  ['dragenter', 'dragover'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) {
      e.preventDefault();
      drop.classList.add('dragging');
    });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) {
      e.preventDefault();
      drop.classList.remove('dragging');
    });
  });
  drop.addEventListener('drop', function (e) {
    var files = e.dataTransfer && e.dataTransfer.files;
    if (files && files[0]) { loadFile(files[0]); }
  });

  wIn.addEventListener('input', function () {
    if (lock.checked && src.img) {
      hIn.value = String(clampDim(Number(wIn.value) / ratio()));
    }
    if (src.img) { resize(); }
  });
  hIn.addEventListener('input', function () {
    if (lock.checked && src.img) {
      wIn.value = String(clampDim(Number(hIn.value) * ratio()));
    }
    if (src.img) { resize(); }
  });

  presets.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-preset]') : null;
    if (!b) { return; }
    var v = b.getAttribute('data-preset');
    if (v === 'w800') {
      lock.checked = true;
      wIn.value = '800';
      hIn.value = String(clampDim(800 / ratio()));
    } else {
      var parts = v.split('x');
      lock.checked = false;
      wIn.value = parts[0];
      hIn.value = parts[1];
    }
    var all = presets.querySelectorAll('button[data-preset]');
    for (var i = 0; i < all.length; i++) {
      all[i].setAttribute('aria-pressed', all[i] === b ? 'true' : 'false');
    }
    resize();
  });

  qIn.addEventListener('input', function () {
    qv.textContent = qIn.value;
  });
  qIn.addEventListener('change', resize);
  modeSel.addEventListener('change', resize);
  fmtSel.addEventListener('change', resize);
  go.addEventListener('click', resize);

  qv.textContent = qIn.value;
})();
