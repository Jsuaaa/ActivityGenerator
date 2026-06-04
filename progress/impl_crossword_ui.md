# Implementer — F6 crossword_ui

## Tarea A — Cierre F3 wordsearch_ui
- `feature_list.json`: F3 (`wordsearch_ui`) cambiada de `in_progress` → `done`
  (review APROBADO en `progress/review_wordsearch_ui.md`).

## Tarea B — F6 crossword_ui (in_progress)
- `feature_list.json`: F6 cambiada de `pending` → `in_progress`. NO marcada `done`
  (lo decide el reviewer).

### Archivos creados
- `frontend/src/components/preview/CrosswordGrid.jsx`
  - Renderiza `result.grid` (matriz `str | null`). Casillas negras (`null`):
    `border-0 bg-transparent` (sin borde). Casillas de letra: `border` + fondo
    blanco. Numeración por `buildNumberMap(placements)` → `(row,col)` del inicio
    de cada placement, pintada con `<span className="cell-num">`.
  - `showAnswers` true → muestra la letra y la tinta con `accent`. False → casilla
    en blanco conservando su número (vista "para resolver").
  - Ancho del tablero: `maxWidth: Math.min(100, cols*7)%`, centrado.
- `frontend/src/components/preview/Clues.jsx`
  - Separa placements en Horizontales (`dir==='H'`) y Verticales (`dir==='V'`),
    ordenados por `number`. Formato `number. pista`; fallback discreto
    `(sin pista) palabra` en itálica gris cuando falta `clue`.

### Archivos modificados
- `frontend/src/components/preview/PreviewSheet.jsx`
  - **Quitado el placeholder de F3**: el bloque
    `<div ...>Vista de crucigrama disponible próximamente.</div>` se reemplazó por
    `<CrosswordGrid .../>` en la rama `!isWordsearch`.
  - La sección inferior ahora renderiza `<WordList>` solo para sopa
    (`isWordsearch && pdf.showWordList`) y `<Clues placements=... />` para crucigrama.
  - Imports añadidos: `CrosswordGrid`, `Clues`. Comentario de cabecera actualizado
    (ya no menciona placeholder F6).

### Verificado sin cambios (reutilizado, no duplicado)
- `frontend/src/hooks/useActivityGenerator.js`: la rama crossword ya arma el payload
  correctamente: `entries` = pares `{word, clue}` filtrados por `validateWord` (no
  vacíos/válidos), más `size`, `alphabet` y `seed` opcional; llama `postCrossword`.
  Maneja fases (`generating`/`ready`/`error`) y errores (red + `placements.length`)
  igual que la sopa. No requirió cambios.
- `frontend/src/components/words/WordsEditor.jsx`: ya es type-aware
  (`isCrossword`), muestra campo de pista (`row.clue`) y soporta pares
  palabra+pista. Reutilizado tal cual.
- `frontend/src/api/crossword.js` (`postCrossword`) y `constants.js`
  (`SAMPLE.crossword`, `PDF_FONTS`, `.cell-num` en `index.css`): ya presentes.

### Acceptance F6
- [x] Componente para introducir pares palabra/pista → `WordsEditor` (type-aware).
- [x] Llama a POST /api/crossword y renderiza el tablero con casillas negras y
      numeración → `useActivityGenerator` + `CrosswordGrid`.
- [x] Muestra pistas separadas en horizontales y verticales → `Clues`.
- [x] `pnpm lint` y `pnpm build` en verde.

## Verificación
- `cd frontend && pnpm lint` → `LINT_EXIT=0` (sin errores).
- `cd frontend && pnpm build` → `BUILD_EXIT=0` (53 módulos, built in ~362ms).
- `./init.sh` → `INIT_EXIT=0`. 46 tests backend OK, lint frontend OK,
  `[OK] Entorno listo`.

## Estado del repo
- `feature_list.json`: F3 `done`, F6 `in_progress` (único `in_progress`).
- Sin tocar `backend/`. Sin nuevas dependencias.
- Pendiente: review → cerrar F6 `done`.
