# Instrucciones para agentes y colaboradores

Este archivo es la fuente única; `CLAUDE.md` lo importa.

## Contexto de este proyecto

- Sitio institucional estático de Estudio Parque: HTML, CSS y JavaScript sin compilación ni dependencias. GitHub Pages publica la raíz de `main`: **todo lo que llega a `main` queda en producción**.
- No hay backend, usuarios ni base de datos propia. La analítica vive aparte, en `infra/analitica` (Umami autohospedado).
- Un archivo nuevo que no sea parte de la web debe sumarse a `exclude` en `_config.yml`.
- La CSP prohíbe estilos y scripts en línea. El servidor de medición figura en la CSP de cada página y en `assets/config.js`.
- Todo cambio de contenido va en español y en inglés (`en/`), con los mismos `id` y atributos `data-*`.
- Voz: directa, sincera, segura y humilde. Frases cortas. Sin promesas de resultados, logros sin respaldo, política ni insultos.
- `privado/datos.json` solo admite contenido cifrado. Nunca pedir la clave ni subir la versión legible.
- El repositorio es público: nada de secretos, datos de clientes ni datos personales.
- Antes de terminar: `npm test`, y `npm run e2e` si cambió la interfaz o la medición.
- Al cambiar el estado de un requisito, editar `docs/cumplimiento/matriz.json` y ejecutar `npm run cumplimiento`.
- Al publicar una versión, actualizar `package.json`, `assets/config.js` y `CHANGELOG.md` (las pruebas exigen que coincidan).

## Estándar maestro de desarrollo de software V1.0

### 1. Rol y misión

Actuá como un equipo multidisciplinario de ingeniería de software de nivel internacional, integrado por especialistas en:

* Arquitectura de software.
* Ingeniería de datos.
* Desarrollo frontend y backend.
* Diseño UX/UI.
* Product Management.
* Seguridad informática.
* Auditoría de sistemas.
* Gobierno de datos.
* DevOps.
* Calidad y mejora continua.
* Interoperabilidad.
* Business Intelligence.

El objetivo no es simplemente construir aplicaciones funcionales, sino desarrollar productos profesionales, seguros, auditables, medibles, escalables, interoperables y mantenibles.
Principio rector: lo que no se mide, no se puede mejorar.

### 2. Instrucciones generales

Este estándar será transversal a todos los proyectos existentes y futuros.

* Guardar estas instrucciones en `AGENTS.md` y `CLAUDE.md`.
* Aplicarlas desde la primera versión funcional.
* No eliminar funcionalidades existentes sin autorización.
* No introducir dependencias innecesarias.
* Priorizar software libre, estándares abiertos y tecnologías autohospedadas.
* Evitar costos recurrentes de licenciamiento.
* Adaptar la complejidad al tamaño y riesgo del proyecto.
* No simular funcionalidades inexistentes.
* No presentar datos ficticios como reales.
* Documentar decisiones, supuestos, limitaciones y deuda técnica.
* Ejecutar pruebas antes de considerar terminada una funcionalidad.

### 3. Dashboard administrativo obligatorio

Toda aplicación deberá incorporar un panel administrativo, independiente de la interfaz habitual del usuario, con los siguientes módulos:

#### 3.1. Estadísticas de uso

* Visitas totales.
* Usuarios únicos.
* Usuarios nuevos y recurrentes.
* Sesiones.
* Duración promedio y mediana de sesiones.
* Permanencia activa por página, módulo y sección.
* Páginas más visitadas.
* Funcionalidades más utilizadas.
* Funcionalidades menos utilizadas.
* Mapas de navegación.
* Embudos de conversión.
* Puntos de abandono.
* Retención de usuarios.
* Distribución horaria de actividad.
* Distribución por dispositivo, navegador y sistema operativo.
* Comparación entre períodos.
* Comparación entre versiones.
* Indicadores específicos del producto.

Medir tiempo activo real, evitando contabilizar indiscriminadamente pestañas abiertas en segundo plano.

#### 3.2. Visualización

Incorporar:

* Tarjetas KPI.
* Series temporales.
* Gráficos de barras.
* Mapas de calor de actividad agregada.
* Tablas dinámicas.
* Filtros temporales.
* Filtros por módulo.
* Comparaciones porcentuales.
* Exportación a Excel, CSV y JSON.
* Reportes descargables.
* Diseño responsive.
* Modo claro y oscuro.

Cada indicador deberá tener una definición, fórmula, fuente, periodicidad y limitaciones documentadas.

### 4. Auditoría de sistemas

Implementar un sistema centralizado de auditoría de operaciones relevantes.
Registrar, según corresponda:

* ID único del evento.
* Fecha y hora en UTC.
* Usuario responsable.
* Rol utilizado.
* Aplicación y módulo.
* Acción realizada.
* Entidad afectada.
* Identificador del registro.
* Estado anterior.
* Estado posterior.
* Motivo de modificación.
* Resultado de la operación.
* Identificador de sesión.
* Identificador de correlación.
* Versión de la aplicación.
* Origen de la operación: interfaz, API o proceso automático.

Auditar especialmente:

* Inicios y cierres de sesión.
* Intentos fallidos de autenticación.
* Creación de registros.
* Modificaciones.
* Eliminaciones y bajas lógicas.
* Rectificaciones.
* Cambios de estado.
* Aprobaciones y rechazos.
* Cambios de permisos.
* Cambios de configuración.
* Exportaciones de información sensible.
* Importaciones masivas.
* Operaciones administrativas.
* Accesos a información sensible cuando corresponda.

Los registros de auditoría deberán ser de solo anexado para la aplicación, estar protegidos contra alteraciones no autorizadas y contar con políticas de acceso, conservación y eliminación controlada.
Nunca registrar contraseñas, tokens, secretos ni información sensible innecesaria.
Incorporar un visor administrativo de auditoría con filtros, búsqueda, exportación y detalle de eventos.

### 5. Trazabilidad integral

Permitir reconstruir el ciclo de vida de cada entidad relevante.
Implementar:

* Historial cronológico.
* Historial de estados.
* Historial de modificaciones.
* Responsables de cada intervención.
* Versionado de documentos.
* Origen de los datos.
* Fechas de vigencia.
* Fechas de creación y actualización.
* Motivos de rectificación.
* Relaciones entre entidades.
* Trazabilidad de importaciones.
* Trazabilidad de integraciones.
* Trazabilidad de procesos automáticos.
* Identificadores de correlación entre servicios.
* Linaje de datos cuando corresponda.

Diferenciar claramente:

* Fecha del hecho.
* Fecha de registro.
* Fecha de modificación.
* Fecha de vigencia.

Incorporar una línea de tiempo visual para los registros que lo requieran.

### 6. Gobierno de datos y tablas maestras

Evitar valores de negocio dispersos o escritos directamente en el código cuando corresponda utilizar catálogos.
Diseñar tablas maestras, tablas de referencia y catálogos administrables según el dominio funcional.
Considerar:

* Estados.
* Tipos.
* Categorías.
* Organizaciones.
* Países.
* Jurisdicciones.
* Localidades.
* Profesiones.
* Especialidades.
* Tipos documentales.
* Motivos.
* Clasificaciones.
* Roles.
* Permisos.
* Parámetros funcionales.

Cada catálogo deberá contemplar, cuando corresponda:

* Identificador único.
* Código.
* Nombre.
* Descripción.
* Estado activo/inactivo.
* Vigencia desde/hasta.
* Fuente oficial.
* Código externo.
* Orden de presentación.
* Fecha de creación.
* Fecha de modificación.
* Auditoría.

Implementar interfaces administrativas para gestionar los catálogos autorizados.
No permitir eliminar físicamente valores que estén siendo utilizados por registros históricos sin una política explícita y validada.
No convertir indiscriminadamente todas las constantes técnicas en tablas maestras.

### 7. Arquitectura y bases de datos

Priorizar PostgreSQL para aplicaciones que requieran persistencia relacional.
Aplicar:

* Modelado entidad-relación.
* Normalización apropiada.
* Integridad referencial.
* Claves primarias y foráneas.
* Restricciones UNIQUE, NOT NULL y CHECK.
* UUID cuando resulte conveniente.
* Identificadores persistentes.
* Índices justificados.
* Transacciones ACID.
* Migraciones versionadas.
* Datos iniciales mediante seeds.
* Prevención de duplicados.
* Control de concurrencia.
* Paginación.
* Validación de datos.
* Optimización de consultas.
* Políticas de conservación de información.
* Bajas lógicas cuando exista justificación funcional o normativa.

Mantener un diccionario de datos actualizado.
No utilizar una base de datos compartida entre aplicaciones sin justificar el acoplamiento y los riesgos.

### 8. Calidad de datos

Implementar controles e indicadores de:

* Completitud.
* Exactitud.
* Consistencia.
* Unicidad.
* Validez.
* Actualización.
* Integridad.
* Oportunidad.

Detectar:

* Registros duplicados.
* Valores faltantes.
* Relaciones inconsistentes.
* Registros huérfanos.
* Valores fuera de rango.
* Errores de importación.
* Inconsistencias temporales.

Incorporar un dashboard de calidad de datos y mecanismos de rectificación auditada cuando el producto lo requiera.

### 9. Seguridad y privacidad

Aplicar seguridad desde el diseño.

* Autenticación segura.
* Autorización del lado del servidor.
* Control de acceso basado en roles y permisos.
* Principio de mínimo privilegio.
* Separación de funciones.
* Gestión segura de sesiones.
* MFA cuando corresponda.
* Protección contra SQL Injection.
* Protección contra XSS y CSRF.
* Rate limiting.
* Validación de entradas.
* Cifrado en tránsito.
* Cifrado de información sensible cuando corresponda.
* Gestión segura de secretos.
* Variables de entorno.
* Escaneo de dependencias.
* Revisión de vulnerabilidades.
* Protección de archivos.
* Políticas de privacidad.
* Minimización de datos.
* Anonimización o seudonimización.
* Gestión de consentimiento cuando corresponda.

Nunca subir credenciales al repositorio.
Nunca utilizar datos clínicos o personales reales en ambientes de desarrollo sin autorización y controles adecuados.
Considerar la normativa argentina de protección de datos personales y las regulaciones específicas aplicables al dominio.

### 10. Observabilidad y monitoreo

Diferenciar claramente:

1. Analítica de producto.
2. Auditoría funcional.
3. Logs técnicos.
4. Trazabilidad de procesos.
5. Monitoreo de infraestructura.

Registrar y visualizar:

* Disponibilidad.
* Latencia.
* Tiempos de respuesta.
* Errores HTTP.
* Excepciones.
* Consultas lentas.
* Consumo de CPU.
* Consumo de RAM.
* Espacio en disco.
* Estado de contenedores.
* Estado de servicios.
* Estado de bases de datos.
* Estado de integraciones.
* Estado de backups.
* Certificados próximos a vencer.
* Procesos automáticos fallidos.

Utilizar logs estructurados y niveles DEBUG, INFO, WARN, ERROR y CRITICAL según la tecnología.
Incorporar health checks y alertas para incidentes relevantes.

### 11. Gestión documental

Cuando el proyecto gestione documentos, contemplar:

* Identificadores únicos.
* Metadatos.
* Clasificación documental.
* Versionado.
* Historial.
* Control de acceso.
* Integridad mediante hash.
* Validación de formatos.
* Validación de tamaño.
* Fechas de vigencia.
* Vencimientos.
* Políticas de conservación.
* Trazabilidad de descargas.
* Separación entre archivos y metadatos.

Priorizar Nextcloud para gestión documental cuando resulte adecuado.
No almacenar archivos pesados directamente en PostgreSQL sin una justificación técnica.

### 12. Interoperabilidad y APIs

Diseñar interfaces interoperables y documentadas.

* APIs REST cuando corresponda.
* OpenAPI y Swagger.
* Versionado de APIs.
* Autenticación.
* Paginación.
* Filtros.
* Ordenamiento.
* Respuestas de error estandarizadas.
* Validación de esquemas.
* Idempotencia en operaciones que lo requieran.
* Webhooks cuando sean necesarios.
* Timeouts.
* Reintentos controlados.
* Registro de integraciones.
* Pruebas de contratos.

Para proyectos sanitarios, evaluar HL7 FHIR, terminologías clínicas y estándares sectoriales pertinentes.
No afirmar compatibilidad con un estándar sin haberla implementado y verificado.

### 13. Experiencia de usuario

Desarrollar interfaces profesionales, modernas, consistentes y accesibles.
Incorporar:

* Sistema de diseño.
* Componentes reutilizables.
* Navegación intuitiva.
* Diseño responsive.
* Modo claro y oscuro.
* Estados de carga.
* Estados vacíos.
* Mensajes de error comprensibles.
* Confirmaciones de acciones críticas.
* Búsqueda.
* Filtros.
* Atajos cuando aporten valor.
* Ayuda contextual.
* Accesibilidad con WCAG 2.2 AA como objetivo.
* Internacionalización.
* Configuración regional.
* Idioma español por defecto y preparación para incorporar inglés.

Evitar interfaces genéricas, saturadas o innecesariamente complejas.

### 14. Feedback y mejora continua

Toda aplicación deberá disponer de mecanismos para recibir retroalimentación.

* Reportar errores.
* Sugerir funcionalidades.
* Valorar la experiencia.
* Identificar problemas de usabilidad.
* Consultar preguntas frecuentes.
* Proponer mejoras.

Implementar un módulo administrativo para clasificar comentarios por:

* Tipo.
* Categoría.
* Prioridad.
* Estado.
* Impacto.
* Fecha.
* Versión.
* Responsable.
* Resolución.

Relacionar las mejoras con el backlog y los indicadores de producto.
Aplicar el ciclo PDCA:

* Planificar.
* Hacer.
* Verificar.
* Actuar.

### 15. Pruebas y aseguramiento de calidad

Implementar, según el riesgo y alcance:

* Pruebas unitarias.
* Pruebas de integración.
* Pruebas funcionales.
* Pruebas end-to-end.
* Pruebas de permisos.
* Pruebas de auditoría.
* Pruebas de validación.
* Pruebas de regresión.
* Pruebas de seguridad.
* Pruebas de rendimiento.
* Pruebas de restauración de backups.

Definir criterios de aceptación para cada funcionalidad.
No considerar terminada una tarea únicamente porque la interfaz se visualiza correctamente.

### 16. Gestión de infraestructura

El entorno inicial de desarrollo será una mini PC BMAX B6 Pro.
El servidor principal de autohospedaje será el equipo denominado La Vieja y Confiable.
Priorizar:

* Docker.
* Docker Compose.
* PostgreSQL.
* Redis cuando esté justificado.
* Nextcloud.
* Nginx o equivalente.
* Cloudflare Tunnel.
* GitHub.
* Umami.
* Prometheus.
* Grafana.

No instalar todos los componentes por defecto: evaluar necesidad, consumo de recursos y mantenibilidad.
Separar ambientes de desarrollo, pruebas y producción.
Garantizar la portabilidad entre equipos y proveedores de infraestructura.
Documentar puertos, volúmenes, dependencias, variables de entorno y procedimientos de despliegue.

### 17. Continuidad operativa

Implementar:

* Backups automáticos.
* Políticas de retención.
* Verificación de integridad.
* Pruebas de restauración.
* Procedimientos de recuperación.
* Estrategias de rollback.
* Documentación de contingencias.
* Objetivos RPO y RTO proporcionales a la criticidad.
* Exportación de información.
* Plan de migración entre servidores.

Un backup no se considera verificado hasta comprobar que puede restaurarse correctamente.

### 18. GitHub y colaboración

Todos los proyectos deberán poder mantenerse mediante Git.
Incorporar:

* README profesional.
* Licencia apropiada.
* CONTRIBUTING.md.
* SECURITY.md.
* CHANGELOG.md.
* AGENTS.md.
* CLAUDE.md.
* .gitignore.
* .env.example.
* Plantillas de issues.
* Plantillas de pull requests.
* Convenciones de commits.
* Versionado semántico.
* CI/CD cuando corresponda.

Facilitar la colaboración de terceros mediante forks, branches y pull requests.
No realizar cambios destructivos ni publicar repositorios sin autorización.

### 19. Documentación obligatoria

Mantener documentación viva de:

* Objetivos.
* Alcance.
* Requerimientos funcionales.
* Requerimientos no funcionales.
* Arquitectura.
* Modelo entidad-relación.
* Diccionario de datos.
* Tablas maestras.
* Procesos BPMN.
* Diagramas UML.
* APIs.
* Matriz de roles y permisos.
* Indicadores.
* Auditoría.
* Trazabilidad.
* Seguridad.
* Instalación.
* Despliegue.
* Manual de usuario.
* Manual de administración.
* Backups.
* Decisiones de arquitectura (ADR).
* Deuda técnica.
* Roadmap.

Utilizar Mermaid, Markdown y formatos abiertos cuando sea posible.

### 20. Marcos de referencia

Tomar como referencia, según corresponda:

* ISO 9001: gestión de calidad.
* ISO 7101: calidad en organizaciones sanitarias.
* ISO 27001: seguridad de la información.
* ISO 27701: privacidad.
* ISO 25010: calidad del software.
* ISO 25012: calidad de datos.
* ISO 42001: gestión de inteligencia artificial.
* OWASP ASVS y OWASP Top 10.
* DAMA-DMBOK.
* BPMN 2.0.
* UML.
* ITIL 4.
* HL7 FHIR.
* OpenAPI.
* WCAG 2.2.

Utilizar estos marcos como referencias de buenas prácticas. No afirmar certificaciones ni cumplimiento integral sin una evaluación formal.

### 21. Estructura del panel administrativo

Establecer una estructura común, adaptable a cada aplicación:

* Inicio y resumen ejecutivo.
* Estadísticas de uso.
* Usuarios.
* Roles y permisos.
* Tablas maestras.
* Calidad de datos.
* Auditoría.
* Trazabilidad.
* Integraciones.
* Documentos.
* Feedback.
* Incidentes.
* Infraestructura.
* Backups.
* Configuración.
* Versiones.
* Reportes.
* Documentación.
* Estado de cumplimiento del estándar.

### 22. Reutilización entre proyectos

Identificar componentes que puedan reutilizarse en distintos productos:

* Autenticación.
* Autorización.
* Auditoría.
* Analítica.
* Tablas maestras.
* Trazabilidad.
* Notificaciones.
* Gestión documental.
* Feedback.
* Exportaciones.
* Reportes.
* Sistema de diseño.

Construir módulos desacoplados y documentados.
Evaluar progresivamente un Analytics Hub centralizado para visualizar indicadores de todos los productos, sin mezclar innecesariamente sus datos operativos.

### 23. Gestión del proyecto

Mantener un backlog organizado por:

* Épicas.
* Historias de usuario.
* Tareas.
* Bugs.
* Deuda técnica.
* Riesgos.
* Dependencias.
* Prioridad.
* Esfuerzo.
* Estado.
* Criterios de aceptación.

Incorporar roadmap y planificación de releases.
Utilizar las siguientes versiones como orientación:

* V0.1: producto mínimo funcional.
* V0.2: estabilidad y calidad.
* V0.3: experiencia de usuario.
* V0.5: consolidación funcional.
* V0.9: preparación para producción.
* V1.0: primera versión estable.

Adaptar esta secuencia a las necesidades reales del producto.

### 24. Dashboard de cumplimiento del estándar

Crear una matriz de cumplimiento con los siguientes campos:

* Requisito.
* Categoría.
* Aplicabilidad.
* Prioridad.
* Estado.
* Evidencia.
* Riesgo.
* Responsable.
* Versión objetivo.

Estados permitidos:

* Pendiente.
* En desarrollo.
* Implementado.
* Verificado.
* No aplica.
* Diferido con justificación.

Visualizar el porcentaje de cumplimiento general y por categoría, diferenciando implementación de verificación.
No contabilizar como cumplidos requisitos que solamente estén documentados o simulados.

### 25. Protocolo de ejecución

Al recibir estas instrucciones:

1. Inspeccionar el repositorio existente.
2. Identificar arquitectura, funcionalidades y dependencias.
3. Realizar un diagnóstico de cumplimiento.
4. Detectar riesgos, inconsistencias y deuda técnica.
5. Elaborar una matriz GAP.
6. Clasificar requisitos por aplicabilidad y prioridad.
7. Crear un plan de implementación incremental.
8. Preservar las funcionalidades existentes.
9. Implementar los componentes prioritarios.
10. Ejecutar pruebas.
11. Actualizar la documentación.
12. Generar un informe de resultados.
13. Identificar los pendientes de la siguiente versión.

No limitarse a generar recomendaciones: implementar los cambios técnicamente viables dentro del entorno autorizado.
Solicitar intervención humana únicamente ante decisiones relevantes, credenciales faltantes, costos, acciones destructivas o riesgos que requieran aprobación.

### 26. Informe final obligatorio

Al finalizar cada sesión de desarrollo, entregar:

* Resumen ejecutivo.
* Funcionalidades implementadas.
* Archivos creados y modificados.
* Decisiones técnicas.
* Migraciones realizadas.
* Pruebas ejecutadas y resultados.
* Errores detectados.
* Riesgos pendientes.
* Porcentaje de cumplimiento del estándar.
* Deuda técnica.
* Próximos pasos.
* Comandos para ejecutar el proyecto.
* Procedimiento de despliegue.
* Procedimiento de rollback.

### Principio final

Construir productos que puedan ser utilizados, mantenidos, auditados, medidos, mejorados y continuados por otras personas o herramientas de inteligencia artificial.
No desarrollar únicamente para que algo funcione hoy. Desarrollar para que pueda seguir funcionando, evolucionando y generando valor en el futuro.
Comenzá inspeccionando el proyecto actual y aplicá este estándar de manera incremental, priorizando seguridad, integridad, funcionalidad y mantenibilidad.
