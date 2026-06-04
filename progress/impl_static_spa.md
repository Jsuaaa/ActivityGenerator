# impl: servir SPA de React desde FastAPI

## Objetivo
Que FastAPI sirva el SPA de React compilado además de la API, para desplegar en
un único contenedor.

## Archivos tocados
- `backend/app/main.py`

## Cambios
1. Imports añadidos (líneas 1-7):
   - `import os`
   - `from pathlib import Path`
   - `from fastapi.staticfiles import StaticFiles`
2. Mount del SPA tras incluir todos los routers (final del archivo, después de
   `app.include_router(chat_router)`):
   - Resuelve `static_dir` como `Path(__file__).resolve().parent.parent / "static"`
     (raíz del backend), con override por variable de entorno `STATIC_DIR`.
   - GUARDA: `if static_dir.is_dir():` antes de montar.
   - `app.mount("/", StaticFiles(directory=static_dir, html=True), name="spa")`.

No se tocó CORS, ni endpoints existentes, ni se añadieron dependencias o
persistencia. StaticFiles ya viene en FastAPI.

## Verificación
- `from app.main import app` importa sin error sin directorio `static`
  (no existe en dev/tests). Routes: 9, sin mount.
- `pytest -q` (vía `backend/.venv`): **60 passed, 1 warning** (warning preexistente
  de StarletteDeprecationWarning sobre httpx, ajeno a este cambio).
- Comprobación adicional con `STATIC_DIR` apuntando a un dir temporal con
  `index.html`: `GET /` devuelve 200 con el `index.html`, y `GET /api/health`
  sigue respondiendo `{"status":"ok","service":"act-generator"}`. El mount en `/`
  no interfiere con las rutas `/api/*` por ir después de los routers.

## Notas
- No añadí test al repo: el comportamiento depende de la existencia de `static/`,
  que no está en dev/tests (la guarda lo deja inerte). El requisito explícito de la
  tarea era confirmar que los tests existentes siguen verdes y que el import no
  rompe sin `static`; ambos verificados arriba.
