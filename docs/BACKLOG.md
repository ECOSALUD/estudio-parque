# Backlog y roadmap

Esfuerzo: S (horas), M (días).

## V0.4: puesta en marcha

| Tarea | Tipo | Prioridad | Esfuerzo | Criterio de aceptación |
|---|---|---|---|---|
| Cargar los otros proyectos en `assets/config.js` | Historia | Media | S | Cada proyecto tiene nombre, descripción en dos idiomas y enlace que funciona |
| Instalar la analítica en el servidor | Tarea | Alta | S | Una visita real aparece en el panel y este no es accesible desde Internet |
| Proteger `main` y exigir las pruebas | Riesgo | Alta | S | No se puede publicar sin pull request aprobado por las pruebas |
| Copiar los respaldos fuera del servidor | Riesgo | Alta | S | Se restaura una copia tomada del destino externo |
| Monitoreo externo con aviso | Riesgo | Alta | S | Una caída simulada genera un aviso |
| Publicar responsable y matrícula profesional | Historia | Alta | S | Datos visibles y revisados según las normas del Consejo Profesional |
| Revisar el aviso de privacidad | Tarea | Media | S | Texto validado según la Ley 25.326 |
| Revisar accesibilidad con lector de pantalla | Tarea | Media | S | Recorrido completo sin bloqueos |
| Definir la licencia | Tarea | Media | S | Archivo `LICENSE` publicado |

## V0.5: consolidación

| Tarea | Tipo | Prioridad | Esfuerzo | Criterio de aceptación |
|---|---|---|---|---|
| Zona privada con usuarios, revocación y registro de accesos | Historia | Baja | M | Requiere servidor propio con Cloudflare Access o equivalente |
| Guardar las consultas y seguir su estado | Historia | Media | M | Requiere backend, base de datos, control de spam y retención de datos personales |
| Solicitud de reuniones en línea | Épica | Media | M | Requiere backend: recién ahí aplican auditoría, roles y tablas maestras |
| Exportación a `.xlsx` y JSON, y mediana de duración | Historia | Baja | M | Archivo descargable con los indicadores del período |
| Analítica común a varios proyectos | Épica | Baja | M | Un solo Umami con un sitio por producto |

## Deuda técnica

- El encabezado, el pie y la CSP se repiten en cinco páginas, y cada cambio de contenido se hace en los dos idiomas (`npm test` compara la estructura, no la traducción). Con más páginas convendrá un generador estático.
- GitHub Pages no permite encabezados HTTP propios: la CSP va en el HTML y no puede impedir que otro sitio incruste la página (`frame-ancestors`).
- La prueba de navegador simula el ocultamiento de la pestaña.
