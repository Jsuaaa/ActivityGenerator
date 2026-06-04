# Review — feature id 2 `wordsearch_api`

**Veredicto:** APROBADO

## Checklist por acceptance

- [x] **A1 — `routers/wordsearch.py` con router incluido en `app/main.py`.**
  `router = APIRouter(prefix="/api", tags=["wordsearch"])` en
  `backend/app/routers/wordsearch.py:11`; `app.include_router(wordsearch_router)`
  en `backend/app/main.py:39`. Health (`/api/health`) y hello (`/api/hello`)
  intactos (`main.py:29-36`).
- [x] **A2 — `schemas/wordsearch.py` con modelos request/response.**
  `WordSearchRequest`, `WSPlacement`, `WordSearchResponse`
  (`backend/app/schemas/wordsearch.py:11,22,32`). Enums y `PlacementError`
  compartidos en `schemas/common.py`.
- [x] **A3 — Valida tamaño y palabras.**
  `size: Field(ge=6, le=30)` y `words: Field(min_length=1, max_length=30)`
  (`wordsearch.py:12-13`). Charset/longitud por palabra se delega al generador
  (no duplica `validation.py`), coherente con arquitectura "errores en generators".
- [x] **A4 — Entradas inválidas → 422 con mensaje claro.**
  size fuera de rango y lista vacía → 422 automático de pydantic.
  Sin ninguna palabra válida → `HTTPException(422, "Ninguna palabra es válida
  para el alfabeto seleccionado.")` (`routers/wordsearch.py:17-21`).
- [x] **A5 — `test_wordsearch_api.py` cubre éxito y validación.**
  6 tests: éxito + grid/placements, determinismo por seed, size 422, lista
  vacía 422, palabra que no cabe → `errors[]` (200, ok=false), sin palabras
  válidas → 422.

## Verificación extra del encargo

- [x] Router CAPA FINA: solo traduce request → `generate_wordsearch(...)` →
  response. Sin lógica de colocación (`routers/wordsearch.py:23-37`).
- [x] Palabra que no cabe (`ELEFANTE`/size=6) → va en `errors[]` del 200, NO 422.
  El generador la añade a `errors` (`generators/wordsearch.py:45-47`); test
  `test_word_longer_than_grid_goes_to_errors_not_422`.
- [x] Sin palabras válidas → 422 (test `test_no_valid_words_returns_422`).
- [x] Convenciones: `from __future__ import annotations` en todos los módulos
  nuevos, tipado en firmas, comillas dobles, orden de imports
  (stdlib → fastapi/pydantic → `app.*`), líneas ≤100 cols.
  Nota: `main.py` no tiene `from __future__ import annotations`, pero es archivo
  base de F1 (no modificado por F2 salvo el import/include_router) y no rompe nada.

## Salida de pytest

```
cd backend && .venv/bin/python -m pytest -q
........................................                                 [100%]
40 passed, 1 warning in 0.22s
```

## Salida de init.sh

```
── 4. Tests del backend (pytest) ──
40 passed, 1 warning
[OK] Tests del backend en verde
── 5. Lint del frontend ──
[OK] Lint del frontend en verde
── 6. Resumen ──
[OK] Entorno listo. Puedes empezar a trabajar.
EXIT=0
```

## Correcciones requeridas

Ninguna.
