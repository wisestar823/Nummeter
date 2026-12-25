/* NumMeter — Image Compressor & Converter (100% client-side, Canvas API). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var fileInput = document.getElementById('ic-file');
  var drop = document.getElementById('ic-drop');
  var browse = document.getElementById('ic-browse');
  var info = document.getElementById('ic-info');
  var qIn = document.getElementById('ic-q');
  var qv = document.getElementById('ic-qv');
  var maxwIn = document.getElementById('ic-maxw');
  var fmtSel = document.getElementById('ic-fmt');
  var go = document.getElementById('ic-go');
  var preview = document.getElementById('ic-preview');
  var previewWrap = document.getElementById('ic-preview-wrap');
  var previewCap = document.getElementById('ic-preview-cap');
  var dl = document.getElementById('ic-download');

  var src = { img: null, name: '', size: 0, w: 0, h: 0, url: '' };
  var outUrl = '';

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

  function resetOutput() {
    if (outUrl) {
      try { URL.revokeObjectURL(outUrl); } catch (e) { /* ignore */ }
      outUrl = '';
    }
  }

  function loadFile(file) {
    if (!file) { return; }
    if (!/^image\//.test(file.type || '') && !/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name || '')) {
      info.textContent = 'That file does not look like an image. Choose a JPG, PNG, WebP or GIF file.';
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
      info.textContent = src.name + ' \u00b7 ' + src.w + ' \u00d7 ' + src.h + ' px \u00b7 ' + fmtSize(src.size);
      document.getElementById('r-origsize').textContent = fmtSize(src.size);
      compress();
    };
    img.onerror = function () {
      info.textContent = 'Could not open that image. Try a JPG, PNG or WebP file.';
    };
    img.src = src.url;
  }

  function compress() {
    if (!src.img) {
      info.textContent = 'Choose an image first \u2014 drop a file above or press Choose image.';
      return;
    }
    var mime = fmtSel.value;
    var q = Math.max(10, Math.min(100, Number(qIn.value) || 80)) / 100;
    var maxW = Math.round(Number(maxwIn.value) || 0);
    var w = src.w;
    var h = src.h;
    if (maxW > 0 && src.w > maxW) {
      w = maxW;
      h = Math.max(1, Math.round(src.h * (maxW / src.w)));
    }
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(src.img, 0, 0, src.w, src.h, 0, 0, w, h);
    var cb = function (blob) {
      if (!blob) {
        info.textContent = 'This browser could not encode the image in that format. Try JPG.';
        return;
      }
      resetOutput();
      outUrl = URL.createObjectURL(blob);
      var size = blob.size;
      var pct = src.size > 0 ? (1 - size / src.size) * 100 : 0;
      document.getElementById('r-primary').textContent = fmtSize(size);
      document.getElementById('r-primary-unit').textContent = fmtLabel(mime) + ' \u00b7 ' + w + ' \u00d7 ' + h + ' px';
      document.getElementById('r-sub').textContent =
        'Original ' + fmtSize(src.size) + ' \u2192 ' + fmtSize(size) +
        (pct >= 0 ? ' (' + NM.fmt(pct, 0) + '% smaller)' : ' (' + NM.fmt(-pct, 0) + '% larger \u2014 try JPG or WebP)');
      document.getElementById('r-size').textContent = fmtSize(size);
      document.getElementById('r-change').textContent = pct >= 0
        ? NM.fmt(pct, 0) + '% smaller'
        : NM.fmt(-pct, 0) + '% larger';
      document.getElementById('r-dims').textContent = w + ' \u00d7 ' + h + ' px' + (w !== src.w ? ' (was ' + src.w + ' \u00d7 ' + src.h + ')' : '');
      document.getElementById('r-fmt').textContent = fmtLabel(mime) + (mime === 'image/png' ? ' (lossless)' : ' \u00b7 quality ' + Math.round(q * 100) + '%');
      document.getElementById('r-exif').textContent = 'Removed (redrawn on canvas)';
      preview.src = outUrl;
      previewWrap.hidden = false;
      previewCap.textContent = 'Preview \u00b7 ' + fmtLabel(mime) + ' \u00b7 ' + w + ' \u00d7 ' + h + ' px \u00b7 ' + fmtSize(size);
      dl.href = outUrl;
      dl.download = 'nummeter-compressed-' + baseName(src.name) + '.' + extFor(mime);
      dl.hidden = false;
    };
    if (mime === 'image/png') {
      canvas.toBlob(cb, mime);
    } else {
      canvas.toBlob(cb, mime, q);
    }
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

  qIn.addEventListener('input', function () {
    qv.textContent = qIn.value;
  });
  qIn.addEventListener('change', compress);
  fmtSel.addEventListener('change', compress);
  maxwIn.addEventListener('change', compress);
  go.addEventListener('click', compress);

  qv.textContent = qIn.value;
})();
