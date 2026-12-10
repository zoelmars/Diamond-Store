#!/bin/sh
set -eu

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  attempt=1
  while [ "$attempt" -le 10 ]; do
    if prisma migrate deploy --schema=/app/prisma/schema.prisma; then
      echo "[entrypoint] Migrasi database selesai."
      break
    fi
    echo "[entrypoint] Database belum siap (percobaan $attempt/10), menunggu..."
    attempt=$((attempt + 1))
    sleep 3
  done

  if [ "$attempt" -gt 10 ]; then
    echo "[entrypoint] Gagal menjalankan migrasi database."
    exit 1
  fi
fi

exec node server.js
