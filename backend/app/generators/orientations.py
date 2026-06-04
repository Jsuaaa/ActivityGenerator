"""Orientaciones de colocación para la sopa de letras.

Cada id mapea a un vector (dx, dy) idéntico al prototipo JS de referencia.
"""
from __future__ import annotations

ORIENTATIONS: dict[str, tuple[int, int]] = {
    "H": (1, 0),
    "V": (0, 1),
    "D1": (1, 1),
    "D2": (-1, 1),
    "Hr": (-1, 0),
    "Vr": (0, -1),
    "D1r": (-1, -1),
    "D2r": (1, -1),
}
