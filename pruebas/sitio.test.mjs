// Controles estáticos del sitio. Sin dependencias: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { calcular } from '../herramientas/cumplimiento.mjs';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const existe = (ruta) => existsSync(new URL(`../${ruta}`, import.meta.url));
const paginas = ['index.html', 'privacidad.html', '404.html'];
const window = {};
new Function('window', leer('assets/config.js'))(window);
const config = window.ESTUDIO_PARQUE;

for (const pagina of paginas) {
  const html = leer(pagina);

  test(`${pagina}: estructura básica`, () => {
    assert.match(html, /<html lang="es-AR">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+">/);
    assert.equal(html.match(/<h1/g)?.length, 1);
  });

  test(`${pagina}: enlaces y recursos locales existen, ids únicos`, () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, destino] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (destino.startsWith('#')) assert.ok(ids.includes(destino.slice(1)), destino);
      else if (destino.startsWith('/')) assert.ok(existe(destino === '/' ? 'index.html' : destino.slice(1)), destino);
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

test('se conserva el contenido publicado originalmente', () => {
  const html = leer('index.html');
  for (const texto of ['Monotributo', 'Impuestos', 'E-commerce', 'Asesoramiento contable', '¿Puedo recibir atención virtual?',
    '¿Cómo se definen los honorarios?', '¿La primera reunión tiene costo?', 'con cita previa', 'solicitud de reuniones']) {
    assert.ok(html.includes(texto), texto);
  }
});

test('versión, dominio y sitemap coinciden', () => {
  assert.equal(config.version, JSON.parse(leer('package.json')).version);
  assert.ok(leer('CHANGELOG.md').includes(`## [${config.version}]`));
  assert.equal(config.medicion.dominios, leer('CNAME').trim());
  for (const [, url] of leer('sitemap.xml').matchAll(/<loc>https:\/\/estudioparque\.com\.ar\/([^<]*)/g)) assert.ok(existe(url || 'index.html'), url);
});

test('los datos de contacto, si existen, tienen formato válido', () => {
  const { whatsapp, correo } = config.contacto;
  assert.match(whatsapp, /^(\d{11,15})?$/);
  assert.match(correo, /^([^\s@?&]+@[^\s@?&]+\.[a-z]+)?$/);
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
