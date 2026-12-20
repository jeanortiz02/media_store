#!/usr/bin/env bash
# Revisa si MediaStore responde. Sirve para detectar un 502 antes que los usuarios.
# Uso: ./ops/check-health.sh [url-del-proxy] [url-de-la-app]
PROXY_URL="${1:-http://localhost:8080}"
APP_URL="${2:-http://localhost:3000}"

app=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$APP_URL/api/health")
proxy=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$PROXY_URL/api/health")

echo "App directa ($APP_URL):   $app"
echo "Por el proxy ($PROXY_URL): $proxy"

if [ "$app" != "200" ]; then
  echo "La app no responde: revisar si el proceso de Next.js está corriendo (npm run dev / npm run start)."
  exit 1
elif [ "$proxy" = "502" ]; then
  echo "La app está viva pero el proxy da 502: revisar el puerto al que apunta el proxy."
  exit 1
fi
echo "Todo bien."
