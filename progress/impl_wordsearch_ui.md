# Implementer — F3 wordsearch_ui

## Tarea A — cierre F8 (frontend_foundation)

- `feature_list.json`: feature id 8 `frontend_foundation` → `status: "done"`
  (review APROBADO en `progress/review_frontend_foundation.md`).

## Tarea B — F3 wordsearch_ui

- `feature_list.json`: feature id 3 `wordsearch_ui` → `status: "in_progress"`.
  NO marcada `done` (lo decide el reviewer).

### Árbol de archivos nuevos (frontend/src)

```
App.jsx                                  (reescrito: shell completo)
hooks/useActivityGenerator.js            (nuevo)
lib/validation.js                        (nuevo, util cliente UX)
components/TopBar.jsx                     (nuevo)
components/ConfigPanel.jsx                (nuevo)
components/words/WordsEditor.jsx          (nuevo)
components/words/ImportDialog.jsx         (nuevo)
components/settings/AdvancedSettings.jsx  (nuevo)
components/settings/PdfCustomization.jsx  (nuevo)
components/preview/PreviewPanel.jsx       (nuevo)
components/preview/PreviewSheet.jsx       (nuevo)
components/preview/WordSearchGrid.jsx     (nuevo)
components/preview/WordList.jsx           (nuevo)
components/preview/PreviewStates.jsx      (nuevo: Empty/Skeleton/Error)
```

Reutilizados sin tocar: `components/ui/*`, `components/Icons.jsx`, `lib/cn.js`,
`constants.js`, `hooks/useToast.js`, `api/{client,wordsearch,crossword}.js`,
`index.css`, `main.jsx` (ya envuelve en `ToastProvider`).

### Conexión con la API (cambio clave vs prototipo)

- El prototipo generaba en cliente con `AG.*`. Aquí la generación es **por API**.
- `useActivityGenerator.generate()` es **async**:
  - `type==='wordsearch'` → arma `payload = { words, size, orientations, alphabet, seed? }`
    desde `words` (valores no vacíos y válidos según `lib/validation.js`) + `settings`,
    y llama `postWordSearch(payload)` (`api/wordsearch.js`).
  - `type==='crossword'` → arma `{ entries:[{word,clue}], size, alphabet, seed? }` y
    llama `postCrossword(payload)` (rama lista para F6; preview aún placeholder).
- Fases `idle | generating | ready | error`. Errores de red/API se capturan
  (mensaje en `error`) y se muestran vía `ErrorPreview` (estado de error).
- Race de peticiones: token `reqIdRef`; respuestas obsoletas se descartan.
- `dirty` se **deriva** comparando la firma de entradas actuales contra la firma
  con la que se generó el último resultado (sin `setState` en effect, exigido por
  el `react-hooks` estricto del repo).
- Validación inline por fila en `WordsEditor` con `lib/validation.js` (mirror de
  `backend/app/generators/validation.py`: 2..18 letras, charset ES/EN) SOLO para
  feedback UX; la fuente de verdad sigue siendo el backend.
- Verificado contra el endpoint real: la respuesta trae `ok`, `kind:'wordsearch'`,
  `placements[].path` (lista de `[row,col]`), `placements[].word`, `errors[]`
  `{word, reason}`. `WordSearchGrid` resalta con `path`; `WordList` usa `word`.

### Vista solución / para resolver

- `PreviewPanel` tiene un `Switch` "Con respuestas" (`showAnswers`).
- `WordSearchGrid` construye el set de celdas resaltadas desde el `path` de cada
  placement y las pinta con el acento del PDF cuando `showAnswers`.
- Hoja de respuestas opcional (`pdf.includeAnswerKey`) renderiza una segunda
  `PreviewSheet` con `isAnswerKey` (siempre resaltada).

### Seam de crucigrama (F6)

- El Tab 'crossword' funciona y `useActivityGenerator` ya llama a `postCrossword`.
- `PreviewSheet`: si `result.kind !== 'wordsearch'`, muestra placeholder discreto
  ("Vista de crucigrama disponible próximamente") en lugar de romper. F6
  implementará `CrosswordGrid`/`Clues` y la lista de pistas.
- `WordsEditor`, `AdvancedSettings`, `PdfCustomization` y `ConfigPanel` son
  type-aware (sirven para ambos tipos), portados completos del prototipo.

### Impresión (alcance básico; el pulido es F7)

- TopBar "Descargar PDF" → `window.print()` (con toast y guarda de `dirty`).
- Contenedor `.printable` solo-impresión en `App.jsx`; usa el bloque `@media print`
  ya presente en `index.css`. Hoja de respuestas en `.page-break` si está activada.
- No se añadió pulido de page-break/dos hojas más allá de lo mínimo (eso es F7).

### Notas de cumplimiento de lint (react-hooks estricto)

- `set-state-in-effect`: eliminado el `setDirty` en effect (ahora derivado) y el
  reset de estado por effect en `ImportDialog` (cuerpo `ImportDialogBody` montado
  solo cuando `open`, estado fresco por desmontaje).
- `generate()` al montar: diferido con `setTimeout(...,0)` y `generateRef`
  actualizado dentro de un effect (no en render) para evitar `refs`/cascada.

### Salidas de verificación

- `cd frontend && pnpm lint` → LINT_EXIT=0 (sin errores ni warnings).
- `cd frontend && pnpm build` → BUILD_EXIT=0 (51 módulos; css 27.87 kB, js 237.32 kB).
- `./init.sh` → INIT_EXIT=0: feature_list válido (8 features), 46 tests backend
  verde (1 warning preexistente Starlette/httpx), lint frontend verde,
  "[OK] Entorno listo".
- Sanity API real (TestClient): POST `/api/wordsearch` 200 con `ok`, `placements`,
  `path` `[row,col]` y `errors[]` correctos; caso parcial (palabra que no cabe)
  devuelve `ok:false` + `errors`.

### Estado del repo

- `feature_list.json`: F8 `done`, F3 `in_progress`. Resto sin cambios.
- `backend/` NO tocado.
