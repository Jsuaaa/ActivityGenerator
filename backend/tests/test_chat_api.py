"""Tests del endpoint POST /api/chat (servicio mockeado, sin red ni API key)."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.schemas.crossword import CrosswordResponse
from app.schemas.wordsearch import WordSearchResponse
from app.services.chat import Activity, ChatConfigError, ChatResult

client = TestClient(app)


def _wordsearch_activity() -> Activity:
    response = WordSearchResponse(
        ok=True,
        kind="wordsearch",
        size=4,
        grid=[["G", "A", "T", "O"], ["X", "X", "X", "X"],
              ["X", "X", "X", "X"], ["X", "X", "X", "X"]],
        placements=[
            {
                "word": "GATO",
                "row": 0,
                "col": 0,
                "dx": 1,
                "dy": 0,
                "dir_id": "H",
                "path": [[0, 0], [0, 1], [0, 2], [0, 3]],
            }
        ],
        errors=[],
    )
    return Activity(kind="wordsearch", response=response)


def _crossword_activity() -> Activity:
    response = CrosswordResponse(
        ok=True,
        kind="crossword",
        size={"rows": 1, "cols": 4},
        grid=[["G", "A", "T", "O"]],
        placements=[
            {
                "word": "GATO",
                "clue": "Maulla",
                "row": 0,
                "col": 0,
                "dir": "H",
                "number": 1,
            }
        ],
        errors=[],
    )
    return Activity(kind="crossword", response=response)


def test_chat_with_crossword_activity_returns_200(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        "app.routers.chat.run_chat",
        lambda messages: ChatResult(reply="Aquí tienes", activity=_crossword_activity()),
    )

    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": "haz un crucigrama de animales"}]},
    )

    assert res.status_code == 200
    body = res.json()
    assert body["reply"] == "Aquí tienes"
    assert body["activity"] is not None
    assert body["activity"]["kind"] == "crossword"
    assert body["activity"]["placements"][0]["word"] == "GATO"


def test_chat_with_wordsearch_activity_returns_200(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        "app.routers.chat.run_chat",
        lambda messages: ChatResult(reply="Lista", activity=_wordsearch_activity()),
    )

    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": "una sopa con GATO"}]},
    )

    assert res.status_code == 200
    body = res.json()
    assert body["activity"]["kind"] == "wordsearch"
    assert body["activity"]["size"] == 4


def test_chat_text_only_has_null_activity(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        "app.routers.chat.run_chat",
        lambda messages: ChatResult(reply="¿Sobre qué tema?", activity=None),
    )

    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": "quiero una sopa"}]},
    )

    assert res.status_code == 200
    body = res.json()
    assert body["reply"] == "¿Sobre qué tema?"
    assert body["activity"] is None


def test_chat_forwards_full_history(monkeypatch: pytest.MonkeyPatch) -> None:
    captured: list[dict] = []

    def _fake_run_chat(messages: list[dict]) -> ChatResult:
        captured.extend(messages)
        return ChatResult(reply="ok", activity=None)

    monkeypatch.setattr("app.routers.chat.run_chat", _fake_run_chat)

    client.post(
        "/api/chat",
        json={
            "messages": [
                {"role": "user", "content": "hola"},
                {"role": "assistant", "content": "¿en qué ayudo?"},
                {"role": "user", "content": "una sopa"},
            ]
        },
    )

    assert captured == [
        {"role": "user", "content": "hola"},
        {"role": "assistant", "content": "¿en qué ayudo?"},
        {"role": "user", "content": "una sopa"},
    ]


def test_chat_empty_messages_returns_422() -> None:
    res = client.post("/api/chat", json={"messages": []})
    assert res.status_code == 422


def test_chat_invalid_role_returns_422() -> None:
    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "system", "content": "hola"}]},
    )
    assert res.status_code == 422


def test_chat_empty_content_returns_422() -> None:
    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": ""}]},
    )
    assert res.status_code == 422


def test_chat_config_error_returns_503(monkeypatch: pytest.MonkeyPatch) -> None:
    def _raise(messages: list[dict]) -> ChatResult:
        raise ChatConfigError("falta GEMINI_API_KEY")

    monkeypatch.setattr("app.routers.chat.run_chat", _raise)

    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": "hola"}]},
    )

    assert res.status_code == 503
    body = res.json()
    assert "configuración" in body["detail"]
    assert "GEMINI_API_KEY" not in body["detail"]
