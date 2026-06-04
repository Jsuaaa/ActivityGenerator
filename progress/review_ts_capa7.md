# Review TS — Capa 7: componentes de dominio (feature #9)

**Resultado: APROBADO**

## Checklist

- [x] Los 13 componentes existen como `.tsx` y ya NO como `.jsx`:
  ConfigPanel, TopBar, words/WordsEditor, words/ImportDialog,
  settings/AdvancedSettings, settings/PdfCustomization,
  preview/{PreviewPanel, PreviewSheet, PreviewStates, Clues, WordList,
  WordSearchGrid, CrosswordGrid}. Verificado con check por archivo (todos OK,
  ningún `STILL JSX`).
- [x] `interface XProps` definidas por componente; callbacks tipados
  (`onChange`, `onImport`, `onLogoTooLarge?`); estado local tipado
  (`useState(false)` inferido en WordsEditor/ImportDialog; setters como
  `Dispatch<SetStateAction<...>>`).
- [x] `useRef` tipados: `HTMLInputElement` (PdfCustomization),
  `HTMLDivElement` (PreviewPanel). Evento nativo `ChangeEvent<HTMLInputElement>`
  en `onLogoUpload`.
- [x] `import type` + alias `@/` en todos los imports cruzados.
- [x] Sin `React.FC` (grep: none).
- [x] Sin `any` no justificado (grep `: any | <any> | as any` en
  src/components: none).

## Resultado de `find src -name '*.jsx' -o -name '*.js'`

```
src/App.jsx
src/main.jsx
```

Solo los dos excluidos de esta capa (capa 8). Correcto.

## Narrowing por `kind`

- `ActivityResponse = WordSearchResponse | CrosswordResponse` es una unión
  discriminada por el literal `kind` ('wordsearch' | 'crossword') en
  `src/types/api.ts`. Discriminante válido.
- `PreviewSheet` recibe `result: ActivityResponse | null`, hace `if (!result)
  return null`, y bifurca el render con `result.kind === 'wordsearch'`
  (PreviewSheet.tsx:83 y :101). En la rama wordsearch TS estrecha a
  `WordSearchResponse` y pasa `result` a `WordSearchGrid` (prop
  `result: WordSearchResponse`, `grid: string[][]`, `WSPlacement[].path`) y la
  lista vía `result.placements.map(p => p.word)`. En la rama crossword estrecha
  a `CrosswordResponse` y alimenta `CrosswordGrid` (`grid: (string|null)[][]`) y
  `Clues` (`placements: CWPlacement[]`).
- Los grids reciben el subtipo concreto correcto, sin `any` ni casts. El
  narrowing es genuino (lo confirma typecheck en verde sin aserciones de tipo en
  esas ramas). `buildHighlight` recibe `WordSearchResponse`; la eliminación del
  chequeo redundante `kind !== 'wordsearch'` es segura porque el tipo ya lo
  garantiza. Comportamiento idéntico.

## Evaluación de casts (todos los del informe, ninguno extra)

1. `PreviewSheet.tsx:22` — `(PDF_FONTS as Record<string,{css:string}>)[pdf.font]`:
   habilita indexación dinámica con fallback `|| PDF_FONTS.geist.css`. Idéntico
   al JS. OK.
2. `PdfCustomization.tsx:33` — `reader.result as string`: `readAsDataURL`
   siempre produce data URL; el tipo nativo es `string|ArrayBuffer|null`.
   Acotado y correcto. OK.
3. Casts de unión sobre callbacks de Segmented/Tabs (que exponen
   `(value: string) => void`):
   - `ConfigPanel.tsx:37` `v as ActivityType`.
   - `AdvancedSettings.tsx:98` `v as Difficulty` y `:162` `v as Alphabet`.
   - `ImportDialog.tsx:75` `v as ImportMode`.
   En cada caso las `options` renderizadas son exactamente los valores válidos
   de la unión destino, por lo que el cast es seguro. OK.

No se encontró ningún `as` adicional no documentado en los archivos migrados.

## Cambios de comportamiento

Ninguno funcional. Solo ajustes de tipo neutros:
- `style` condicional `: null` → `: undefined` en ambos grids (React espera
  `CSSProperties | undefined`; render idéntico).
- Guardas no nulas en PreviewPanel (`hasResult && result &&`,
  `(result?.errors?.length ?? 0) > 0`) coherentes con la semántica JS previa.
Migración mecánica de tipos confirmada.

## Verificación ejecutable (desde frontend/)

```
pnpm typecheck  → EXIT 0  (tsc -b, sin errores)
pnpm lint       → EXIT 0  (eslint, sin warnings/errores)
pnpm build      → EXIT 0  (tsc -b && vite build; 53 módulos transformados)
```

## Veredicto

APROBADO. Migración completa y correcta: 13 componentes en `.tsx`, sin `.jsx`
residual fuera de los excluidos, narrowing por `kind` genuino sobre la unión
discriminada, casts acotados y justificados, sin `any` ni `React.FC`, y los tres
comandos en verde.
