# Review — feature 4 `crossword_generator`

**Veredicto:** APROBADO

> Nota de diseño: evaluado contra el plan aprobado (greedy + reintentos, NO
> backtracking) y contra los `acceptance` reales de la feature id 4. El uso de
> greedy con reintentos deterministas es aceptado explícitamente.

## Checklist por acceptance (feature id 4)

- [x] **A1** — Existe `backend/app/generators/crossword.py` con
  `generate_crossword(entries, size, alphabet="ES", seed=None, retries=8)`.
  Devuelve `dict` con `grid` (None en casillas negras), `placements` con
  `number` y `dir` ("H"/"V"), y `errors`. (crossword.py:134-209)
- [x] **A2** — Cruces válidos y sin adyacencias inválidas. `_try_fit`
  (crossword.py:45-75) rechaza letras incompatibles, paralelas adyacentes
  (lados de cada celda no-cruce) y extremos pegados; exige `crossings >= 1`.
  Verificado por `test_words_cross_on_shared_cell`,
  `test_grid_consistent_with_each_placement` y
  `test_no_invalid_parallel_adjacency`.
- [x] **A3** — Cada palabra recibe número y orientación. Numeración por barrido
  (crossword.py:174-188), `dir` "H"/"V" por placement, `number` adjunto
  (crossword.py:190-200). Verificado por `test_numbering_orientation_and_sequence`.
- [x] **A4** — Determinista por seed y reporta no colocadas. Reintentos con
  `random.Random(base + i)` (sin random global), se conserva la mejor rejilla
  por `(placed_count, -area)`; secuencia de seeds fija ⇒ resultado estable
  (crossword.py:152-162). No colocadas → `errors` (crossword.py:110-111, 165).
  Sin palabras válidas → `raise NoValidWords` (crossword.py:149-150), no None
  silencioso. Verificado por `test_same_seed_produces_same_crossword`,
  `test_different_seed_may_differ_but_is_stable`,
  `test_unconnectable_word_reported_in_errors`, `test_no_valid_words_raises`.
- [x] **A5** — `backend/tests/test_crossword.py` cubre cruce válido, numeración
  y determinismo (9 tests, todos verde).

## Convenciones (docs/conventions.md)

- [x] `from __future__ import annotations` (crossword.py:2, test:2).
- [x] Tipado en firmas públicas; comillas dobles; líneas <=100
  (verificado con awk: 0 líneas >100 en crossword.py y test_crossword.py).
- [x] `random.Random(seed)` por pasada, nunca el random global (crossword.py:155).
- [x] Lógica pura: sin FastAPI / IO / red. Sin `print` ni TODOs.
- [x] No duplica F1: reutiliza `normalize`, `validate_word` (con `min_len=3`) y
  `NoValidWords` de `validation.py`/`errors.py` (crossword.py:6-7).

## Arquitectura (docs/architecture.md)

- [x] Vive en `generators/`, datos planos in/out, determinista, sin DB.

## Fidelidad al port (referencia JS `generateCrossword`)

Port fiel: primera palabra centrada H, búsqueda de candidatos por celdas
compartidas, `_try_fit` con score por nº de cruces, recorte a bounding box,
numeración por barrido idéntica. Desviaciones justificadas: `NoValidWords` en
vez de payload `ok:false` vacío (lo exige architecture.md) y envoltura de
reintentos deterministas (mejora colocación sin romper determinismo).

## Salida de pytest

```
cd backend && .venv/bin/python -m pytest -q
34 passed, 1 warning in 0.13s
```
Aislado: `tests/test_crossword.py` → `9 passed in 0.01s`.

## ./init.sh

```
4. Tests del backend (pytest)  → 34 passed → [OK] Tests del backend en verde
5. Lint del frontend           → [OK] Lint del frontend en verde
3. Validando feature_list.json → [FAIL] Hay 2 features en in_progress (máximo 1)
6. Resumen → [FAIL] Entorno NO está listo
```

El único FAIL de `init.sh` es de **estado del arnés** (id 1 y id 4 ambas en
`in_progress`), NO del código del crucigrama. Pertenece a la gestión del
`leader`/cierre de sesión (C2), fuera del alcance del implementer de la feature
4: el código, los tests y el lint están verdes. No bloquea la aprobación del
trabajo de código; debe resolverse al cerrar (dejar como mucho una feature en
`in_progress`).

## Observaciones menores (no bloqueantes)

1. `test_numbering_orientation_and_sequence` asume todos los `number` distintos
   (`len(set(numbers)) == len(numbers)`). Si una H-word y una V-word comparten
   celda de inicio, ambas comparten legítimamente un mismo número y el test
   fallaría pese a ser correcto. Con los seeds/entradas actuales no ocurre, pero
   conviene endurecerlo en una iteración futura. No afecta la corrección del
   generador.

## Cambios requeridos

Ninguno para aprobar el código de la feature 4. Recordatorio de proceso (no
imputable a este código): al cerrar, dejar una sola feature en `in_progress` en
`feature_list.json` para que `./init.sh` quede verde.
