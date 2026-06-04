import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.routers.chat import router as chat_router
from app.routers.crossword import router as crossword_router
from app.routers.wordsearch import router as wordsearch_router

app = FastAPI(title="act-generator API", version="0.1.0")

# Orígenes permitidos para el frontend de Vite en desarrollo.
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class HealthResponse(BaseModel):
    status: str
    service: str


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok", service="act-generator")


@app.get("/api/hello")
def hello(name: str = "mundo") -> dict[str, str]:
    return {"message": f"Hola, {name}!"}


app.include_router(wordsearch_router)
app.include_router(crossword_router)
app.include_router(chat_router)


# Servir el SPA de React ya compilado (despliegue en un único contenedor).
# La raíz del backend es el directorio padre de `app/`; dentro se espera `static/`.
# Puede sobreescribirse con la variable de entorno STATIC_DIR.
# Este mount va DESPUÉS de los routers para no interferir con las rutas /api/*.
_static_env = os.environ.get("STATIC_DIR")
static_dir = Path(_static_env) if _static_env else Path(__file__).resolve().parent.parent / "static"
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="spa")
