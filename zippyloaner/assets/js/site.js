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
    var lastNavFocus = null, lockY = 0;
    var focusNoScroll = function (el) {
      if (!el || !el.focus) return;
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    };
    var setMenu = function (open, restoreFocus) {
      nav.classList.toggle('open', open);
      if (scrim) scrim.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) {
        lockY = window.pageYOffset || d.documentElement.scrollTop || 0;
        d.body.style.top = (-lockY) + 'px';
        d.body.classList.add('nav-lock');
        lastNavFocus = d.activeElement;
        var first = navX || nav.querySelector('a');

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (first && nav.classList.contains('open')) focusNoScroll(first);
          });
        });
        setTimeout(function () {
          if (first && nav.classList.contains('open') && !nav.contains(d.activeElement)) focusNoScroll(first);
        }, 130);
      } else {
        d.body.classList.remove('nav-lock');
        d.body.style.top = '';
        var sb = d.documentElement.style.scrollBehavior;
        d.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, lockY);
        d.documentElement.style.scrollBehavior = sb;
        if (restoreFocus) {
          focusNoScroll(lastNavFocus && lastNavFocus.focus && d.contains(lastNavFocus) &&
            !nav.contains(lastNavFocus) ? lastNavFocus : btn);
          if (nav.contains(d.activeElement) || d.activeElement === d.body ||
            !d.activeElement) focusNoScroll(btn);
        } else if (nav.contains(d.activeElement) && d.activeElement.blur) {
          d.activeElement.blur();
        }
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
