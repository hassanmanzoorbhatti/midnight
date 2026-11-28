(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('mainnav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* hero sliders */
  document.querySelectorAll('[data-slider]').forEach(function (s) {
    var slides = s.querySelectorAll('.slide');
    var dotsBox = s.querySelector('.dots');
    var i = 0, timer = null;
    if (slides.length < 2) { if (dotsBox) dotsBox.hidden = true; return; }
    var dots = [];
    slides.forEach(function (_, n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show slide ' + (n + 1));
      b.addEventListener('click', function () { go(n); restart(); });
      dotsBox.appendChild(b); dots.push(b);
    });
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (el, k) { el.classList.toggle('on', k === i); el.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function restart() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 5000); }
    s.addEventListener('mouseenter', function () { clearInterval(timer); });
    s.addEventListener('mouseleave', restart);
    var x0 = null;
    s.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    s.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null;
    });
    go(0); restart();
  });

  /* carousels (products + brands) */
  document.querySelectorAll('[data-carousel]').forEach(function (c) {
    var track = c.querySelector('.track');
    var prev = c.querySelector('.prev'), next = c.querySelector('.next');
    function step() { return Math.max(track.clientWidth * 0.8, 120); }
    function wrap(dir) {
      var max = track.scrollWidth - track.clientWidth - 4;
      if (dir > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0 });
      else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: max });
      else track.scrollBy({ left: dir * step() });
    }
    if (prev) prev.addEventListener('click', function () { wrap(-1); });
    if (next) next.addEventListener('click', function () { wrap(1); });
  });

  /* product tabs: reorder same items */
  var tabs = document.querySelectorAll('[data-ptab]');
  var ptrack = document.querySelector('[data-products]');
  if (tabs.length && ptrack) {
    var items = Array.prototype.slice.call(ptrack.children);
    var orders = {
      best: items.slice(),
      latest: items.slice().reverse(),
      offers: items.slice(2).concat(items.slice(0, 2))
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (o) { o.setAttribute('aria-selected', o === t ? 'true' : 'false'); });
        orders[t.getAttribute('data-ptab')].forEach(function (el) { ptrack.appendChild(el); });
        ptrack.scrollTo({ left: 0 });
      });
    });
  }

  /* cookie notice (essential storage only) */
  var cookie = document.getElementById('cookie');
  if (cookie) {
    var seen = false;
    try { seen = localStorage.getItem('mgw_cookie') === '1'; } catch (e) {}
    if (!seen) cookie.hidden = false;
    var ok = document.getElementById('cookie-ok');
    if (ok) ok.addEventListener('click', function () {
      cookie.hidden = true;
      try { localStorage.setItem('mgw_cookie', '1'); } catch (e) {}
    });
  }

  /* trade access tabs + category banner */
  var tabBtns = document.querySelectorAll('[data-tab]');
  if (tabBtns.length) {
    var params = new URLSearchParams(location.search);
    var cats = {};
    try { cats = JSON.parse(document.getElementById('cat-map').textContent); } catch (e) {}
    function show(name) {
      tabBtns.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === name ? 'true' : 'false'); });
      document.querySelectorAll('.tabpanel').forEach(function (p) { p.hidden = p.id !== 'tab-' + name; });
    }
    tabBtns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); }); });
    document.documentElement.classList.add('js');
    show(params.get('tab') === 'login' ? 'login' : 'register');
    var cat = params.get('category');
    var banner = document.getElementById('cat-banner');
    if (cat && cats[cat] && banner) {
      banner.textContent = 'Trade pricing and the ' + cats[cat] + ' range are available to registered trade customers. Please register or log in to continue.';
      banner.hidden = false;
    }
  }

  /* login placeholder */
  var login = document.getElementById('login-form');
  if (login) login.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = document.getElementById('login-status');
    st.className = 'status err';
    st.textContent = 'Trade login is available once your account has been approved. Please register for a trade account, or call us if you need help.';
  });

  /* forms -> /api/send (Resend) */
  document.querySelectorAll('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = f.querySelector('.status');
      var btn = f.querySelector('button[type="submit"]');
      var data = {};
      new FormData(f).forEach(function (v, k) { data[k] = String(v); });
      data.type = f.getAttribute('data-form');
      if (st) { st.className = 'status'; st.textContent = 'Sending...'; }
      if (btn) btn.disabled = true;
      fetch('/api/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok) { f.reset(); if (st) { st.className = 'status ok'; st.textContent = res.j.message || 'Thank you. We have received your message.'; } }
          else { throw new Error(res.j.error || 'Something went wrong'); }
        })
        .catch(function (err) { if (st) { st.className = 'status err'; st.textContent = err.message + '. Please try again or call us.'; } })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });
})();
