# CHECKPOINTS — Evaluación del estado final

> En sistemas multi-agente no se evalúa el camino, se evalúa el destino.
> Estos son los checkpoints objetivos que un juez (humano o IA) puede usar
> para decidir si el proyecto está sano.

## C1 — El arnés está completo

- [ ] Existen los archivos base: `AGENTS.md`, `init.sh`, `feature_list.json`,
      `progress/current.md`.
- [ ] Existen los 3 docs: `docs/architecture.md`, `docs/conventions.md`,
      `docs/verification.md`.
- [ ] `./init.sh` termina con exit code 0.

## C2 — El estado es coherente

- [ ] Como mucho una feature en `in_progress` en `feature_list.json`.
- [ ] Toda feature `done` tiene tests asociados que pasan.
- [ ] `progress/current.md` está vacío o describe la sesión activa
      (no contiene basura de sesiones anteriores).

## C3 — El código respeta la arquitectura

- [ ] El backend mantiene las capas de `docs/architecture.md`
      (`schemas/` → `generators/` → `routers/`).
- [ ] Los generadores (`backend/app/generators/`) son **lógica pura**: sin IO,
      sin FastAPI, deterministas por seed.
- [ ] No se ha introducido base de datos ni capa de persistencia.
- [ ] No hay `print()`/`console.log` de debug sueltos, ni TODOs sin contexto.

## C4 — La verificación es real

- [ ] Cada generador de `backend/app/generators/` tiene su test en `backend/tests/`.
- [ ] Los tests del generador comprueban el determinismo por seed.
- [ ] `cd backend && .venv/bin/python -m pytest -q` muestra > 0 tests y todos verdes.
- [ ] `cd frontend && pnpm lint` y `pnpm build` pasan en verde.

## C5 — La sesión se cerró bien

- [ ] No hay archivos sin trackear sospechosos (`*.tmp`, `__pycache__`,
      `dist/` fuera del `.gitignore`).
- [ ] `progress/history.md` tiene una entrada por la última sesión.
- [ ] La última feature trabajada está reflejada en su estado correcto.

---

**Cómo usar este archivo:** un agente revisor (`.claude/agents/reviewer.md`)
recorre cada checkbox, marca `[x]` o `[ ]`, y rechaza el cierre de sesión
si quedan boxes vacíos en C1-C5.
