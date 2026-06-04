# Arquitectura — Qué significa "hacer un buen trabajo"

> Este documento define el estándar de calidad. Los agentes revisores evalúan
> el código contra este archivo. Si no está aquí, no es un requisito.

## Visión general

`act-generator` genera **sopas de letras** y **crucigramas**. No hay base de
datos: cada actividad se genera bajo demanda a partir de la entrada del usuario
y se devuelve en la respuesta. El estado vive en el cliente.

```
Navegador (React)  ─→  /api/...  ─→  FastAPI (routers)
                                        │
                                        ├─ valida con schemas (pydantic)
                                        │
                                        └─→ generators (lógica pura, determinista)
```

## Capas del backend (`backend/app/`)

1. **`schemas/`** — Modelos pydantic de request/response. Definen el contrato de
   la API. No contienen lógica de negocio.
2. **`generators/`** — **Lógica pura**: algoritmos de generación. Sin IO, sin
   FastAPI, sin acceso a red. Reciben datos planos y devuelven datos planos.
   Deben ser **deterministas**: aceptan un `seed` y el mismo seed produce el
   mismo resultado (clave para que los tests sean fiables).
3. **`routers/`** — Endpoints FastAPI. Traducen request → llamada al generador →
   response. Capa fina: nada de algoritmos aquí.
4. **`main.py`** — Punto de ensamblaje: crea la app, configura CORS e incluye los
   routers.

## Capas del frontend (`frontend/src/`)

- **`api/`** — Funciones que llaman al backend (`fetch('/api/...')`). Una función
  por endpoint. Aíslan el resto de la UI de los detalles HTTP.
- **`components/`** — Componentes de presentación (cuadrícula, tablero, formularios).
- **`App.jsx` / páginas** — Composición y estado de la pantalla.

El proxy de Vite (`/api` → backend) ya está configurado; en desarrollo no hay
problemas de CORS.

## Principios

1. **Generadores puros y deterministas.** Toda la dificultad algorítmica vive en
   `generators/`, aislada y testeable sin servidor. Nada de aleatoriedad sin seed.
2. **Sin base de datos, sin estado en servidor.** Si una feature parece
   necesitar persistencia, se discute primero (estado `blocked`).
3. **Errores explícitos.** La validación de entrada se hace en `schemas/`
   (pydantic) y devuelve 422. Los generadores lanzan excepciones nombradas ante
   entradas imposibles, no devuelven `None` silencioso.
4. **Capa fina en routers.** Un router no debe contener lógica de colocación de
   palabras; solo orquesta.

## Qué NO hacer

- No meter lógica de generación dentro de un router o de un componente React.
- No usar aleatoriedad sin `seed` en los generadores (rompe los tests).
- No añadir una base de datos, un ORM ni una capa de repositorios.
- No acoplar el frontend a la forma interna de los generadores: la frontera es
  el schema pydantic de la respuesta.
