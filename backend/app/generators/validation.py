"""Normalización y validación de palabras según el alfabeto."""
from __future__ import annotations

import unicodedata

ALPHABETS: dict[str, str] = {
    "ES": "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ",
    "EN": "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
}

_ES_CHARS = frozenset("ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÜÑ")
_EN_CHARS = frozenset("ABCDEFGHIJKLMNOPQRSTUVWXYZ")


def normalize(word: str, alphabet: str) -> str:
    """Pasa a mayúsculas y recorta; en EN elimina tildes vía NFD."""
    w = (word or "").strip().upper()
    if alphabet == "EN":
        decomposed = unicodedata.normalize("NFD", w)
        w = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    return w


def validate_word(
    word: str,
    alphabet: str,
    *,
    min_len: int = 2,
    max_len: int = 18,
) -> tuple[bool, str | None]:
    """Valida una palabra. Devuelve (ok, error) con el error en español o None."""
    w = normalize(word, alphabet)
    if not w:
        return False, "Vacía"
    if len(w) < min_len:
        return False, f"Muy corta (mín. {min_len} letras)"
    if len(w) > max_len:
        return False, f"Muy larga (máx. {max_len} letras)"
    allowed = _ES_CHARS if alphabet == "ES" else _EN_CHARS
    if any(ch not in allowed for ch in w):
        return False, "Caracteres no permitidos"
    return True, None
