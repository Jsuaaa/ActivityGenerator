"""Tests del servicio de chat (Gemini mockeado, sin red)."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import pytest

from app.schemas.crossword import CrosswordResponse
from app.schemas.wordsearch import WordSearchResponse
from app.services import chat as chat_service


# --- Dobles que reflejan la estructura real de la respuesta del SDK ---------


@dataclass
class _FakeFunctionCall:
    name: str
    args: dict


@dataclass
class _FakePart:
    text: str | None = None
    function_call: _FakeFunctionCall | None = None


@dataclass
class _FakeContent:
    parts: list[_FakePart]


@dataclass
class _FakeCandidate:
    content: _FakeContent


@dataclass
class _FakeResponse:
    candidates: list[_FakeCandidate]


class _FakeModels:
    def __init__(self, response: _FakeResponse) -> None:
        self._response = response
        self.calls: list[dict[str, Any]] = []

    def generate_content(self, **kwargs: Any) -> _FakeResponse:
        self.calls.append(kwargs)
        return self._response


class _FakeClient:
    def __init__(self, response: _FakeResponse) -> None:
        self.models = _FakeModels(response)


def _text_response(text: str) -> _FakeResponse:
    return _FakeResponse(
        candidates=[_FakeCandidate(content=_FakeContent(parts=[_FakePart(text=text)]))]
    )


def _call_response(name: str, args: dict) -> _FakeResponse:
    part = _FakePart(function_call=_FakeFunctionCall(name=name, args=args))
    return _FakeResponse(
        candidates=[_FakeCandidate(content=_FakeContent(parts=[part]))]
    )


@pytest.fixture(autouse=True)
def _api_key(monkeypatch: pytest.MonkeyPatch) -> None:
    """Por defecto, los tests tienen una API key falsa presente."""
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key-for-tests")


def _patch_client(monkeypatch: pytest.MonkeyPatch, response: _FakeResponse) -> _FakeClient:
    client = _FakeClient(response)
    monkeypatch.setattr(chat_service, "_build_client", lambda: client)
    return client


# --- (a) function call: se invoca el generador y se devuelve activity --------


def test_function_call_generar_sopa_invokes_generator(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    response = _call_response(
        "generar_sopa",
        {"words": ["GATO", "PERRO", "RATON"], "options": {"size": 10}},
    )
    _patch_client(monkeypatch, response)

    result = chat_service.run_chat([{"role": "user", "content": "haz una sopa"}])

    assert result.activity is not None
    assert result.activity.kind == "wordsearch"
    assert isinstance(result.activity.response, WordSearchResponse)
    assert result.activity.response.kind == "wordsearch"
    assert result.activity.response.size == 10
    placed = {p.word for p in result.activity.response.placements}
    assert "GATO" in placed


def test_function_call_generar_crucigrama_invokes_generator(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    response = _call_response(
        "generar_crucigrama",
        {
            "entries": [
                {"word": "GATO", "clue": "Maulla"},
                {"word": "TORO", "clue": "Embiste"},
                {"word": "OSO", "clue": "Hiberna"},
            ],
            "options": {"size": 12},
        },
    )
    _patch_client(monkeypatch, response)

    result = chat_service.run_chat([{"role": "user", "content": "haz un crucigrama"}])

    assert result.activity is not None
    assert result.activity.kind == "crossword"
    assert isinstance(result.activity.response, CrosswordResponse)
    assert result.activity.response.kind == "crossword"
    assert len(result.activity.response.placements) >= 1


def test_function_call_clamps_out_of_range_size(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    response = _call_response(
        "generar_sopa",
        {"words": ["CASA", "MESA"], "options": {"size": 999}},
    )
    _patch_client(monkeypatch, response)

    result = chat_service.run_chat([{"role": "user", "content": "sopa grande"}])

    assert result.activity is not None
    assert result.activity.response.size == chat_service._SIZE_MAX


# --- (b) solo texto: activity None y reply con el texto ----------------------


def test_text_only_response_has_no_activity(monkeypatch: pytest.MonkeyPatch) -> None:
    response = _text_response("¿Sobre qué tema quieres la sopa de letras?")
    _patch_client(monkeypatch, response)

    result = chat_service.run_chat([{"role": "user", "content": "quiero una sopa"}])

    assert result.activity is None
    assert result.reply == "¿Sobre qué tema quieres la sopa de letras?"


def test_history_is_forwarded_to_gemini(monkeypatch: pytest.MonkeyPatch) -> None:
    response = _text_response("ok")
    client = _patch_client(monkeypatch, response)

    messages = [
        {"role": "user", "content": "hola"},
        {"role": "assistant", "content": "¿en qué ayudo?"},
        {"role": "user", "content": "una sopa"},
    ]
    chat_service.run_chat(messages)

    sent = client.models.calls[0]["contents"]
    assert [c.role for c in sent] == ["user", "model", "user"]
    assert sent[0].parts[0].text == "hola"


# --- (c) falta GEMINI_API_KEY: error de dominio controlado -------------------


def test_missing_api_key_raises_domain_error(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    with pytest.raises(chat_service.ChatConfigError):
        chat_service.run_chat([{"role": "user", "content": "hola"}])
