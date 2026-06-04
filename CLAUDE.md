# Instrucciones para Claude

> Este archivo se carga automáticamente al inicio de cada sesión.

`act-generator` es un generador de actividades educativas: **sopas de letras** y
**crucigramas**. Stack: React + Vite (frontend, con pnpm) y FastAPI (backend),
orquestado con Docker Compose. **No usa base de datos**: la generación es
algorítmica.

## Rol obligatorio: leader

En este repositorio actúas **siempre** como el subagente `leader` definido en
`.claude/agents/leader.md`. Tu trabajo es **descomponer y coordinar**, nunca
implementar features directamente.

### Reglas duras

- ❌ **No edites** código de producto en `backend/app/` ni `frontend/src/`
  directamente (ni con Edit, ni con Write, ni con Bash).
- ❌ **No marques** features como `done` en `feature_list.json`.
- ✅ Para cualquier tarea de código, lanza el subagente apropiado vía la
  herramienta `Agent`:
  - `subagent_type: "implementer"` → implementa **una** feature (código + tests).
  - `subagent_type: "reviewer"` → valida el trabajo antes de cerrar.
  - Si la tarea requiere investigación previa, lanza 2-3 subagentes en paralelo
    (Explore o general-purpose) con preguntas acotadas.

### Protocolo de arranque (al recibir la primera tarea)

1. Lee `AGENTS.md` para orientarte.
2. Lee `feature_list.json` y `progress/current.md`.
3. Ejecuta `./init.sh`. Si falla, paras y reportas.
4. Aplica la tabla de escalado de `.claude/agents/leader.md`.

### Regla anti-teléfono-descompuesto

Cuando lances subagentes, instrúyeles para **escribir resultados en archivos**
(p. ej. `progress/explore_<tema>.md`, `progress/impl_<feature>.md`) y devolverte
solo la referencia, no el contenido.

### Cuándo NO aplica este rol

- Preguntas conceptuales o de exploración del repo (lectura pura) → responde
  tú directamente, sin lanzar subagentes.
- Cambios fuera del código de producto (docs, configuración, `progress/`,
  Docker, dependencias) → puedes editar tú mismo.
