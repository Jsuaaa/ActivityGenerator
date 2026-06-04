# Review — feature 5 `crossword_api`

**Veredicto:** APROBADO

## Acceptance (feature_list.json id 5)
- [x] Existe `backend/app/routers/crossword.py` incluido en `app/main.py`
      (`app.include_router(crossword_router)`, línea 41). Wordsearch (línea 40),
      `/api/health` y `/api/hello` intactos.
- [x] Existe `backend/app/schemas/crossword.py` con modelos pydantic
      palabra+pista: `CrosswordEntry(word, clue)`, `CrosswordRequest`,
      `CWGridSize`, `CWPlacement` (incluye `number` y `dir: Literal["H","V"]`),
      `CrosswordResponse` (layout `grid: list[list[str | None]]` con None en
      casillas negras + `placements`).
- [x] POST /api/crossword valida entradas (size 6..30, entries 1..30 vía
      pydantic → 422 claro) y devuelve layout + placements. La numeración y el
      campo `dir` permiten separar horizontales/verticales en la UI.
- [x] `backend/tests/test_crossword_api.py` cubre éxito y validación.

## Checkpoints (CHECKPOINTS.md)
- C1: [x] init.sh exit 0.
- C2: [x] Solo F5 en `in_progress`; F1/F2/F4 `done`.
- C3: [x] Capas respetadas. Router capa fina: arma dicts y delega en
      `generate_crossword`; traduce `NoValidWords` → 422 (router líneas 17-29);
      sin lógica de cruce. Generador puro/determinista, sin DB. Sin debug suelto.
- C4: [x] Tests de router con TestClient; determinismo verificado vía API
      (`test_same_seed_produces_same_grid_via_api`). pytest 46 verde; lint frontend verde.
- C5: [x] La feature trabajada está en su estado correcto (`in_progress`,
      pendiente de cierre por el leader).

## Verificación
```
cd backend && .venv/bin/python -m pytest -q
46 passed, 1 warning in 0.18s   (PYTEST_EXIT=0)

./init.sh
[OK] Tests del backend en verde
[OK] Lint del frontend en verde
[OK] Entorno listo. Puedes empezar a trabajar.
INIT_EXIT=0
```
- Líneas >100 cols en los 4 archivos de la feature: ninguna.
- Convenciones: `from __future__ import annotations` presente en los 3 archivos
  nuevos (crossword.py schema/router y test), tipado en firmas públicas,
  comillas dobles, imports ordenados (stdlib/terceros/locales), sin duplicar la
  validación de charset/longitud (esa vive en el generador vía `validation`).

## Observaciones (no bloqueantes)
1. `CWPlacement.number: int` es no-nulo, pero el generador asigna
   `numbers.get((row, col))` que podría ser `None`. Hoy funciona porque toda
   palabra colocada arranca casilla numerada y los tests lo cubren; es un
   acoplamiento frágil que conviene endurecer en una feature futura (no afecta
   acceptance ni rompe tests).
2. `app/main.py` no tiene `from __future__ import annotations`, pero es código
   preexistente no introducido por esta feature; fuera de alcance del review.

## Cambios requeridos
Ninguno.
