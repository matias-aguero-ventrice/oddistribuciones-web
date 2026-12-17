/* ODD Distribuciones: menú móvil y lista de consulta por WhatsApp */
(function () {
  'use strict';
  var KEY = 'odd-consulta-v1';
  var WA = document.body.getAttribute('data-wa') || '5492644607864';

  // Menú móvil
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Lista de consulta
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch (err) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (err) { /* sin almacenamiento: sigue en memoria */ }
  }
  var list = load();

  var bar = document.getElementById('bar');
  var count = document.getElementById('bar-count');
  var send = document.getElementById('bar-send');
  var clear = document.getElementById('bar-clear');
  var prods = Array.prototype.slice.call(document.querySelectorAll('.prod'));

  function message() {
    return 'Hola ODD Distribuciones, quiero cotizar: ' + list.join(', ') + '. Mi rubro es: ';
  }
  function render() {
    prods.forEach(function (p) {
      var name = p.getAttribute('data-name');
      var on = list.indexOf(name) >= 0;
      p.classList.toggle('on', on);
      var b = p.querySelector('button');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? 'En tu consulta · Quitar' : 'Agregar a mi consulta';
    });
    if (!bar) return;
    var n = list.length;
    bar.classList.toggle('show', n > 0);
    document.body.classList.toggle('has-bar', n > 0);
    if (n > 0) {
      count.textContent = n + (n === 1 ? ' producto en tu consulta' : ' productos en tu consulta');
      send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message());
    }
  }
  prods.forEach(function (p) {
    p.querySelector('button').addEventListener('click', function () {
      var name = p.getAttribute('data-name');
      var i = list.indexOf(name);
      if (i >= 0) list.splice(i, 1); else list.push(name);
      save(list); render();
    });
  });
  if (clear) clear.addEventListener('click', function () { list = []; save(list); render(); });

  // Botón flotante de WhatsApp
  var wa = document.getElementById('wa-float');
  if (wa) wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hola ODD Distribuciones, quiero hacer una consulta.');

  // Catálogo en celular: el botón flotante se esconde al bajar y vuelve al subir
  if (wa && document.body.classList.contains('page-cat')) {
    var lastY = window.scrollY, waTick = false;
    window.addEventListener('scroll', function () {
      if (waTick) return; waTick = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, end = y + window.innerHeight >= document.documentElement.scrollHeight - 80;
        if (Math.abs(y - lastY) > 6) { document.body.classList.toggle('wa-away', y > lastY && y > 200 && !end); lastY = y; }
        waTick = false;
      });
    }, { passive: true });
  }

  // Carrusel del catálogo (celular y tablet): puntitos tocables que siguen el deslizamiento
  var car = document.querySelector('#catalogo .grid');
  if (car) {
    var cards = [].slice.call(car.querySelectorAll('.card'));
    var dots = document.createElement('div');
    dots.className = 'car-dots';
    dots.setAttribute('role', 'group');
    dots.setAttribute('aria-label', 'Categorías del catálogo');
    cards.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ver ' + (c.querySelector('h3') || {}).textContent);
      b.addEventListener('click', function () {
        car.scrollTo({ left: c.offsetLeft - car.offsetLeft - parseFloat(getComputedStyle(car).paddingLeft), behavior: 'smooth' });
      });
      dots.appendChild(b);
    });
    car.parentNode.insertBefore(dots, car.nextSibling);
    var carTick = false;
    var mark = function () {
      var x = car.scrollLeft, best = 0, d = Infinity;
      cards.forEach(function (c, i) {
        var dd = Math.abs(c.offsetLeft - car.offsetLeft - parseFloat(getComputedStyle(car).paddingLeft) - x);
        if (dd < d) { d = dd; best = i; }
      });
      if (x + car.clientWidth >= car.scrollWidth - 4) best = cards.length - 1;
      [].forEach.call(dots.children, function (b, i) { b.setAttribute('aria-current', i === best ? 'true' : 'false'); });
      carTick = false;
    };
    car.addEventListener('scroll', function () { if (!carTick) { carTick = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  render();
})();
