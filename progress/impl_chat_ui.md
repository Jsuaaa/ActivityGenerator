# Implementación — F12 chat_ui (Interfaz del chatbot)

## Tarea 0 (lifecycle)

- `feature_list.json`: F11 `chat_api` → `status: "done"` (aprobada por el reviewer,
  ver `progress/review_chat_api.md`). F12 `chat_ui` → `status: "in_progress"`.
  Ninguna otra feature tocada.

## Archivos creados

- `frontend/src/api/chat.ts` — `postChat(payload: ChatRequest): Promise<ChatResponse>`
  usando `postJson<ChatRequest, ChatResponse>('/api/chat', payload)`, idéntico al
  patrón de `postWordSearch`/`postCrossword`. Sin `fetch` suelto.
- `frontend/src/components/chat/ChatPanel.tsx` — componente de chat (un componente
  por archivo, PascalCase, comillas simples).

## Archivos editados

- `frontend/src/types/api.ts` — añadidos (aditivo, sin romper nada):
  - `ChatRole = 'user' | 'assistant'`
  - `ChatMessage { role: ChatRole; content: string }`
  - `ChatRequest { messages: ChatMessage[] }`
  - `ChatResponse { reply: string; activity: ActivityResponse | null }`
- `frontend/src/hooks/useActivityGenerator.ts` — extensión puramente ADITIVA.
- `frontend/src/App.tsx` — pestañas Formulario/Asistente en la columna izquierda.

## Cómo espejé el contrato de `activity`

`backend/app/schemas/chat.py` define:

```python
ChatActivity = Annotated[Union[WordSearchResponse, CrosswordResponse],
                         Field(discriminator="kind")]
class ChatResponse(BaseModel):
    reply: str
    activity: ChatActivity | None = None
```

La unión discriminada por `kind` (`'wordsearch'` | `'crossword'`) es exactamente el
tipo ya existente `ActivityResponse = WordSearchResponse | CrosswordResponse` de
`src/types/api.ts` (ambos miembros llevan el campo literal `kind`). Por eso el TS
reutiliza `ActivityResponse` sin redefinir grid/placements:
`activity: ActivityResponse | null`. `ChatMessage.role` usa el mismo literal que el
backend (`'user' | 'assistant'`). `ChatRequest.messages` y `ChatResponse.reply`
espejan los nombres de campo exactos.

## Integración con hook / preview / export

Extensión aditiva del hook (`UseActivityGenerator`): nuevo método público
`applyExternalResult(res: ActivityResponse): void` que:

- `reqIdRef.current++` — invalida cualquier generación del formulario en vuelo para
  que su respuesta tardía no pise el resultado inyectado (usa el mismo token de race
  que ya existía).
- `setResult(res)`, `setPhase(res.placements?.length ? 'ready' : 'error')`,
  `setShowAnswers(false)`, `setError(null)`.
- `setGeneratedSig(inputSignature(type, words, crosswordWords, settings))` — fija la
  firma generada a la firma de entrada ACTUAL, de modo que `dirty` (= currentSig !==
  generatedSig) queda `false` y el resultado inyectado se considera limpio y
  descargable a PDF.

No se tocó la lógica de `generate`/`dirty`/`inputSignature`; solo se añadió el método
y se expuso en la interfaz. El flujo del formulario se comporta exactamente igual.

Como `PreviewPanel`, la salida de impresión (`PreviewSheet` en el bloque
`print:block` de `App.tsx`) y el botón de descarga consumen `gen.result`/`gen.phase`/
`gen.dirty`, la actividad generada por el chat aparece en el preview y se descarga a
PDF reutilizando el render y el export existentes, sin duplicar nada.

## Decisiones de UX

- Selector de modo con el componente `Tabs` existente en la columna izquierda
  ("Formulario" / "Asistente"). En "Formulario" se muestra el `ConfigPanel` sin
  cambios; en "Asistente" el `ChatPanel`. La columna derecha (preview + export) se
  comparte entre ambos modos.
- `ChatPanel`: historial local `ChatMessage[]` que arranca con un mensaje de
  bienvenida del asistente. Burbujas usuario (alineadas a la derecha, `bg-ink`) y
  asistente (izquierda, `bg-slate-100`/`dark:bg-slate-800`), con soporte de modo
  oscuro coherente con el design system. Auto-scroll al final al llegar mensajes.
- Input: `Textarea` + `Button` "Enviar". Envío con Enter (Shift+Enter = salto de
  línea). Botón deshabilitado con input vacío o durante la carga; durante la carga
  se muestra un indicador "Pensando…" con el icono `Loader` animado.
- Al enviar: se añade el mensaje del usuario al historial, se llama
  `postChat({ messages: <historial completo incl. el nuevo> })`, se añade `reply`
  como mensaje del asistente y, si `activity` no es null, se invoca
  `onActivity(activity)` (= `gen.applyExternalResult`).
- Errores: se capturan `ApiError` (y `Error` genérico) y se muestra `e.message` en
  una burbuja de error roja, sin romper la UI. El 503 de "falta GEMINI_API_KEY"
  llega como `ApiError.message` (texto del `detail` del backend) y se ve claro.

## Reglas del repo

- Llamada a la API centralizada en `src/api/chat.ts`; ningún `fetch` en componentes.
- Un componente por archivo, PascalCase, comillas simples, props/retornos tipados,
  sin `any`. Alias `@/` en todos los imports.
- Backend, generadores y lógica del formulario intactos. Cambio al hook 100% aditivo.
- Reutiliza `ui/*` (Tabs, Button, Textarea, Card), `Icons` y el preview/export
  existentes; no se reimplementó la vista previa.

## Verificación (todo en verde)

- `pnpm typecheck` → OK
- `pnpm lint` → OK
- `pnpm build` → OK (55 módulos, build correcto)
- `./init.sh` → OK: 60 tests del backend en verde (sin regresión), typecheck y lint
  del frontend en verde.

## Estado

F12 queda `in_progress` (pendiente de reviewer; NO marcada `done`). F11 `done`.
