// Guía «qué tener a mano» y botones de contacto. Sin JavaScript se ven todas las listas.
(function () {
  var opciones = document.getElementById('situacion');
  if (!opciones) return;
  var listas = document.querySelectorAll('[data-lista]');
  var canales = document.getElementById('canales');
  var contacto = window.ESTUDIO_PARQUE.contacto;
  var copiado = document.getElementById('copiado');
  var enlaces = [];

  var ventanita = document.getElementById('ventanita');
  var formulario = document.getElementById('consulta');

  function t(es, en) { return document.documentElement.lang === 'en' ? en : es; }
  function elegida() {
    var valor = opciones.querySelector('input:checked').value;
    return document.querySelector('[data-lista="' + valor + '"]');
  }
  function titulo() { return elegida().querySelector('h3').textContent; }

  function saludo() { return t('Hola, quiero coordinar una reunión de orientación. Mi situación: ', 'Hello, I would like to arrange an introductory meeting. My situation: ') + titulo() + '.'; }
  function redactar() {
    var datos = new FormData(formulario);
    return [[t('Nombre', 'Name'), 'nombre'], [t('Correo', 'Email'), 'correo'], [t('Teléfono', 'Phone'), 'telefono'],
      [t('Tipo de consulta', 'Type of inquiry'), 'tipo'], [t('Consulta', 'Question'), 'consulta']]
      .filter(function (campo) { return datos.get(campo[1]).trim(); })
      .map(function (campo) { return campo[0] + ': ' + datos.get(campo[1]).trim(); }).join('\n');
  }
  function crearEnlace(texto, evento) {
    var enlace = document.createElement('a');
    enlace.className = 'btn';
    enlace.textContent = texto;
    enlace.dataset.evento = evento;
    return enlace;
  }

  // Cada canal suma un enlace directo en «Contacto» y un botón de envío en el formulario.
  function agregarCanal(nombre, evento, armarUrl) {
    var enlace = crearEnlace(nombre === 'WhatsApp' ? t('Escribir por WhatsApp', 'Message us on WhatsApp') : t('Enviar un correo', 'Send an email'), evento);
    canales.append(enlace, ' ');
    enlaces.push(function () { enlace.href = armarUrl(saludo()); });

    var boton = document.createElement('button');
    boton.className = 'btn';
    boton.textContent = t('Enviar por ', 'Send by ') + nombre;
    document.getElementById('enviar').append(boton);
    boton.addEventListener('click', function (e) {
      e.preventDefault();
      var correo = formulario.elements.correo;
      var sinDatos = !correo.value.trim() && !formulario.elements.telefono.value.trim();
      correo.setCustomValidity(sinDatos ? t('Dejá un correo o un teléfono.', 'Leave an email or a phone number.') : '');
      if (!formulario.reportValidity()) return;
      // Un enlace temporal abre la aplicación y registra solo el evento, nunca lo escrito.
      var salida = crearEnlace('', evento);
      salida.href = armarUrl(redactar());
      if (nombre === 'WhatsApp') { salida.target = '_blank'; salida.rel = 'noopener'; }
      document.body.append(salida);
      salida.click();
      salida.remove();
    });
  }

  if (contacto.whatsapp) {
    agregarCanal('WhatsApp', 'contacto_whatsapp', function (texto) {
      return 'https://wa.me/' + contacto.whatsapp + '?text=' + encodeURIComponent(texto);
    });
  }
  if (contacto.correo) {
    agregarCanal(t('correo', 'email'), 'contacto_correo', function (texto) {
      return 'mailto:' + contacto.correo + '?subject=' + encodeURIComponent(t('Consulta desde el sitio', 'Inquiry from the website')) + '&body=' + encodeURIComponent(texto.replace(/\n/g, '\r\n'));
    });
  }
  if (enlaces.length) {
    canales.previousElementSibling.textContent = t('Escribinos y coordinamos una reunión de orientación, virtual o presencial.', 'Write to us and we will arrange an introductory meeting, online or in person.');
    canales.hidden = false;
    ventanita.hidden = false;
    formulario.addEventListener('input', function () { formulario.elements.correo.setCustomValidity(''); });
    ventanita.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ventanita.open) { ventanita.open = false; ventanita.querySelector('summary').focus(); }
    });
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
        function () { copiado.textContent = t('Lista copiada.', 'List copied.'); },
        function () { copiado.textContent = t('No se pudo copiar. Seleccioná el texto manualmente.', 'Could not copy. Please select the text manually.'); });
    });
  }
})();
