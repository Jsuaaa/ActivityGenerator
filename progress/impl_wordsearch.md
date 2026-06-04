# Informe de implementación — F1 wordsearch_generator

## Archivos creados

- `backend/app/generators/__init__.py` — docstring del paquete.
- `backend/app/generators/errors.py` — `GeneratorError`, `NoValidWords`,
  `WordDoesNotFit`.
- `backend/app/generators/validation.py` — `ALPHABETS`, `normalize`, `validate_word`.
- `backend/app/generators/orientations.py` — `ORIENTATIONS` (8 ids → (dx, dy)).
- `backend/app/generators/wordsearch.py` — `generate_wordsearch(...)`.
- `backend/tests/test_validation.py` — 12 tests.
- `backend/tests/test_wordsearch.py` — 13 tests.

(Nota: `errors.py` queda creado pero el generador devuelve los fallos como datos
en `result["errors"]` igual que el JS de referencia, no lanza excepciones; las
clases quedan disponibles para la capa de router/API.)

## Decisiones

### RNG y determinismo
La convención del repo (`docs/conventions.md`) y el spec exigen
`random.Random(seed)` y prohíben el `random` global. El prototipo JS usa
Mulberry32. Para cumplir la regla dura del repo uso `random.Random(seed)` como
fuente, pero **replico el patrón de consumo** del JS:

- `_shuffle` es un Fisher-Yates in-place idéntico al del JS:
  `for i in range(n-1, 0, -1): j = floor(rng.random()*(i+1))`, un float por swap.
- El relleno de huecos consume un float por celda vacía:
  `chars[floor(rng.random()*len(chars))]`, mismo orden que el JS (barrido por
  filas y columnas).

Consecuencia: el resultado es 100% reproducible por seed (verificado por test),
pero **no es byte-idéntico** al output del JS, porque la secuencia de floats de
`random.Random` (Mersenne Twister) difiere de Mulberry32. Esto es una desviación
deliberada para respetar la regla dura "usa `random.Random(seed)`". El orden de
consumo (algoritmo de shuffle y de relleno) sí es fiel.

### `seed is None`
Se elige un seed con un `random.Random()` propio (no el global) vía `randint`.
El camino con seed fijo es totalmente reproducible.

### Normalización EN y Ñ
`normalize(..., "EN")` aplica NFD y descarta marcas combinantes (categoría "Mn"),
igual que el JS (`normalize("NFD").replace(/[̀-ͯ]/g,"")`). Efecto: en EN,
"NIÑO" → "NINO" (la Ñ se descompone y pierde la tilde), por lo que pasa la
validación. En ES la Ñ y las tildes se conservan y son válidas. Un test inicial
asumía erróneamente que EN rechazaba Ñ; se corrigió el test, no el código,
porque el comportamiento replica fielmente el JS.

## Contrato devuelto

```
{
  "ok": bool,                     # True si errors == []
  "kind": "wordsearch",
  "size": int,
  "grid": list[list[str]],        # sin celdas vacías
  "placements": [
    {"word","row","col","dx","dy","dir_id","path": [[r,c],...]}
  ],
  "errors": [{"word","reason"}]   # "No cabe (>N)" / "No se pudo ubicar"
}
```

## Salida de pytest

```
25 passed, 1 warning in 0.19s
```

(El warning es `StarletteDeprecationWarning` preexistente del entorno, ajeno a F1.)

Cobertura de los `acceptance`:
- Colocación correcta + celdas compartidas coherentes:
  `test_placements_match_grid_and_path`, `test_shared_cells_are_consistent`.
- Direcciones configurables: tests usan H/V/D1/D2; `test_dir_id_is_reported`.
- Determinismo por seed: `test_same_seed_produces_same_grid`
  (+ `test_different_seed_produces_different_grid`).
- Grid + posiciones + no colocadas: `test_output_shape`,
  `test_word_too_long_goes_to_errors`.
- Relleno sin huecos: `test_no_empty_cells_after_fill`.
- Validación ES/EN (vacía/corta/larga/charset, Ñ, tildes, normalización):
  `test_validation.py`.

## Desviaciones respecto al JS

1. RNG: `random.Random` (Mersenne Twister) en lugar de Mulberry32, por regla dura
   del repo. Orden de consumo replicado; valores concretos distintos.
2. Claves `snake_case`: el JS usa `dirId`; aquí `dir_id` (convención Python).
3. Los fallos se devuelven como datos (`errors`), no como excepciones, igual que
   el JS. Las clases de `errors.py` quedan para la capa API (F2).

## Verificación

`cd backend && .venv/bin/python -m pytest -q` → verde (25 passed).
No marco la feature como `done`; queda para el reviewer.
