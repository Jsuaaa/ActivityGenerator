# Impl F10 — chat_llm_service

Estado: implementada, tests en verde. **NO** marcada como `done` (decide reviewer/leader).

## Archivos creados (solo nuevos; no se tocó código existente)

- `backend/app/services/__init__.py` (paquete vacío).
- `backend/app/services/chat.py` (servicio Gemini + function calling).
- `backend/tests/test_chat_service.py` (tests con Gemini mockeado).

No se modificaron generadores, schemas, routers, `main.py`, ni `feature_list.json`.

## Forma exacta del valor de retorno de `run_chat` (para que F11 lo consuma)

`run_chat(messages: list[dict], *, model: str = "gemini-2.5-flash") -> ChatResult`

Donde `messages` es el historial completo, cada item `{"role": "user"|"assistant", "content": str}`.

Dataclasses definidas en `backend/app/services/chat.py`:

```python
@dataclass(frozen=True)
class Activity:
    kind: str                                            # "wordsearch" | "crossword"
    response: WordSearchResponse | CrosswordResponse     # schema pydantic existente

@dataclass(frozen=True)
class ChatResult:
    reply: str                # texto del asistente ("" si solo hubo function call)
    activity: Activity | None # None si Gemini solo respondió texto/aclaración
```

F11 puede envolverlo así: `reply` -> campo `reply` del `ChatResponse`; si
`activity is not None`, exponer `activity.kind` + `activity.response` (ya es
`WordSearchResponse`/`CrosswordResponse`, sin duplicar contratos) como unión
discriminada.

## Errores de dominio expuestos por el módulo

- `ChatConfigError` — falta `GEMINI_API_KEY` (lanzado en `_build_client`). No es
  un `KeyError` crudo. F11 lo traducirá a HTTP claro.
- `ChatGenerationError` — Gemini pidió generar pero ninguna palabra es válida.

## Diseño relevante

- System prompt en español (asistente educativo); pide aclaración en vez de
  inventar tema/cantidad/tipo.
- Dos function declarations: `generar_sopa(words, options)` y
  `generar_crucigrama(entries, options)`. `options` admite `size`,
  `orientations` (solo sopa) y `alphabet`. Los valores se sanean antes de llamar
  al generador: `size` se recorta al rango [6, 30] de los schemas, orientaciones
  inválidas se filtran (fallback `["H","V"]`), alfabeto fuera de {ES,EN} cae a ES.
- Reutiliza `generate_wordsearch` / `generate_crossword` tal cual y mapea con
  `WordSearchResponse(**result)` / `CrosswordResponse(**result)` igual que los
  routers. `seed` queda en None (no se fuerza determinismo de seed aquí).
- Acceso a la respuesta del SDK aislado en `_extract_parts` (lee
  `candidates[0].content.parts`), y creación del cliente en `_build_client`,
  ambos pensados para mockear. Function calling automático desactivado
  (`AutomaticFunctionCallingConfig(disable=True)`) para que el servicio controle
  la ejecución del generador.

## Cómo se mockeó Gemini (sin red)

`test_chat_service.py` define dobles (`_FakeResponse/_FakeCandidate/_FakeContent/
_FakePart/_FakeFunctionCall`) que reflejan la estructura real
`candidates[0].content.parts[*].{text|function_call}`. Se parchea
`chat_service._build_client` con `monkeypatch.setattr` para devolver un
`_FakeClient` cuyo `models.generate_content` devuelve la respuesta preparada y
registra los kwargs recibidos.

Casos cubiertos:
- (a) function call `generar_sopa` y `generar_crucigrama` -> se invoca el
  generador real, `activity` trae el `WordSearchResponse`/`CrosswordResponse`
  correcto. Extra: `size` fuera de rango se recorta a 30.
- (b) respuesta solo texto -> `activity is None` y `reply` == texto.
  Extra: el historial (incl. rol assistant->model) se reenvía a Gemini.
- (c) `GEMINI_API_KEY` ausente (`monkeypatch.delenv`) -> `ChatConfigError`.

## Verificación

- `backend/.venv/bin/pip install -r backend/requirements.txt` -> instaló
  `google-genai 2.7.0` (y deps).
- `cd backend && .venv/bin/python -m pytest -q` -> **52 passed** (46 previos + 6
  nuevos), sin romper nada.
- `./init.sh` -> todo verde (backend tests + frontend typecheck + lint).
