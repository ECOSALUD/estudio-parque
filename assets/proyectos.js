// Tarjetas de «Otros proyectos», a partir de la lista de assets/config.js.
(function () {
  var seccion = document.getElementById('proyectos');
  var proyectos = window.ESTUDIO_PARQUE.proyectos;
  if (!seccion || !proyectos.length) return;
  var ingles = document.documentElement.lang === 'en';

  proyectos.forEach(function (proyecto) {
    var tarjeta = document.createElement('article');
    var nombre = document.createElement('h3');
    var descripcion = document.createElement('p');
    var enlace = document.createElement('a');
    tarjeta.className = 'tile';
    nombre.textContent = proyecto.nombre;
    descripcion.textContent = ingles ? proyecto.en : proyecto.es;
    enlace.href = proyecto.enlace;
    enlace.textContent = (ingles ? 'Visit ' : 'Visitar ') + proyecto.nombre;
    enlace.rel = 'noopener';
    enlace.dataset.evento = 'abrir_proyecto';
    tarjeta.append(nombre, descripcion, enlace);
    seccion.querySelector('.grid').append(tarjeta);
  });
  seccion.hidden = false;
  document.getElementById('nav-proyectos').hidden = false;
})();
