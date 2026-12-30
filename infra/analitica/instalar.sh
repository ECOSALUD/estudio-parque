#!/usr/bin/env bash
# Primera instalación: genera secretos, levanta los servicios, cambia la clave
# de fábrica del panel y registra el sitio. Requiere docker, curl, openssl y python3.
set -euo pipefail
cd "$(dirname "$0")"
umask 077

if [ -e .env ]; then
  echo "Ya existe .env: la instalación inicial está hecha. Para actualizar: docker compose up -d" >&2
  exit 1
fi
sed -e "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" \
    -e "s/^APP_SECRET=.*/APP_SECRET=$(openssl rand -hex 32)/" \
    -e "s/^UMAMI_PUERTO=.*/UMAMI_PUERTO=${UMAMI_PUERTO:-3000}/" .env.example > .env
mkdir -p respaldos
docker compose up -d --wait db umami

url="http://127.0.0.1:${UMAMI_PUERTO:-3000}/api"
campo() { python3 -c 'import json,sys
d=json.load(sys.stdin)
for k in sys.argv[1].split("."): d=d[k]
print(d)' "$1"; }
enviar() { # ruta; cuerpo por stdin, para que las claves no aparezcan en la lista de procesos
  curl -fsS --noproxy '*' -H 'Content-Type: application/json' ${token:+-H "Authorization: Bearer $token"} --data @- "$url/$1"
}

clave=$(openssl rand -hex 12)
token=$(printf '{"username":"admin","password":"umami"}' | enviar auth/login | campo token)
printf '{"currentPassword":"umami","newPassword":"%s"}' "$clave" | enviar me/password >/dev/null
# Umami invalida el token al cambiar la clave: hay que volver a entrar.
token=
token=$(printf '{"username":"admin","password":"%s"}' "$clave" | enviar auth/login | campo token)
id=$(printf '{"name":"Estudio Parque","domain":"estudioparque.com.ar"}' | enviar websites | campo id)
docker compose up -d mantenimiento

cat <<FIN

Panel:    http://127.0.0.1:${UMAMI_PUERTO:-3000}
Usuario:  admin
Clave:    $clave   (guardala en tu gestor de contraseñas: no se vuelve a mostrar)

Para activar la medición, en assets/config.js poné:
  idSitio: "$id"
FIN
