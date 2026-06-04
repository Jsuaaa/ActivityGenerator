# Review — feature F10 chat_llm_service

**Veredicto:** APROBADO

`./init.sh` termina en verde: 52 tests del backend (46 previos + 6 nuevos), typecheck
y lint del frontend OK. Sin regresión. El servicio delega la generación a los
generadores existentes, es stateless, lee la API key de entorno con error de dominio
si falta, y los tests mockean Gemini sin red ejercitando los 3 casos de la acceptance.

## Criterios de acceptance

1. ✓ `backend/app/services/chat.py` con `run_chat(messages, *, model) -> ChatResult`
   (chat.py:296). `ChatResult(reply, activity)` con `activity` opcional (chat.py:73-84).

2. ✓ SDK `google-genai` (`from google import genai` chat.py:13), system prompt educativo
   en español (chat.py:34-50) y dos function declarations: `generar_sopa(words, options)`
   (chat.py:87) y `generar_crucigrama(entries, options)` (chat.py:128).

3. ✓ Reutiliza generadores sin reimplementar: `generate_wordsearch` (chat.py:255) y
   `generate_crossword` (chat.py:282). Mapea a schemas existentes
   `WordSearchResponse(**result)` (chat.py:261) / `CrosswordResponse(**result)`
   (chat.py:287), igual que los routers. Firmas verificadas contra wordsearch.py:18 y
   crossword.py:134. No hay contratos duplicados.

4. ✓ Solo texto -> `activity` queda en None: si no hay function_call, el bucle solo
   acumula texto (chat.py:318-331). Cubierto por
   `test_text_only_response_has_no_activity`.

5. ✓ API key desde `GEMINI_API_KEY` (chat.py:182); si falta levanta `ChatConfigError`
   con mensaje claro (chat.py:184), no KeyError. No hay clave hardcodeada ni default
   inseguro (grep limpio). La clave no se expone en `ChatResult`.

6. ✓ `backend/tests/test_chat_service.py` cubre los 3 casos con Gemini mockeado vía
   `monkeypatch.setattr(chat_service, "_build_client", ...)` (sin red):
   (a) function call -> generador correcto + activity tipada
       (`test_function_call_generar_sopa_invokes_generator`,
       `test_function_call_generar_crucigrama_invokes_generator`); asserts no triviales
       (verifican kind, size, placements, palabra colocada).
   (b) solo texto -> activity None (`test_text_only_response_has_no_activity`).
   (c) falta GEMINI_API_KEY -> `ChatConfigError`
       (`test_missing_api_key_raises_domain_error`, con `delenv` y SIN parchear
       `_build_client`, por lo que ejercita la validación real).
   Extra: clamp de size fuera de rango y reenvío del historial (roles user/model).

7. ✓ Sin base de datos ni estado persistente. Stateless: el historial llega en cada
   `run_chat` y se convierte a `Content` en `_to_contents` (chat.py:190). Sin globals
   mutables.

## Convenciones (docs/conventions.md)

- ✓ `from __future__ import annotations` (chat.py:7, test:2).
- ✓ Orden de imports: stdlib (os, dataclasses, typing) -> terceros (google) ->
  locales (app.*) (chat.py:9-21).
- ✓ Comillas dobles en todo el módulo.
- ✓ Firmas públicas tipadas (`run_chat`, dataclasses, helpers).
- ✓ Ninguna línea >100 caracteres (chat.py y test).
- ✓ Errores de dominio nombrados (`ChatConfigError`, `ChatGenerationError`).
- ✓ Comentarios solo explican el "por qué" (aislamiento para mock, mapeo de roles,
  saneo de valores del LLM).
- ✓ Sin `print()`/debug ni TODO/FIXME.

## Alcance (no tocó lo ajeno)

- ✓ No se modificaron `main.py`, routers, schemas ni generadores (confirmado por el
  reporte del implementer y la inspección; el servicio solo importa). F11 sigue
  pendiente y este trabajo no lo invade.

## Notas (no bloqueantes)

- `_run_wordsearch` revalida palabras con `validate_word` (chat.py:250) aunque
  `generate_wordsearch` ya filtra internamente; es intencional para poder lanzar
  `ChatGenerationError` en vez de devolver una cuadrícula vacía. Aceptable.
- `seed` queda en None, por lo que la sopa no es determinista entre llamadas; coherente
  con el comportamiento del prototipo (wordsearch.py:31) y con que aquí el LLM produce
  contenido, no se busca reproducibilidad de seed. No es requisito de la acceptance.
