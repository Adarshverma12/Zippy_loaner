(function () {
  'use strict';
  var d = document;

  var hd = d.getElementById('hd');
  if (hd) {
    var onScroll = function () {

      var canScroll = d.documentElement.scrollHeight > window.innerHeight + 8;
      hd.classList.toggle('stuck', !canScroll || window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    onScroll();
  }

  var btn = d.getElementById('menuBtn'), nav = d.getElementById('nav'),
      scrim = d.getElementById('navScrim'), navX = d.getElementById('navClose');
  if (btn && nav) {
    var lastNavFocus = null;
    var setMenu = function (open, restoreFocus) {
      nav.classList.toggle('open', open);
      if (scrim) scrim.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      d.body.classList.toggle('nav-lock', open);
      if (open) {
        lastNavFocus = d.activeElement;
        var first = navX || nav.querySelector('a');

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (first && nav.classList.contains('open')) first.focus();
          });
        });
        setTimeout(function () {
          if (first && nav.classList.contains('open') && !nav.contains(d.activeElement)) first.focus();
        }, 130);
      } else if (restoreFocus && lastNavFocus && lastNavFocus.focus) {
        lastNavFocus.focus();
      }
    };
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true', true); });
    if (navX) navX.addEventListener('click', function () { setMenu(false, true); });
    if (scrim) scrim.addEventListener('click', function () { setMenu(false, true); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false, false); });
    d.addEventListener('keydown', function (e) {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key !== 'Tab') return;
      var f = nav.querySelectorAll('a[href], button');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    window.addEventListener('resize', function () { if (window.innerWidth > 820) setMenu(false, false); });
  }
})();
