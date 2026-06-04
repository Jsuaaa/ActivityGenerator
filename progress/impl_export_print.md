# Implementer — F7 export_print

## Tarea A — Cierre F6 (crossword_ui)

- `feature_list.json`: feature id 6 `crossword_ui` cambiada de `in_progress` →
  `done` (review APROBADO en `progress/review_crossword_ui.md`). Sin cambios de
  código en esta tarea.

## Tarea B — F7 export_print

Feature id 7 cambiada `pending` → `in_progress` en `feature_list.json`.

### Estado de partida

La salida de impresión ya estaba portada del prototipo y es fiel al diseño
fuente (`~/Downloads/generarActividades/src/app.jsx`, bloque
`<div className="hidden print:block printable">`):

- `frontend/src/App.jsx` (l.138-150): contenedor `.printable` (oculto en
  pantalla con `hidden print:block`, visible al imprimir). Renderiza:
  - Hoja de ejercicio: `<PreviewSheet ... showAnswers={false} />`.
  - Si `gen.pdf.includeAnswerKey`: segunda hoja dentro de `<div className="page-break">`
    con `<PreviewSheet ... showAnswers isAnswerKey />` (hoja de solución).
  - Funciona igual para `result.kind==='wordsearch'` y `'crossword'` porque
    `PreviewSheet` elige la grilla por `result.kind` (`WordSearchGrid` / `CrosswordGrid`)
    y la lista de apoyo (`WordList` / `Clues`).
- `frontend/src/components/TopBar.jsx`: botón "Descargar PDF" llama `onDownload`,
  que en `App.jsx` (l.48-67) hace `window.print()` con estado `downloading` y toasts
  (gating por `canDownload` y `gen.dirty`). El resto de la UI lleva `no-print`
  (`<main>`, `TopBar`).
- `frontend/src/index.css` (`@media print`): `.printable`/`* visible`, `body *`
  oculto, `.no-print { display:none }`, `.page-break { page-break-before: always }`,
  `@page { size:A4; margin:18mm 16mm }`.

Verifiqué que cumple los 4 acceptance sin necesidad de reescritura del App.

### Cambio aplicado (único)

`frontend/src/index.css`, bloque `@media print`: reforzado para garantizar
legibilidad de la hoja de solución impresa en B/N y color:

- `-webkit-print-color-adjust: exact; print-color-adjust: exact;` sobre
  `.printable, .printable *`. Sin esto, los navegadores descartan por defecto los
  fondos al imprimir, perdiéndose el resaltado del camino de palabras en la sopa
  (`cell-hl` / `color-mix` con accent) y los rellenos/tinta de la solución.
- `.printable .paper-shadow { box-shadow: none !important }`: la sombra de "papel
  flotante" de la previsualización es ruido sobre papel real.

No se tocó `backend/`. No se añadieron dependencias. No se creó ningún componente
nuevo (la salida ya existía y se reutiliza `PreviewSheet`).

### Cómo se verificó para AMBOS tipos

- `PreviewSheet` es agnóstico al tipo: la salida `.printable` no ramifica por
  `kind`, sino que delega en `PreviewSheet`, que internamente elige grilla y apoyo
  según `result.kind`. Por construcción, ejercicio + solución (page-break) se
  generan idénticamente para sopa y crucigrama.
- Sopa (`WordSearchGrid`): bordes `slate-300`/`slate-900`, letras `slate-900`;
  en `showAnswers` el path se resalta con fondo `color-mix(accent 22%)` + tinta
  accent — ahora preservado en impresión por `print-color-adjust: exact`.
- Crucigrama (`CrosswordGrid`): negras (`null`) `border-0 bg-transparent`; letras
  con `border border-slate-900/80 bg-white`; numeración `.cell-num`; en la hoja de
  solución (`showAnswers`/`isAnswerKey`) se pintan las letras con tinta accent.
- `PreviewSheet` fija `aspectRatio: 210/297` (A4) y la cabecera con título/subtítulo,
  campos Nombre/Fecha y logo opcional desde `PdfCustomization`.

### Salidas de verificación

- `cd frontend && pnpm lint`  → LINT_EXIT=0 (sin errores).
- `cd frontend && pnpm build` → BUILD_EXIT=0 (built in ~339ms; index js 238.88 kB,
  css 28.11 kB).
- `./init.sh`                 → INIT_EXIT=0 — 46 tests backend en verde, lint
  frontend en verde, "[OK] Entorno listo".

### Estado del repo

- `feature_list.json`: F6 `done`; F7 `in_progress` (único en curso).
- Archivos tocados:
  - `feature_list.json` (estados F6/F7).
  - `frontend/src/index.css` (refuerzo `@media print`).
  - `progress/current.md` (bitácora sesión).
- NO marqué F7 `done`: pendiente review → cierre por el leader.
