"""Schemas pydantic de request/response para el crucigrama."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import Alphabet, PlacementError


class CrosswordEntry(BaseModel):
    word: str
    clue: str = ""


class CrosswordRequest(BaseModel):
    entries: list[CrosswordEntry] = Field(min_length=1, max_length=30)
    size: int = Field(ge=6, le=30)
    alphabet: Alphabet = Alphabet.ES
    seed: int | None = None
    retries: int = Field(default=8, ge=1, le=32)


class CWGridSize(BaseModel):
    rows: int
    cols: int


class CWPlacement(BaseModel):
    word: str
    clue: str
    row: int
    col: int
    dir: Literal["H", "V"]
    number: int


class CrosswordResponse(BaseModel):
    ok: bool
    kind: Literal["crossword"]
    size: CWGridSize
    grid: list[list[str | None]]
    placements: list[CWPlacement]
    errors: list[PlacementError]
    seed: int | None = None
