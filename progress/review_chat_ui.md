# Review — feature F12 chat_ui

**Veredicto:** APPROVED

## Acceptance de F12 (feature_list.json)

- ✓ **Componente de chat integrado** (historial de burbujas usuario/asistente,
  input, estado de carga).
  Evidencia: `frontend/src/components/chat/ChatPanel.tsx` — burbujas usuario
  (L84-100, `justify-end`/`bg-ink`) y asistente (`justify-start`/`bg-slate-100`),
  input `Textarea`+`Button` (L121-141), estado de carga "Pensando…" con
  `Icons.Loader` (L102-109). Integrado en `App.tsx` L126 vía tabs
  Formulario/Asistente (L98-127).

- ✓ **Llamada a la API en `src/api/chat.ts`, sin fetch suelto, tipada con
  `src/types`.**
  Evidencia: `frontend/src/api/chat.ts` L4-6 usa
  `postJson<ChatRequest, ChatResponse>('/api/chat', payload)`. No hay `fetch`
  en `ChatPanel.tsx` (solo importa `postChat`). Tipos `ChatRequest`/`ChatResponse`
  desde `@/types/api`.

- ✓ **Historial en el cliente, backend stateless.**
  Evidencia: `ChatPanel.tsx` L23 mantiene `messages` en estado local; L38 arma
  `next = [...messages, {role:'user', content:text}]` y L44 envía el historial
  completo `postChat({ messages: next })`. El backend no guarda estado
  (`ChatRequest.messages` recibe el historial entero, schema sin sesión).

- ✓ **La actividad se renderiza reutilizando el preview existente.**
  Evidencia: `ChatPanel` no dibuja la actividad; invoca `onActivity(res.activity)`
  (L46) = `gen.applyExternalResult` (`App.tsx` L126). El hook fija `result`/`phase`
  y la columna derecha comparte el mismo `PreviewPanel` (`App.tsx` L131-141) y
  `PreviewSheet` de impresión (L150-163). Sin duplicar la vista previa.

- ✓ **`pnpm typecheck`, `pnpm lint` y `pnpm build` en verde.**
  Evidencia: ejecutados en `frontend/`: typecheck OK, lint OK, build OK
  (55 módulos). `./init.sh` termina en verde (60 tests backend + typecheck +
  lint frontend).

## Puntos críticos solicitados

1. ✓ **API centralizada:** petición en `api/chat.ts` con `postJson`; sin `fetch`
   en el componente. Tipada con los contratos de `src/types`.

2. ✓ **Tipos espejan el backend (comparación directa):**
   `backend/app/schemas/chat.py` define `ChatActivity = Annotated[Union[
   WordSearchResponse, CrosswordResponse], Field(discriminator="kind")]`,
   `ChatMessage(role: Literal["user","assistant"], content)`, `ChatRequest(messages)`,
   `ChatResponse(reply, activity: ChatActivity | None)`.
   `frontend/src/types/api.ts` L80-96: `ChatRole='user'|'assistant'`,
   `ChatMessage{role,content}`, `ChatRequest{messages}`,
   `ChatResponse{reply, activity: ActivityResponse | null}` donde
   `ActivityResponse = WordSearchResponse | CrosswordResponse` (L78), ambos con
   campo literal `kind` ('wordsearch'/'crossword'). Reutiliza los contratos sin
   redefinir grid/placements. Coincidencia exacta.

3. ✓ **Historial cliente / backend stateless:** ver acceptance arriba.

4. ✓ **Reutiliza el preview/export existentes** vía `applyExternalResult`, sin
   duplicar.

5. ✓ **Modificación al hook PURAMENTE ADITIVA:** en
   `useActivityGenerator.ts` `generate`, `dirty`, `inputSignature` quedan
   intactos (L35-121). Solo se añadió `applyExternalResult` (L126-136) y su
   exposición en la interfaz (L30) y el return (L167). El modo formulario sigue
   marcando dirty igual: `dirty = currentSig !== generatedSig` (L78) sin cambios.
   `applyExternalResult` reutiliza el mismo `reqIdRef` (token de race) e
   `inputSignature` existentes; no altera el flujo del formulario.

6. ✓ **Manejo de errores:** `ChatPanel.tsx` L47-54 captura `ApiError` (mostrando
   `e.message`) y `Error` genérico, con fallback de red. El 503 por
   `GEMINI_API_KEY` ausente llega como `detail` del backend y `postJson`
   (`api/client.ts` L27-36) lo convierte en `ApiError.message`, que se muestra en
   una burbuja roja (L111-118) sin romper la UI.

7. ✓ **Convenciones frontend:** un componente por archivo, `PascalCase`
   (`ChatPanel`), comillas simples en los archivos nuevos (`chat.ts`,
   `ChatPanel.tsx`, tipos en `api.ts`), alias `@/` en todos los imports, strict
   sin `any` (typecheck verde; el `catch (e: unknown)` está bien tipado).

8. ✓ **No tocó el backend** ni la lógica de formulario/generadores. Los cambios
   se limitan a `api.ts` (aditivo), `chat.ts` (nuevo), `ChatPanel.tsx` (nuevo),
   hook (aditivo) y `App.tsx` (tabs). 60 tests del backend siguen verdes.

## Checkpoints (CHECKPOINTS.md)

- C1: [x] arnés completo; `./init.sh` exit 0.
- C2: [x] solo F12 en `in_progress`; estado coherente.
- C3: [x] arquitectura respetada; API centralizada en `api/`, sin lógica de
  generación en el componente; sin DB; sin `console.log` de debug.
- C4: [x] verificación real: 60 tests backend verdes, lint+typecheck+build
  frontend verdes.
- C5: [x] la feature trabajada queda en su estado correcto (`in_progress`,
  pendiente de que el leader la cierre).

## Observaciones (no bloqueantes)

- `App.tsx` usa comillas dobles, pero ese estilo es preexistente al archivo (el
  implementer solo añadió las tabs y el render del `ChatPanel`); ESLint no fuerza
  la regla `quotes` (config `recommendedTypeChecked`), por lo que lint pasa. Los
  archivos nuevos de F12 sí usan comillas simples. No bloquea.

## Cambios requeridos

Ninguno.
