# Review — feature #9 (migración a TypeScript), capa 4 (capa API)

**Veredicto:** APROBADO

## Nota previa
El informe `progress/impl_ts_capa4.md` NO existe. Se revisó directamente el
código entregado en `frontend/src/api/`. No es bloqueante (el código es
verificable de forma autónoma y los tres comandos pasan), pero queda
constancia: el implementador debe dejar su informe en futuras capas.

## Checklist

- [x] Existen `src/api/client.ts`, `src/api/wordsearch.ts`, `src/api/crossword.ts`.
- [x] Ya NO existen los `.js` en `src/api/` (`ls src/api/*.js` → no matches).
- [x] `client.ts` maneja errores equivalente al original:
      - `await res.json()` envuelto en try/catch (data = null si no parsea).
      - lanza cuando `!res.ok` (líneas 27-37).
      - propaga `detail` (narrowing `'detail' in data`) y `status` (`res.status`)
        vía clase `ApiError` tipada (status?, detail?).
      - mensaje: string detail → tal cual; objeto → JSON.stringify; si no → `HTTP <status>`.
- [x] Sin `any` en `src/api/*.ts` (`grep '\bany\b'` → no matches). Usa `unknown` + narrowing.
- [x] Headers (`Content-Type: application/json`) y método `POST` conservados (client.ts líneas 14-18).
- [x] `wordsearch.ts` exporta `postWordSearch(payload: WordSearchRequest): Promise<WordSearchResponse>`, URL `/api/wordsearch` intacta.
- [x] `crossword.ts` exporta `postCrossword(payload: CrosswordRequest): Promise<CrosswordResponse>`, URL `/api/crossword` intacta.
- [x] Ambos usan `import type` y alias `@/` (`@/types/api`).
- [x] Tipos `WordSearchRequest/Response`, `CrosswordRequest/Response` existen en `src/types/api.ts`.
- [x] Nombres de export sin cambios: `useActivityGenerator.js` (líneas 4-5) sigue
      importando `postWordSearch` / `postCrossword` y resuelve (lo confirma el build).

## Comportamiento de red — sin cambios
Método POST, header `Content-Type: application/json`, body `JSON.stringify`,
parseo de JSON de respuesta, y lanzamiento de error en `!res.ok` con `detail` y
`status` se mantienen idénticos al comportamiento original. Las URLs
`/api/wordsearch` y `/api/crossword` no cambiaron. La generalización a
`postJson<TReq,TRes>` no altera el flujo observable.

## Salida de comandos (desde `frontend/`)

### pnpm typecheck → EXIT 0
```
> tsc -b
```

### pnpm lint → EXIT 0
```
> eslint .
```

### pnpm build → EXIT 0
```
> tsc -b && vite build
✓ 53 modules transformed.
dist/index.html                   0.97 kB
dist/assets/index-GQfDu_Cq.css   27.14 kB
dist/assets/index-C8Pwd1I5.js   237.80 kB
✓ built in 348ms
```
El build verde confirma que `useActivityGenerator.js` resuelve los imports de la
capa API migrada a `.ts`.

## Cambios requeridos
Ninguno bloqueante. Recomendación menor (no bloquea): generar el informe
`progress/impl_ts_capa4.md` que faltó.
