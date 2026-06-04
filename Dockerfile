# syntax=docker/dockerfile:1
#
# Imagen única para Coolify: compila el SPA de React y lo sirve junto con la API
# de FastAPI desde un solo contenedor (puerto 8000).
#
#   - /api/*  -> rutas de la API (FastAPI)
#   - /*      -> SPA estático compilado (servido vía StaticFiles)

# ---------- Stage 1: build del frontend ----------
FROM node:24-slim AS frontend-build

# pnpm viene incluido en Node vía corepack.
RUN corepack enable

WORKDIR /frontend

# Instala dependencias primero para aprovechar la caché de capas.
COPY frontend/package.json frontend/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY frontend/ ./
RUN pnpm build

# ---------- Stage 2: runtime (backend + SPA) ----------
FROM python:3.13-slim AS runtime

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Dependencias de Python primero (caché de capas).
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Código del backend.
COPY backend/ ./

# SPA compilado servido por FastAPI desde /app/static.
COPY --from=frontend-build /frontend/dist ./static

# Usuario sin privilegios para el runtime.
RUN useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

# Healthcheck que Coolify puede aprovechar (sin curl en la imagen slim).
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["python", "-c", "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/api/health').status==200 else 1)"]

# Modo producción de FastAPI (sin recarga). fastapi-cli viene en fastapi[standard].
CMD ["fastapi", "run", "app/main.py", "--host", "0.0.0.0", "--port", "8000"]
