# ADR 0001: analítica con Umami y sin backend propio

Fecha: 2026-12-28. Estado: propuesta, sujeta a aprobación del titular.

## Contexto

El estándar exige panel administrativo, métricas y observabilidad desde la primera versión. El proyecto es una página estática sin usuarios ni datos de negocio.

## Decisión

Mantener el sitio estático en GitHub Pages y usar Umami autohospedado con PostgreSQL como panel administrativo. Agregar solo lo que Umami no trae: tiempo activo por sección, respaldo verificado y retención.

## Alternativas

- **Panel y backend propios:** semanas de desarrollo y una superficie de ataque nueva para una sola página.
- **Google Analytics:** contradice la preferencia por software libre y autohospedado.
- **Prometheus y Grafana dedicados:** desproporcionados; tienen sentido compartidos entre proyectos.

## Consecuencias

- Los módulos de usuarios, auditoría, trazabilidad y catálogos no aplican hasta que haya backend.
- La medición depende del servidor propio; si se cae, se pierden visitas registradas, pero el sitio sigue en línea.
