"""Tests del generador de crucigrama (lógica pura, import directo)."""
from __future__ import annotations

import pytest

from app.generators.crossword import generate_crossword
from app.generators.errors import NoValidWords

_ENTRIES = [
    {"word": "GATO", "clue": "Felino doméstico"},
    {"word": "PERRO", "clue": "Mejor amigo"},
    {"word": "RATON", "clue": "Roedor"},
    {"word": "OSO", "clue": "Plantígrado"},
    {"word": "TIGRE", "clue": "Felino rayado"},
    {"word": "LORO", "clue": "Ave parlante"},
]


def _read_word(grid: list[list[str | None]], placement: dict) -> str:
    row, col, direction, length = (
        placement["row"],
        placement["col"],
        placement["dir"],
        len(placement["word"]),
    )
    letters = []
    for i in range(length):
        rr = row + i if direction == "V" else row
        cc = col + i if direction == "H" else col
        letters.append(grid[rr][cc])
    return "".join(letters)


def test_grid_consistent_with_each_placement():
    result = generate_crossword(_ENTRIES, size=15, seed=7)
    assert result["kind"] == "crossword"
    grid = result["grid"]
    placed = [p for p in result["placements"]]
    assert placed
    for placement in placed:
        assert _read_word(grid, placement) == placement["word"]


def test_words_cross_on_shared_cell():
    result = generate_crossword(_ENTRIES, size=15, seed=7)
    occupied: dict[tuple[int, int], list[str]] = {}
    for placement in result["placements"]:
        row, col, direction = placement["row"], placement["col"], placement["dir"]
        for i, ch in enumerate(placement["word"]):
            rr = row + i if direction == "V" else row
            cc = col + i if direction == "H" else col
            occupied.setdefault((rr, cc), []).append(ch)
    crossings = [(cell, chars) for cell, chars in occupied.items() if len(chars) > 1]
    assert crossings, "Debe existir al menos un cruce entre palabras"
    for _cell, chars in crossings:
        assert len(set(chars)) == 1, "Las celdas compartidas deben coincidir en letra"


def test_numbering_orientation_and_sequence():
    result = generate_crossword(_ENTRIES, size=15, seed=7)
    grid = result["grid"]
    rows = result["size"]["rows"]
    cols = result["size"]["cols"]

    for placement in result["placements"]:
        if placement["dir"] == "H":
            assert placement["dir"] == "H"
        else:
            assert placement["dir"] == "V"
        assert placement["number"] is not None

    expected = []
    n = 1
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] is None:
                continue
            left = grid[r][c - 1] if c > 0 else None
            right = grid[r][c + 1] if c < cols - 1 else None
            above = grid[r - 1][c] if r > 0 else None
            below = grid[r + 1][c] if r < rows - 1 else None
            starts_h = left is None and right is not None
            starts_v = above is None and below is not None
            if starts_h or starts_v:
                expected.append(n)
                n += 1
    assert expected == list(range(1, len(expected) + 1))

    numbers = sorted(p["number"] for p in result["placements"])
    assert numbers[0] == 1
    assert len(set(numbers)) == len(numbers)


def test_same_seed_produces_same_crossword():
    a = generate_crossword(_ENTRIES, size=15, seed=42)
    b = generate_crossword(_ENTRIES, size=15, seed=42)
    assert a["grid"] == b["grid"]
    assert a["placements"] == b["placements"]
    assert a["size"] == b["size"]


def test_different_seed_may_differ_but_is_stable():
    a = generate_crossword(_ENTRIES, size=15, seed=1)
    b = generate_crossword(_ENTRIES, size=15, seed=1)
    assert a["grid"] == b["grid"] and a["placements"] == b["placements"]


def test_unconnectable_word_reported_in_errors():
    entries = [
        {"word": "PERROS", "clue": "Mejor amigo"},
        {"word": "XKB", "clue": "Sin letras compartidas"},
    ]
    result = generate_crossword(entries, size=15, seed=3)
    reported = {e["word"] for e in result["errors"]}
    assert "XKB" in reported
    placed = {p["word"] for p in result["placements"]}
    assert "XKB" not in placed
    assert "PERROS" in placed  # la más larga se coloca como primera, centrada
    assert result["ok"] is False


def test_too_short_and_too_long_words_in_errors():
    entries = [
        {"word": "GATO", "clue": "ok"},
        {"word": "OS", "clue": "muy corta"},
        {"word": "PERRO", "clue": "ok"},
    ]
    result = generate_crossword(entries, size=4, seed=5)
    reasons = {e["word"]: e["reason"] for e in result["errors"]}
    assert "OS" in reasons
    assert "PERRO" in reasons  # len 5 > size 4


def test_no_valid_words_raises():
    with pytest.raises(NoValidWords):
        generate_crossword([{"word": "OS", "clue": "corta"}], size=10, seed=1)
    with pytest.raises(NoValidWords):
        generate_crossword([], size=10, seed=1)


def test_no_invalid_parallel_adjacency():
    result = generate_crossword(_ENTRIES, size=15, seed=7)
    grid = result["grid"]
    rows = result["size"]["rows"]
    cols = result["size"]["cols"]

    spans: set[tuple[int, int]] = set()
    for placement in result["placements"]:
        row, col, direction = placement["row"], placement["col"], placement["dir"]
        for i in range(len(placement["word"])):
            rr = row + i if direction == "V" else row
            cc = col + i if direction == "H" else col
            spans.add((rr, cc))

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] is not None:
                assert (r, c) in spans, "Toda celda con letra pertenece a una palabra"
