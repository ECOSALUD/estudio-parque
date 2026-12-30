# Arquitectura

## Objetivo y alcance

Presentar los servicios del estudio y llevar a los visitantes a una consulta. Quedan fuera del alcance actual: cuentas de clientes, almacenamiento de consultas, documentos y cualquier dato fiscal o personal.

```mermaid
flowchart LR
  V[Visitante] -->|HTTPS| P[GitHub Pages: sitio estático]
  V -.->|solo si la medición está activa| T[Cloudflare Tunnel]
  T -->|/script.js y /api/send| U[Umami]
  A[Administrador] -->|red local o acceso protegido| U
  U --> D[(PostgreSQL)]
  M[Mantenimiento diario] --> D
  M --> R[Respaldos verificados]
```

Si la analítica se cae, el sitio sigue funcionando igual.

## Componentes

| Componente | Función |
|---|---|
| `index.html`, `privacidad.html`, `404.html` | Páginas |
| `en/` | Versión en inglés, con la misma estructura que la española |
| `assets/estilos.css` | Estilos; los colores de cada tema son variables en `:root` |
| `assets/tema.js` | Modo claro y oscuro |
| `assets/config.js` | Versión, contacto, otros proyectos e identificador de medición |
| `assets/consulta.js` | Guía de preparación, botones de contacto y formulario. No guarda datos: arma el mensaje y abre WhatsApp o el correo |
| `assets/portada.js` | Menú, sección actual y animación de portada |
| `privado/`, `assets/privado.js` | Zona privada: `datos.json` contiene solo texto cifrado |
| `assets/proyectos.js` | Tarjetas de «Otros proyectos» |
| `assets/medicion.js` | Eventos y tiempo activo |
| `infra/analitica` | Umami, PostgreSQL, mantenimiento y túnel opcional |
| `_config.yml` | Excluye de la publicación lo que no es la web |

El modelo de datos de la analítica pertenece a Umami y se actualiza con sus propias migraciones.

## Roles

| Rol | Permisos |
|---|---|
| Visitante | Leer el sitio |
| Colaborador de GitHub | Proponer y publicar cambios |
| `admin` de Umami | Ver estadísticas, exportar, administrar usuarios del panel |

Para consulta sin administración, crear en Umami un usuario con rol de solo lectura.

## Supuestos

- GitHub Pages publica desde la raíz de `main` con Jekyll. Se dedujo de la estructura del repositorio, no de su configuración.
- El subdominio `analitica.estudioparque.com.ar` es una propuesta: todavía no existe.
