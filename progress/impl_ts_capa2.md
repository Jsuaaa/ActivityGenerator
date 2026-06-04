# Feature #9 (migración TS) — Capa 2: tipos centrales

## Archivos creados
- `frontend/src/types/api.ts` — contratos de red (espejo de los schemas Pydantic).
- `frontend/src/types/domain.ts` — modelos de UI (no de red).

## Cotejo contra la fuente de verdad (carácter por carácter)
Schemas Pydantic revisados:
- `backend/app/schemas/wordsearch.py`
  - `WordSearchRequest`: `words`, `size`, `orientations`, `alphabet`, `seed` ✔
  - `WSPlacement`: `word`, `row`, `col`, `dx`, `dy`, `dir_id`, `path` (`list[list[int]]` → `number[][]`) ✔
  - `WordSearchResponse`: `ok`, `kind` (`Literal["wordsearch"]`), `size`, `grid` (`list[list[str]]` → `string[][]`), `placements`, `errors`, `seed` ✔
- `backend/app/schemas/crossword.py`
  - `CrosswordEntry`: `word`, `clue` ✔
  - `CrosswordRequest`: `entries`, `size`, `alphabet`, `seed`, `retries` ✔
  - `CWPlacement`: `word`, `clue`, `row`, `col`, `dir` (`Literal["H","V"]`), `number` ✔
  - `CrosswordResponse`: `ok`, `kind` (`Literal["crossword"]`), `size` (`CWGridSize` = `{rows, cols}`), `grid` (`list[list[str | None]]` → `(string | null)[][]`), `placements`, `errors`, `seed` ✔
- `backend/app/schemas/common.py` (importado por ambos)
  - `Alphabet` enum → `'ES' | 'EN'` ✔
  - `OrientationId` enum → `'H' | 'V' | 'D1' | 'D2' | 'Hr' | 'Vr' | 'D1r' | 'D2r'` ✔
  - `PlacementError`: `word` (`str | None`, default None) → `word?: string | null`; `reason: str` ✔

`PdfConfig` cotejado contra `frontend/src/constants.js` (`DEFAULT_PDF`): `title`, `subtitle`,
`font`, `accent`, `logo` (null por defecto → `string | null`), `includeAnswerKey`. ✔

## Discrepancias encontradas
- `CrosswordEntry.clue` en backend tiene default `""` (siempre presente, no opcional). Lo tipé
  como `clue: string` (no opcional), coincidiendo con el contrato y las instrucciones.
- Ninguna otra discrepancia; los nombres de campo de las instrucciones coinciden con el backend.

## Notas de convención
- `verbatimModuleSyntax` activo → `domain.ts` importa con `import type { Alphabet, OrientationId }`.
- Solo `type`/`interface` exportados, sin lógica, comillas simples, sin comentarios.

## Verificación (desde `frontend/`)
- `pnpm typecheck` → exit 0 (verde)
- `pnpm lint` → exit 0 (verde)

## Scope
No se migraron componentes ni se tocaron otros archivos. Solo se crearon los dos ficheros de tipos.
