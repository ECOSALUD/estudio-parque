# Operación

## Instalar la analítica

Requisitos: Docker con Compose, `curl`, `openssl` y `python3`. En las pruebas, los tres contenedores usaron unos 200 MB de RAM en reposo.

```bash
cd infra/analitica && ./instalar.sh
```

El instalador genera los secretos en `.env`, levanta los servicios, reemplaza la clave de fábrica y muestra la clave nueva y el identificador del sitio. Para usar otro puerto: `UMAMI_PUERTO=3100 ./instalar.sh`.

Después:

1. Guardar la clave, entrar al panel y activar el segundo factor.
2. En Cloudflare, crear un túnel, copiar su token en `TUNNEL_TOKEN` dentro de `.env` y ejecutar `docker compose --profile tunel up -d`.
3. Publicar en `analitica.estudioparque.com.ar` **solo** las rutas `/script.js` y `/api/send`, con destino `http://umami:3000`. El panel queda en la red local. Para verlo desde afuera, protegerlo con Cloudflare Access.
4. Poner el identificador en `idSitio` (`assets/config.js`) y publicar el cambio.
5. Visitar el sitio y comprobar que la visita aparece en el panel.

| Elemento | Valor |
|---|---|
| Puerto | `127.0.0.1:3000`; nunca abrirlo en el router |
| Volumen | `estudio-parque-analitica_datos` |
| Respaldos | `infra/analitica/respaldos` (`RESPALDOS_DIR`) |
| Variables | `infra/analitica/.env.example` |

Para un ambiente de pruebas en otro equipo se usa la misma instalación. En el mismo equipo hace falta otro nombre de proyecto (`COMPOSE_PROJECT_NAME`), otra carpeta y otro puerto. No activar `idSitio` de pruebas en producción.

## Respaldos

El servicio `mantenimiento` hace un ciclo por día: respalda, **restaura la copia en una base temporal para comprobarla** y elimina eventos de más de 14 meses y respaldos de más de 30 días. Si falla, registra `CRITICAL`, reintenta en una hora y a las 26 horas sin éxito el contenedor figura `unhealthy`. Todavía nadie recibe un aviso automático.

RPO: 24 horas. RTO estimado: 1 hora, sin medir en el servidor real. Los respaldos quedan en el mismo equipo: copiar esa carpeta a otro lugar es tarea pendiente.

Hacer y verificar un respaldo ahora:

```bash
docker compose exec mantenimiento sh /mantenimiento.sh respaldar
```

```bash
docker compose exec mantenimiento sh /mantenimiento.sh verificar
```

Restaurar (la base actual se conserva con el nombre `umami_previa_<fecha>`):

```bash
docker compose stop umami
```

```bash
docker compose exec mantenimiento sh /mantenimiento.sh restaurar umami-AAAAMMDDTHHMMSSZ.dump
```

```bash
docker compose up -d --wait umami
```

Para migrar de servidor: copiar `infra/analitica` con su `.env` y sus respaldos, ejecutar `docker compose up -d --wait` y restaurar el último respaldo.

## Desplegar el sitio

Integrar el cambio en `main` mediante pull request: GitHub Pages lo publica solo. Antes, ejecutar `npm test` y, si cambió la interfaz o la medición, `npm run e2e`.

## Revertir

Sitio: revertir el commit y publicar.

```bash
git revert <commit>
```

Apagar solo la medición: dejar `idSitio: ''` y publicar.

Umami: respaldar antes de actualizar. Volver atrás requiere restaurar ese respaldo además de la imagen anterior, porque las migraciones no se deshacen.

## Contingencias

| Situación | Qué hacer |
|---|---|
| El panel no abre | `docker compose ps` y `docker compose logs umami` |
| No llegan visitas | Revisar túnel, `idSitio` y consola del navegador (CSP) |
| `mantenimiento` en `unhealthy` | `docker compose logs mantenimiento` y espacio en disco |
| Clave del panel perdida | Restablecerla según la documentación de Umami |
