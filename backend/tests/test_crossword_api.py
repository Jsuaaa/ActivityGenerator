"""Tests del endpoint POST /api/crossword (capa router) vía TestClient."""
from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_crossword_success_returns_grid_and_placements() -> None:
    res = client.post(
        "/api/crossword",
        json={
            "entries": [
                {"word": "CASA", "clue": "x"},
                {"word": "SOL", "clue": "y"},
                {"word": "OSO", "clue": "z"},
            ],
            "size": 12,
            "alphabet": "ES",
            "seed": 1,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["kind"] == "crossword"
    assert body["size"]["rows"] > 0
    assert body["size"]["cols"] > 0
    assert len(body["grid"]) == body["size"]["rows"]
    assert all(len(row) == body["size"]["cols"] for row in body["grid"])
    assert len(body["placements"]) > 0
    for placement in body["placements"]:
        assert placement["dir"] in {"H", "V"}
        assert isinstance(placement["number"], int)


def test_same_seed_produces_same_grid_via_api() -> None:
    payload = {
        "entries": [
            {"word": "CASA", "clue": "x"},
            {"word": "SOL", "clue": "y"},
            {"word": "OSO", "clue": "z"},
        ],
        "size": 12,
        "alphabet": "ES",
        "seed": 1,
    }
    first = client.post("/api/crossword", json=payload).json()
    second = client.post("/api/crossword", json=payload).json()
    assert first["grid"] == second["grid"]
    assert first["placements"] == second["placements"]


def test_size_out_of_range_returns_422() -> None:
    res = client.post(
        "/api/crossword",
        json={"entries": [{"word": "CASA", "clue": "x"}], "size": 2, "seed": 1},
    )
    assert res.status_code == 422


def test_empty_entries_returns_422() -> None:
    res = client.post(
        "/api/crossword",
        json={"entries": [], "size": 12, "seed": 1},
    )
    assert res.status_code == 422


def test_word_that_does_not_connect_goes_to_errors() -> None:
    res = client.post(
        "/api/crossword",
        json={
            "entries": [
                {"word": "CASA", "clue": "x"},
                {"word": "SOL", "clue": "y"},
                {"word": "OSO", "clue": "z"},
                {"word": "KIWI", "clue": "no conecta"},
            ],
            "size": 12,
            "alphabet": "ES",
            "seed": 1,
        },
    )
    assert res.status_code == 200
    body = res.json()
    error_words = {e["word"] for e in body["errors"]}
    assert "KIWI" in error_words
    assert body["ok"] is False


def test_no_valid_words_returns_422() -> None:
    res = client.post(
        "/api/crossword",
        json={
            "entries": [{"word": "A1", "clue": "x"}, {"word": "??", "clue": "y"}],
            "size": 12,
            "seed": 1,
        },
    )
    assert res.status_code == 422
