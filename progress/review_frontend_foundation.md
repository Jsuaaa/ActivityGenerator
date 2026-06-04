# Review — feature 8 frontend_foundation

**Veredicto:** APROBADO

Revisor estricto. Validación read-only + build/lint/init.sh. No se editó código.

## Checklist por acceptance

- A1 — Deps Tailwind + tailwind.config + postcss.config: [x]
  - `package.json` devDependencies: `tailwindcss ^3.4.19`, `postcss ^8.5.15`,
    `autoprefixer ^10.5.0`.
  - `tailwind.config.js`: `darkMode: 'class'`, `content` correcto, `fontFamily`
    del prototipo (sans Geist, mono Geist Mono, serif IBM Plex Serif, display Fraunces).
  - `postcss.config.js`: plugins `tailwindcss` + `autoprefixer`.
- A2 — index.css con @tailwind + helpers de styles.css: [x]
  - Directivas `@tailwind base/components/utilities` presentes.
  - Vars `--accent`/`--ink` (+ soft/fg/hair) en `:root` y `html.dark`.
  - `.cell` (l.122), `.cell-hl`/`.cell-hl-strong` (l.143-149), `.paper-shadow`
    (l.76), `.ring-focus` (l.89), `.skeleton` (l.156), bloque `@media print`
    (l.163-176). También `.pdf-sheet`, animaciones y overrides dark de inputs.
- A3 — index.html lang='es' + fuentes: [x]
  - `<html lang="es">`. Google Fonts carga Geist, Geist Mono, Fraunces,
    IBM Plex Serif y JetBrains Mono (las 4 requeridas + Geist Mono).
- A4 — components/ui/* (15) + Icons.jsx, uno por archivo, imports ES: [x]
  - Presentes los 15: Button, Input, Textarea, Label, Card, Tabs, Accordion,
    Checkbox, Switch, Select, Segmented, Badge, Dialog, Toast, Tip + Icons.jsx.
  - Sin `Object.assign(window, ...)` ni `const { useState } = React` ni UMD.
    Todos los imports son `react` o rutas relativas. El único `window.*` es
    `window.addEventListener` en Dialog.jsx (API DOM estándar, no global UMD).
  - Card/Tabs/Accordion exportan compound components (todos componentes); no
    rompe react-refresh ni la convención "un componente por archivo".
  - Sin `export default` en ui/ (named exports coherentes).
- A5 — lib/cn.js, constants.js, hooks/useToast.js: [x]
  - `cn.js`: helper de clases. `useToast.js`: consume `ToastContext` de
    `toast-context.js` (separado para satisfacer react-refresh).
  - `constants.js` exporta SAMPLE, DEFAULT_SETTINGS, DEFAULT_PDF,
    ORIENTATION_GROUPS, DIFFICULTY_PRESETS, ACCENT_PALETTE, PDF_FONTS (+ rid).
- A6 — api/{client,wordsearch,crossword}.js: [x]
  - `client.js`: `postJSON` con fetch JSON; en `!res.ok` lanza Error con `detail`
    (string tal cual o `JSON.stringify` para listas 422), adjunta `status`/`detail`.
  - `wordsearch.js`: `postWordSearch` → POST `/api/wordsearch`.
  - `crossword.js`: `postCrossword` → POST `/api/crossword`. Cliente común.
- A7 — App.jsx mínimo compila; lint+build verde; lockfile actualizado: [x]
  - `App.jsx` shell mínimo (Card + Badge), envuelto en `<ToastProvider>` en main.jsx.
  - `pnpm-lock.yaml` up to date.

## Convenciones / arquitectura

- Comillas simples en literales JS/JSX (largas cadenas de className conservadas, permitido). [x]
- Sin `fetch` suelto fuera de `api/`. [x]
- Sin `tweaks-panel`/EditMode portados (scope de F8 respetado). [x]
- Capa `api/` aislada por endpoint (docs/architecture.md). [x]
- Backend intacto (no se tocó). [x]

## Salidas (ejecutadas por el revisor)

- `pnpm install` → "Lockfile is up to date" / "Already up to date".
- `pnpm lint` → LINT_EXIT=0 (sin errores ni warnings).
- `pnpm build` → BUILD_EXIT=0 (22 módulos, dist/assets/index-*.css 19.91 kB).
- `./init.sh` → INIT_EXIT=0: 46 tests backend verde (1 warning preexistente
  Starlette/httpx), lint frontend verde, "[OK] Entorno listo".

## Checkpoints (CHECKPOINTS.md, alcance F8)

- C1 (arnés + init.sh exit 0): [x]
- C2 (estado coherente, solo F8 in_progress): [x]
- C3 (arquitectura: capa api/ aislada, sin DB, sin console.log debug): [x]
- C4 (verificación real: lint + build verde; tests backend verde): [x]
- C5 (cierre): pendiente del leader — marcar F8 `done` y registrar en history.md.

## Cambios requeridos

Ninguno.
