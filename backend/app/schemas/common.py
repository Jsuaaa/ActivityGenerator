"""Schemas pydantic compartidos entre actividades."""
from __future__ import annotations

from enum import Enum

from pydantic import BaseModel


class Alphabet(str, Enum):
    ES = "ES"
    EN = "EN"


class OrientationId(str, Enum):
    H = "H"
    V = "V"
    D1 = "D1"
    D2 = "D2"
    Hr = "Hr"
    Vr = "Vr"
    D1r = "D1r"
    D2r = "D2r"


class PlacementError(BaseModel):
    word: str | None = None
    reason: str
