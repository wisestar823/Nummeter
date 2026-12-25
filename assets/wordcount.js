/* NumMeter — Word & Character Counter (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;

  var ta = document.getElementById('wc-text');
  var clearBtn = document.getElementById('wc-clear');
  if (!ta) { return; }

  function timeText(minutes, perMin) {
    if (perMin <= 0 || minutes <= 0) { return '0 min'; }
    if (minutes < 1) { return '< 1 min'; }
    if (minutes < 10) { return (Math.round(minutes * 10) / 10) + ' min'; }
    return Math.round(minutes) + ' min';
  }

  function calculate() {
    var text = ta.value || '';
    var trimmed = text.trim();
    var words = trimmed ? trimmed.split(/\s+/).length : 0;
    var chars = text.length;
    var charsNs = text.replace(/\s/g, '').length;
    var sentences = 0;
    if (trimmed) {
      var m = trimmed.match(/[.!?\u2026]+(?=\s|$)/g);
      sentences = m ? m.length : 0;
      if (!/[.!?\u2026]$/.test(trimmed)) { sentences += 1; }
    }
    var paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(function (s) { return s.trim().length > 0; }).length : 0;
    var lines = text ? text.split(/\r?\n/).length : 0;
    var readMin = words / 200;
    var speakMin = words / 130;

    document.getElementById('r-primary').textContent = NM.fmt(words, 0);
    document.getElementById('r-primary-unit').textContent = words === 1 ? 'word' : 'words';
    document.getElementById('r-sub').textContent = NM.fmt(chars, 0) + ' characters \u00b7 ' + NM.fmt(sentences, 0) + ' sentences \u00b7 reading time ' + timeText(readMin, 200);
    document.getElementById('r-chars').textContent = NM.fmt(chars, 0);
    document.getElementById('r-chars-ns').textContent = NM.fmt(charsNs, 0);
    document.getElementById('r-words').textContent = NM.fmt(words, 0);
    document.getElementById('r-sentences').textContent = NM.fmt(sentences, 0);
    document.getElementById('r-paragraphs').textContent = NM.fmt(paragraphs, 0);
    document.getElementById('r-lines').textContent = NM.fmt(lines, 0);
    document.getElementById('r-reading').textContent = timeText(readMin, 200);
    document.getElementById('r-speaking').textContent = timeText(speakMin, 130);

    var avg = sentences > 0 ? words / sentences : 0;
    var note = document.getElementById('wc-note');
    if (note) {
      note.textContent = words > 0
        ? 'Average sentence length: ' + NM.fmt(avg, 1) + ' words. Reading ' + NM.fmt(words, 0) + ' words takes about ' + timeText(readMin, 200) +
          ' at 200 words per minute; speaking them takes about ' + timeText(speakMin, 130) + ' at 130 words per minute.'
        : 'Type or paste text above — the counts update as you type. Nothing you type leaves your device.';
    }
  }

  function save() {
    try {
      NM.store('wordcount', { text: ta.value.slice(0, 40000) });
    } catch (e) { /* ignore */ }
  }

  ta.addEventListener('input', function () {
    calculate();
    save();
  });

  clearBtn.addEventListener('click', function () {
    ta.value = '';
    calculate();
    save();
    ta.focus();
  });

  var saved = NM.load('wordcount');
  if (saved && typeof saved.text === 'string') {
    ta.value = saved.text;
  }
  calculate();
})();
