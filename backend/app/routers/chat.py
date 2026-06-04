"""Endpoint POST /api/chat: expone el servicio del chatbot (Gemini)."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat import ChatConfigError, run_chat

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
def create_chat(req: ChatRequest) -> ChatResponse:
    messages = [{"role": m.role, "content": m.content} for m in req.messages]

    try:
        result = run_chat(messages)
    except ChatConfigError as exc:
        # Falta de configuración del LLM (p. ej. GEMINI_API_KEY): el servicio no
        # está disponible. No se filtra el detalle interno al cliente.
        raise HTTPException(
            status_code=503,
            detail="El servicio de chat no está disponible por un problema de configuración.",
        ) from exc

    activity = result.activity.response if result.activity is not None else None
    return ChatResponse(reply=result.reply, activity=activity)
