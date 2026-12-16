/* ODD Distribuciones: entrada por escenas, barra de progreso, riel de secciones y aparición al hacer scroll */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var header = document.querySelector('.site-header');

  // Progreso de lectura en el header
  function headerProgress() {
    var max = root.scrollHeight - window.innerHeight;
    if (header) header.style.setProperty('--sp', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  }

  // ---------- Entrada por escenas ----------
  var intro = document.querySelector('.intro');
  var stage = intro && intro.querySelector('.stage');
  var scenes = intro ? Array.prototype.slice.call(intro.querySelectorAll('.scene')) : [];
  var navBtns = intro ? Array.prototype.slice.call(intro.querySelectorAll('.scene-nav button')) : [];
  var countEl = intro && intro.querySelector('.count b');
  var sweep = intro && intro.querySelector('.sweep');
  var current = -1;
  var fx = { active: false };
  var introOn = !!(intro && stage && scenes.length && !reduce);

  if (intro && reduce) {
    // Sin movimiento: pausar animaciones SVG (SMIL) y dejar escenas apiladas
    Array.prototype.forEach.call(intro.querySelectorAll('svg'), function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
  }
  // Escenas fijas solo en pantallas anchas; en celular, secciones normales con scroll natural
  var canPin = introOn;
  var wide = window.matchMedia ? window.matchMedia('(min-width: 761px)') : { matches: true };
  function tuck() { if (header && introOn) intro.style.marginTop = -header.offsetHeight + 'px'; }
  function applyMode() {
    introOn = canPin && wide.matches;
    root.classList.toggle('js-intro', introOn);
    if (!intro) return;
    if (introOn) {
      intro.style.setProperty('--n', scenes.length);
      tuck(); current = -1;
    } else {
      intro.style.marginTop = '';
      scenes.forEach(function (sc) { sc.classList.add('on'); sc.removeAttribute('aria-hidden'); if ('inert' in sc) sc.inert = false; sc.style.removeProperty('--t'); });
      document.body.classList.remove('in-intro');
      fx.active = false;
    }
    Array.prototype.forEach.call(intro.querySelectorAll('video'), function (v) { v.pause(); });
    if (introOn) updateIntro(); else checkVideos();
  }
  window.addEventListener('resize', tuck);

  // Videos en modo apilado: se reproducen al estar visibles
  var vids = intro && !reduce ? Array.prototype.slice.call(intro.querySelectorAll('video')) : [];
  var vio = null;
  function checkVideos() { if (vio) vids.forEach(function (v) { vio.unobserve(v); vio.observe(v); }); }
  if (vids.length && 'IntersectionObserver' in window) {
    vio = new IntersectionObserver(function (entries) {
      if (introOn) return;
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > 0.35) { var pr = e.target.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else e.target.pause();
      });
    }, { threshold: [0, 0.35, 0.6] });
    vids.forEach(function (v) { vio.observe(v); });
  }

  function introRange() {
    var total = intro.offsetHeight - window.innerHeight;
    var top = intro.getBoundingClientRect().top + window.scrollY;
    return { top: top, total: Math.max(total, 1) };
  }

  function updateIntro() {
    var r = intro.getBoundingClientRect();
    var total = intro.offsetHeight - window.innerHeight;
    var p = Math.min(Math.max(-r.top / Math.max(total, 1), 0), 1);
    var f = p * scenes.length;
    var i = Math.min(scenes.length - 1, Math.floor(f));
    var t = Math.min(Math.max(f - i, 0), 1);
    stage.style.setProperty('--p', p.toFixed(4));
    scenes[i].style.setProperty('--t', t.toFixed(3));
    if (i !== current) {
      scenes.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('on', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        if ('inert' in s) s.inert = !on;
        if (!on) s.style.setProperty('--t', k < i ? 1 : 0);
        var v = s.querySelector('video');
        if (v) { if (on) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else { v.pause(); } }
      });
      navBtns.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      if (countEl) countEl.textContent = (i < 10 ? '0' : '') + i;
      if (sweep && current !== -1) { sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go'); }
      current = i;
    }
    document.body.classList.toggle('in-intro', r.bottom > window.innerHeight * 0.5);
    fx.active = r.bottom > 0 && r.top < window.innerHeight;
  }

  if (introOn) {
    navBtns.forEach(function (b, k) {
      b.addEventListener('click', function () {
        var g = introRange();
        window.scrollTo({ top: g.top + (k / scenes.length) * g.total + 2, behavior: 'smooth' });
      });
    });
  }

  // ---------- Burbujas en canvas que reaccionan al scroll ----------
  var canvas = intro && intro.querySelector('.fx');
  if (introOn && canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, bubbles = [], lastY = window.scrollY, boost = 0;
    var resize = function () {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 700 ? 4 : 8;
      bubbles = [];
      for (var k = 0; k < n; k++) bubbles.push(spawn(true));
    };
    var spawn = function (anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + 20, r: 5 + Math.random() * 9,
        v: 0.12 + Math.random() * 0.25, w: Math.random() * Math.PI * 2, g: Math.random() < 0.5 };
    };
    var frame = function () {
      if (fx.active && introOn) {
        var dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
        boost = boost * 0.9 + Math.min(dy, 80) * 0.015;
        ctx.clearRect(0, 0, W, H);
        for (var k = 0; k < bubbles.length; k++) {
          var b = bubbles[k];
          b.y -= b.v * (1 + boost); b.w += 0.02; b.x += Math.sin(b.w) * 0.3;
          if (b.y < -30) bubbles[k] = b = spawn(false);
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.strokeStyle = b.g ? 'rgba(128,192,64,.22)' : 'rgba(59,169,201,.25)';
          ctx.lineWidth = 1; ctx.stroke();
        }
      }
      requestAnimationFrame(frame);
    };
    resize(); window.addEventListener('resize', resize); requestAnimationFrame(frame);
  }

  // ---------- Riel de secciones ----------
  var targets = Array.prototype.slice.call(document.querySelectorAll('[data-rail]'));
  var rail = null, railLinks = [];
  var catLinks = Array.prototype.slice.call(document.querySelectorAll('.catnav a'));
  if (targets.length && 'IntersectionObserver' in window) {
    rail = document.createElement('nav');
    rail.className = 'rail'; rail.setAttribute('aria-label', 'Secciones');
    targets.forEach(function (t) {
      var a = document.createElement('a');
      a.href = '#' + t.id;
      var span = document.createElement('span'); span.textContent = t.getAttribute('data-rail');
      var i = document.createElement('i'); i.setAttribute('aria-hidden', 'true');
      a.appendChild(span); a.appendChild(i); rail.appendChild(a); railLinks.push(a);
    });
    document.body.appendChild(rail);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var k = targets.indexOf(e.target);
        if (!e.isIntersecting) {
          // al salir de la sección activa sin entrar en otra (p. ej. volver a la portada), limpiar la marca
          if (railLinks[k].getAttribute('aria-current') === 'true') {
            railLinks[k].setAttribute('aria-current', 'false');
          }
          return;
        }
        railLinks.forEach(function (a, j) { a.setAttribute('aria-current', j === k ? 'true' : 'false'); });
        rail.classList.toggle('on-dark', e.target.hasAttribute('data-dark'));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  // ---------- Barra de categorías del catálogo: marcar la categoría que está justo debajo de la barra ----------
  var catSecs = catLinks.map(function (l) { return document.getElementById(l.getAttribute('href').slice(1)); });
  var catNav = document.querySelector('.catnav'), catOn = null;
  function catUpdate() {
    if (!catNav) return;
    var line = catNav.getBoundingClientRect().bottom + 48, k = -1;
    catSecs.forEach(function (sec, j) { if (sec && sec.getBoundingClientRect().top <= line) k = j; });
    if (k >= 0 && catSecs[k].getBoundingClientRect().bottom < line) k = -1;
    // al final de la página, si la última categoría está a la vista, marcarla
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      var last = catSecs[catSecs.length - 1];
      if (last && last.getBoundingClientRect().top < window.innerHeight) k = catSecs.length - 1;
    }
    var on = k >= 0 ? catLinks[k] : null;
    if (on === catOn) return; catOn = on;
    catLinks.forEach(function (l) { l.setAttribute('aria-current', l === on ? 'true' : 'false'); });
    if (on) { var box = on.parentNode; box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  if (catLinks.length) { window.addEventListener('scroll', catUpdate, { passive: true }); window.addEventListener('resize', catUpdate); catUpdate(); }

  // ---------- Aparición al hacer scroll ----------
  var rv = document.querySelectorAll('.rv');
  if (rv.length && !reduce && 'IntersectionObserver' in window) {
    root.classList.add('rv-on');
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(rv, function (el) { io2.observe(el); });
  }

  // ---------- Bucle de scroll ----------
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; headerProgress(); if (introOn) updateIntro(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (wide.addEventListener) wide.addEventListener('change', applyMode); else if (wide.addListener) wide.addListener(applyMode);
  applyMode();
  headerProgress();
})();
