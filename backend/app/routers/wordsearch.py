"""Endpoint POST /api/wordsearch: expone el generador de sopa de letras."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.generators.errors import NoValidWords
from app.generators.validation import validate_word
from app.generators.wordsearch import generate_wordsearch
from app.schemas.wordsearch import WordSearchRequest, WordSearchResponse

router = APIRouter(prefix="/api", tags=["wordsearch"])


@router.post("/wordsearch", response_model=WordSearchResponse)
def create_wordsearch(req: WordSearchRequest) -> WordSearchResponse:
    alphabet = req.alphabet.value
    if not any(validate_word(w, alphabet)[0] for w in req.words):
        raise HTTPException(
            status_code=422,
            detail="Ninguna palabra es válida para el alfabeto seleccionado.",
        )

    try:
        result = generate_wordsearch(
            words=req.words,
            size=req.size,
            orientations=[o.value for o in req.orientations],
            alphabet=alphabet,
            seed=req.seed,
        )
    except NoValidWords as exc:
        raise HTTPException(
            status_code=422,
            detail="Ninguna palabra es válida para generar la sopa de letras.",
        ) from exc

    return WordSearchResponse(**result, seed=req.seed)
