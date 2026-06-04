"""Generador de crucigrama: lógica pura y determinista (greedy con reintentos)."""
from __future__ import annotations

import random

from app.generators.errors import NoValidWords
from app.generators.validation import normalize, validate_word

_MIN_LEN = 3


def _prepare(entries: list[dict], size: int, alphabet: str) -> tuple[list[dict], list[dict]]:
    """Normaliza, valida y deduplica; descarta <3 letras y len>size a errors."""
    cleaned: list[dict] = []
    errors: list[dict] = []
    seen: set[str] = set()
    for entry in entries:
        raw = entry.get("word", "")
        ok, error = validate_word(raw, alphabet, min_len=_MIN_LEN)
        word = normalize(raw, alphabet)
        if not ok:
            if word:
                errors.append({"word": word, "reason": error})
            continue
        if len(word) > size:
            errors.append({"word": word, "reason": f"No cabe (>{size})"})
            continue
        if word in seen:
            continue
        seen.add(word)
        cleaned.append({"word": word, "clue": (entry.get("clue") or "").strip()})
    cleaned.sort(key=lambda item: len(item["word"]), reverse=True)
    return cleaned, errors


def _place_word(
    grid: list[list[str | None]], word: str, row: int, col: int, direction: str
) -> None:
    for i, ch in enumerate(word):
        rr = row + i if direction == "V" else row
        cc = col + i if direction == "H" else col
        grid[rr][cc] = ch


def _try_fit(
    grid: list[list[str | None]], word: str, row: int, col: int, direction: str, big: int
) -> int | None:
    """Devuelve el nº de cruces si la palabra encaja, o None si no es válida."""
    crossings = 0
    for i, ch in enumerate(word):
        rr = row + i if direction == "V" else row
        cc = col + i if direction == "H" else col
        if rr < 1 or rr >= big - 1 or cc < 1 or cc >= big - 1:
            return None
        cell = grid[rr][cc]
        if cell is not None and cell != ch:
            return None
        if cell == ch:
            crossings += 1
        else:
            if direction == "H":
                if grid[rr - 1][cc] is not None or grid[rr + 1][cc] is not None:
                    return None
            else:
                if grid[rr][cc - 1] is not None or grid[rr][cc + 1] is not None:
                    return None
    if direction == "H":
        if grid[row][col - 1] is not None or grid[row][col + len(word)] is not None:
            return None
    else:
        if grid[row - 1][col] is not None or grid[row + len(word)][col] is not None:
            return None
    if crossings == 0:
        return None
    return crossings


def _build_layout(
    cleaned: list[dict], size: int, rng: random.Random
) -> tuple[list[list[str | None]], list[dict], list[dict], int]:
    """Una pasada greedy. Devuelve (grid, placements, no_colocadas, big)."""
    big = size * 2 + 4
    grid: list[list[str | None]] = [[None] * big for _ in range(big)]
    placements: list[dict] = []
    not_placed: list[dict] = []

    first = cleaned[0]
    r0 = big // 2
    c0 = (big - len(first["word"])) // 2
    _place_word(grid, first["word"], r0, c0, "H")
    placements.append({**first, "row": r0, "col": c0, "dir": "H"})

    for item in cleaned[1:]:
        word = item["word"]
        candidates: list[tuple[int, int, str, int]] = []
        for i, ch in enumerate(word):
            for p in placements:
                p_word = p["word"]
                for j, pch in enumerate(p_word):
                    if pch != ch:
                        continue
                    new_dir = "V" if p["dir"] == "H" else "H"
                    if new_dir == "V":
                        r, c = p["row"] - i, p["col"] + j
                    else:
                        r, c = p["row"] + j, p["col"] - i
                    score = _try_fit(grid, word, r, c, new_dir, big)
                    if score is not None:
                        candidates.append((r, c, new_dir, score))
        if not candidates:
            not_placed.append({"word": word, "reason": "No conecta con otras palabras"})
            continue
        rng.shuffle(candidates)
        candidates.sort(key=lambda cand: cand[3], reverse=True)
        r, c, direction, _ = candidates[0]
        _place_word(grid, word, r, c, direction)
        placements.append({**item, "row": r, "col": c, "dir": direction})

    return grid, placements, not_placed, big


def _bounding_box(grid: list[list[str | None]], big: int) -> tuple[int, int, int, int]:
    min_r, min_c, max_r, max_c = big, big, -1, -1
    for r in range(big):
        for c in range(big):
            if grid[r][c] is not None:
                min_r = min(min_r, r)
                min_c = min(min_c, c)
                max_r = max(max_r, r)
                max_c = max(max_c, c)
    return min_r, min_c, max_r, max_c


def generate_crossword(
    entries: list[dict],
    size: int,
    alphabet: str = "ES",
    seed: int | None = None,
    retries: int = 8,
) -> dict:
    """Coloca palabras cruzándose en una rejilla, numera y reporta no colocadas.

    Algoritmo greedy con reintentos: se ejecuta `retries` veces con seeds
    derivadas de forma fija a partir de `seed`, y se conserva la mejor rejilla
    (más palabras colocadas; desempate por bounding box más compacto). Como la
    secuencia de seeds es fija, el resultado es determinista por `seed`.
    """
    cleaned, errors = _prepare(entries, size, alphabet)
    if not cleaned:
        raise NoValidWords("No queda ninguna palabra válida para el crucigrama.")

    base = 0 if seed is None else seed
    best: tuple | None = None
    for i in range(max(1, retries)):
        rng = random.Random(base + i)
        grid, placements, not_placed, big = _build_layout(cleaned, size, rng)
        placed_count = len(placements)
        min_r, min_c, max_r, max_c = _bounding_box(grid, big)
        area = (max_r - min_r + 1) * (max_c - min_c + 1)
        key = (placed_count, -area)
        if best is None or key > best[0]:
            best = (key, grid, placements, not_placed, big, min_r, min_c, max_r, max_c)

    _, grid, placements, not_placed, _, min_r, min_c, max_r, max_c = best
    errors = errors + not_placed

    height = max_r - min_r + 1
    width = max_c - min_c + 1
    cropped: list[list[str | None]] = [
        [grid[r + min_r][c + min_c] for c in range(width)] for r in range(height)
    ]
    adjusted = [{**p, "row": p["row"] - min_r, "col": p["col"] - min_c} for p in placements]

    numbers: dict[tuple[int, int], int] = {}
    n = 1
    for r in range(height):
        for c in range(width):
            if cropped[r][c] is None:
                continue
            left = cropped[r][c - 1] if c > 0 else None
            right = cropped[r][c + 1] if c < width - 1 else None
            above = cropped[r - 1][c] if r > 0 else None
            below = cropped[r + 1][c] if r < height - 1 else None
            starts_h = left is None and right is not None
            starts_v = above is None and below is not None
            if starts_h or starts_v:
                numbers[(r, c)] = n
                n += 1

    placements_out = [
        {
            "word": p["word"],
            "clue": p["clue"],
            "row": p["row"],
            "col": p["col"],
            "dir": p["dir"],
            "number": numbers.get((p["row"], p["col"])),
        }
        for p in adjusted
    ]

    return {
        "ok": len(errors) == 0,
        "kind": "crossword",
        "size": {"rows": height, "cols": width},
        "grid": cropped,
        "placements": placements_out,
        "errors": errors,
    }
