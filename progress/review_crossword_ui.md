# Review — feature 6 (crossword_ui)

**Veredicto:** APROBADO

## Verificación de criterios (acceptance F6)

1. **UI para pares palabra/pista (WordsEditor type-aware).** OK.
   `frontend/src/components/words/WordsEditor.jsx`: `isCrossword = type === 'crossword'`
   (l.35). Renderiza columna extra "Pista / Definición" (l.65) y un segundo `Input`
   ligado a `row.clue` (l.87-94) con grilla `grid-cols-[20px_1fr_1.4fr_28px]`.
   `add()` crea filas con `{value, clue}` (l.18). El `ImportDialog` preserva `clue`
   (l.162). Estado por tipo separado en el hook (`crosswordWords`).

2. **Rama crossword llama a `postCrossword` (sin fetch suelto) y arma entries
   {word,clue}.** OK.
   `frontend/src/hooks/useActivityGenerator.js` l.68-78: construye
   `entries = crosswordWords.map(w => ({word: w.value, clue: w.clue}))` filtrando por
   `validateWord`, payload `{entries, size, alphabet, seed?}`, y llama `postCrossword`
   (importado de `src/api/crossword.js`). No hay `fetch` directo en componentes.

3. **CrosswordGrid: negras (null) sin borde; letras con borde + numeración; alterna
   'para resolver' / 'solución'.** OK.
   `frontend/src/components/preview/CrosswordGrid.jsx`: `isLetter = ch !== null` (l.31);
   negras → `border-0 bg-transparent` (l.41); letras → `border border-slate-900/80 bg-white`
   (l.40). `buildNumberMap(placements)` mapea `(row,col)` inicial → `number` y se pinta
   con `<span className="cell-num">` (l.4-10, l.45). `showAnswers` true → muestra `ch` y
   tinta `accent` (l.43, l.46); false → casilla vacía conservando el número (vista para
   resolver). Port fiel a `Downloads/.../preview.jsx` (l.65-113).

4. **Clues separa Horizontales (H) y Verticales (V), ordenadas por número.** OK.
   `frontend/src/components/preview/Clues.jsx` l.24-29: filtra `dir==='H'` / `dir==='V'`
   y `.sort((a,b)=>a.number-b.number)`. Columnas "Horizontales"/"Verticales". Fallback
   `(sin pista) palabra` cuando falta `clue`.

5. **Placeholder de crucigrama de F3 ELIMINADO; PreviewSheet elige grid por
   result.kind.** OK.
   `frontend/src/components/preview/PreviewSheet.jsx`: `isWordsearch = result.kind === 'wordsearch'`
   (l.15); rama `!isWordsearch` renderiza `<CrosswordGrid/>` (l.78-85) y `<Clues
   placements=.../>` (l.93). `grep` por "próximamente"/"Vista de crucigrama" en `src/`
   → 0 coincidencias del placeholder (solo placeholders legítimos de inputs/CSS).

6. **Contrato backend confirmado end-to-end.** OK.
   POST /api/crossword (TestClient) → 200, `kind: "crossword"`, `ok: true`,
   placements con keys `clue/col/dir/number/row/word`, `dir ∈ {H,V}`,
   `grid` contiene `null` (negras). Coincide con lo que consumen los componentes y con
   `backend/app/schemas/crossword.py` (`CWPlacement.dir Literal[H,V]`, `number`,
   `grid: list[list[str | None]]`).

7. **Convenciones.** OK.
   Imports ES, comillas simples en todos los archivos revisados. Un componente público
   por archivo (helpers privados `buildNumberMap`, `ClueColumn` permitidos). Sin
   `console.log`/TODO/FIXME en `src/`.

## Salidas de comandos

- `pnpm install` → INSTALL_EXIT=0
- `pnpm lint`    → LINT_EXIT=0 (sin errores)
- `pnpm build`   → BUILD_EXIT=0 (built in ~342ms; 238.88 kB js)
- `./init.sh`    → INIT_EXIT=0 — 46 tests backend en verde, lint frontend en verde,
  "[OK] Entorno listo".

## Checkpoints (CHECKPOINTS.md)

- C1 — Arnés completo: [x] (`./init.sh` exit 0; archivos base y docs presentes).
- C2 — Estado coherente: [x] (F6 único `in_progress`; `progress/current.md` describe
  la sesión activa).
- C3 — Arquitectura: [x] (sin tocar `backend/`; sin DB; sin `console.log`/TODO sueltos;
  llamadas API centralizadas en `src/api/`).
- C4 — Verificación real: [x] (46 tests backend verdes; lint + build frontend verdes).
- C5 — Sesión: [x] (sin artefactos sospechosos nuevos; F6 reflejada como `in_progress`,
  lista para cerrar `done` tras esta aprobación).

## Cambios requeridos

Ninguno.

## Nota para el cierre

F6 puede marcarse `done` (lo hace el leader, no el reviewer).
