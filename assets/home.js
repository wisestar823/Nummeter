/* NumMeter — home page calculator search (client-side filtering only). */
(function () {
  'use strict';

  var input = document.getElementById('calc-search');
  var grid = document.getElementById('calculator-grid');
  if (!input || !grid) {
    return;
  }
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.calc-card'));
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
    if (!status) {
      return;
    }
    if (!q) {
      status.textContent = 'Showing all ' + cards.length + ' calculators.';
    } else if (shown > 0) {
      status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' calculators for \u201c' + q + '\u201d.';
    } else {
      status.textContent = 'No calculators match \u201c' + q + '\u201d. Try \u201cpaint\u201d, \u201ctile\u201d or \u201cBTU\u201d.';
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
