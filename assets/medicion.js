// Medición de uso con Umami. Indicadores definidos en docs/INDICADORES.md.
(function () {
  var INACTIVIDAD_MS = 30000; // sin interacción por 30 s, el tiempo deja de contar

  var config = window.ESTUDIO_PARQUE;
  var medicion = config.medicion;
  var noRastrear = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  if (!medicion.idSitio || noRastrear || medicion.dominios.split(',').indexOf(location.hostname) < 0) return;

  var guion = document.createElement('script');
  guion.src = medicion.servidor + '/script.js';
  guion.dataset.websiteId = medicion.idSitio;
  guion.dataset.domains = medicion.dominios;
  guion.dataset.tag = guion.dataset.release = 'v' + config.version; // permite comparar versiones
  guion.dataset.doNotTrack = guion.dataset.excludeSearch = 'true';
  guion.dataset.performance = guion.dataset.errors = 'true';
  guion.addEventListener('load', activar);
  document.head.appendChild(guion); // si el servidor no responde, el sitio sigue igual

  function t(es, en) { return document.documentElement.lang === 'en' ? en : es; }
  function registrar(nombre, datos) { window.umami.track(nombre, datos); }

  function activar() {
    if (!window.umami) return;
    var estado = document.getElementById('estado-medicion');
    if (estado) estado.textContent = t('La medición está activa en esta visita.', 'Measurement is active for this visit.');
    medirTiempo();

    document.addEventListener('click', function (e) {
      var enlace = e.target.closest('[data-evento]');
      if (enlace) registrar(enlace.dataset.evento);
    });
    document.querySelectorAll('[data-pregunta]').forEach(function (pregunta) {
      pregunta.addEventListener('toggle', function () {
        if (pregunta.open) registrar('pregunta_abierta', { pregunta: pregunta.dataset.pregunta });
      });
    });

    var opinion = document.getElementById('opinion');
    if (!opinion) return;
    opinion.hidden = false;
    opinion.addEventListener('click', function (e) {
      var valor = e.target.dataset.opinion;
      if (!valor) return;
      registrar('opinion', { util: valor });
      opinion.querySelector('div').hidden = true;
      opinion.querySelector('[role=status]').textContent = t('¡Gracias por tu respuesta!', 'Thanks for your answer!');
    });
  }

  // Tiempo activo: pestaña visible e interacción reciente, asignado a la sección que ocupa más pantalla.
  function medirTiempo() {
    var secciones = document.querySelectorAll('[data-seccion]');
    var acumulado = {};
    var anterior = performance.now();
    var interaccion = anterior;

    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(function (tipo) {
      addEventListener(tipo, function () { interaccion = performance.now(); }, { passive: true });
    });

    function visible() {
      var mejor = null, maximo = 0;
      secciones.forEach(function (s) {
        var r = s.getBoundingClientRect();
        var alto = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (alto > maximo) { maximo = alto; mejor = s.dataset.seccion; }
      });
      return mejor;
    }
    function contar() {
      var ahora = performance.now();
      var lapso = Math.min(ahora - anterior, 2000); // tope: equipo suspendido o temporizador demorado
      anterior = ahora;
      var seccion = visible();
      if (seccion && ahora - interaccion < INACTIVIDAD_MS) acumulado[seccion] = (acumulado[seccion] || 0) + lapso;
    }
    setInterval(function () { if (!document.hidden) contar(); }, 1000);

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { anterior = interaccion = performance.now(); return; }
      contar();
      Object.keys(acumulado).forEach(function (seccion) {
        var segundos = Math.round(acumulado[seccion] / 1000);
        if (segundos >= 1) registrar('tiempo_activo', { seccion: seccion, segundos: segundos });
      });
      acumulado = {};
    });
  }
})();
