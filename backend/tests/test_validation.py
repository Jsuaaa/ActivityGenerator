"""Tests de normalización y validación de palabras."""
from __future__ import annotations

from app.generators.validation import ALPHABETS, normalize, validate_word


def test_normalize_uppercases_and_trims():
    assert normalize("  gato ", "ES") == "GATO"


def test_normalize_es_keeps_accents_and_enye():
    assert normalize("niño", "ES") == "NIÑO"
    assert normalize("camión", "ES") == "CAMIÓN"


def test_normalize_en_strips_accents():
    assert normalize("camión", "EN") == "CAMION"
    assert normalize("café", "EN") == "CAFE"


def test_validate_empty_word():
    ok, error = validate_word("   ", "ES")
    assert ok is False
    assert error == "Vacía"


def test_validate_too_short():
    ok, error = validate_word("a", "ES")
    assert ok is False
    assert "corta" in error.lower()


def test_validate_too_long():
    ok, error = validate_word("A" * 19, "ES")
    assert ok is False
    assert "larga" in error.lower()


def test_validate_es_allows_enye_and_accents():
    assert validate_word("NIÑO", "ES") == (True, None)
    assert validate_word("CAMIÓN", "ES") == (True, None)


def test_validate_es_rejects_non_letters():
    ok, error = validate_word("GA-TO", "ES")
    assert ok is False
    assert error == "Caracteres no permitidos"


def test_validate_en_strips_enye_via_nfd():
    # En EN, NFD descompone Ñ y elimina la tilde combinante → "NINO" (válida).
    assert normalize("NIÑO", "EN") == "NINO"
    assert validate_word("NIÑO", "EN") == (True, None)


def test_validate_en_rejects_non_ascii_symbol():
    ok, error = validate_word("DO@G", "EN")
    assert ok is False
    assert error == "Caracteres no permitidos"


def test_validate_en_accepts_plain_ascii():
    assert validate_word("DOG", "EN") == (True, None)


def test_alphabets_contents():
    assert "Ñ" in ALPHABETS["ES"]
    assert "Ñ" not in ALPHABETS["EN"]
