# Feature #9 — Migración a TypeScript, capa 4: capa API

## Archivos migrados (.js → .ts, .js eliminados)

- `src/api/client.js` → `src/api/client.ts`
- `src/api/wordsearch.js` → `src/api/wordsearch.ts`
- `src/api/crossword.js` → `src/api/crossword.ts`

Confirmado: ya no existe ningún `.js` en `src/api/` (solo `client.ts`,
`wordsearch.ts`, `crossword.ts`).

## Firma de `postJson`

```ts
export async function postJson<TReq, TRes>(path: string, body: TReq): Promise<TRes>
```

- Renombrado de `postJSON` → `postJson` (recomendación del spec). Solo lo
  consumen `wordsearch.ts` y `crossword.ts`; los consumidores externos importan
  `postWordSearch` / `postCrossword`, cuyos nombres se mantuvieron intactos.
- Comportamiento de red sin cambios: método `POST`, header
  `Content-Type: application/json`, `JSON.stringify(body)`, parseo de JSON con
  `try/catch` (null si falla), y en `!res.ok` se lanza error con `detail`/`status`.

## Cómo se tipó el error

Clase `ApiError extends Error` con propiedades tipadas:

```ts
export class ApiError extends Error {
  status?: number
  detail?: unknown
  constructor(message: string, status?: number, detail?: unknown) { ... }
}
```

En el catch del parseo y en la rama de error se usa `unknown` + narrowing
(`typeof data === 'object' && 'detail' in data`), sin `any`. El cálculo de
`message` (string directo / JSON.stringify / `HTTP <status>`) se conservó tal cual.

## wordsearch.ts / crossword.ts

```ts
import type { WordSearchRequest, WordSearchResponse } from '@/types/api'
export function postWordSearch(p: WordSearchRequest): Promise<WordSearchResponse>
```
```ts
import type { CrosswordRequest, CrosswordResponse } from '@/types/api'
export function postCrossword(p: CrosswordRequest): Promise<CrosswordResponse>
```

- URLs sin cambios: `/api/wordsearch`, `/api/crossword`.
- Tipos importados con `import type` (verbatimModuleSyntax) y alias `@/`.
- Comillas simples según `docs/conventions.md`.

## Consumidor (capa 6, aún .js)

`src/hooks/useActivityGenerator.js` importa `postWordSearch`/`postCrossword` sin
extensión. El `pnpm build` (que bundlea ese hook) resuelve correctamente a los
nuevos `.ts`. Nombres de export preservados.

## Verificación (desde frontend/)

- `pnpm typecheck` → exit 0 (verde)
- `pnpm lint` → exit 0 (verde) — se corrigió un
  `@typescript-eslint/no-unnecessary-type-assertion` eliminando el cast redundante
  tras el narrowing de `detail`.
- `pnpm build` → exit 0 (verde), 53 módulos transformados, bundle generado.
