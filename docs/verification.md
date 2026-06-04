# Verificación — Cómo demostrar que el trabajo funciona

> Regla de oro: **el agente no dice "funciona", lo demuestra**.
> Toda feature termina con evidencia ejecutable, no con afirmaciones.

## Nivel 1 — Tests del backend (obligatorio para lógica/API)

Todo generador y endpoint tiene tests en `backend/tests/`:

```bash
cd backend && .venv/bin/python -m pytest -q
```

- **Generadores** (`backend/app/generators/`): se testean por import directo, sin
  servidor. Como mínimo:
  1. Camino feliz (la salida tiene la forma esperada).
  2. Determinismo: mismo `seed` → misma salida.
  3. Un camino de error (p. ej. palabra que no cabe).
- **Routers** (`backend/app/routers/`): se testean con `TestClient`:

```python
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_wordsearch_endpoint():
    res = client.post("/api/wordsearch", json={"words": ["GATO"], "size": 8, "seed": 1})
    assert res.status_code == 200
    assert "grid" in res.json()
```

## Nivel 2 — Lint y build del frontend (obligatorio para features de UI)

```bash
cd frontend && pnpm lint        # sin errores
cd frontend && pnpm build       # compila sin fallos
```

## Nivel 3 — Smoke test end-to-end (recomendado al cerrar)

Con Docker, levantar todo y comprobar que el endpoint responde a través del
proxy del frontend:

```bash
docker compose up -d --build
curl -s http://localhost:8000/api/health        # backend directo
curl -s http://localhost:5173/api/health        # a través del proxy de Vite
docker compose down
```

## Verificación final antes de cerrar

```bash
./init.sh        # debe terminar con [OK] Entorno listo (exit 0)
```

Si `./init.sh` está rojo, **no** marques nada como `done`. Anota el bloqueo en
`progress/current.md` y deja la feature en estado `blocked`.

## Anti-patrones (no hacer)

- ❌ "He añadido el generador, debería funcionar." → falta test ejecutable.
- ❌ Test que solo comprueba que la función no lanza excepción → tiene que
  verificar el resultado concreto (posiciones, numeración, determinismo).
- ❌ Generador con `random` global sin seed → imposible de testear de forma fiable.
- ❌ Marcar la feature como `done` sin pasar `./init.sh`.
