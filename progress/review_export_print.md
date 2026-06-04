# Review — feature 7 `export_print`

**Veredicto:** APROBADO

## Acceptance (feature_list.json id 7)

- [x] **A1 — Existe una vista imprimible con estilos `@media print`.**
  `frontend/src/index.css` l.163-183: `@page { size:A4; margin:18mm 16mm }`,
  `body * { visibility:hidden }` + `.printable, .printable * { visibility:visible }`,
  `.no-print { display:none !important }`, `.page-break { page-break-before:always }`.
  `frontend/src/App.jsx` l.139 expone el contenedor `.printable` (`hidden print:block`,
  oculto en pantalla y visible al imprimir). `TopBar.jsx` l.7 y `<main>` (App.jsx l.93)
  llevan `no-print`, así que el resto de UI no se imprime.

- [x] **A2 — Genera hoja 'para resolver' y hoja 'solución' por separado.**
  `App.jsx` l.142 renderiza `<PreviewSheet ... showAnswers={false} />` (ejercicio);
  l.143-147, si `gen.pdf.includeAnswerKey`, una segunda `PreviewSheet`
  (`showAnswers isAnswerKey`) dentro de `<div className="page-break">`, forzando salto
  de página antes de la solución.

- [x] **A3 — Funciona tanto para sopa de letras como para crucigrama.**
  La salida `.printable` no ramifica por tipo: delega en `PreviewSheet`
  (`components/preview/PreviewSheet.jsx` l.71-93), que elige por `result.kind`:
  `WordSearchGrid`+`WordList` (wordsearch) o `CrosswordGrid`+`Clues` (crossword).
  Ambas grillas honran `showAnswers`: `WordSearchGrid` l.31-41 resalta el path
  (`color-mix(accent 22%)` + tinta accent); `CrosswordGrid` l.43-46 pinta letras con
  tinta accent solo cuando `showAnswers`. La hoja de respuestas fuerza
  `effectiveShow=true` vía `isAnswerKey` (PreviewSheet l.15).

- [x] **A4 — `pnpm lint` y `pnpm build` pasan en verde.**

## Salidas de verificación (ejecutadas)

- `cd frontend && pnpm install`  → exit 0 (lockfile up to date).
- `cd frontend && pnpm lint`     → exit 0, sin errores.
- `cd frontend && pnpm build`    → exit 0 (53 módulos, css 28.11 kB / js 238.88 kB).
- `./init.sh`                    → **exit 0** — 46 tests backend en verde, lint
  frontend en verde, "[OK] Entorno listo".

## Convenciones (docs/conventions.md)

- [x] Componentes funcionales con hooks, uno por archivo, `PascalCase`.
- [x] Comillas simples en JS/JSX.
- [x] Llamadas a API centralizadas (impresión usa `window.print()`, no hay `fetch` suelto).
- [x] Sin `console.log` / `TODO` / `debugger` en los archivos tocados
  (App.jsx, index.css, PreviewSheet.jsx, WordSearchGrid.jsx, CrosswordGrid.jsx, TopBar.jsx).

## Arquitectura (docs/architecture.md)

- [x] Cambio 100% frontend (`components/` + `App.jsx` + `index.css`). No toca
  `backend/`, no introduce DB ni persistencia, no acopla a la forma interna de los
  generadores (consume el schema de respuesta vía `result.kind` / `placements`).

## Fidelidad al diseño de referencia

El bloque print de `App.jsx` (l.138-150) reproduce fielmente el prototipo
`~/Downloads/generarActividades/src/app.jsx` (l.487-508): mismo contenedor
`hidden print:block printable`, misma estructura ejercicio + `page-break` solución.
El refuerzo `print-color-adjust: exact` (index.css l.175-178) y la supresión de
`paper-shadow` al imprimir (l.180) son mejoras razonables para legibilidad en papel.

## Checkpoints (CHECKPOINTS.md) — relevantes a esta sesión

- C1: [x]  init.sh exit 0; arnés y 3 docs presentes.
- C2: [x]  Solo F7 en `in_progress`; features `done` con tests verdes.
- C3: [x]  Sin DB; sin lógica de generación en componentes; sin debug suelto.
- C4: [x]  46 tests backend verdes; lint + build frontend verdes.
- C5: [x]  La feature trabajada (F7) refleja estado `in_progress`; cierre a `done`
           corresponde al leader tras este APROBADO.

## Cambios requeridos

Ninguno.
