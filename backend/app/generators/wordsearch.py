"""Generador determinista de sopa de letras (lógica pura)."""
from __future__ import annotations

import math
import random

from app.generators.orientations import ORIENTATIONS
from app.generators.validation import ALPHABETS, normalize, validate_word


def _shuffle(items: list, rng: random.Random) -> None:
    """Fisher-Yates in-place, replicando el consumo de RNG del prototipo JS."""
    for i in range(len(items) - 1, 0, -1):
        j = math.floor(rng.random() * (i + 1))
        items[i], items[j] = items[j], items[i]


def generate_wordsearch(
    words: list[str],
    size: int,
    orientations: list[str],
    alphabet: str = "ES",
    seed: int | None = None,
) -> dict:
    """Coloca palabras en una cuadrícula `size`x`size` y rellena los huecos.

    Determinista: el mismo `seed` produce la misma cuadrícula. Si `seed` es None
    se elige uno reproduciblemente y el resultado deja de ser estable entre
    llamadas (igual que el prototipo de referencia).
    """
    if seed is None:
        seed = random.Random().randint(0, 1_000_000_000)
    rng = random.Random(seed)

    grid: list[list[str]] = [["" for _ in range(size)] for _ in range(size)]
    placements: list[dict] = []
    errors: list[dict] = []

    cleaned: list[str] = []
    for raw in words:
        ok, _ = validate_word(raw, alphabet)
        if not ok:
            continue
        word = normalize(raw, alphabet)
        if len(word) > size:
            errors.append({"word": word, "reason": f"No cabe (>{size})"})
            continue
        if word not in cleaned:
            cleaned.append(word)

    cleaned.sort(key=lambda w: len(w), reverse=True)

    vectors = [(dir_id, ORIENTATIONS[dir_id]) for dir_id in orientations]

    for word in cleaned:
        length = len(word)
        placed = False

        candidates: list[tuple[int, int, str, int, int]] = []
        for dir_id, (dx, dy) in vectors:
            for r in range(size):
                for c in range(size):
                    er = r + dy * (length - 1)
                    ec = c + dx * (length - 1)
                    if er < 0 or er >= size or ec < 0 or ec >= size:
                        continue
                    candidates.append((r, c, dir_id, dx, dy))

        _shuffle(candidates, rng)

        for r, c, dir_id, dx, dy in candidates:
            fits = True
            for i in range(length):
                cur = grid[r + dy * i][c + dx * i]
                if cur != "" and cur != word[i]:
                    fits = False
                    break
            if not fits:
                continue
            path: list[list[int]] = []
            for i in range(length):
                rr = r + dy * i
                cc = c + dx * i
                grid[rr][cc] = word[i]
                path.append([rr, cc])
            placements.append(
                {
                    "word": word,
                    "row": r,
                    "col": c,
                    "dx": dx,
                    "dy": dy,
                    "dir_id": dir_id,
                    "path": path,
                }
            )
            placed = True
            break

        if not placed:
            errors.append({"word": word, "reason": "No se pudo ubicar"})

    chars = ALPHABETS["ES"] if alphabet == "ES" else ALPHABETS["EN"]
    for r in range(size):
        for c in range(size):
            if grid[r][c] == "":
                grid[r][c] = chars[math.floor(rng.random() * len(chars))]

    return {
        "ok": len(errors) == 0,
        "kind": "wordsearch",
        "size": size,
        "grid": grid,
        "placements": placements,
        "errors": errors,
    }
