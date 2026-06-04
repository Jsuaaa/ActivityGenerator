# Review — feature 3 (wordsearch_ui)

**Veredicto:** APROBADO

## Acceptance (feature_list.json id 3)

- [x] **Componente para introducir palabras y opciones (tamaño, direcciones).**
  - `components/words/WordsEditor.jsx` (palabras, con validación inline por fila vía
    `lib/validation.js`, solo UX).
  - `components/settings/AdvancedSettings.jsx` (tamaño de grilla 12/15/18/20 + custom
    6..30, dificultad, orientaciones H/V/D1/D2/Hr/Vr/D1r/D2r, idioma ES/EN, mostrar lista).
  - `components/settings/PdfCustomization.jsx` (título/subtítulo/fuente/acento/logo/hoja
    de respuestas). Compuesto en `components/ConfigPanel.jsx` y `App.jsx`.

- [x] **Llama a POST /api/wordsearch y renderiza la cuadrícula resultante.**
  - `hooks/useActivityGenerator.js`: `generate()` es async, arma el payload desde
    words+settings (`words/size/orientations/alphabet/seed?`) y llama `postWordSearch`
    (`api/wordsearch.js` → `api/client.js`). NO genera en cliente; NO hay `fetch` suelto
    fuera de `api/` (verificado por grep). Fases `idle|generating|ready|error`, con token
    `reqIdRef` para descartar respuestas obsoletas y captura de errores de red/API.
  - `components/preview/WordSearchGrid.jsx` renderiza `result.grid`; los IDs de
    orientación del front coinciden 1:1 con `OrientationId` del backend (common.py).

- [x] **Alternar 'para resolver' / 'solución' (resalta las palabras).**
  - `PreviewPanel` con `Switch` "Con respuestas" (`showAnswers`).
  - `WordSearchGrid.buildHighlight()` arma el set de celdas desde `placements[].path`
    ([row,col]) y las pinta con el acento del PDF. Hoja de respuestas opcional
    (`pdf.includeAnswerKey`) fuerza resaltado (`isAnswerKey`).

- [x] **pnpm lint y pnpm build en verde.** Ver salidas abajo.

## Seam de crucigrama (F6) — verificado

- `useActivityGenerator` ya rama a `postCrossword` cuando `type==='crossword'`.
- `CrosswordResponse` trae `kind:'crossword'` + `placements`; el hook entra en `ready`
  sin romper. `PreviewSheet` detecta `result.kind !== 'wordsearch'` y muestra placeholder
  ("Vista de crucigrama disponible próximamente"). NO importa CrosswordGrid/Clues (son F6).

## Convenciones (docs/conventions.md)

- [x] Componentes funcionales, un (grupo lógico de) componente(s) PascalCase por archivo.
      `PreviewStates.jsx` agrupa Empty/Skeleton/Error: mismo patrón ya aprobado en F8
      (Card/CardHeader…, Tabs/TabsList…), por lo que es coherente con la norma del repo.
- [x] Llamadas a la API centralizadas en `src/api/` (sin `fetch` en componentes/hooks).
- [x] Comillas simples en literales JS/JSX (las dobles que aparecen son CSS dentro de
      strings de fuente, no literales de código).
- [x] Imports ES; sin globals UMD `window.AG.*`. Los `window.*` presentes son APIs de
      navegador legítimas (print, addEventListener), no globals de lógica.
- [x] Sin `console.log`/`console.debug` de debug; sin TODOs sueltos.
- [x] No se portó `tweaks-panel.jsx` del prototipo (no requerido).

## Arquitectura (docs/architecture.md)

- [x] Frontera respetada: la UI consume el schema de respuesta del backend
      (`grid`, `placements[].path`, `placements[].word`, `errors[]`). Sin acoplarse a la
      forma interna de los generadores. Backend NO tocado.

## Salidas de verificación

- `cd frontend && pnpm install` → "Already up to date" (lockfile al día).
- `cd frontend && pnpm lint` → **LINT_EXIT=0** (eslint limpio, sin errores ni warnings).
- `cd frontend && pnpm build` → **BUILD_EXIT=0** (51 módulos; css 27.87 kB, js 237.32 kB).
- `./init.sh` → **INIT_EXIT=0**: feature_list válido (8 features), 46 tests backend en
  verde (1 warning preexistente Starlette/httpx), lint frontend verde, "[OK] Entorno listo".

## Coherencia de estado

- F3 es la única feature `in_progress` (C2 respetado). Backend intacto.
- El cierre a `done` lo realiza el leader/orquestador, no el reviewer.

## Cambios requeridos

Ninguno.
