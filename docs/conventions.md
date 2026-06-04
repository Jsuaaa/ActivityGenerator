# Convenciones de código

> Homogeneidad extrema. La IA predice mejor cuando el repositorio se parece a sí
> mismo en todas partes.

## Python (backend)

- **Versión:** Python 3.11+. Cada módulo empieza con `from __future__ import annotations`.
- **Tipado:** anota firmas públicas (`list[str]`, `dict[str, int]`, etc.).
- **Formato:** PEP 8, líneas máximo 100 caracteres.
- **Imports:** stdlib primero, luego terceros (fastapi, pydantic), luego locales.
- **Strings:** comillas dobles `"..."`. f-strings para interpolación.
- **Aleatoriedad:** usa una instancia `random.Random(seed)`, nunca el `random`
  global. Esto hace los generadores deterministas.

### Estructura de un módulo de `backend/app/`

```python
"""Una línea describiendo el propósito del módulo."""
from __future__ import annotations

import random

from pydantic import BaseModel

from app.generators.wordsearch import generate_wordsearch
```

### Nombres (Python)

| Tipo                   | Convención     | Ejemplo               |
|------------------------|----------------|-----------------------|
| Módulos                | `snake_case`   | `wordsearch.py`       |
| Clases / schemas       | `PascalCase`   | `WordSearchRequest`   |
| Funciones / variables  | `snake_case`   | `generate_wordsearch` |
| Constantes             | `UPPER_SNAKE`  | `DEFAULT_GRID_SIZE`   |
| Privadas               | prefijo `_`    | `_place_word`         |

### Errores del dominio

```python
class GeneratorError(Exception):
    """Base para errores de generación."""

class WordDoesNotFit(GeneratorError):
    """Una palabra no cabe en la cuadrícula con las opciones dadas."""
```

Los routers traducen estas excepciones a respuestas HTTP claras; nunca propagan
stack traces al cliente.

## JavaScript / React (frontend)

- **Componentes funcionales** con hooks. Nada de clases.
- **Un componente por archivo**, en `PascalCase` (`WordSearchGrid.jsx`).
- **Llamadas a la API** centralizadas en `src/api/`, no `fetch` suelto dentro de
  los componentes.
- **Comillas simples** en JS/JSX (coherente con la config de ESLint del template).
- `pnpm lint` debe pasar limpio antes de cerrar una feature.

## Tests

- **Backend:** un archivo `backend/tests/test_<módulo>.py` por módulo de `app/`.
  Los generadores se testean **sin servidor** (import directo). Los routers se
  testean con `fastapi.testclient.TestClient`.
- Nombres de test descriptivos: `test_same_seed_produces_same_grid`.
- Todo generador con aleatoriedad tiene un test que fija el `seed` y comprueba el
  determinismo.

## Comentarios

Por defecto **no** se escriben. Solo cuando explican un *por qué* no obvio
(invariante sutil, decisión algorítmica). Los nombres hacen el resto.
