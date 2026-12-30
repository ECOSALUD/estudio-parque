// Controles estáticos del sitio. Sin dependencias: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { calcular } from '../herramientas/cumplimiento.mjs';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const existe = (ruta) => existsSync(new URL(`../${ruta}`, import.meta.url));
const paginas = ['index.html', 'privacidad.html', '404.html', 'en/index.html', 'en/privacy.html'];
const window = {};
new Function('window', leer('assets/config.js'))(window);
const config = window.ESTUDIO_PARQUE;

for (const pagina of paginas) {
  const html = leer(pagina);

  test(`${pagina}: estructura básica`, () => {
    assert.ok(html.includes(pagina.startsWith('en/') ? '<html lang="en">' : '<html lang="es-AR">'));
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+">/);
    assert.equal(html.match(/<h1/g)?.length, 1);
  });

  test(`${pagina}: enlaces y recursos locales existen, ids únicos`, () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, destino] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (destino.startsWith('#')) assert.ok(ids.includes(destino.slice(1)), destino);
      else if (destino.startsWith('/')) assert.ok(existe(destino.slice(1).replace(/(^|\/)$/, '$1index.html')), destino);
      else assert.ok(['https://estudioparque.com.ar/', 'https://www.arca.gob.ar', 'https://www.agip.gob.ar', 'https://www.argentina.gob.ar'].some((u) => destino.startsWith(u)), `recurso externo inesperado: ${destino}`);
    }
  });

  test(`${pagina}: la CSP admite solo el servidor de medición y no hay código en línea`, () => {
    const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
    assert.ok(csp.includes(`script-src 'self' ${config.medicion.servidor};`));
    assert.ok(csp.includes(`connect-src ${config.medicion.servidor};`));
    assert.doesNotMatch(csp, /unsafe|\*/);
    assert.doesNotMatch(html, /<style|\sstyle=|\son\w+=|<script(?![^>]*\ssrc=)/);
  });
}

test('español e inglés tienen la misma estructura y se enlazan entre sí', () => {
  const huella = (html) => [...html.slice(html.indexOf('<body>')).matchAll(/<(\w+)|\s(id|name|value|data-(?!evento="idioma)[\w-]+)="([^"]*)"/g)].map((m) => m[1] ?? `${m[2]}=${m[3]}`);
  assert.deepEqual(huella(leer('en/index.html')), huella(leer('index.html')));
  for (const [es, en] of [['index.html', 'en/index.html'], ['privacidad.html', 'en/privacy.html']]) {
    const alternas = (html) => html.match(/<link rel="alternate"[^>]+>/g);
    assert.equal(alternas(leer(es)).length, 3);
    assert.deepEqual(alternas(leer(en)), alternas(leer(es)));
  }
});

test('los datos y servicios del estudio están en la página', () => {
  const html = leer('index.html');
  for (const texto of ['Monotributo', 'Impuestos', 'E-commerce', 'Asesoramiento contable', '¿Puedo recibir atención virtual?',
    '¿Cuánto cobran?', '¿La primera reunión se paga?', '15 a 20 minutos', 'antes de empezar', 'con cita previa', 'Ingresos Brutos']) {
    assert.ok(html.includes(texto), texto);
  }
});

test('versión, dominio y sitemap coinciden', () => {
  assert.equal(config.version, JSON.parse(leer('package.json')).version);
  assert.ok(leer('CHANGELOG.md').includes(`## [${config.version}]`));
  assert.equal(config.medicion.dominios, leer('CNAME').trim());
  for (const [, url] of leer('sitemap.xml').matchAll(/<loc>https:\/\/estudioparque\.com\.ar\/([^<]*)/g)) assert.ok(existe(url.replace(/(^|\/)$/, '$1index.html')), url);
});

test('los datos de contacto, si existen, tienen formato válido', () => {
  const { whatsapp, correo } = config.contacto;
  assert.match(whatsapp, /^(\d{11,15})?$/);
  assert.match(correo, /^([^\s@?&]+@[^\s@?&]+\.[a-z]+)?$/);
});

test('cada proyecto cargado está completo y usa https', () => {
  for (const p of config.proyectos) {
    for (const campo of ['nombre', 'es', 'en']) assert.ok(p[campo]?.trim(), `${p.nombre}: falta ${campo}`);
    assert.equal(new URL(p.enlace).protocol, 'https:');
  }
});

test('zona privada: sin medición, sin indexar y con datos solo cifrados', () => {
  const html = leer('privado/index.html');
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /medicion|analitica/);
  assert.match(html, /script-src 'self'; connect-src 'self';/);
  const datos = JSON.parse(leer('privado/datos.json'));
  if (Object.keys(datos).length === 0) return;
  assert.deepEqual(Object.keys(datos).sort(), ['cifrado', 'iteraciones', 'iv', 'sal', 'version']);
  assert.ok(datos.iteraciones >= 600000);
  assert.match(datos.cifrado, /^[A-Za-z0-9+/]+=*$/);
});

test('lo que no es la web queda fuera de la publicación', () => {
  const excluidos = leer('_config.yml').match(/exclude: \[(.*)\]/)[1].split(', ');
  for (const ruta of ['AGENTS.md', 'CLAUDE.md', 'docs', 'infra', 'pruebas', 'herramientas', 'package.json']) assert.ok(excluidos.includes(ruta), ruta);
});

test('matriz de cumplimiento válida, con evidencia existente y resumen al día', () => {
  const { errores, markdown } = calcular();
  assert.deepEqual(errores, []);
  assert.equal(leer('docs/cumplimiento/RESUMEN.md'), markdown, 'ejecutar: npm run cumplimiento');
});

test('tablero de salud completo y fuera de los buscadores', () => {
  assert.match(leer('tablero-salud/index.html'), /name="robots" content="noindex"/);
  for (const ruta of ['app.json', 'shinylive-sw.js', 'shinylive/webr/R.wasm', 'shinylive/webr/packages/metadata.rds']) assert.ok(existe(`tablero-salud/${ruta}`), ruta);
  const paquetes = readdirSync(new URL('../tablero-salud/shinylive/webr/packages', import.meta.url));
  assert.ok(paquetes.some((p) => p.startsWith('plotly_') && p.endsWith('.tgz')), 'faltan los .tgz: git add -f tablero-salud');
});
