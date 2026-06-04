# Review — feature 1 (wordsearch_generator)

**Veredicto:** RECHAZADO

Motivo del rechazo: regla dura del revisor — **no se aprueba con `./init.sh` en
rojo**. `./init.sh` termina con **exit code 1**. La causa NO es el código de F1
(tests backend y lint frontend en verde), sino el chequeo de orquestación del
arnés: hay **2 features en `in_progress`** (F1 y F4) en `feature_list.json` y el
paso "3. Validando feature_list.json" falla con
`[FAIL] Hay 2 features en in_progress (máximo 1)`.

El código y los tests de F1 están, en sí mismos, **APROBADOS** (ver checklist).
El bloqueo es de estado/coordinación y lo resuelve el leader, no el implementer.

## Acceptance de la feature (checklist)

- A1 — `generate_wordsearch(words, size, orientations, alphabet, seed)` existe y
  devuelve `grid` + `placements` (con `path`, `dx`, `dy`, `dir_id`, `row`, `col`)
  + `errors` (palabras no colocadas): **[x]**
  `backend/app/generators/wordsearch.py:18-116`. El spec pedía
  `generate_wordsearch(words, size, seed, options)`; aquí `orientations` y
  `alphabet` son parámetros explícitos en vez de un dict `options`. Es una
  desviación de firma menor y razonable (más tipada); no rompe el acceptance.

- A2 — Colocación sin solape incompatible; celdas compartidas coinciden: **[x]**
  Verificación de compatibilidad en `wordsearch.py:72-79`
  (`cur != "" and cur != word[i]`). Tests:
  `test_placements_match_grid_and_path` (recorre el path y comprueba
  `grid[r][c] == letter`, NO solo "no lanza") y `test_shared_cells_are_consistent`.

- A3 — Direcciones configurables (H, V y opcionalmente diagonal/invertida): **[x]**
  `backend/app/generators/orientations.py` define las 8 orientaciones
  (H, V, D1, D2, Hr, Vr, D1r, D2r) idénticas al JS. Tests usan H/V/D1/D2 y
  `test_dir_id_is_reported` confirma `dir_id`/`dx`/`dy`.

- A4 — Determinismo por seed: **[x]**
  `rng = random.Random(seed)` (`wordsearch.py:33`); `_shuffle` Fisher-Yates con
  `rng.random()` y relleno con `rng.random()`. Test
  `test_same_seed_produces_same_grid` fija seed=99 y compara `grid` **y**
  `placements` idénticos; `test_different_seed_produces_different_grid` confirma
  variación. Verificado al correr pytest.

- A5 — Devuelve cuadrícula + posiciones + palabras no colocadas: **[x]**
  Contrato en `wordsearch.py:109-116`. `test_output_shape`,
  `test_word_too_long_goes_to_errors` (comprueba `reason == "No cabe (>5)"`).

- A6 — `test_wordsearch.py` cubre colocación correcta, determinismo y palabra
  que no cabe: **[x]** Los tres casos presentes y verdes.

## Convenciones (docs/conventions.md)

- `from __future__ import annotations` en todos los módulos: **[x]**
- Tipado en firmas públicas: **[x]**
- `random.Random(seed)`, sin `random` global: **[x]** (incluso el caso
  `seed is None` usa `random.Random().randint(...)`, no el módulo global).
- Comillas dobles: **[x]** (grep no encontró comillas simples en `generators/`).
- Líneas <= 100: **[x]** (awk no encontró líneas largas).
- Sin FastAPI / IO / red / print / TODO en `generators/`: **[x]**
  Generador lógica pura. Cumple `docs/architecture.md` capa `generators/`.
- Validación ES/EN con Ñ y tildes: **[x]** `validation.py` + `test_validation.py`
  (`test_validate_es_allows_enye_and_accents`, `test_normalize_es_keeps_accents_and_enye`,
  `test_validate_en_strips_enye_via_nfd`). El comportamiento EN (Ñ→N vía NFD)
  replica fielmente el JS de referencia (`algorithms.js:13-20`).

Nota: `errors.py` (GeneratorError/NoValidWords/WordDoesNotFit) queda sin usar en
el generador (los fallos se devuelven como datos en `errors`, igual que el JS).
No es un defecto: quedan para la capa API (F2). Aceptable.

## Fidelidad al prototipo JS

Port fiel de `~/Downloads/generarActividades/src/algorithms.js`
(`generateWordSearch`, `validateWord`, `normalize`, `ORIENTATIONS`): orden de
consumo del RNG replicado. Única desviación documentada y justificada: RNG
`random.Random` (Mersenne Twister) en lugar de Mulberry32, exigido por la regla
dura del repo. No byte-idéntico al JS, pero determinista por seed (que es lo que
piden los acceptance y los docs).

## Salida de pytest

```
cd backend && .venv/bin/python -m pytest -q
..................................                                       [100%]
34 passed, 1 warning in 0.21s
```
(El warning es `StarletteDeprecationWarning`, preexistente del entorno, ajeno a F1.)

## Salida de ./init.sh (rojo)

```
── 3. Validando feature_list.json ──────────────────────
[FAIL]  Hay 2 features en in_progress (máximo 1)
...
── 4. Tests del backend (pytest) ───────────────────────
[OK]    Tests del backend en verde
── 5. Lint del frontend ────────────────────────────────
[OK]    Lint del frontend en verde
── 6. Resumen ──────────────────────────────────────────
[FAIL]  Entorno NO está listo. Resuelve los errores antes de avanzar.
```
exit code = 1

## Checkpoints (CHECKPOINTS.md)

- C1: [x]  Archivos base y docs presentes; `./init.sh` ejecuta.
- C2: [ ]  ← Razón: 2 features en `in_progress` (F1 y F4). Viola "como mucho una
  feature in_progress". Hace que `./init.sh` salga en rojo (exit 1).
- C3: [x]  Capas respetadas; generador lógica pura, determinista; sin DB; sin
  print/TODO en `generators/`.
- C4: [x]  Tests del generador presentes, con determinismo por seed; pytest 34
  verdes; lint frontend verde.
- C5: [ ]  ← La feature trabajada no puede cerrarse mientras C2 esté en rojo.

## Cambios requeridos

1. (Orquestación — leader, NO toca código de F1) Resolver el estado de
   `feature_list.json` para que solo haya **una** feature en `in_progress`:
   poner F4 (`crossword_generator`) en `pending` mientras se cierra F1, o
   secuenciar la revisión de modo que solo una esté `in_progress` a la vez.
   Tras esto, `./init.sh` debe terminar en exit 0.
2. (Opcional, no bloqueante) Alinear la firma con el acceptance A1, que menciona
   `options`; la firma actual usa parámetros explícitos `orientations`/`alphabet`.
   Si se prefiere mantener la firma actual, dejarlo documentado (ya lo está en
   `progress/impl_wordsearch.md`). No se exige cambio.

Una vez aplicado el punto 1 y con `./init.sh` en verde, el código de F1 queda
listo para APROBADO sin más cambios.
