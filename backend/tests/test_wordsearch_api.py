"""Tests del endpoint POST /api/wordsearch (capa router) vía TestClient."""
from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_wordsearch_success_returns_grid_and_placements() -> None:
    res = client.post(
        "/api/wordsearch",
        json={
            "words": ["GATO", "PERRO"],
            "size": 10,
            "orientations": ["H", "V"],
            "alphabet": "ES",
            "seed": 1,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["kind"] == "wordsearch"
    assert body["size"] == 10
    assert len(body["grid"]) == 10
    assert all(len(row) == 10 for row in body["grid"])
    assert len(body["placements"]) > 0


def test_same_seed_produces_same_grid_via_api() -> None:
    payload = {
        "words": ["GATO", "PERRO"],
        "size": 10,
        "orientations": ["H", "V"],
        "alphabet": "ES",
        "seed": 1,
    }
    first = client.post("/api/wordsearch", json=payload).json()
    second = client.post("/api/wordsearch", json=payload).json()
    assert first["grid"] == second["grid"]
    assert first["placements"] == second["placements"]


def test_size_out_of_range_returns_422() -> None:
    res = client.post(
        "/api/wordsearch",
        json={"words": ["GATO"], "size": 2, "seed": 1},
    )
    assert res.status_code == 422


def test_empty_word_list_returns_422() -> None:
    res = client.post(
        "/api/wordsearch",
        json={"words": [], "size": 10, "seed": 1},
    )
    assert res.status_code == 422


def test_word_longer_than_grid_goes_to_errors_not_422() -> None:
    res = client.post(
        "/api/wordsearch",
        json={"words": ["ELEFANTE"], "size": 6, "seed": 1},
    )
    assert res.status_code == 200
    body = res.json()
    error_words = {e["word"] for e in body["errors"]}
    assert "ELEFANTE" in error_words
    assert body["ok"] is False


def test_no_valid_words_returns_422() -> None:
    res = client.post(
        "/api/wordsearch",
        json={"words": ["A1", "??"], "size": 10, "seed": 1},
    )
    assert res.status_code == 422
