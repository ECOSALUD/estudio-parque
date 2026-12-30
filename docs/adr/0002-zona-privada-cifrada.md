# ADR 0002: zona privada con cifrado en el navegador

Fecha: 2026-12-30. Estado: propuesta, sujeta a aprobación del titular.

## Contexto

El titular quiere una sección privada para otros proyectos. El sitio es estático y su repositorio es público: cualquier control hecho solo con JavaScript se saltea leyendo el código.

## Decisión

Publicar los datos cifrados con AES-256-GCM y una clave derivada de la contraseña con PBKDF2-SHA-256 (600.000 iteraciones, sal aleatoria). Se cifra y se descifra en el navegador. La contraseña no se envía ni se guarda.

## Límites

- La existencia de la zona es pública; el contenido, no.
- El archivo cifrado puede descargarse y atacarse sin límite de intentos: la protección depende de una contraseña larga.
- No hay usuarios, registro de accesos ni revocación. Cambiar la contraseña no protege las versiones anteriores, que quedan en el historial de Git.
- Los sitios enlazados no quedan protegidos: cada uno necesita su propio control de acceso.
- No apto para credenciales ni datos de clientes.

## Alternativa

Servidor propio con Cloudflare Access: suma identidad, revocación y registro. Conviene cuando el servidor esté operativo.
