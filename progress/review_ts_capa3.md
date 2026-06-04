# Review — feature #9, capa 3 (lib + constantes)

**Veredicto:** APROBADO

## Checklist

- [x] Existen `src/lib/cn.ts`, `src/lib/validation.ts`, `src/constants.ts`.
- [x] Ya NO existen las versiones `.js` (`ls src/lib` → `cn.ts`, `validation.ts`;
      `ls src/constants.*` → solo `constants.ts`). El repo no es git; verificado por
      listado de directorio.
- [x] `cn.ts` tipado con `type ClassValue = string | false | null | undefined`.
      Lógica idéntica: `(...xs: ClassValue[]): string => xs.filter(Boolean).join(' ')`.
- [x] `validation.ts`: firma pública tipada; `import type { Alphabet } from '@/types/api'`.
      `validateWord(word: string, alphabet: Alphabet, opts?)` y
      `normalizeWord(word: string, alphabet: Alphabet): string`.
- [x] `constants.ts`: `DEFAULT_SETTINGS satisfies Settings`,
      `DEFAULT_PDF satisfies PdfConfig`. Imports con alias `@/` (`@/types/api`,
      `@/types/domain`), todos `import type`. Uso de `satisfies` para no ensanchar
      literales.
- [x] Imports cruzados de los `.ts` migrados usan alias `@/`.
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm build` → los tres verdes.

## Confirmación de que la lógica NO cambió (no solo que compila)

### cn.ts
Implementación literalmente idéntica al original: `xs.filter(Boolean).join(' ')`.
Solo se añadió el tipo `ClassValue` y anotaciones; cero cambio de comportamiento.

### validation.ts
- Constantes intactas: `MIN_LEN = 2`, `MAX_LEN = 18`, alfabetos `ES`/`EN` con los
  mismos caracteres.
- `normalizeWord`: misma normalización (trim + toUpperCase; en EN, NFD + strip de
  `\p{Mn}`).
- `validateWord`: mismos chequeos y mismos mensajes en español, verbatim:
  `'Vacía'`, `` `Muy corta (mín. ${minLen} letras)` ``,
  `` `Muy larga (máx. ${maxLen} letras)` ``, `'Caracteres no permitidos'`.
  Devuelve `{ ok, error }`.
- Desviación del brief evaluada y ACEPTADA: el brief sugería `(value, alphabet)` y
  `reason?`. El implementer conservó la firma real `(word, alphabet, options?)` y el
  campo `error: string | null`. Esto es lo correcto: cambiarlo habría alterado el
  contrato consumido. Verificado en consumidores:
  - `useActivityGenerator.js:59,71` → usa `.ok`.
  - `WordsEditor.jsx:29-30` → usa `v.ok` y `v.error`.
  Ningún consumidor usa `.reason`. Mantener `error` preserva el comportamiento.

### constants.ts
Comparados todos los valores con lo que esperan los consumidores; sin cambios:
- `DEFAULT_SETTINGS`: gridSize 15, difficulty 'medium',
  orientations ['H','V','D1','Hr'], alphabet 'ES', showWordList true.
- `DEFAULT_PDF`: title/subtitle/font 'serif'/accent '#1a1a1a'/logo null/
  includeAnswerKey false sin cambios.
- `SAMPLE`, `ORIENTATION_GROUPS`, `DIFFICULTY_PRESETS`, `PDF_FONTS` con los mismos
  ids, labels, gridSizes y orientaciones.
- `rid()` mantiene `Math.random().toString(36).slice(2, 9)`.
- `satisfies` usado en lugar de anotación directa → conserva literales estrechos
  (p. ej. `difficulty: 'medium'` no se ensancha a `string`). Uso razonable.

El `build` de Vite (53 módulos transformados) confirma que los `.jsx` que importan
`cn`/`constants`/`validation` por ruta sin extensión resuelven a los nuevos `.ts`.

## Salida de comandos (desde `frontend/`)

```
$ pnpm typecheck   (tsc -b)
EXIT=0

$ pnpm lint        (eslint .)
EXIT=0

$ pnpm build       (tsc -b && vite build)
✓ 53 modules transformed.
dist/index.html                   0.97 kB │ gzip:  0.52 kB
dist/assets/index-GQfDu_Cq.css   27.14 kB │ gzip:  6.09 kB
dist/assets/index-oMpCoatn.js   237.68 kB │ gzip: 73.25 kB
✓ built in 323ms
EXIT=0
```

## Cambios requeridos
Ninguno.
