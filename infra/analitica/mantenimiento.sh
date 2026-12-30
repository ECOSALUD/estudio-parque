#!/bin/sh
# Respaldo, verificación por restauración y retención de la base de analítica.
# Subcomandos: respaldar | verificar [archivo] | retener | ciclo | restaurar <archivo>
set -eu
DIR=/respaldos
umask 077

log() { printf '{"fecha":"%s","nivel":"%s","mensaje":"%s"}\n' "$(date -u +%FT%TZ)" "$1" "$2"; }
ultimo() { ls -1 "$DIR"/umami-*.dump 2>/dev/null | tail -n 1; }

respaldar() {
  f="$DIR/umami-$(date -u +%Y%m%dT%H%M%SZ).dump"
  pg_dump -Fc -f "$f.parcial"
  mv "$f.parcial" "$f"
  (cd "$DIR" && sha256sum "$(basename "$f")" > "$(basename "$f").sha256")
  log INFO "respaldo creado: $(basename "$f")"
}

comprobar_hash() { (cd "$DIR" && sha256sum -c "$(basename "$1").sha256" >/dev/null); }

# Un respaldo solo se da por bueno si se restaura en una base temporal y tiene las tablas esperadas.
verificar() {
  f="${1:-$(ultimo)}"
  [ -n "$f" ] || { log ERROR "no hay respaldos"; return 1; }
  comprobar_hash "$f" || { log ERROR "hash incorrecto: $(basename "$f")"; return 1; }
  dropdb --if-exists --force umami_verificacion
  createdb umami_verificacion
  ok=0
  if pg_restore --no-owner --exit-on-error -d umami_verificacion "$f"; then
    n=$(psql -At -v ON_ERROR_STOP=1 -d umami_verificacion -c \
      "select (select count(*) from website)||' sitios, '||(select count(*) from session)||' sesiones, '||(select count(*) from website_event)||' eventos'") && ok=1
  fi
  dropdb --force umami_verificacion
  [ "$ok" = 1 ] || { log ERROR "no se pudo restaurar: $(basename "$f")"; return 1; }
  log INFO "respaldo verificado: $(basename "$f") ($n)"
}

retener() {
  case "$RETENCION_MESES$RESPALDOS_DIAS" in *[!0-9]*|'') log ERROR "retencion invalida"; return 1;; esac
  psql -q -v ON_ERROR_STOP=1 -v meses="$RETENCION_MESES" <<'SQL'
begin;
create temp table corte as select now() - make_interval(months => :meses) as f;
delete from event_data where created_at < (select f from corte);
delete from website_event where created_at < (select f from corte);
delete from error_event where created_at < (select f from corte);
delete from session_data where created_at < (select f from corte);
delete from session s where s.created_at < (select f from corte)
  and not exists (select 1 from website_event e where e.session_id = s.session_id);
commit;
SQL
  find "$DIR" -name 'umami-*.dump*' -mtime "+$RESPALDOS_DIAS" -delete
  log INFO "retencion aplicada: eventos $RETENCION_MESES meses, respaldos $RESPALDOS_DIAS dias"
}

# Reemplaza la base actual. Detener umami antes (ver docs/OPERACION.md).
restaurar() {
  f="$DIR/$(basename "${1:?indicar archivo}")"
  comprobar_hash "$f" || { log ERROR "hash incorrecto"; return 1; }
  dropdb --if-exists umami_restaurada
  createdb umami_restaurada
  pg_restore --no-owner --exit-on-error -d umami_restaurada "$f"
  anterior="umami_previa_$(date -u +%Y%m%d%H%M%S)"
  psql -q -v ON_ERROR_STOP=1 -d postgres \
    -c "alter database umami rename to $anterior" \
    -c "alter database umami_restaurada rename to umami"
  log INFO "base restaurada desde $(basename "$f"); la anterior quedo como $anterior"
}

ciclo() {
  while :; do
    # Cada paso en su propio shell: con "set -e" y "&&" un fallo interno pasaría inadvertido.
    if sh "$0" respaldar && sh "$0" verificar && sh "$0" retener; then
      date -u +%FT%TZ > "$DIR/ultimo-exito"; espera=86400
    else
      log CRITICAL "fallo el ciclo de mantenimiento; se reintenta en 1 hora"; espera=3600
    fi
    sleep "$espera" & wait $!
  done
}

case "${1:-}" in
  respaldar|verificar|retener|ciclo|restaurar) c=$1; shift; "$c" "$@" ;;
  *) echo "Uso: $0 respaldar|verificar [archivo]|retener|ciclo|restaurar <archivo>" >&2; exit 2 ;;
esac
