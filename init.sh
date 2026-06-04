#!/usr/bin/env bash
# init.sh — Verificación e inicialización del entorno
#
# Lo ejecuta el agente al COMENZAR una sesión y antes de declarar cualquier
# tarea como `done`. Si falla, la sesión no debe avanzar.
#
# Salida esperada: bloques marcados con [OK]/[WARN]/[FAIL] y exit code claro.

set -u
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m'

ok()   { printf "${GREEN}[OK]${NC}    %s\n" "$1"; }
warn() { printf "${YELLOW}[WARN]${NC}  %s\n" "$1"; }
fail() { printf "${RED}[FAIL]${NC}  %s\n" "$1"; }

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT" || exit 1
EXIT_CODE=0

echo "── 1. Verificando herramientas ─────────────────────────"

if ! command -v python3 >/dev/null 2>&1; then
  fail "python3 no está instalado"; exit 1
fi
ok "python3 -> $(python3 --version 2>&1)"

if command -v node >/dev/null 2>&1; then
  ok "node -> $(node --version)"
else
  warn "node no está instalado (necesario para el frontend)"
fi

if command -v pnpm >/dev/null 2>&1; then
  ok "pnpm -> $(pnpm --version)"
else
  warn "pnpm no está instalado (necesario para el frontend)"
fi

echo ""
echo "── 2. Verificando archivos base del arnés ──────────────"

for f in AGENTS.md CHECKPOINTS.md feature_list.json progress/current.md \
         docs/architecture.md docs/conventions.md docs/verification.md; do
  if [ ! -f "$f" ]; then
    fail "Falta archivo base: $f"; EXIT_CODE=1
  else
    ok "Existe $f"
  fi
done

echo ""
echo "── 3. Validando feature_list.json ──────────────────────"

python3 - <<'PY'
import json, sys
try:
    data = json.load(open("feature_list.json"))
    valid = {"pending", "in_progress", "done", "blocked"}
    in_progress = [f for f in data["features"] if f["status"] == "in_progress"]
    if len(in_progress) > 1:
        print(f"[FAIL]  Hay {len(in_progress)} features en in_progress (máximo 1)")
        sys.exit(1)
    for f in data["features"]:
        if f["status"] not in valid:
            print(f"[FAIL]  Estado inválido en feature {f['id']}: {f['status']}")
            sys.exit(1)
    print(f"[OK]    feature_list.json válido ({len(data['features'])} features)")
except Exception as e:
    print(f"[FAIL]  feature_list.json inválido: {e}")
    sys.exit(1)
PY
[ $? -ne 0 ] && EXIT_CODE=1

echo ""
echo "── 4. Tests del backend (pytest) ───────────────────────"

if [ -x "backend/.venv/bin/python" ]; then
  if (cd backend && .venv/bin/python -m pytest -q 2>&1); then
    ok "Tests del backend en verde"
  else
    fail "Tests del backend rotos"; EXIT_CODE=1
  fi
else
  warn "backend/.venv no existe. Crea el entorno: python3 -m venv backend/.venv && backend/.venv/bin/pip install -r backend/requirements-dev.txt"
fi

echo ""
echo "── 5. Lint del frontend ────────────────────────────────"

if [ -d "frontend/node_modules" ]; then
  if (cd frontend && pnpm -s typecheck 2>&1); then
    ok "Typecheck del frontend en verde"
  else
    fail "Typecheck del frontend con errores"; EXIT_CODE=1
  fi
  if (cd frontend && pnpm -s lint 2>&1); then
    ok "Lint del frontend en verde"
  else
    fail "Lint del frontend con errores"; EXIT_CODE=1
  fi
else
  warn "frontend/node_modules no existe. Instala dependencias: (cd frontend && pnpm install)"
fi

echo ""
echo "── 6. Resumen ──────────────────────────────────────────"

if [ $EXIT_CODE -eq 0 ]; then
  ok "Entorno listo. Puedes empezar a trabajar."
else
  fail "Entorno NO está listo. Resuelve los errores antes de avanzar."
fi

exit $EXIT_CODE
