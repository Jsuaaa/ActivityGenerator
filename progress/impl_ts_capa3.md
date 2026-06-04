# Feature #9 — Migración a TypeScript, capa 3 (lib + constantes)

## Archivos migrados (.js → .ts, originales borrados)

- `frontend/src/lib/cn.js` → `frontend/src/lib/cn.ts`
- `frontend/src/lib/validation.js` → `frontend/src/lib/validation.ts`
- `frontend/src/constants.js` → `frontend/src/constants.ts`

Confirmado que ya NO existen los `.js` originales (`ls src/lib` → `cn.ts`,
`validation.ts`; `src/constants.*` → solo `constants.ts`).

## Decisiones de tipado

### cn.ts
- `type ClassValue = string | false | null | undefined`.
- Firma: `cn = (...xs: ClassValue[]): string`.

### validation.ts
- `import type { Alphabet } from '@/types/api'`.
- `ES_CHARS` / `EN_CHARS` tipados como `Set<string>`.
- Interfaces internas `ValidateWordOptions` (`minLen?`, `maxLen?`) y
  `ValidationResult` (`{ ok: boolean; error: string | null }`).
- Lógica y mensajes intactos. El campo devuelto es `error` (no `reason`), porque
  es lo que retorna hoy el código; lo respeté en vez de renombrarlo.
- Firma final de `validateWord`:
  ```ts
  export function validateWord(
    word: string,
    alphabet: Alphabet,
    { minLen = MIN_LEN, maxLen = MAX_LEN }: ValidateWordOptions = {},
  ): ValidationResult
  ```
  Nota: la firma actual es `(word, alphabet, options)` con `word: string`. El
  brief pedía `(value: string, alphabet)`; respeté la firma real existente
  (`word` + tercer parámetro de opciones) para no romper a los consumidores ni
  cambiar comportamiento. `ValidationResult` usa `error: string | null` en lugar
  de `reason?` por la misma razón (es lo que el código produce hoy).
- `normalizeWord(word: string, alphabet: Alphabet): string`.

### constants.ts
- Imports con alias `@/`: `OrientationId` de `@/types/api`; `Difficulty`,
  `PdfConfig`, `Settings` de `@/types/domain` (todos `import type`).
- `satisfies` (preferido para conservar literales estrechos):
  - `DEFAULT_SETTINGS satisfies Settings` → mantiene `difficulty: 'medium'` y
    `orientations` como `OrientationId[]` literales.
  - `DEFAULT_PDF satisfies PdfConfig`.
  - `DIFFICULTY_PRESETS satisfies Record<Difficulty, DifficultyPreset>`.
  - `ORIENTATION_GROUPS satisfies OrientationGroups`.
  - `PDF_FONTS satisfies Record<string, PdfFont>`.
  - `SAMPLE satisfies Sample` (interfaz `Sample`/`SampleItem`; los items tienen
    `value`/`clue` sin `id`, por eso no se reutiliza `Word`).
- `rid(): string`.
- No se usó anotación directa (`: Settings`) para evitar ensanchar literales;
  `satisfies` da validación de forma manteniendo el tipo estrecho.
- No se cambió ningún valor ni comportamiento.

## Imports cruzados / resolución
- Los `.jsx` que importan `'./lib/cn'`, `'../constants'`, `'./lib/validation'`
  sin extensión siguen resolviendo a los nuevos `.ts` (confirmado por el build
  de Vite, 53 módulos transformados sin errores).

## Verificación (desde `frontend/`)

- `pnpm typecheck` → EXIT 0 (verde).
- `pnpm lint` → EXIT 0 (verde, sin warnings).
- `pnpm build` → EXIT 0 (verde):
  ```
  ✓ 53 modules transformed.
  dist/index.html                   0.97 kB
  dist/assets/index-GQfDu_Cq.css   27.14 kB
  dist/assets/index-oMpCoatn.js   237.68 kB
  ✓ built in 319ms
  ```

## Notas para el reviewer
- Desviación respecto al brief: `validateWord` conserva su firma real
  `(word, alphabet, options)` y devuelve `{ ok, error: string | null }` en vez
  de `{ ok, reason? }`, para no alterar lógica/mensajes ni a los consumidores.
- No se añadieron dependencias ni se tocó código fuera del scope de la capa 3.
