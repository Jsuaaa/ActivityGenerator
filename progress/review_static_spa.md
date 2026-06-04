# Review — feature static_spa (montaje del SPA vía StaticFiles)

**Veredicto:** APROBADO

## Resumen
Cambio acotado en `backend/app/main.py` que monta el SPA compilado vía
`StaticFiles` para despliegue en contenedor único. Revisado contra los 6
criterios de aprobación y contra `docs/architecture.md` / `docs/conventions.md`.

## Criterios de aprobación

- C1 — Mount en `/` con `html=True` DESPUÉS de los routers: **[x]**
  - `main.py:57` -> `app.mount("/", StaticFiles(directory=static_dir, html=True), name="spa")`.
  - El mount va tras `include_router(wordsearch/crossword/chat)` (líneas 45-47).
  - Verificado en runtime con `STATIC_DIR` apuntando a dir temporal: el Mount es
    la ÚLTIMA ruta (`mount is last route: True`) y `GET /api/health` sigue
    devolviendo 200 `{"status":"ok","service":"act-generator"}`. No interfiere
    con `/api/*`.

- C2 — Resolución del directorio + override por `STATIC_DIR`: **[x]**
  - `main.py:54-55`: `os.environ.get("STATIC_DIR")` con fallback a
    `Path(__file__).resolve().parent.parent / "static"` (= raíz del backend,
    padre de `app/`).
  - Verificado: con `STATIC_DIR` seteado, sirve el `index.html` de ese dir
    (`GET /` -> 200, body `<h1>spa</h1>`).

- C3 — GUARDA CRÍTICA `if static_dir.is_dir()`: **[x]**
  - `main.py:56`. El directorio `backend/static` NO existe en este repo (dev).
  - Verificado: import de `app.main` sin `static` -> `routes: 9`, `mounts: []`.
    Nada se monta ni rompe.

- C4 — No se tocó CORS ni endpoints; sin dependencias ni persistencia: **[x]**
  - Bloque CORS (líneas 21-27) y endpoints `/api/health`, `/api/hello`
    intactos. `StaticFiles` ya viene con FastAPI (no se añadió nada a
    `requirements.txt`). No hay DB ni estado en servidor (respeta
    `docs/architecture.md`: "Sin base de datos, sin estado en servidor").

- C5 — Tests del backend (pytest) en verde: **[x]**
  - `cd backend && .venv/bin/python -m pytest -q` -> **60 passed, 1 warning**.
  - El warning (`StarletteDeprecationWarning` sobre httpx en testclient) es
    preexistente y ajeno a este cambio.

- C6 — `from app.main import app` importa sin `static`: **[x]**
  - Verificado arriba (IMPORT OK, 9 rutas, 0 mounts).

## Arnés
- `./init.sh` termina **verde** (exit code 0): tests backend OK, typecheck y
  lint del frontend OK.

## Notas (no bloqueantes)
- `main.py` no incluye `from __future__ import annotations` (lo pide
  `docs/conventions.md`), pero esto es PREEXISTENTE: el módulo ya usaba
  `dict[str, str]` (línea 42) sin esa import antes de este cambio. No es una
  regresión introducida por la feature; queda fuera del alcance de esta review.
- Línea 55 mide exactamente 100 chars = límite máximo de la convención. Dentro
  de norma.
- El implementer no añadió un test dedicado. Es razonable: el comportamiento
  depende de la existencia de `static/`, que no está en dev/tests, y la guarda
  lo deja inerte. Los criterios exigían confirmar tests existentes verdes +
  import sin `static`, ambos verificados. No bloquea.

## Cambios requeridos
Ninguno.
