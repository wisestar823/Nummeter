/* NumMeter — visitor counter shown in the slim top bar and in the footer
   (aggregate counts only, no cookies, no personal data).
   Reads counts from the Cloudflare Worker `visit-counter` with ONE request per page and fills
   every element marked `data-visit-counter` (top bar + footer), so the visitor is counted once
   per browser session and never twice. Automated / QA visits never increment:
   navigator.webdriver === true, a `?qa=1` URL parameter, or localStorage
   `nummeter.ignore_count` === '1' force the worker's read-only mode=view. */
(function () {
  var found = document.querySelectorAll('#site-counter, [data-visit-counter]');
  var els = [];
  for (var i = 0; i < found.length; i++) {
    if (els.indexOf(found[i]) === -1) els.push(found[i]);
  }
  if (!els.length) return;
  var site = els[0].getAttribute('data-site') || 'nummeter';
  var base = 'https://visit-counter.wisestar823.workers.dev/hit?site=' + encodeURIComponent(site);
  var KEY = 'vc:' + site;

  // Skip counting for automated/QA runs (read-only view: the worker only increments on mode=hit).
  var automated = false;
  try { automated = navigator.webdriver === true; } catch (e) {}
  if (!automated) {
    try { automated = /(?:[?&])qa=1(?:&|$)/.test(location.search); } catch (e) {}
  }
  if (!automated) {
    try { automated = localStorage.getItem('nummeter.ignore_count') === '1'; } catch (e) {}
  }

  var mode = 'view';
  if (!automated) {
    try {
      if (!sessionStorage.getItem(KEY)) mode = 'hit';
    } catch (e) { mode = 'view'; }
  }

  fetch(base + '&mode=' + mode, { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('counter ' + r.status);
      return r.json();
    })
    .then(function (d) {
      var today = Number(d && d.today);
      var total = Number(d && d.total);
      if (!isFinite(today) || !isFinite(total) || today < 0 || total < 0) return;
      var text = 'Today ' + today.toLocaleString('en-US') + ' · Total ' + total.toLocaleString('en-US');
      for (var j = 0; j < els.length; j++) els[j].textContent = text;
      if (mode === 'hit') {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      }
    })
    .catch(function () { /* leave the counter elements empty if the counter cannot be reached */ });
})();
