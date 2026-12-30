# Cumplimiento del estándar

Generado por `npm run cumplimiento` a partir de `matriz.json`. No editar a mano.

«Implementado» incluye lo verificado. «Verificado» exige una prueba ejecutada con resultado correcto. Lo diferido cuenta como no cumplido; lo que no aplica se excluye. Es una autoevaluación, no una certificación.

| Categoría | Implementado | Verificado |
|---|---|---|
| **General** | 66 % (23/35) | 49 % (17/35) |
| Analítica | 57 % (4/7) | 43 % (3/7) |
| Auditoría | 0 % (0/1) | 0 % (0/1) |
| Trazabilidad | — | — |
| Datos | — | — |
| Seguridad | 67 % (4/6) | 67 % (4/6) |
| Observabilidad | 50 % (2/4) | 50 % (2/4) |
| Documentos | — | — |
| Interoperabilidad | — | — |
| Experiencia | 75 % (3/4) | 75 % (3/4) |
| Feedback | 100 % (2/2) | 50 % (1/2) |
| Calidad | 100 % (2/2) | 100 % (2/2) |
| Infraestructura | 100 % (1/1) | 0 % (0/1) |
| Continuidad | 67 % (2/3) | 33 % (1/3) |
| Repositorio | 33 % (1/3) | 0 % (0/3) |
| Documentación | 100 % (2/2) | 50 % (1/2) |

## Matriz

| Requisito | Categoría | Aplicabilidad | Prioridad | Estado | Evidencia o motivo | Riesgo | Responsable | Versión |
|---|---|---|---|---|---|---|---|---|
| Medición de visitas, eventos, versión y tiempo activo por sección | Analítica | Aplica | Alta | Verificado | assets/medicion.js, pruebas/navegador.e2e.mjs | Medio | Titular del proyecto | 0.2 |
| Panel de estadísticas instalable (Umami) | Analítica | Aplica | Alta | Verificado | infra/analitica/docker-compose.yml, infra/analitica/instalar.sh | Medio | Titular del proyecto | 0.2 |
| Panel en funcionamiento con datos reales | Analítica | Aplica | Alta | Pendiente | Falta instalarlo en el servidor y activar idSitio | Alto | Titular del proyecto | 0.4 |
| Diccionario de indicadores | Analítica | Aplica | Media | Implementado | docs/INDICADORES.md | Bajo | Titular del proyecto | 0.2 |
| Exportación a CSV | Analítica | Aplica | Media | Verificado | docs/INDICADORES.md | Bajo | Titular del proyecto | 0.2 |
| Exportación a Excel y JSON desde el panel | Analítica | Aplica | Baja | Diferido con justificación | Umami exporta CSV; JSON solo por API | Bajo | Titular del proyecto | 0.5 |
| Mediana de duración de sesión | Analítica | Aplica | Baja | Diferido con justificación | Umami no la calcula; requiere consulta propia | Bajo | Titular del proyecto | 0.5 |
| Auditoría funcional de operaciones | Auditoría | No aplica | — | No aplica | El sitio no tiene usuarios ni operaciones; los cambios quedan en Git | — | — | — |
| Registro de accesos al panel de analítica | Auditoría | Aplica | Media | Pendiente | Umami no lo ofrece; se resolvería con Cloudflare Access | Medio | Titular del proyecto | 0.4 |
| Trazabilidad de entidades | Trazabilidad | No aplica | — | No aplica | No hay entidades de negocio | — | — | — |
| Tablas maestras y catálogos | Datos | No aplica | — | No aplica | No hay datos de negocio persistidos | — | — | — |
| Modelo relacional propio y migraciones | Datos | No aplica | — | No aplica | No hay base propia; Umami administra la suya | — | — | — |
| Dashboard de calidad de datos | Datos | No aplica | — | No aplica | No hay registros que controlar | — | — | — |
| Política de contenido (CSP) sin código en línea | Seguridad | Aplica | Alta | Verificado | index.html, pruebas/sitio.test.mjs, pruebas/navegador.e2e.mjs | Bajo | Titular del proyecto | 0.2 |
| Secretos fuera del repositorio y clave de fábrica reemplazada | Seguridad | Aplica | Alta | Verificado | infra/analitica/instalar.sh, infra/analitica/.env.example | Bajo | Titular del proyecto | 0.2 |
| Privacidad: aviso, minimización, No rastrear y retención de 14 meses | Seguridad | Aplica | Alta | Verificado | privacidad.html, pruebas/navegador.e2e.mjs, infra/analitica/mantenimiento.sh | Medio | Titular del proyecto | 0.2 |
| Revisión legal del aviso de privacidad (Ley 25.326) | Seguridad | Aplica | Media | Pendiente | Requiere revisión profesional | Medio | Titular del proyecto | 0.4 |
| Zona privada con contenido cifrado (AES-256-GCM) | Seguridad | Aplica | Media | Verificado | assets/privado.js, pruebas/navegador.e2e.mjs, docs/adr/0002-zona-privada-cifrada.md | Medio | Titular del proyecto | 0.5 |
| Autenticación y roles en el sitio público | Seguridad | No aplica | — | No aplica | El sitio no tiene cuentas | — | — | — |
| Segundo factor en el panel de analítica | Seguridad | Aplica | Media | Pendiente | Umami lo permite; se activa al instalar | Medio | Titular del proyecto | 0.4 |
| Registro de errores y rendimiento del sitio | Observabilidad | Aplica | Media | Verificado | assets/medicion.js | Bajo | Titular del proyecto | 0.2 |
| Controles de salud y logs estructurados de mantenimiento | Observabilidad | Aplica | Media | Verificado | infra/analitica/docker-compose.yml, infra/analitica/mantenimiento.sh | Bajo | Titular del proyecto | 0.2 |
| Monitoreo externo de disponibilidad y alertas | Observabilidad | Aplica | Alta | Pendiente | Falta elegir herramienta y canal de aviso | Alto | Titular del proyecto | 0.4 |
| Prometheus y Grafana | Observabilidad | Aplica | Baja | Diferido con justificación | Desproporcionado para una página estática; conviene uno común a todos los proyectos | Bajo | Titular del proyecto | — |
| Gestión documental | Documentos | No aplica | — | No aplica | El sitio no gestiona documentos | — | — | — |
| API propia | Interoperabilidad | No aplica | — | No aplica | No hay servicios que exponer | — | — | — |
| Diseño adaptable, modo claro y oscuro | Experiencia | Aplica | Media | Verificado | assets/estilos.css, pruebas/navegador.e2e.mjs | Bajo | Titular del proyecto | 0.2 |
| Accesibilidad WCAG 2.2 AA | Experiencia | Aplica | Media | En desarrollo | Análisis automático con axe sin infracciones; falta revisión manual con lector de pantalla | Medio | Titular del proyecto | 0.4 |
| Canal de contacto | Experiencia | Aplica | Alta | Verificado | assets/config.js, assets/consulta.js, pruebas/navegador.e2e.mjs | Bajo | Titular del proyecto | 0.4 |
| Versión en inglés | Experiencia | Aplica | Baja | Verificado | en/index.html, en/privacy.html, pruebas/navegador.e2e.mjs | Bajo | Titular del proyecto | 0.4 |
| Opinión de visitantes | Feedback | Aplica | Media | Verificado | index.html, pruebas/navegador.e2e.mjs | Bajo | Titular del proyecto | 0.2 |
| Clasificación de sugerencias y errores | Feedback | Aplica | Media | Implementado | .github/ISSUE_TEMPLATE/error.yml, .github/ISSUE_TEMPLATE/mejora.yml | Bajo | Titular del proyecto | 0.2 |
| Pruebas estáticas y de navegador | Calidad | Aplica | Alta | Verificado | pruebas/sitio.test.mjs, pruebas/navegador.e2e.mjs | Bajo | Titular del proyecto | 0.2 |
| Integración continua | Calidad | Aplica | Media | Verificado | .github/workflows/pruebas.yml | Bajo | Titular del proyecto | 0.2 |
| Ambiente de pruebas separado de producción | Infraestructura | Aplica | Media | Implementado | docs/OPERACION.md | Medio | Titular del proyecto | 0.2 |
| Respaldo automático verificado por restauración | Continuidad | Aplica | Alta | Verificado | infra/analitica/mantenimiento.sh | Bajo | Titular del proyecto | 0.2 |
| Copia del respaldo fuera del servidor | Continuidad | Aplica | Alta | Pendiente | Falta definir destino | Alto | Titular del proyecto | 0.4 |
| Procedimientos de despliegue, recuperación y reversión | Continuidad | Aplica | Alta | Implementado | docs/OPERACION.md | Medio | Titular del proyecto | 0.2 |
| Archivos de repositorio y plantillas | Repositorio | Aplica | Media | Implementado | README.md, CONTRIBUTING.md, SECURITY.md, CHANGELOG.md, AGENTS.md, CLAUDE.md, .github/pull_request_template.md | Bajo | Titular del proyecto | 0.2 |
| Licencia | Repositorio | Aplica | Media | Pendiente | Decisión del titular | Medio | Titular del proyecto | 0.4 |
| Protección de la rama main | Repositorio | Aplica | Alta | Pendiente | Se configura en GitHub; publicar en main es publicar en producción | Alto | Titular del proyecto | 0.4 |
| Documentación de arquitectura, operación, decisiones y backlog | Documentación | Aplica | Media | Implementado | docs/ARQUITECTURA.md, docs/OPERACION.md, docs/BACKLOG.md, docs/adr/0001-analitica-con-umami.md | Bajo | Titular del proyecto | 0.2 |
| Matriz de cumplimiento con porcentajes | Documentación | Aplica | Media | Verificado | herramientas/cumplimiento.mjs, pruebas/sitio.test.mjs | Bajo | Titular del proyecto | 0.2 |
