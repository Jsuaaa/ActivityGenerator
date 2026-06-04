# Implementación — F5 `crossword_api` (+ cierre admin F2)

## Tarea A — Cierre administrativo F2 `wordsearch_api`
- `feature_list.json`: feature id 2 `wordsearch_api` → `status: "done"`
  (review aprobada en `progress/review_wordsearch_api.md`).
- No se tocó ninguna otra feature en este paso.

## Tarea B — F5 `crossword_api`
- `feature_list.json`: feature id 5 `crossword_api` → `status: "in_progress"`
  (queda así; el cierre a `done` lo hará el leader tras review).

### Archivos creados
- `backend/app/schemas/crossword.py`
  - `CrosswordEntry(word: str, clue: str = "")`.
  - `CrosswordRequest`: `entries` (`Field(min_length=1, max_length=30)`),
    `size` (`Field(ge=6, le=30)`), `alphabet: Alphabet = ES`, `seed: int | None`,
    `retries` (`Field(default=8, ge=1, le=32)`).
  - `CWGridSize(rows, cols)`.
  - `CWPlacement(word, clue, row, col, dir: Literal["H","V"], number: int)`.
  - `CrosswordResponse(ok, kind: Literal["crossword"], size: CWGridSize,
    grid: list[list[str | None]], placements, errors, seed: int | None = None)`.
  - Reutiliza `Alphabet` y `PlacementError` de `schemas/common.py`.
- `backend/app/routers/crossword.py`
  - `router = APIRouter(prefix="/api", tags=["crossword"])`.
  - `POST /crossword` (capa fina): convierte `entries` a dicts
    `{"word","clue"}`, llama a `generate_crossword(...)`, devuelve response.
  - `NoValidWords` → `HTTPException(422, "Ninguna palabra es válida para
    generar el crucigrama.")`. Sin lógica de cruce en el router.
- `backend/tests/test_crossword_api.py` (TestClient): 6 tests.

### Archivos modificados
- `backend/app/main.py`: `from app.routers.crossword import router as
  crossword_router` + `app.include_router(crossword_router)`. Wordsearch,
  health y hello intactos.

### Decisiones
- Router capa fina: validación estructural (size/entries vacío) la hace pydantic
  → 422 automático. La validación de charset/longitud y la decisión de qué va a
  `errors[]` la hace el generador (coherente con `docs/architecture.md`).
- `seed` se re-inyecta en la respuesta (`CrosswordResponse(**result, seed=req.seed)`),
  mismo patrón que el router de wordsearch.
- Caso "palabra que no conecta": `KIWI` no comparte letras con `CASA/SOL/OSO`,
  por lo que el generador la deja en `errors[]` con `ok=false` (200), no 422.

## Verificación
```
cd backend && .venv/bin/python -m pytest -q
46 passed, 1 warning in 0.23s

./init.sh
[OK] Tests del backend en verde (46 passed)
[OK] Lint del frontend en verde
[OK] Entorno listo. Puedes empezar a trabajar.
EXIT=0
```

## Estado
- F2 = `done`. F5 = `in_progress` (pendiente de review antes de cerrar).
- Frontend y generadores existentes NO modificados.
