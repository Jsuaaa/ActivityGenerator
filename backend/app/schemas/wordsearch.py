"""Schemas pydantic de request/response para la sopa de letras."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import Alphabet, OrientationId, PlacementError


class WordSearchRequest(BaseModel):
    words: list[str] = Field(min_length=1, max_length=30)
    size: int = Field(ge=6, le=30)
    orientations: list[OrientationId] = Field(
        default_factory=lambda: [OrientationId.H, OrientationId.V],
        min_length=1,
    )
    alphabet: Alphabet = Alphabet.ES
    seed: int | None = None


class WSPlacement(BaseModel):
    word: str
    row: int
    col: int
    dx: int
    dy: int
    dir_id: str
    path: list[list[int]]


class WordSearchResponse(BaseModel):
    ok: bool
    kind: Literal["wordsearch"]
    size: int
    grid: list[list[str]]
    placements: list[WSPlacement]
    errors: list[PlacementError]
    seed: int | None = None
