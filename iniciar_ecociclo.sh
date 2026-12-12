#!/usr/bin/env bash
# Instala dependencias, compila la interfaz e inicia ECOCICLO (Linux / macOS).
set -e
cd "$(dirname "$0")"

command -v python3 >/dev/null || { echo "[ERROR] Falta Python 3 (https://www.python.org/downloads/)"; exit 1; }

[ -d .venv ] || { echo "Creando entorno virtual..."; python3 -m venv .venv; }
echo "Instalando dependencias de Python..."
.venv/bin/python -m pip install -q -r backend/requirements.txt

if command -v npm >/dev/null; then
  cd frontend
  [ -d node_modules ] || { echo "Instalando dependencias de la interfaz..."; npm install --no-audit --no-fund; }
  echo "Compilando la interfaz..."
  npm run build
  cd ..
elif [ ! -f frontend/dist/index.html ]; then
  echo "[ERROR] Falta Node.js (https://nodejs.org, version LTS)"; exit 1
else
  echo "[AVISO] Sin Node.js: se usa la interfaz ya compilada."
fi

if ! grep -qs '^GEMINI_API_KEY=' backend/.env; then
  echo
  echo "Para que el chat responda cualquier tema necesitas una clave GRATUITA de Gemini:"
  echo "  https://aistudio.google.com/apikey"
  read -r -p "Pega tu clave y presiona Enter (o Enter solo para omitir): " KEY || true
  [ -n "$KEY" ] && echo "GEMINI_API_KEY=$KEY" > backend/.env
fi

echo "Iniciando ECOCICLO en http://127.0.0.1:3000"
(sleep 3; (xdg-open http://127.0.0.1:3000 || open http://127.0.0.1:3000) >/dev/null 2>&1) &
exec .venv/bin/python backend/app.py
