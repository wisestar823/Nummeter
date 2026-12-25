/* NumMeter — footer visit counter (aggregate counts only, no cookies, no personal data).
   Reads counts from the Cloudflare Worker `visit-counter`; counts once per browser session.
   Automated / QA visits never increment: navigator.webdriver === true, a `?qa=1` URL parameter,
   or localStorage `nummeter.ignore_count` === '1' force the worker's read-only mode=view. */
(function () {
  var el = document.getElementById('site-counter');
  if (!el) return;
  var site = el.getAttribute('data-site') || 'nummeter';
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
      el.textContent = 'Today ' + today.toLocaleString('en-US') + ' · Total ' + total.toLocaleString('en-US');
      if (mode === 'hit') {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      }
    })
    .catch(function () { /* leave the footer empty if the counter cannot be reached */ });
})();
