"""Servicio LLM del chatbot: Gemini + function calling sobre los generadores.

El LLM produce SOLO contenido (palabras, pistas, parámetros). El armado de la
cuadrícula se delega a los generadores deterministas existentes. El servicio es
stateless: el historial completo llega en cada llamada a `run_chat`.
"""
from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any

from google import genai
from google.genai import types

from app.generators.crossword import generate_crossword
from app.generators.errors import NoValidWords
from app.generators.validation import validate_word
from app.generators.wordsearch import generate_wordsearch
from app.schemas.crossword import CrosswordResponse
from app.schemas.wordsearch import WordSearchResponse

_MODEL = "gemini-2.5-flash"

# Rangos espejados de los schemas (WordSearchRequest / CrosswordRequest).
_SIZE_MIN = 6
_SIZE_MAX = 30
_DEFAULT_WS_SIZE = 12
_DEFAULT_CW_SIZE = 13
_DEFAULT_ORIENTATIONS = ["H", "V"]
_VALID_ORIENTATIONS = {"H", "V", "D1", "D2", "Hr", "Vr", "D1r", "D2r"}
_VALID_ALPHABETS = {"ES", "EN"}

_SYSTEM_PROMPT = (
    "Eres un asistente educativo en español que ayuda a docentes a crear sopas "
    "de letras y crucigramas. Conversa de forma cercana y clara.\n\n"
    "Tu trabajo es entender qué actividad quiere el usuario y, cuando tengas la "
    "información necesaria, llamar a la herramienta adecuada:\n"
    "- `generar_sopa` para una sopa de letras (necesitas una lista de palabras).\n"
    "- `generar_crucigrama` para un crucigrama (necesitas pares de palabra y "
    "pista).\n\n"
    "Reglas importantes:\n"
    "- NO inventes datos que faltan. Si no sabes el tema, el número de palabras "
    "o el tipo de actividad, pregúntalo antes de llamar a ninguna herramienta.\n"
    "- Propón palabras adecuadas al tema y al nivel cuando el usuario lo pida, "
    "pero confirma cantidades razonables.\n"
    "- Las palabras deben tener al menos 2 letras (3 para crucigramas) y no "
    "exceder el tamaño de la cuadrícula.\n"
    "- Para crucigramas, cada palabra necesita una pista breve y clara."
)


class ChatConfigError(Exception):
    """Configuración del servicio de chat inválida (p. ej. falta la API key)."""


class ChatGenerationError(Exception):
    """El LLM solicitó una actividad pero los datos no permiten generarla."""


@dataclass(frozen=True)
class Activity:
    """Actividad generada a raíz de una function call de Gemini.

    `kind` distingue "wordsearch" de "crossword"; `response` es el schema
    pydantic correspondiente (`WordSearchResponse` o `CrosswordResponse`).
    """

    kind: str
    response: WordSearchResponse | CrosswordResponse


@dataclass(frozen=True)
class ChatResult:
    """Resultado de `run_chat`, pensado para que F11 lo envuelva en pydantic.

    - `reply`: texto del asistente (cadena, posiblemente vacía si solo hubo
      function call).
    - `activity`: `Activity` si Gemini pidió generar algo, o `None` si solo
      respondió texto (charla o petición de aclaración).
    """

    reply: str
    activity: Activity | None


_WORDSEARCH_DECL = types.FunctionDeclaration(
    name="generar_sopa",
    description=(
        "Genera una sopa de letras a partir de una lista de palabras. Úsala solo "
        "cuando tengas las palabras decididas con el usuario."
    ),
    parameters=types.Schema(
        type=types.Type.OBJECT,
        properties={
            "words": types.Schema(
                type=types.Type.ARRAY,
                description="Lista de palabras a colocar en la sopa de letras.",
                items=types.Schema(type=types.Type.STRING),
            ),
            "options": types.Schema(
                type=types.Type.OBJECT,
                description="Opciones de la cuadrícula.",
                properties={
                    "size": types.Schema(
                        type=types.Type.INTEGER,
                        description="Lado de la cuadrícula (entre 6 y 30).",
                    ),
                    "orientations": types.Schema(
                        type=types.Type.ARRAY,
                        description=(
                            "Direcciones permitidas: H, V, D1, D2 y sus inversas "
                            "(Hr, Vr, D1r, D2r)."
                        ),
                        items=types.Schema(type=types.Type.STRING),
                    ),
                    "alphabet": types.Schema(
                        type=types.Type.STRING,
                        description="Alfabeto: 'ES' o 'EN'.",
                    ),
                },
            ),
        },
        required=["words"],
    ),
)

_CROSSWORD_DECL = types.FunctionDeclaration(
    name="generar_crucigrama",
    description=(
        "Genera un crucigrama a partir de pares de palabra y pista. Úsala solo "
        "cuando tengas las palabras y sus pistas decididas con el usuario."
    ),
    parameters=types.Schema(
        type=types.Type.OBJECT,
        properties={
            "entries": types.Schema(
                type=types.Type.ARRAY,
                description="Lista de entradas, cada una con palabra y pista.",
                items=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "word": types.Schema(
                            type=types.Type.STRING,
                            description="La palabra a colocar.",
                        ),
                        "clue": types.Schema(
                            type=types.Type.STRING,
                            description="Pista breve para esa palabra.",
                        ),
                    },
                    required=["word", "clue"],
                ),
            ),
            "options": types.Schema(
                type=types.Type.OBJECT,
                description="Opciones de la cuadrícula.",
                properties={
                    "size": types.Schema(
                        type=types.Type.INTEGER,
                        description="Tamaño máximo de la cuadrícula (entre 6 y 30).",
                    ),
                    "alphabet": types.Schema(
                        type=types.Type.STRING,
                        description="Alfabeto: 'ES' o 'EN'.",
                    ),
                },
            ),
        },
        required=["entries"],
    ),
)

_TOOL = types.Tool(function_declarations=[_WORDSEARCH_DECL, _CROSSWORD_DECL])


def _build_client() -> genai.Client:
    """Crea el cliente de Gemini leyendo la API key del entorno.

    Aislado en una función pequeña para que los tests lo mockeen con facilidad.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ChatConfigError(
            "Falta la variable de entorno GEMINI_API_KEY para el servicio de chat."
        )
    return genai.Client(api_key=api_key)


def _to_contents(messages: list[dict]) -> list[types.Content]:
    """Convierte el historial plano al formato `Content` del SDK.

    El rol "assistant" se mapea a "model", el rol que espera Gemini.
    """
    contents: list[types.Content] = []
    for message in messages:
        role = "model" if message.get("role") == "assistant" else "user"
        text = message.get("content", "") or ""
        contents.append(types.Content(role=role, parts=[types.Part(text=text)]))
    return contents


def _extract_parts(response: Any) -> list[Any]:
    """Devuelve la lista de `parts` de la primera candidata, o vacía.

    Acceso a la respuesta aislado aquí para que el mock de los tests refleje
    exactamente esta estructura (`candidates[0].content.parts`).
    """
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return []
    content = getattr(candidates[0], "content", None)
    if content is None:
        return []
    return list(getattr(content, "parts", None) or [])


def _clamp_size(value: Any, default: int) -> int:
    """Normaliza el tamaño recibido del LLM al rango válido de los schemas."""
    try:
        size = int(value)
    except (TypeError, ValueError):
        return default
    return max(_SIZE_MIN, min(_SIZE_MAX, size))


def _coerce_orientations(value: Any) -> list[str]:
    """Filtra orientaciones inválidas; cae a las por defecto si no queda ninguna."""
    if not isinstance(value, list):
        return list(_DEFAULT_ORIENTATIONS)
    valid = [o for o in value if isinstance(o, str) and o in _VALID_ORIENTATIONS]
    return valid or list(_DEFAULT_ORIENTATIONS)


def _coerce_alphabet(value: Any) -> str:
    """Devuelve un alfabeto soportado; 'ES' por defecto."""
    if isinstance(value, str) and value.upper() in _VALID_ALPHABETS:
        return value.upper()
    return "ES"


def _run_wordsearch(args: dict) -> Activity:
    """Ejecuta el generador de sopa de letras a partir de los args del LLM."""
    words = [w for w in (args.get("words") or []) if isinstance(w, str)]
    options = args.get("options") or {}
    size = _clamp_size(options.get("size"), _DEFAULT_WS_SIZE)
    orientations = _coerce_orientations(options.get("orientations"))
    alphabet = _coerce_alphabet(options.get("alphabet"))

    if not any(validate_word(w, alphabet)[0] for w in words):
        raise ChatGenerationError(
            "Ninguna palabra propuesta es válida para la sopa de letras."
        )

    result = generate_wordsearch(
        words=words,
        size=size,
        orientations=orientations,
        alphabet=alphabet,
    )
    return Activity(kind="wordsearch", response=WordSearchResponse(**result))


def _run_crossword(args: dict) -> Activity:
    """Ejecuta el generador de crucigrama a partir de los args del LLM."""
    raw_entries = args.get("entries") or []
    entries: list[dict] = []
    for entry in raw_entries:
        if not isinstance(entry, dict):
            continue
        word = entry.get("word")
        if not isinstance(word, str):
            continue
        clue = entry.get("clue")
        entries.append({"word": word, "clue": clue if isinstance(clue, str) else ""})

    options = args.get("options") or {}
    size = _clamp_size(options.get("size"), _DEFAULT_CW_SIZE)
    alphabet = _coerce_alphabet(options.get("alphabet"))

    try:
        result = generate_crossword(entries=entries, size=size, alphabet=alphabet)
    except NoValidWords as exc:
        raise ChatGenerationError(
            "Ninguna palabra propuesta es válida para el crucigrama."
        ) from exc
    return Activity(kind="crossword", response=CrosswordResponse(**result))


_DISPATCH = {
    "generar_sopa": _run_wordsearch,
    "generar_crucigrama": _run_crossword,
}


def run_chat(messages: list[dict], *, model: str = _MODEL) -> ChatResult:
    """Conversa con Gemini y, si procede, genera una actividad.

    `messages` es el historial completo; cada item es
    `{"role": "user" | "assistant", "content": str}`. Devuelve un `ChatResult`
    con `reply` (texto del asistente) y `activity` (`Activity` o `None`).

    Lanza `ChatConfigError` si falta `GEMINI_API_KEY`.
    """
    client = _build_client()
    config = types.GenerateContentConfig(
        system_instruction=_SYSTEM_PROMPT,
        tools=[_TOOL],
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )

    response = client.models.generate_content(
        model=model,
        contents=_to_contents(messages),
        config=config,
    )

    reply_parts: list[str] = []
    activity: Activity | None = None
    for part in _extract_parts(response):
        call = getattr(part, "function_call", None)
        if call is not None and activity is None:
            handler = _DISPATCH.get(getattr(call, "name", ""))
            if handler is not None:
                activity = handler(dict(getattr(call, "args", None) or {}))
            continue
        text = getattr(part, "text", None)
        if text:
            reply_parts.append(text)

    return ChatResult(reply="".join(reply_parts), activity=activity)
