# Implementación — F8 frontend_foundation

Feature: id 8 — `frontend_foundation` (dejada `in_progress`; el reviewer decide el `done`).

## Resumen

Fundación del frontend: Tailwind v3 sobre Vite, design system del prototipo
(`~/Downloads/generarActividades`) portado a módulos ES (un primitivo por
archivo), helpers CSS, fuentes Google, utilidades, hooks y capa `src/api/`.
No se compone aún la pantalla completa (eso es F3): `App.jsx` queda mínimo.

## Dependencias añadidas (devDependencies)

`pnpm add -D tailwindcss@^3.4 postcss autoprefixer` →
- tailwindcss 3.4.19
- postcss 8.5.15
- autoprefixer 10.5.0

`pnpm-lock.yaml` actualizado (verificado: 43 referencias a tailwind/postcss/autoprefixer).

## Árbol de archivos creados / modificados

```
frontend/
├── tailwind.config.js          (nuevo: darkMode 'class' + fontFamily del prototipo)
├── postcss.config.js           (nuevo: tailwindcss + autoprefixer)
├── index.html                  (mod: lang='es', título, preconnect + Google Fonts)
└── src/
    ├── index.css               (mod: @tailwind + styles.css del prototipo portado íntegro)
    ├── main.jsx                 (mod: envuelve App en <ToastProvider>)
    ├── App.jsx                  (mod: shell mínimo con Card + Badge)
    ├── App.css                  (ELIMINADO: plantilla vieja)
    ├── constants.js             (nuevo: SAMPLE, DEFAULT_SETTINGS, DEFAULT_PDF,
    │                             ORIENTATION_GROUPS, DIFFICULTY_PRESETS,
    │                             ACCENT_PALETTE, PDF_FONTS, rid)
    ├── lib/cn.js                (nuevo)
    ├── hooks/useToast.js        (nuevo: consume ToastContext)
    ├── api/
    │   ├── client.js            (nuevo: postJSON con manejo de detail/422)
    │   ├── wordsearch.js        (nuevo: postWordSearch → POST /api/wordsearch)
    │   └── crossword.js         (nuevo: postCrossword → POST /api/crossword)
    └── components/
        ├── Icons.jsx            (nuevo: objeto Icons)
        └── ui/
            ├── Button.jsx
            ├── Input.jsx
            ├── Textarea.jsx
            ├── Label.jsx
            ├── Card.jsx          (Card + CardHeader/Title/Description/Content)
            ├── Tabs.jsx          (Tabs + TabsList + TabsTrigger)
            ├── Accordion.jsx     (Accordion + AccordionItem)
            ├── Checkbox.jsx
            ├── Switch.jsx
            ├── Select.jsx
            ├── Segmented.jsx
            ├── Badge.jsx
            ├── Dialog.jsx
            ├── Toast.jsx         (ToastProvider)
            ├── toast-context.js  (ToastContext — separado para react-refresh)
            └── Tip.jsx
```

## Decisiones de portado

- **Imports ES, no globals UMD.** Se eliminaron los `Object.assign(window, ...)`
  y `const { useState } = React`. Cada archivo importa `react`/primitivos por
  ruta relativa. `cn` vive en `src/lib/cn.js` y se importa donde hace falta.
- **Un componente por archivo (PascalCase).** `Card.jsx` exporta `Card` y sus
  subcomponentes (todos componentes → sin conflicto con react-refresh).
- **Comillas simples** en JS/JSX; las cadenas largas de `className` Tailwind se
  conservaron tal cual (permitido por las instrucciones).
- **`index.css`** porta `styles.css` íntegro tras las directivas `@tailwind`.
  Se añadió `background-color`/`color` base a `body` (antes lo ponía el `<body
  class>` del prototipo); el resto (vars `--accent/--ink/--hair`, `.font-display`,
  `.eyebrow`, `.section-rule/.dot`, helpers ink/accent, `.cell*`, animaciones,
  `.skeleton`, `.pdf-sheet`, `@media print`, overrides dark de inputs) es idéntico.
- **API client.** `postJSON` hace `fetch` JSON; si `!res.ok` lanza `Error` con el
  `detail` del backend (string tal cual, o `JSON.stringify` si es lista 422),
  adjuntando `status` y `detail` al error.

## Resolución del lint react-refresh/only-export-components

Dos archivos exportan algo que no es un componente:

1. **`Icons.jsx`** exporta el objeto `Icons` (mapa de funciones-icono) junto a un
   componente interno `Icon`. ESLint fija el diagnóstico en la definición de
   `Icon`; se resolvió con un `// eslint-disable-next-line
   react-refresh/only-export-components` **solo** en esa línea. No se desactiva la
   regla globalmente.
2. **Toast.** En lugar de desactivar la regla, el contexto se extrajo a un módulo
   aparte **`components/ui/toast-context.js`** (`ToastContext`). Así `Toast.jsx`
   exporta únicamente el componente `ToastProvider`, y `hooks/useToast.js`
   importa `ToastContext` de ese módulo. Lint limpio sin disables aquí.

`client.js` disparó `no-useless-assignment` (inicializar `let data = null` y
reasignar): se cambió a `let data` sin inicializar.

## Verificación (ejecutada)

- `pnpm install` → lockfile up to date.
- `pnpm lint` → **sin errores ni warnings**.
- `pnpm build` → OK (22 módulos, `dist/assets/index-*.css` 19.91 kB con los
  helpers + utilidades Tailwind generadas).
- `./init.sh` desde la raíz → **EXIT=0**:
  - 46 tests backend en verde (1 warning preexistente de Starlette/httpx).
  - Lint frontend en verde.
  - `feature_list.json` válido (8 features); solo F8 `in_progress`.

## Notas para el reviewer

- No se tocó `backend/`.
- No se portaron WordsEditor / AdvancedSettings / PreviewPanel / TopBar /
  `tweaks-panel.jsx` (son F3/F6/F7), según el scope de F8.
- `App.jsx` es un shell mínimo (Card + Badge) que compila; la composición real es F3.
