// Pruebas en navegador real. Requieren Playwright: npm install --no-save playwright && npx playwright install chromium
// Por defecto usan un servidor de medición simulado. Con UMAMI_URL y UMAMI_ID se prueban contra un Umami real.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const SITIO = 'https://estudioparque.com.ar';
const { UMAMI_URL, UMAMI_ID = '00000000-0000-4000-8000-000000000000' } = process.env;
const TIPOS = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml' };
const UMAMI_SIMULADO = `window.umami={track:(name,data)=>fetch('https://analitica.estudioparque.com.ar/api/send',
  {method:'POST',keepalive:true,body:JSON.stringify({type:'event',payload:{name,data}})})}`;

let navegador;
before(async () => { navegador = await chromium.launch(); });
after(() => navegador.close());

async function abrir({ activa = false, contacto = "contacto: { whatsapp: '', correo: '' }", proyectos = '', privado = '{}', ruta = '/', noRastrear = false, ...opciones } = {}) {
  const contexto = await navegador.newContext({
    // Umami descarta navegadores automatizados por su User-Agent.
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', ...opciones,
  });
  if (noRastrear) await contexto.addInitScript(() => Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' }));
  const envios = [], externas = [], errores = [];
  await contexto.route('**/*', async (r) => {
    const url = new URL(r.request().url());
    if (url.origin === SITIO) {
      const archivo = new URL(`..${url.pathname.replace(/\/$/, '/index.html')}`, import.meta.url);
      const hay = existsSync(archivo);
      let cuerpo = readFileSync(hay ? archivo : new URL('../404.html', import.meta.url), 'utf8');
      if (url.pathname === '/privado/datos.json') cuerpo = privado;
      if (activa && url.pathname === '/assets/config.js') cuerpo = cuerpo.replace("idSitio: ''", `idSitio: '${UMAMI_ID}'`);
      // Los datos reales de contacto y proyectos nunca se usan en las pruebas.
      if (url.pathname === '/assets/config.js') cuerpo = cuerpo.replace(/contacto: \{.*\}/, contacto).replace(/proyectos: \[[^]*?\n  \]/, `proyectos: [${proyectos}]`);
      return r.fulfill({ status: hay ? 200 : 404, body: cuerpo, contentType: `${TIPOS[hay ? archivo.pathname.split('.').pop() : 'html']}; charset=utf-8` });
    }
    externas.push(url.href);
    if (r.request().method() === 'POST') envios.push(r.request().postDataJSON());
    if (UMAMI_URL) return r.fulfill({ response: await r.fetch({ url: UMAMI_URL + url.pathname }) });
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    return r.fulfill(url.pathname === '/script.js' ? { contentType: 'text/javascript', body: UMAMI_SIMULADO } : { headers: cors, json: {} });
  });
  const pagina = await contexto.newPage();
  pagina.on('pageerror', (e) => errores.push(e.message));
  pagina.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errores.push(m.text()); });
  await pagina.goto(SITIO + ruta, { waitUntil: 'networkidle' });
  return { pagina, contexto, envios, externas, errores };
}
const eventos = (envios) => envios.map((e) => e.payload).filter((p) => p.name).map(({ name, data }) => ({ name, data }));
async function alternar(pagina, oculta) {
  await pagina.evaluate((valor) => {
    Object.defineProperty(document, 'hidden', { value: valor, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, oculta);
  await pagina.waitForTimeout(300);
}
const ocultar = (pagina) => alternar(pagina, true);

test('sin identificador no hay medición, ni pedidos externos, ni encuesta', async () => {
  const { pagina, contexto, externas, errores } = await abrir();
  await pagina.click('[data-evento=cta_servicios]');
  assert.deepEqual([externas, errores], [[], []]);
  assert.equal(await pagina.isVisible('#opinion'), false);
  await contexto.close();
});

test('con medición activa registra clics, preguntas, opinión y tiempo por sección', async () => {
  const { pagina, contexto, envios, errores } = await abrir({ activa: true });
  await pagina.waitForTimeout(2500);
  await pagina.click('[data-evento=cta_servicios]');
  await pagina.click('[data-pregunta=honorarios] summary');
  await pagina.click('[data-opinion=si]');
  assert.equal(await pagina.innerText('#opinion [role=status]'), '¡Gracias por tu respuesta!');
  await ocultar(pagina);
  const recibidos = eventos(envios);
  const buscar = (n) => recibidos.filter((e) => e.name === n);
  assert.equal(buscar('cta_servicios').length, 1);
  assert.deepEqual(buscar('pregunta_abierta').map((e) => e.data), [{ pregunta: 'honorarios' }]);
  assert.deepEqual(buscar('opinion').map((e) => e.data), [{ util: 'si' }]);
  const inicio = buscar('tiempo_activo').find((e) => e.data.seccion === 'inicio');
  assert.ok(inicio?.data.segundos >= 2 && inicio.data.segundos <= 4, JSON.stringify(recibidos));
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('la pestaña en segundo plano no suma tiempo', async () => {
  const { pagina, contexto, envios } = await abrir({ activa: true });
  const segundos = () => eventos(envios).filter((e) => e.name === 'tiempo_activo').reduce((s, e) => s + e.data.segundos, 0);
  await pagina.waitForTimeout(1500);
  await ocultar(pagina);
  const antes = segundos();
  assert.ok(antes >= 1);
  await pagina.waitForTimeout(3000); // 3 s oculta
  await alternar(pagina, false); // vuelve apenas 0,3 s
  await ocultar(pagina);
  assert.equal(segundos(), antes);
  await contexto.close();
});

test('la inactividad no suma tiempo', async () => {
  const contexto = await navegador.newContext();
  const pagina = await contexto.newPage();
  await pagina.clock.install();
  const envios = [];
  await contexto.exposeFunction('anotar', (name, data) => { envios.push({ name, data }); });
  await contexto.route('**/*', (r) => {
    const { pathname, origin } = new URL(r.request().url());
    if (origin !== SITIO) return r.fulfill({ contentType: 'text/javascript', body: 'window.umami={track:window.anotar}' });
    let body = readFileSync(new URL(`..${pathname === '/' ? '/index.html' : pathname}`, import.meta.url), 'utf8');
    if (pathname === '/assets/config.js') body = body.replace("idSitio: ''", "idSitio: 'x'");
    return r.fulfill({ body, contentType: TIPOS[pathname.split('.').pop()] ?? 'text/html' });
  });
  await pagina.goto(SITIO + '/', { waitUntil: 'networkidle' });
  await pagina.clock.runFor(120_000);
  await pagina.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await pagina.evaluate(() => 0);
  const total = envios.filter((e) => e.name === 'tiempo_activo').reduce((s, e) => s + e.data.segundos, 0);
  assert.ok(total >= 28 && total <= 31, `120 s sin interacción contaron ${total} s`);
  await contexto.close();
});

test('respeta «No rastrear»', async () => {
  const { contexto, externas } = await abrir({ activa: true, noRastrear: true });
  assert.deepEqual(externas, []);
  await contexto.close();
});

test('la guía muestra solo la lista elegida y la copia', async () => {
  const { pagina, contexto, errores } = await abrir({ permissions: ['clipboard-read', 'clipboard-write'] });
  const visibles = () => pagina.locator('[data-lista]:visible h3').allInnerTexts();
  assert.deepEqual(await visibles(), ['Voy a empezar una actividad']);
  await pagina.getByLabel('Tengo un comercio').check();
  assert.deepEqual(await visibles(), ['Tengo un comercio']);
  await pagina.click('#copiar');
  await pagina.getByText('Lista copiada').waitFor();
  const copiado = await pagina.evaluate(() => navigator.clipboard.readText());
  assert.match(copiado, /^Tengo un comercio\n- Constancias[^]*recibos de sueldo$/);
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('sin JavaScript se ven todas las listas', async () => {
  const { pagina, contexto } = await abrir({ javaScriptEnabled: false });
  assert.equal(await pagina.locator('[data-lista]:visible').count(), 4);
  assert.equal(await pagina.isVisible('#copiar'), false);
  await contexto.close();
});

test('los botones de contacto aparecen solo con datos cargados', async () => {
  const vacio = await abrir();
  assert.equal(await vacio.pagina.isVisible('#canales'), false);
  assert.equal(await vacio.pagina.isVisible('#ventanita'), false);
  await vacio.contexto.close();
  const { pagina, contexto } = await abrir({ contacto: "contacto: { whatsapp: '5491100000000', correo: 'prueba@example.com' }" });
  assert.equal(await pagina.getByText('Próximamente').count(), 0);
  await pagina.getByLabel('Vendo por internet').check();
  const canales = pagina.locator('#canales');
  const wa = await canales.getByRole('link', { name: 'Escribir por WhatsApp' }).getAttribute('href');
  assert.ok(wa.startsWith('https://wa.me/5491100000000?text=') && decodeURIComponent(wa).includes('Vendo por internet'));
  assert.match(await canales.getByRole('link', { name: 'Enviar un correo' }).getAttribute('href'), /^mailto:prueba@example\.com\?subject=/);
  await contexto.close();
});

test('el formulario valida, arma el mensaje y no manda lo escrito a la medición', async () => {
  const { pagina, contexto, envios, errores } = await abrir({ activa: true, contacto: "contacto: { whatsapp: '5491100000000', correo: '' }" });
  const enviar = pagina.getByRole('button', { name: 'Enviar por WhatsApp' });
  await pagina.click('#ventanita summary');
  await pagina.getByLabel('Nombre').fill('Persona de prueba');
  await pagina.getByLabel('Tipo de consulta').selectOption('Impuestos');
  await pagina.locator('textarea').fill('Texto & prueba');
  await enviar.click();
  assert.equal(await pagina.locator('[name=correo]').evaluate((c) => c.validationMessage), 'Dejá un correo o un teléfono.');
  assert.equal(contexto.pages().length, 1);
  await pagina.getByLabel('Teléfono').fill('11 0000-0000');
  const [nueva] = await Promise.all([contexto.waitForEvent('page'), enviar.click()]);
  await nueva.waitForURL(/wa\.me/);
  const url = new URL(nueva.url());
  assert.equal(url.pathname, '/5491100000000');
  assert.equal(url.searchParams.get('text'), 'Nombre: Persona de prueba\nTeléfono: 11 0000-0000\nTipo de consulta: Impuestos\nConsulta: Texto & prueba');
  await pagina.waitForTimeout(300);
  assert.equal(eventos(envios).filter((e) => e.name === 'contacto_whatsapp').length, 1);
  assert.doesNotMatch(JSON.stringify(envios), /Persona|0000-0000|Texto/);
  await pagina.bringToFront();
  await pagina.locator('textarea').press('Escape');
  assert.equal(await enviar.isVisible(), false);
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('el selector cambia de idioma y el formulario responde en inglés', async () => {
  const { pagina, contexto, errores } = await abrir({ contacto: "contacto: { whatsapp: '5491100000000', correo: '' }" });
  await pagina.click('.idioma');
  await pagina.waitForURL(`${SITIO}/en/`);
  assert.equal(await pagina.innerText('#tema'), 'Dark mode');
  await pagina.getByLabel('I own a shop').check();
  assert.match(decodeURIComponent(await pagina.getByRole('link', { name: 'Message us on WhatsApp' }).getAttribute('href')), /My situation: I own a shop\.$/);
  await pagina.click('#ventanita summary');
  await pagina.getByLabel('Name').fill('Test');
  await pagina.getByLabel('Email').fill('test@example.com');
  await pagina.getByLabel('Type of inquiry').selectOption({ label: 'Taxes (Impuestos)' });
  await pagina.locator('textarea').fill('Hello');
  const [nueva] = await Promise.all([contexto.waitForEvent('page'), pagina.getByRole('button', { name: 'Send by WhatsApp' }).click()]);
  await nueva.waitForURL(/wa\.me/);
  assert.equal(new URL(nueva.url()).searchParams.get('text'), 'Name: Test\nEmail: test@example.com\nType of inquiry: Taxes (Impuestos)\nQuestion: Hello');
  await pagina.bringToFront();
  await pagina.click('#ventanita summary'); // abierta, tapa el encabezado en pantallas bajas
  await pagina.click('.idioma');
  await pagina.waitForURL(`${SITIO}/`);
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('«Otros proyectos» aparece solo con datos y en el idioma de la página', async () => {
  const vacio = await abrir();
  assert.equal(await vacio.pagina.isVisible('#proyectos'), false);
  assert.equal(await vacio.pagina.isVisible('#nav-proyectos'), false);
  await vacio.contexto.close();
  const { pagina, contexto } = await abrir({ ruta: '/en/', proyectos: "{ nombre: 'Demo <b>', es: 'Hola', en: 'Hello', enlace: 'https://example.com/' }" });
  assert.equal(await pagina.innerText('#proyectos h3'), 'Demo <b>'); // el texto no se interpreta como HTML
  assert.equal(await pagina.innerText('#proyectos .tile p'), 'Hello');
  assert.equal(await pagina.getAttribute('#proyectos .tile a', 'href'), 'https://example.com/');
  assert.equal(await pagina.isVisible('#nav-proyectos'), true);
  await contexto.close();
});

test('el menú de celular abre, navega y se cierra', async () => {
  const { pagina, contexto } = await abrir({ viewport: { width: 390, height: 780 } });
  const enlace = pagina.locator('nav a[href="#preguntas"]');
  assert.equal(await enlace.isVisible(), false);
  await pagina.click('#menu');
  assert.equal(await pagina.getAttribute('#menu', 'aria-expanded'), 'true');
  await pagina.keyboard.press('Escape');
  assert.equal(await enlace.isVisible(), false);
  await pagina.click('#menu');
  await enlace.click();
  assert.equal(await enlace.isVisible(), false);
  assert.equal(new URL(pagina.url()).hash, '#preguntas');
  await pagina.locator('nav a[href="#preguntas"][aria-current]').waitFor({ state: 'attached' });
  await contexto.close();
});

test('zona privada: crea, cifra, rechaza una clave incorrecta y abre con la correcta', async () => {
  const clave = 'cinco palabras para una prueba';
  const nueva = await abrir({ ruta: '/privado/', acceptDownloads: true });
  await nueva.pagina.click('#crear');
  await nueva.pagina.getByLabel('Nombre').fill('Proyecto <b>uno</b>');
  await nueva.pagina.getByLabel('Descripción').fill('Descripción reservada');
  await nueva.pagina.getByLabel('Enlace').fill('https://example.com/uno');
  await nueva.pagina.getByLabel('Clave para cifrar').fill(clave);
  await nueva.pagina.getByLabel('Repetir la clave').fill(clave + 'x');
  await nueva.pagina.click('#editor .btn');
  assert.match(await nueva.pagina.locator('[name=repetida]').evaluate((c) => c.validationMessage), /no coinciden/);
  await nueva.pagina.getByLabel('Repetir la clave').fill(clave);
  const [descarga] = await Promise.all([nueva.pagina.waitForEvent('download'), nueva.pagina.click('#editor .btn')]);
  assert.equal(descarga.suggestedFilename(), 'datos.json');
  const privado = readFileSync(await descarga.path(), 'utf8');
  assert.doesNotMatch(privado, /reservada|example|Proyecto/);
  await nueva.contexto.close();

  const { pagina, contexto, externas, errores } = await abrir({ ruta: '/privado/', privado });
  await pagina.fill('#entrar input', 'clave equivocada');
  await pagina.click('#entrar .btn');
  await pagina.getByText('Clave incorrecta').waitFor();
  assert.equal(await pagina.isVisible('#abierto'), false);
  await pagina.fill('#entrar input', clave);
  await pagina.click('#entrar .btn');
  await pagina.locator('#abierto').waitFor();
  assert.equal(await pagina.innerText('#tarjetas h3'), 'Proyecto <b>uno</b>');
  assert.equal(await pagina.getAttribute('#tarjetas a', 'href'), 'https://example.com/uno');
  await pagina.click('#editar');
  assert.equal(await pagina.getByLabel('Descripción').inputValue(), 'Descripción reservada');
  await pagina.reload();
  assert.equal(await pagina.isVisible('#abierto'), false);
  assert.deepEqual([externas, errores], [[], []]);
  await contexto.close();
});

test('el encabezado entra en un renglón desde 561 px', async () => {
  for (const width of [561, 920, 1121, 1280]) {
    const { pagina, contexto } = await abrir({ ruta: '/en/', viewport: { width, height: 700 } });
    assert.ok(await pagina.evaluate(() => document.querySelector('header').offsetHeight) < 100, `${width} px`);
    await contexto.close();
  }
});

test('el tema elegido se aplica y se recuerda', async () => {
  const { pagina, contexto } = await abrir({ colorScheme: 'light' });
  const fondo = () => pagina.evaluate(() => getComputedStyle(document.body).backgroundColor);
  assert.equal(await fondo(), 'rgb(250, 248, 241)');
  await pagina.click('#tema');
  await pagina.reload();
  assert.equal(await fondo(), 'rgb(16, 32, 27)');
  assert.equal(await pagina.innerText('#tema'), 'Modo claro');
  await contexto.close();
});

test('sin desborde horizontal en 320 px y con página 404 propia', async () => {
  for (const ruta of ['/', '/privacidad.html', '/en/', '/en/privacy.html', '/privado/', '/no-existe']) {
    const { pagina, contexto, errores } = await abrir({ ruta, viewport: { width: 320, height: 640 } });
    assert.ok(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), ruta);
    if (ruta === '/no-existe') assert.match(await pagina.innerText('h1'), /No encontramos/);
    assert.deepEqual(errores, []);
    await contexto.close();
  }
});
