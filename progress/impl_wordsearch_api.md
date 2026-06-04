# Implementación — Feature id 2: wordsearch_api

**Feature:** Endpoint POST `/api/wordsearch` (expone `generate_wordsearch`).
**Estado:** `in_progress` (no marcada `done`; pendiente de review).

## Archivos creados

- `backend/app/schemas/__init__.py` (vacío, marca de paquete).
- `backend/app/schemas/common.py`: `Alphabet(str, Enum)` (ES/EN),
  `OrientationId(str, Enum)` (H, V, D1, D2, Hr, Vr, D1r, D2r),
  `PlacementError(BaseModel)` (`word: str | None`, `reason: str`).
- `backend/app/schemas/wordsearch.py`: `WordSearchRequest`, `WSPlacement`,
  `WordSearchResponse`.
- `backend/app/routers/__init__.py` (vacío).
- `backend/app/routers/wordsearch.py`: `router = APIRouter(prefix="/api",
  tags=["wordsearch"])` + `POST /wordsearch`.
- `backend/tests/test_wordsearch_api.py` (6 tests, TestClient).

## Archivos modificados

- `backend/app/main.py`: import `wordsearch_router` e
  `app.include_router(wordsearch_router)`. CORS y endpoints health/hello intactos.

## Decisiones de validación / 422

- Validación estructural en el schema (pydantic → 422 automático):
  - `words`: `Field(min_length=1, max_length=30)` (1..30 palabras; lista vacía → 422).
  - `size`: `Field(ge=6, le=30)` (fuera de rango → 422).
  - `orientations`: `min_length=1`, default `[H, V]`.
  - `alphabet`: enum `Alphabet`, default `ES`. `seed: int | None = None`.
- Charset/longitud por palabra NO se modela en el schema: se delega al generador
  (que ya normaliza/valida y descarta inválidas), para no duplicar la lógica de
  `validation.py`. Coherente con "errores explícitos en generators".
- **Palabra que no cabe** (`len > size`): NO es 422; el generador la pone en
  `errors[]` y la respuesta es 200 con `ok=false`. Testeado con `ELEFANTE`/size=6.
- **Sin ninguna palabra válida** → 422: el generador NO lanza `NoValidWords`
  (silencia inválidas), así que el router comprueba con `validate_word(...)` que
  exista al menos una palabra válida antes de generar; si no, `HTTPException(422)`
  con mensaje en español. Además se mantiene el `try/except NoValidWords` →422 por
  contrato/robustez aunque hoy el generador no lo lance.
- Router fino: solo traduce request → `generate_wordsearch(...)` (orientations como
  `o.value`) → response. Sin lógica de colocación.
- `seed` en la respuesta refleja el `seed` del request (puede ser `null`); no se
  expone el seed aleatorio interno porque el generador no lo devuelve y no se
  permite modificarlo.

## Verificación

```
cd backend && .venv/bin/python -m pytest -q
40 passed, 1 warning in 0.22s
```

(34 tests previos de F1/F4/validation/health + 6 nuevos de la API.)

```
./init.sh  → EXIT=0, [OK] Entorno listo (pytest verde + lint frontend verde)
```

## Tests nuevos (test_wordsearch_api.py)

- `test_wordsearch_success_returns_grid_and_placements`: 200, grid 10x10,
  placements no vacío.
- `test_same_seed_produces_same_grid_via_api`: determinismo por seed vía API.
- `test_size_out_of_range_returns_422`: size=2 → 422.
- `test_empty_word_list_returns_422`: words=[] → 422.
- `test_word_longer_than_grid_goes_to_errors_not_422`: ELEFANTE/size=6 → 200 con
  la palabra en `errors`, `ok=false`.
- `test_no_valid_words_returns_422`: palabras con charset inválido → 422.
