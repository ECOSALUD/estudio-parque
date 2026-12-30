# Diccionario de indicadores

Fuente de todos: base de Umami, alimentada por `assets/medicion.js`. Se actualizan en el momento. Mientras `idSitio` esté vacío no hay datos.

| Indicador | Definición y fórmula | Dónde se ve |
|---|---|---|
| Visitas a páginas | Cantidad de páginas cargadas | Resumen |
| Visitantes | Sesiones distintas. Umami las identifica con un código derivado de IP y navegador, sin cookies | Resumen |
| Rebote | Visitas con una sola página ÷ visitas | Resumen |
| Duración media | Tiempo total ÷ visitas | Resumen |
| Dispositivo, navegador, sistema, ubicación | Visitantes por cada valor | Resumen |
| Tiempo activo por sección | Suma de `segundos` del evento `tiempo_activo`, agrupada por `seccion` | Eventos |
| Interés en servicios | Evento `cta_servicios` ÷ visitantes | Eventos |
| Interés en contacto | Evento `nav_contacto` ÷ visitantes. Indicador provisorio hasta que exista un canal de contacto | Eventos |
| Preguntas consultadas | Evento `pregunta_abierta` por `pregunta` | Eventos |
| Situación de los visitantes | Eventos `preparar_*` (guía «qué tener a mano»); no cuenta la opción inicial si no se toca | Eventos |
| Interés en otros proyectos | Evento `abrir_proyecto`: total de clics, sin distinguir proyecto | Eventos |
| Interés en la ventanita | Evento `abrir_ventanita` ÷ visitantes; cuenta cada clic, también al cerrarla | Eventos |
| Consultas iniciadas | Eventos `contacto_whatsapp` y `contacto_correo` ÷ visitantes. Mide clics, no mensajes enviados | Eventos |
| Utilidad percibida | `opinion` con `util = si` ÷ total de `opinion` | Eventos |
| Velocidad de carga | LCP, INP, CLS, FCP y TTFB | Rendimiento |
| Errores | Errores de JavaScript por versión | Errores |
| Comparación entre versiones | Cualquier indicador filtrado por etiqueta (`v0.2.0`) | Filtro «tag» |

Umami incluye además retención, embudos y recorridos. Con una sola página de contenido aportan poco.

## Cómo se mide el tiempo activo

Suma segundos solo si la pestaña está visible y hubo interacción en los últimos 30 segundos. Se asigna a la sección que ocupa más altura en pantalla y se envía cuando la pestaña se oculta o se cierra.

## Limitaciones

- Los bloqueadores de publicidad y «No rastrear» reducen el conteo: son mínimos, no totales.
- Una persona con dos dispositivos cuenta como dos visitantes.
- Leer más de 30 segundos sin mover nada deja de sumar tiempo.
- Si el navegador se cierra de golpe, puede perderse el último envío.
- El panel exporta CSV, que se abre en Excel. JSON se obtiene por la API. No hay exportación nativa a `.xlsx` ni mediana de duración.
