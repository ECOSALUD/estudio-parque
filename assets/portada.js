// Menú, sección actual y portada animada.
(function () {
  var cabecera = document.querySelector('header'), boton = document.getElementById('menu'), nav = document.getElementById('navegacion');

  function alternar(abrir) {
    cabecera.classList.toggle('abierto', abrir);
    boton.setAttribute('aria-expanded', String(abrir));
  }
  cabecera.classList.add('con-menu');
  boton.hidden = false;
  boton.addEventListener('click', function () { alternar(!cabecera.classList.contains('abierto')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) alternar(false); });
  cabecera.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cabecera.classList.contains('abierto')) { alternar(false); boton.focus(); }
  });

  // Resalta en el menú la sección que cruza el centro de la pantalla.
  var vigia = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      var enlace = nav.querySelector('a[href="#' + entrada.target.id + '"]');
      if (!enlace) return;
      if (entrada.isIntersecting) enlace.setAttribute('aria-current', 'true');
      else enlace.removeAttribute('aria-current');
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(function (s) { vigia.observe(s); });

  // Portada: números desordenados que se acomodan en columnas y se apartan del cursor.
  var lienzo = document.getElementById('numeros'), pincel = lienzo.getContext('2d');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');
  var numeros = [], ancho, alto, puntero = null, cuadro = 0, visible = true;

  function preparar() {
    var escala = Math.min(devicePixelRatio || 1, 2), paso = 44;
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    pincel.setTransform(escala, 0, 0, escala, 0, 0);
    pincel.font = '20px Georgia, serif';
    pincel.textAlign = 'center';
    numeros = [];
    for (var x = paso / 2; x < ancho; x += paso) {
      for (var y = paso / 2; y < alto; y += paso) {
        numeros.push({ x: quieto.matches ? x : Math.random() * ancho, y: quieto.matches ? y : Math.random() * alto,
          destinoX: x, destinoY: y, cifra: Math.floor(Math.random() * 10), dorado: Math.random() < 0.12, ritmo: 0.015 + Math.random() * 0.03 });
      }
    }
  }
  function dibujar() {
    pincel.clearRect(0, 0, ancho, alto);
    var movimiento = false;
    numeros.forEach(function (n) {
      var x = n.destinoX, y = n.destinoY;
      if (puntero) {
        var dx = x - puntero.x, dy = y - puntero.y, distancia = Math.hypot(dx, dy) || 1;
        if (distancia < 130) { x += dx / distancia * (130 - distancia) * 0.6; y += dy / distancia * (130 - distancia) * 0.6; }
      }
      n.x += (x - n.x) * (puntero ? 0.12 : n.ritmo);
      n.y += (y - n.y) * (puntero ? 0.12 : n.ritmo);
      if (Math.abs(x - n.x) + Math.abs(y - n.y) > 0.2) movimiento = true;
      pincel.fillStyle = n.dorado ? 'rgba(230,217,174,.75)' : 'rgba(250,248,241,.2)';
      pincel.fillText(n.cifra, n.x, n.y + 7);
    });
    return movimiento;
  }
  function animar() { cuadro = visible && !document.hidden && dibujar() ? requestAnimationFrame(animar) : 0; }
  function despertar() { if (!cuadro && !quieto.matches) cuadro = requestAnimationFrame(animar); }
  function reiniciar() { preparar(); if (quieto.matches) dibujar(); else despertar(); }

  var portada = lienzo.parentElement;
  portada.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = lienzo.getBoundingClientRect();
    puntero = { x: e.clientX - r.left, y: e.clientY - r.top };
    despertar();
  });
  portada.addEventListener('pointerleave', function () { puntero = null; despertar(); });
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) despertar(); }).observe(lienzo);
  document.addEventListener('visibilitychange', despertar);
  quieto.addEventListener('change', reiniciar);
  new ResizeObserver(function () { if (lienzo.clientWidth !== ancho || lienzo.clientHeight !== alto) reiniciar(); }).observe(lienzo);
  reiniciar();
})();
