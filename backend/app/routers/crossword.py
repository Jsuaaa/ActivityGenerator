"""Endpoint POST /api/crossword: expone el generador de crucigrama."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.generators.crossword import generate_crossword
from app.generators.errors import NoValidWords
from app.schemas.crossword import CrosswordRequest, CrosswordResponse

router = APIRouter(prefix="/api", tags=["crossword"])


@router.post("/crossword", response_model=CrosswordResponse)
def create_crossword(req: CrosswordRequest) -> CrosswordResponse:
    entries = [{"word": e.word, "clue": e.clue} for e in req.entries]

    try:
        result = generate_crossword(
            entries=entries,
            size=req.size,
            alphabet=req.alphabet.value,
            seed=req.seed,
            retries=req.retries,
        )
    except NoValidWords as exc:
        raise HTTPException(
            status_code=422,
            detail="Ninguna palabra es válida para generar el crucigrama.",
        ) from exc

    return CrosswordResponse(**result, seed=req.seed)
