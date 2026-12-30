// Zona privada: el contenido se cifra y se descifra acá. La clave no se envía ni se guarda. Ver docs/adr/0002.
(function () {
  var ITERACIONES = 600000;
  var id = function (x) { return document.getElementById(x); };
  var entrar = id('entrar'), editor = id('editor'), abierto = id('abierto'), crear = id('crear');
  var proyectos = [], guardado = null;

  function avisar(texto) { id('aviso').textContent = texto; }
  function aBase64(bytes) { return btoa(Array.from(new Uint8Array(bytes), function (b) { return String.fromCharCode(b); }).join('')); }
  function deBase64(texto) { return Uint8Array.from(atob(texto), function (c) { return c.charCodeAt(0); }); }

  async function derivar(clave, sal, iteraciones) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteraciones }, base,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifrar(datos, clave) {
    var sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await derivar(clave, sal, ITERACIONES), new TextEncoder().encode(JSON.stringify(datos)));
    return { version: 1, iteraciones: ITERACIONES, sal: aBase64(sal), iv: aBase64(iv), cifrado: aBase64(cifrado) };
  }
  async function descifrar(sobre, clave) {
    var llave = await derivar(clave, deBase64(sobre.sal), sobre.iteraciones);
    var claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64(sobre.iv) }, llave, deBase64(sobre.cifrado));
    return JSON.parse(new TextDecoder().decode(claro));
  }

  function mostrar() {
    id('tarjetas').replaceChildren.apply(id('tarjetas'), proyectos.map(function (p) {
      var tarjeta = document.createElement('article'), nombre = document.createElement('h3');
      var descripcion = document.createElement('p'), enlace = document.createElement('a');
      tarjeta.className = 'tile';
      nombre.textContent = p.nombre;
      descripcion.textContent = p.descripcion;
      tarjeta.append(nombre, descripcion);
      if (/^https?:\/\//i.test(p.enlace)) {
        enlace.href = p.enlace;
        enlace.rel = 'noopener noreferrer';
        enlace.textContent = 'Abrir ' + p.nombre;
        tarjeta.append(enlace);
      }
      return tarjeta;
    }));
    entrar.hidden = true;
    abierto.hidden = false;
  }

  function agregarFila(p) {
    var fila = document.createElement('fieldset'), quitar = document.createElement('button');
    [['Nombre', 'nombre', 'text', true], ['Descripción', 'descripcion', 'text', false], ['Enlace', 'enlace', 'url', false]].forEach(function (c) {
      var etiqueta = document.createElement('label'), campo = document.createElement('input');
      campo.type = c[2];
      campo.dataset.campo = c[1];
      campo.required = c[3];
      campo.value = p[c[1]] || '';
      if (c[2] === 'url') campo.placeholder = 'https://';
      etiqueta.append(c[0], campo);
      fila.append(etiqueta);
    });
    quitar.type = 'button';
    quitar.className = 'tema';
    quitar.textContent = 'Quitar';
    quitar.addEventListener('click', function () { fila.remove(); });
    fila.append(quitar);
    id('filas').append(fila);
  }
  function abrirEditor() {
    id('filas').replaceChildren();
    (proyectos.length ? proyectos : [{}]).forEach(agregarFila);
    abierto.hidden = crear.hidden = true;
    editor.hidden = false;
    avisar('');
  }

  entrar.addEventListener('submit', async function (e) {
    e.preventDefault();
    var campo = entrar.elements.clave, boton = entrar.querySelector('button');
    boton.disabled = true;
    avisar('Descifrando…');
    try {
      proyectos = await descifrar(guardado, campo.value);
      avisar('');
      mostrar();
    } catch (error) {
      avisar('Clave incorrecta.');
    }
    campo.value = '';
    boton.disabled = false;
  });

  editor.addEventListener('input', function () { editor.elements.repetida.setCustomValidity(''); });
  editor.addEventListener('submit', async function (e) {
    e.preventDefault();
    var clave = editor.elements.clave, repetida = editor.elements.repetida;
    if (clave.value !== repetida.value) {
      repetida.setCustomValidity('Las claves no coinciden.');
      repetida.reportValidity();
      return;
    }
    proyectos = Array.from(id('filas').children, function (fila) {
      var p = {};
      fila.querySelectorAll('[data-campo]').forEach(function (c) { p[c.dataset.campo] = c.value.trim(); });
      return p;
    });
    avisar('Cifrando…');
    var archivo = new Blob([JSON.stringify(await cifrar(proyectos, clave.value)) + '\n'], { type: 'application/json' });
    var descarga = document.createElement('a');
    descarga.href = URL.createObjectURL(archivo);
    descarga.download = 'datos.json';
    descarga.click();
    setTimeout(function () { URL.revokeObjectURL(descarga.href); }, 10000);
    clave.value = repetida.value = '';
    editor.hidden = true;
    avisar('Listo, archivo cifrado.');
    id('subir').hidden = false;
  });
  id('agregar').addEventListener('click', function () { agregarFila({}); });
  id('editar').addEventListener('click', abrirEditor);
  crear.addEventListener('click', abrirEditor);
  id('bloquear').addEventListener('click', function () { location.reload(); });
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); }); // no quedar abierto al volver atrás

  if (!window.isSecureContext) { avisar('Esta sección solo funciona con conexión segura (https).'); return; }
  fetch('/privado/datos.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (sobre) {
    guardado = sobre;
    if (sobre.cifrado) { entrar.hidden = false; return; }
    avisar('Todavía no hay nada publicado acá.');
    crear.hidden = false;
  }).catch(function () { avisar('No se pudo cargar el contenido. Probá de nuevo.'); });
})();
