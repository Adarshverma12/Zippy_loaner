(function () {
  'use strict';

  var d = document;
  var modal = null, body = null, title = null, link = null;
  var lastFocus = null, cache = {};

  function build() {
    if (modal) return;
    modal = d.createElement('div');
    modal.className = 'cm';
    modal.id = 'pageModal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="cm-scrim" data-cm-close></div>' +
      '<div class="cm-panel" role="dialog" aria-modal="true" aria-labelledby="pmTitle">' +
        '<div class="cm-head">' +
          '<h2 id="pmTitle"></h2>' +
          '<span class="cm-act">' +
            '<a class="cm-open" id="pmOpen" href="#">Open page</a>' +
            '<button class="cm-x" type="button" data-cm-close aria-label="Close">' +
              '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5.5 5.5 9 9m0-9-9 9" stroke-linecap="round"/></svg>' +
            '</button>' +
          '</span>' +
        '</div>' +
        '<div class="cm-body" id="pmBody" tabindex="0"></div>' +
      '</div>';
    d.body.appendChild(modal);
    body = modal.querySelector('#pmBody');
    title = modal.querySelector('#pmTitle');
    link = modal.querySelector('#pmOpen');

    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-cm-close]')) close();
    });
  }

  function close() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    d.body.style.overflow = '';
    if (history.state && history.state.pm) history.back();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function show(html, label, href) {
    build();
    title.textContent = label;
    link.href = href;
    body.innerHTML = html;
    body.scrollTop = 0;
    lastFocus = d.activeElement;
    modal.hidden = false;
    d.body.style.overflow = 'hidden';
    try {

      history.pushState({ pm: 1 }, '', location.href);
    } catch (err) {  }
    var x = modal.querySelector('.cm-x');
    if (x) x.focus();
  }

  function extract(doc) {
    var art = doc.querySelector('.article');
    if (!art) return null;
    var lead = doc.querySelector('.phead .lead');
    var h1 = doc.querySelector('h1');

    [].forEach.call(art.querySelectorAll('.sform'), function (f) {
      var p = doc.createElement('p');
      p.className = 'cm-openrow';
      p.textContent = 'This form is on the full page — use “Open page” above, or call (251) 281-0020.';
      f.parentNode.replaceChild(p, f);
    });

    return {
      label: h1 ? h1.textContent.trim() : 'ZippyLoaner',
      html: (lead ? '<p class="cm-lead">' + lead.innerHTML + '</p>' : '') + art.innerHTML
    };
  }

  function load(href, fallbackLabel) {
    if (cache[href]) { show(cache[href].html, cache[href].label, href); return; }
    fetch(href, { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (text) {
        var got = extract(new DOMParser().parseFromString(text, 'text/html'));
        if (!got) throw new Error('no article');
        cache[href] = got;
        show(got.html, got.label, href);
      })
      .catch(function () { location.href = href; });
  }

  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || a.hasAttribute('data-no-modal')) return;
    if (a.target && a.target !== '_self') return;

    var url;
    try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (!/\.html$/i.test(url.pathname)) return;
    if (/(^|\/)index\.html$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname) return;
    if (location.protocol === 'file:') return;

    e.preventDefault();
    load(url.pathname.split('/').pop() + url.search, a.textContent.trim());
  });

  d.addEventListener('keydown', function (e) {
    if (!modal || modal.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = modal.querySelectorAll('a[href], button, [tabindex="0"]');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.addEventListener('popstate', function () {
    if (modal && !modal.hidden) { modal.hidden = true; d.body.style.overflow = ''; }
  });
})();
