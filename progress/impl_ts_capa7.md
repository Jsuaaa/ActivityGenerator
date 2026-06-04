# Impl TS — Capa 7: componentes de dominio

## Archivos migrados (.jsx → .tsx, .jsx borrado)

- `src/components/ConfigPanel.tsx`
- `src/components/TopBar.tsx`
- `src/components/words/WordsEditor.tsx`
- `src/components/words/ImportDialog.tsx`
- `src/components/settings/AdvancedSettings.tsx`
- `src/components/settings/PdfCustomization.tsx`
- `src/components/preview/PreviewPanel.tsx`
- `src/components/preview/PreviewSheet.tsx`
- `src/components/preview/PreviewStates.tsx`
- `src/components/preview/Clues.tsx`
- `src/components/preview/WordList.tsx`
- `src/components/preview/WordSearchGrid.tsx`
- `src/components/preview/CrosswordGrid.tsx`

No se tocaron `App.jsx` ni `main.jsx` (capa 8).

## Tipado aplicado

- Interfaces `XProps` por componente, derivadas de cómo los invocan los padres
  (App / ConfigPanel / PreviewPanel / PreviewSheet).
- Props de estado tipados con dominio: `Word[]`, `Settings`, `PdfConfig`,
  `Phase`, `ActivityType`, `Alphabet`, `OrientationId`, `Difficulty`,
  `ActivityResponse`. Setters tipados como `Dispatch<SetStateAction<...>>`
  (coherente con `UseActivityGenerator`).
- Eventos nativos: `ChangeEvent<HTMLInputElement>` (logo upload), `useRef`
  tipados (`HTMLInputElement`, `HTMLDivElement`).
- `import type` para todos los tipos; alias `@/` para todo import cruzado.
- Sin `React.FC`.

## Narrowing por `kind` en preview (sin `any`)

- `PreviewSheet` recibe `result: ActivityResponse | null`. Tras `if (!result)
  return null`, se usa `result.kind === 'wordsearch'` directamente en los
  ternarios de render. En la rama `wordsearch` TS estrecha a
  `WordSearchResponse`, por lo que `WordSearchGrid` (grid `string[][]`,
  `WSPlacement[].path`) y `WordList` (`result.placements.map(p => p.word)`)
  reciben el subtipo correcto; en la rama crossword estrecha a
  `CrosswordResponse` y alimenta `CrosswordGrid` (grid `(string|null)[][]`) y
  `Clues` (`CWPlacement[]`).
- Los componentes de grid reciben props ya desempaquetados y se tiparon con el
  subtipo concreto: `WordSearchGrid` → `result: WordSearchResponse`;
  `CrosswordGrid` → `result: CrosswordResponse`; `Clues` → `placements:
  CWPlacement[]`; `WordList` → `words: string[]`.
- `buildHighlight` ahora recibe `WordSearchResponse` directamente, así que se
  eliminó el chequeo redundante `result.kind !== 'wordsearch'` (el tipo ya lo
  garantiza); comportamiento idéntico.

## Casts usados (acotados y justificados)

1. `PreviewSheet`: `(PDF_FONTS as Record<string, { css: string }>)[pdf.font]`.
   `PDF_FONTS` se infiere como objeto literal (por `satisfies`), y `pdf.font` es
   `string`; el cast solo habilita la indexación dinámica conservando el
   fallback `|| PDF_FONTS.geist.css`. Comportamiento idéntico al JS.
2. `PdfCustomization`: `reader.result as string`. `FileReader.readAsDataURL`
   siempre produce una data URL (string); el tipo nativo es la unión
   `string | ArrayBuffer | null`.
3. `Segmented`/`Tabs` exponen `onChange/onValueChange: (value: string) => void`.
   Donde el estado destino es una unión más estrecha se acotó en el callback:
   - `ConfigPanel`: `setType(v as ActivityType)`.
   - `AdvancedSettings`: `applyDifficulty(v as Difficulty)` y
     `set({ alphabet: v as Alphabet })`.
   - `ImportDialog`: `setMode(v as ImportMode)`.
   Las opciones renderizadas son exactamente los valores válidos de cada unión,
   por lo que el cast es seguro.

## Cambios menores de tipo (comportamiento idéntico)

- En `WordSearchGrid`/`CrosswordGrid` el `style` condicional pasó de `: null` a
  `: undefined` (React `style` espera `CSSProperties | undefined`; `null` no es
  asignable). Render idéntico.
- En `PreviewPanel`, guardas no nulas añadidas para satisfacer el estrechado:
  `hasResult && result &&` y `(result?.errors?.length ?? 0) > 0` (en JS
  `undefined > 0` es `false`, idéntico).

## find src -name '*.jsx' -o -name '*.js'

```
src/App.jsx
src/main.jsx
```

(Solo quedan los excluidos de esta capa, como se esperaba.)

## Verificación (desde frontend/)

- `pnpm typecheck` → EXIT 0 (tsc -b sin errores).
- `pnpm lint` → EXIT 0 (eslint sin warnings/errores).
- `pnpm build` → EXIT 0 (tsc -b && vite build; 53 módulos, build OK).
