# Impl F11 — chat_api (POST /api/chat)

Estado: implementada, tests en verde. **NO** marcada como `done` (decide reviewer/leader).
F11 queda `in_progress`. F10 quedó `done` (Tarea 0 lifecycle).

## Archivos creados / editados

- **Creado** `backend/app/schemas/chat.py` — `ChatMessage`, `ChatRequest`, `ChatResponse`.
- **Creado** `backend/app/routers/chat.py` — `APIRouter(prefix="/api")`, `POST /chat`.
- **Editado** `backend/app/main.py` — import + `app.include_router(chat_router)` (mismo
  estilo que wordsearch/crossword).
- **Creado** `backend/tests/test_chat_api.py` — 8 tests con `TestClient`, `run_chat` mockeado.

No se tocó `services/chat.py`, ni los generadores, ni los schemas/routers de actividades.

## Cómo modelé `activity` (unión discriminada, sin duplicar contratos)

`WordSearchResponse` y `CrosswordResponse` ya exponen un campo
`kind: Literal["wordsearch"]` / `Literal["crossword"]`. Aprovecho eso para una unión
discriminada de Pydantic v2, reutilizando los contratos tal cual:

```python
ChatActivity = Annotated[
    Union[WordSearchResponse, CrosswordResponse],
    Field(discriminator="kind"),
]
...
class ChatResponse(BaseModel):
    reply: str
    activity: ChatActivity | None = None
```

No redefino cuadrícula ni placements. El router mapea `ChatResult` así:
`ChatResult.activity` es `Activity(kind, response)` y `response` ya es el
`WordSearchResponse`/`CrosswordResponse` correcto, por lo que paso
`result.activity.response` directamente como `activity` (o `None` si no hubo actividad).
El discriminador `kind` resuelve la variante automáticamente.

`ChatMessage.role` se restringe con `Literal["user", "assistant"]` y `content` con
`Field(min_length=1)`. `ChatRequest.messages` con `Field(min_length=1)`. Las entradas
inválidas (lista vacía, rol no permitido, content vacío) devuelven 422 vía Pydantic.

## Cómo mockeé `run_chat`

El router importa `run_chat` con `from app.services.chat import ... run_chat`, así que el
símbolo a parchear es `app.routers.chat.run_chat`. En los tests uso
`monkeypatch.setattr("app.routers.chat.run_chat", <fake>)`. No hay red ni dependencia de
`GEMINI_API_KEY`. Los dobles devuelven `ChatResult(reply, activity)` reales construidos con
`Activity` + `WordSearchResponse`/`CrosswordResponse` instanciados a mano.

## Status HTTP para error de configuración

`ChatConfigError` (falta `GEMINI_API_KEY` u otra config del LLM) se traduce a
**HTTP 503 Service Unavailable** con detail genérico
("El servicio de chat no está disponible por un problema de configuración."). No se filtra
el mensaje interno ni stack trace (`raise ... from exc` conserva la cadena solo en el log,
no en la respuesta). El test verifica 503 y que `GEMINI_API_KEY` no aparece en el body.

## Tests cubiertos (8)

1. Éxito con actividad crossword → 200, `activity.kind == "crossword"`, placements correctos.
2. Éxito con actividad wordsearch → 200, `activity.kind == "wordsearch"`, `size` correcto.
3. Solo texto (`activity is None`) → 200, `activity` null.
4. Historial completo reenviado a `run_chat` como `list[dict]` (incl. rol assistant).
5. `messages` vacío → 422.
6. `role` inválido ("system") → 422.
7. `content` vacío → 422.
8. `ChatConfigError` → 503 con mensaje claro, sin filtrar `GEMINI_API_KEY`.

## Verificación

- `cd backend && .venv/bin/python -m pytest -q` → **60 passed** (52 previos + 8 nuevos),
  sin romper nada.
- `./init.sh` → todo verde (backend tests + frontend typecheck + lint, "Entorno listo").

## Notas

- No se introdujo base de datos, estado ni dependencias nuevas.
- No se encontraron bugs en F10 que bloqueen F11.
