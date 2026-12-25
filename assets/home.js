/* NumMeter — home page tool search (client-side filtering only). */
(function () {
  'use strict';

  var input = document.getElementById('calc-search');
  var wrap = document.getElementById('calculators');
  if (!input || !wrap) {
    return;
  }
  var cards = Array.prototype.slice.call(wrap.querySelectorAll('.calc-card'));
  var sections = Array.prototype.slice.call(wrap.querySelectorAll('.calc-category'));
  var status = document.getElementById('search-status');

  function apply(raw) {
    var q = (raw || '').trim().toLowerCase();
    var words = q.split(/\s+/).filter(Boolean);
    var shown = 0;
    cards.forEach(function (card) {
      var hay = (card.textContent + ' ' + (card.getAttribute('data-keywords') || '')).toLowerCase();
      var ok = words.every(function (w) {
        return hay.indexOf(w) !== -1;
      });
      card.hidden = !ok;
      if (ok) {
        shown += 1;
      }
    });
    sections.forEach(function (section) {
      var anyVisible = section.querySelector('.calc-card:not([hidden])');
      section.hidden = !anyVisible;
    });
    if (!status) {
      return;
    }
    if (!q) {
      status.textContent = 'Showing all ' + cards.length + ' tools.';
    } else if (shown > 0) {
      status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' tools for \u201c' + q + '\u201d.';
    } else {
      status.textContent = 'No tools match \u201c' + q + '\u201d. Try \u201cpaint\u201d, \u201cloan\u201d or \u201csq ft\u201d.';
    }
  }

  input.addEventListener('input', function () {
    apply(input.value);
  });

  /* Support ?q= search links (used by the site search action). */
  try {
    var q = new URLSearchParams(window.location.search).get('q');
    if (q) {
      input.value = q;
    }
  } catch (e) {
    /* ignore */
  }
  apply(input.value);
})();
