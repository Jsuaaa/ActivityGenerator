# Implementación F4 — crossword_generator

## Estado
Implementada. Pendiente de revisión (NO marcada `done`).

## Archivos creados
- `backend/app/generators/crossword.py` — generador puro y determinista.
- `backend/tests/test_crossword.py` — 9 tests.

## Reutilización vs. creación (dependencia con F1)
Cuando empecé, `errors.py` y `validation.py` ya existían (F1 los creó en
paralelo). **No dupliqué nada.** Uso tal cual:
- `from app.generators.errors import NoValidWords`
- `from app.generators.validation import normalize, validate_word`
  (llamo `validate_word(..., min_len=3)` para exigir longitud mínima de crucigrama).
Sus firmas coinciden exactamente con las esperadas en el encargo.

## Algoritmo (port del JS + reintentos)
Port fiel de `generateCrossword`/`placeWord`/`tryFit`/numbering de
`~/Downloads/generarActividades/src/algorithms.js`:
1. `_prepare`: normaliza, valida, deduplica; descarta `<3` letras y `len>size` a
   `errors`; ordena por longitud descendente.
2. `_build_layout` (una pasada greedy): rejilla `BIG = size*2+4`, 1ª palabra
   centrada horizontal; para cada siguiente busca cruces compatibles vía
   `_try_fit` (sin tocar paralelas, extremos libres, ≥1 cruce), puntúa por nº de
   cruces y elige la mejor.
3. Recorte a bounding box, numeración por barrido (inicio H/V), `dir` "H"/"V",
   `number` por placement.

## Determinismo de los reintentos
- Nunca uso el `random` global: cada pasada usa `random.Random(base + i)` con
  `base = seed or 0` e `i` en `0..retries-1` (retries=8 por defecto).
- En cada pasada, el desempate de candidatos es `rng.shuffle(candidates)` seguido
  de un `sort` **estable** por score descendente (equivalente determinista al
  `b.score - a.score || rng()-0.5` del JS).
- Me quedo con la rejilla de mayor `(palabras_colocadas, -area_bounding_box)`.
  Como la secuencia de seeds es fija y el primer máximo gana (`key > best`), el
  resultado es 100% determinista por `seed`. Verificado en
  `test_same_seed_produces_same_crossword`.

## Desviaciones vs. JS
- "Sin palabras válidas" → lanzo `NoValidWords` en vez de devolver dict con
  `ok:false` y `grid:[[]]` (lo exige `docs/architecture.md`: errores explícitos,
  nada de `None`/payload vacío silencioso; el router lo traducirá a 422).
- Añadida la envoltura de reintentos (el JS hacía una sola pasada). Mejora la
  tasa de colocación sin romper determinismo.
- `random.Random` (Mersenne) en vez de Mulberry32: irrelevante porque la frontera
  pública es determinista por seed; nadie depende de la secuencia interna.

## Tests (9, todos verde)
- `test_grid_consistent_with_each_placement`: recorrer `dir` desde `row,col`
  reproduce `word` para cada placement.
- `test_words_cross_on_shared_cell`: existe ≥1 celda compartida y las letras
  coinciden.
- `test_numbering_orientation_and_sequence`: across→"H", down→"V", todos con
  número; la secuencia de inicios por barrido es 1..N sin huecos; sin duplicados.
- `test_same_seed_produces_same_crossword` + `..._stable`: mismo seed → mismo
  grid/placements/size.
- `test_unconnectable_word_reported_in_errors`: palabra sin letras compartidas
  aparece en `errors` y no en `placements`.
- `test_too_short_and_too_long_words_in_errors`: `<3` y `len>size` van a `errors`.
- `test_no_valid_words_raises`: lista vacía o solo inválidas → `NoValidWords`.
- `test_no_invalid_parallel_adjacency`: toda celda con letra pertenece a alguna
  palabra colocada (no hay letras sueltas/adyacencias espurias).

Nota: corregí mi primer test (asumía que `XYZWV` se reportaba, pero al ser la más
larga se coloca como primera palabra centrada y nunca se reporta; cambié el caso).

## Salida de pytest
```
cd backend && .venv/bin/python -m pytest -q
34 passed, 1 warning in 0.22s
```
(34 = tests F1 + F4; los 9 de F4 pasan aislados también.)
Líneas ≤100 verificado; `from __future__ import annotations`, comillas dobles,
tipado en firmas públicas. Lógica pura, sin FastAPI/IO/red.
