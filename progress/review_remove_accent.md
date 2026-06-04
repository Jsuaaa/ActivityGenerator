# Review — eliminación de "Color de acento" (frontend)

**Veredicto:** APROBADO

Enfoque verificado: Opción B (se elimina el SELECTOR de UI y `ACCENT_PALETTE`,
se conserva un acento FIJO `#1a1a1a` consumido por los grids de preview, ring de
foco, badges y toasts vía `pdf.accent` y la variable CSS `--accent`).

## Checkpoints

- C1 (constants.js): [x] `ACCENT_PALETTE` eliminado por completo (grep sin
  resultados en `src/`). `DEFAULT_PDF.accent: '#1a1a1a'` se conserva
  (constants.js:35).
- C2 (PdfCustomization.jsx): [x] No existe `<Label>Color de acento</Label>` ni el
  grid de botones circulares. Import = solo `PDF_FONTS` (línea 10); ya no importa
  `ACCENT_PALETTE` ni `cn`. Grep `cn(` en el archivo: sin resultados (no quedó
  import huérfano). JSX bien formado: "Fuente" quedó como bloque `space-y-1.5`
  a ancho completo (líneas 58-69), sin grid roto. `set()` se sigue usando.
- C3 (App.jsx): [x] El `useEffect` que hacía
  `document.documentElement.style.setProperty('--accent', ...)` fue eliminado;
  grep `setProperty` / `--accent` / `gen.pdf.accent` en App.jsx sin resultados,
  sin código muerto. `index.css:8` define `--accent: #1a1a1a` en `:root`
  (fallback que justifica la eliminación). `useEffect` sigue importado y usado
  (modo oscuro, Cmd/Ctrl+Enter).
- C4 (archivos intactos): [x] WordSearchGrid.jsx, CrosswordGrid.jsx,
  PreviewSheet.jsx, Badge.jsx, Toast.jsx siguen consumiendo `accent`/`pdf.accent`
  sin cambios (consistente con Opción B). Backend no tocado. index.css conserva
  `--accent` y sus helpers.
- C5 (grep): [x] `grep -rn "ACCENT_PALETTE" src/` → 0 resultados.
  `grep -rn "Color de acento" src/` → 0 resultados.
- C6 (lint + build): [x] `pnpm lint` exit 0 (sin warnings/errores).
  `pnpm build` exit 0 (vite, 53 módulos, built OK).
- C7 (feature_list.json): [x] No modificado (mtime Jun 1 22:33, anterior a esta
  tarea). La mención a "ACCENT_PALETTE" en la línea 115 es descripción histórica
  de scaffolding, no un estado de feature; no aplica.

## Cambios requeridos
Ninguno.

## Notas
- La referencia residual a `--accent` en `index.css` y en los grids es intencional
  bajo Opción B: el color fijo `#1a1a1a` se sigue resolviendo correctamente, por
  lo que ring de foco, badges, toasts y resaltado de respuestas no se rompen.
