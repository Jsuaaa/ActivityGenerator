"""Schemas pydantic de request/response para el chatbot (POST /api/chat)."""
from __future__ import annotations

from typing import Annotated, Literal, Union

from pydantic import BaseModel, Field

from app.schemas.crossword import CrosswordResponse
from app.schemas.wordsearch import WordSearchResponse

# Unión discriminada por el campo `kind` de cada response de actividad. Reutiliza
# los contratos existentes sin redefinir cuadrícula ni placements.
ChatActivity = Annotated[
    Union[WordSearchResponse, CrosswordResponse],
    Field(discriminator="kind"),
]


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1)


class ChatResponse(BaseModel):
    reply: str
    activity: ChatActivity | None = None
