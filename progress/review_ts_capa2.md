# Review — feature #9 (migración TS), capa 2: tipos centrales

**Veredicto:** APROBADO

## Checklist
- [x] Existe `frontend/src/types/api.ts`
- [x] Existe `frontend/src/types/domain.ts`
- [x] `api.ts` espeja exactamente los schemas Pydantic (ver tabla abajo)
- [x] `domain.ts` define `Word`, `Settings`, `PdfConfig`, `Phase`, `ActivityType`, `Toast`
- [x] `PdfConfig` coincide con `DEFAULT_PDF` de `constants.js`
- [x] `import type` usado en `domain.ts` (verbatimModuleSyntax activo)
- [x] Solo tipos/interfaces, sin lógica
- [x] Comillas simples
- [x] `pnpm typecheck` exit 0
- [x] `pnpm lint` exit 0

## Cotejo de nombres de campo (api.ts vs Pydantic) — CRÍTICO

WordSearch (`backend/app/schemas/wordsearch.py`):
- WordSearchRequest: words, size, orientations, alphabet, seed?  → OK
- WSPlacement: word, row, col, dx, dy, dir_id (string), path (number[][])  → OK
- WordSearchResponse: ok, kind 'wordsearch', size (number), grid (string[][]), placements, errors, seed?  → OK

Crossword (`backend/app/schemas/crossword.py`):
- CrosswordEntry: word, clue (string)  → OK (clue default "" en backend, no opcional; tipado como string no opcional, correcto)
- CrosswordRequest: entries, size, alphabet, seed?, retries?  → OK
- CWPlacement: word, clue, row, col, dir ('H'|'V'), number  → OK
- CrosswordResponse: ok, kind 'crossword', size ({rows, cols}), grid ((string|null)[][]), placements, errors, seed?  → OK

Common (`backend/app/schemas/common.py`):
- Alphabet → 'ES' | 'EN'  → OK
- OrientationId → 'H'|'V'|'D1'|'D2'|'Hr'|'Vr'|'D1r'|'D2r'  → OK
- PlacementError: word (str|None, default None) → word?: string | null; reason: string  → OK

Sin desajustes de nombres de campo. Distinción WS `size: number` vs CW `size: {rows,cols}` correcta. `grid` string[][] (WS) vs (string|null)[][] (CW) correcta.

## domain.ts vs constants.js
- PdfConfig: title, subtitle, font, accent, logo (string|null, default null), includeAnswerKey  → coincide con DEFAULT_PDF
- Settings incluye gridSize, difficulty, orientations, alphabet, showWordList, seed?  → coherente con DEFAULT_SETTINGS

## Salida de comandos (desde frontend/)
```
pnpm typecheck → tsc -b → TYPECHECK_EXIT=0
pnpm lint      → eslint . → LINT_EXIT=0
```

## Notas
- `verbatimModuleSyntax: true` confirmado en tsconfig.app.json:13; el `import type` de domain.ts es obligatorio y está presente.
