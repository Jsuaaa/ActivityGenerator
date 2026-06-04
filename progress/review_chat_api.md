# Review — feature F11 chat_api (POST /api/chat)

**Veredicto:** APPROVED

`./init.sh` termina verde (exit 0): 60 tests del backend en verde (52 previos + 8
nuevos, sin regresión), typecheck y lint del frontend OK.

## Criterios de acceptance

- ✓ **Router en `backend/app/routers/chat.py` incluido en `main.py`.**
  `routers/chat.py:9` define `APIRouter(prefix="/api", tags=["chat"])` y
  `routers/chat.py:12` el `POST /chat` → ruta final `/api/chat`. `main.py:5`
  importa `chat_router` y `main.py:43` hace `app.include_router(chat_router)`,
  mismo estilo que wordsearch/crossword (`main.py:41-42`).

- ✓ **`backend/app/schemas/chat.py` con `ChatMessage(role, content)`,
  `ChatRequest(messages)`, `ChatResponse(reply, activity)`.**
  `schemas/chat.py:19-30`. `ChatResponse.reply: str` y `activity: ChatActivity |
  None = None`.

- ✓ **`activity` es unión opcional que distingue wordsearch vs crossword
  reutilizando `WordSearchResponse`/`CrosswordResponse` sin duplicar contratos.**
  `schemas/chat.py:13-16`: `ChatActivity = Annotated[Union[WordSearchResponse,
  CrosswordResponse], Field(discriminator="kind")]`. Los responses ya exponen
  `kind: Literal[...]` (`schemas/wordsearch.py:34`, `schemas/crossword.py:40`),
  así que la unión es discriminada y no redefine grid/placements. El router pasa
  `result.activity.response` tal cual (`routers/chat.py:26`).

- ✓ **Validación: lista de mensajes no vacía y roles válidos → 422.**
  `ChatMessage.role: Literal["user", "assistant"]` (`schemas/chat.py:20`),
  `content: str = Field(min_length=1)` (`:21`), `messages: list[ChatMessage] =
  Field(min_length=1)` (`:25`). Cubierto por
  `test_chat_empty_messages_returns_422`, `test_chat_invalid_role_returns_422`,
  `test_chat_empty_content_returns_422`.

- ✓ **Errores de config del LLM → respuesta HTTP clara sin filtrar stack traces.**
  `routers/chat.py:18-24`: `ChatConfigError` → `HTTPException(503, detail="El
  servicio de chat no está disponible por un problema de configuración.")`,
  `raise ... from exc` (no 500 genérico, no se filtra el mensaje interno).
  `test_chat_config_error_returns_503` afirma 503 y que `GEMINI_API_KEY` NO
  aparece en el body.

- ✓ **`backend/tests/test_chat_api.py` cubre éxito (servicio mockeado) y
  validación.** 8 tests con `TestClient` y `run_chat` parcheado vía
  `monkeypatch.setattr("app.routers.chat.run_chat", ...)`. Sin red ni dependencia
  de `GEMINI_API_KEY`. Asserts no triviales: crossword → `activity.kind ==
  "crossword"` y `placements[0].word == "GATO"`; wordsearch → `kind ==
  "wordsearch"` y `size == 4`; solo texto → `activity is None`; historial
  reenviado completo (incl. rol `assistant`).

## Puntos críticos del encargo

1. ✓ No duplica contratos (union discriminado por `kind`).
2. ✓ Router incluido en `main.py`, prefijo `/api`, mismo estilo.
3. ✓ `role` con `Literal`, `content` con `min_length=1`, `messages` con
   `min_length=1` → 422 de pydantic.
4. ✓ `ChatConfigError` → 503 limpio, sin stack trace ni filtración de la clave.
5. ✓ Tests con `TestClient` + `run_chat` mockeado, sin red; asserts concretos.
6. ✓ No modificó `services/chat.py` (F10) ni generadores/schemas de actividades;
   solo el include en `main.py` y los 3 archivos nuevos. El router usa la firma
   real de `run_chat(messages, *, model=...)` y los tipos `ChatResult`/`Activity`/
   `ChatConfigError` de F10.
7. ✓ Convenciones: `from __future__ import annotations` en los 3 archivos, orden
   de imports (stdlib → terceros → locales), comillas dobles, tipado en firmas,
   todas las líneas ≤100.

## Checkpoints
- C1: [x] arnés completo, `./init.sh` exit 0.
- C2: [x] solo F11 en `in_progress`; F11 sigue `in_progress` (cierre lo decide el
  leader). F10 `done` con tests.
- C3: [x] capas respetadas (router fino que solo orquesta y mapea; sin lógica de
  generación; sin DB; sin `print`/TODO sueltos).
- C4: [x] tests reales con asserts concretos; pytest 60 verdes; lint/typecheck
  frontend verdes.
- C5: [x] sin artefactos sospechosos introducidos por la feature.

## Cambios requeridos
Ninguno.
