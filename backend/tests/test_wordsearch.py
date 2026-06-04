"""Tests del generador de sopa de letras."""
from __future__ import annotations

from app.generators.wordsearch import generate_wordsearch


def _no_empty_cells(grid: list[list[str]]) -> bool:
    return all(cell != "" for row in grid for cell in row)


def test_output_shape():
    result = generate_wordsearch(["GATO", "PERRO"], size=10, orientations=["H", "V"], seed=1)
    assert result["kind"] == "wordsearch"
    assert result["size"] == 10
    assert len(result["grid"]) == 10
    assert all(len(row) == 10 for row in result["grid"])
    assert isinstance(result["placements"], list)
    assert isinstance(result["errors"], list)


def test_placements_match_grid_and_path():
    result = generate_wordsearch(
        ["GATO", "PERRO", "CASA"], size=12, orientations=["H", "V", "D1"], seed=7
    )
    grid = result["grid"]
    for p in result["placements"]:
        word = p["word"]
        path = p["path"]
        assert len(path) == len(word)
        for (r, c), letter in zip(path, word):
            assert grid[r][c] == letter
        # El path coincide con (row, col) + (dx, dy)
        for i, (r, c) in enumerate(path):
            assert r == p["row"] + p["dy"] * i
            assert c == p["col"] + p["dx"] * i


def test_shared_cells_are_consistent():
    # Palabras que comparten letras deben respetar las celdas compartidas.
    result = generate_wordsearch(
        ["CASA", "SOPA", "PALO"], size=10, orientations=["H", "V", "D1", "D2"], seed=42
    )
    grid = result["grid"]
    for p in result["placements"]:
        for (r, c), letter in zip(p["path"], p["word"]):
            assert grid[r][c] == letter


def test_same_seed_produces_same_grid():
    a = generate_wordsearch(["GATO", "PERRO", "CASA"], size=10, orientations=["H", "V"], seed=99)
    b = generate_wordsearch(["GATO", "PERRO", "CASA"], size=10, orientations=["H", "V"], seed=99)
    assert a["grid"] == b["grid"]
    assert a["placements"] == b["placements"]


def test_different_seed_produces_different_grid():
    a = generate_wordsearch(["GATO", "PERRO", "CASA"], size=12, orientations=["H", "V"], seed=1)
    b = generate_wordsearch(["GATO", "PERRO", "CASA"], size=12, orientations=["H", "V"], seed=2)
    assert a["grid"] != b["grid"]


def test_word_too_long_goes_to_errors():
    result = generate_wordsearch(["GATO", "ELEFANTISIMO"], size=5, orientations=["H", "V"], seed=1)
    placed_words = {p["word"] for p in result["placements"]}
    error_words = {e["word"] for e in result["errors"]}
    assert "ELEFANTISIMO" not in placed_words
    assert "ELEFANTISIMO" in error_words
    reason = next(e["reason"] for e in result["errors"] if e["word"] == "ELEFANTISIMO")
    assert reason == "No cabe (>5)"


def test_no_empty_cells_after_fill():
    result = generate_wordsearch(["GATO"], size=8, orientations=["H", "V"], seed=3)
    assert _no_empty_cells(result["grid"])


def test_ok_true_when_no_errors():
    result = generate_wordsearch(["GATO", "PERRO"], size=12, orientations=["H", "V"], seed=5)
    assert result["ok"] is True
    assert result["errors"] == []


def test_dedup_normalizes_and_drops_duplicates():
    result = generate_wordsearch(["gato", "GATO", " Gato "], size=10, orientations=["H"], seed=1)
    placed = [p["word"] for p in result["placements"]]
    assert placed.count("GATO") <= 1


def test_en_alphabet_fills_without_enye():
    result = generate_wordsearch(["DOG"], size=8, orientations=["H", "V"], alphabet="EN", seed=4)
    assert "Ñ" not in {cell for row in result["grid"] for cell in row}


def test_dir_id_is_reported():
    result = generate_wordsearch(["GATO"], size=10, orientations=["V"], seed=1)
    assert result["placements"]
    assert result["placements"][0]["dir_id"] == "V"
    assert (result["placements"][0]["dx"], result["placements"][0]["dy"]) == (0, 1)
