# estudio-parque

Sitio web oficial de Estudio Parque: <https://estudioparque.com.ar>

Página estática (HTML, CSS y JavaScript, sin compilación ni dependencias) publicada con GitHub Pages, más una analítica autohospedada opcional con Umami y PostgreSQL.

## Uso local

```bash
npm start
```

Abrir <http://127.0.0.1:8080>. Requiere Python 3; las pruebas requieren Node 22 o posterior.

```bash
npm test
```

## Tablero de salud

`tablero-salud/` es una app Shiny compilada con Shinylive: R corre en el navegador. Es un resultado generado: no se edita a mano, se reemplaza la carpeta completa. Su código está en el repositorio privado `tfi-cobertura-salud-caba` (`compilar_tablero.py`). `.gitignore` descarta los `.tgz`, que el tablero necesita: agregarla con `git add -f tablero-salud`. No usa la CSP del resto del sitio, porque Shinylive necesita código en línea y WebAssembly.

## Documentación

- [Arquitectura y alcance](docs/ARQUITECTURA.md)
- [Instalación, despliegue, respaldos y reversión](docs/OPERACION.md)
- [Diccionario de indicadores](docs/INDICADORES.md)
- [Backlog, deuda técnica y roadmap](docs/BACKLOG.md)
- [Decisiones de arquitectura](docs/adr)
- [Cumplimiento del estándar](docs/cumplimiento/RESUMEN.md)
- [Cómo contribuir](CONTRIBUTING.md) y [seguridad](SECURITY.md)

La licencia está pendiente de definición: hasta entonces, el contenido conserva todos los derechos reservados.
