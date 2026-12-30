// Guía «qué tener a mano» y botones de contacto. Sin JavaScript se ven todas las listas.
(function () {
  var opciones = document.getElementById('situacion');
  if (!opciones) return;
  var listas = document.querySelectorAll('[data-lista]');
  var canales = document.getElementById('canales');
  var contacto = window.ESTUDIO_PARQUE.contacto;
  var copiado = document.getElementById('copiado');
  var enlaces = [];

  function elegida() {
    var valor = opciones.querySelector('input:checked').value;
    return document.querySelector('[data-lista="' + valor + '"]');
  }
  function titulo() { return elegida().querySelector('h3').textContent; }

  function agregarCanal(texto, evento, armarUrl) {
    var enlace = document.createElement('a');
    enlace.className = 'btn';
    enlace.textContent = texto;
    enlace.dataset.evento = evento;
    canales.append(enlace, ' ');
    enlaces.push(function () { enlace.href = armarUrl(); });
  }
  function mensaje() { return 'Hola, quiero coordinar una reunión de orientación. Mi situación: ' + titulo() + '.'; }

  if (contacto.whatsapp) {
    agregarCanal('Escribir por WhatsApp', 'contacto_whatsapp', function () {
      return 'https://wa.me/' + contacto.whatsapp + '?text=' + encodeURIComponent(mensaje());
    });
  }
  if (contacto.correo) {
    agregarCanal('Enviar un correo', 'contacto_correo', function () {
      return 'mailto:' + contacto.correo + '?subject=' + encodeURIComponent('Consulta desde el sitio') + '&body=' + encodeURIComponent(mensaje());
    });
  }
  if (enlaces.length) {
    canales.previousElementSibling.textContent = 'Escribinos y coordinamos una reunión de orientación, virtual o presencial.';
    canales.hidden = false;
  }

  function actualizar() {
    listas.forEach(function (lista) { lista.hidden = lista !== elegida(); });
    enlaces.forEach(function (armar) { armar(); });
    copiado.textContent = '';
  }
  opciones.addEventListener('change', actualizar);
  opciones.hidden = false;
  actualizar();

  if (navigator.clipboard) {
    var boton = document.getElementById('copiar');
    boton.hidden = false;
    boton.addEventListener('click', function () {
      var renglones = Array.from(elegida().querySelectorAll('li'), function (li) { return '- ' + li.textContent; });
      navigator.clipboard.writeText([titulo()].concat(renglones).join('\n')).then(
        function () { copiado.textContent = 'Lista copiada.'; },
        function () { copiado.textContent = 'No se pudo copiar. Seleccioná el texto manualmente.'; });
    });
  }
})();
