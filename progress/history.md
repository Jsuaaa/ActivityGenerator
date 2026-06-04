# Bitácora histórica (append-only)

> Cada vez que se cierra una sesión, su resumen se añade aquí.
> No edites entradas anteriores. Solo añades al final.

---

## 2026-06-01 — Bootstrap del proyecto y del arnés
- **Agente:** Claude Opus 4.8 (1M context)
- **Cambios:** andamiaje React + Vite (frontend, pnpm) y FastAPI (backend),
  Docker Compose, y estructura del arnés de Harness Engineering
  (`AGENTS.md`, `CLAUDE.md`, `CHECKPOINTS.md`, `init.sh`, `feature_list.json`,
  `docs/`, `progress/`, `.claude/agents/`).
- **Verificación:** `./init.sh` verde (2 tests del backend + lint del frontend).
- **Cierre:** arnés listo. Features 1-7 en estado `pending`. Próximo: feature 1
  (wordsearch_generator).

---

## 2026-06-01 — Implementación end-to-end del generador (port del prototipo)
- **Agente:** leader (orquestando implementers + reviewers).
- **Plan:** `~/.claude/plans/eager-spinning-scone.md`. Port del prototipo
  `~/Downloads/generarActividades` a la arquitectura del repo. Decisiones:
  backend autoritativo, Tailwind v3 en Vite, crucigrama greedy+reintentos,
  fidelidad completa al diseño.
- **Features cerradas (8/8 `done`):**
  - F1 `wordsearch_generator`, F4 `crossword_generator` — generadores puros y
    deterministas (`random.Random(seed)`) en `backend/app/generators/`.
  - F2 `wordsearch_api`, F5 `crossword_api` — endpoints POST `/api/wordsearch` y
    `/api/crossword` con schemas pydantic (422 en entrada inválida).
  - F8 `frontend_foundation` (NUEVA, añadida por el leader) — Tailwind v3 + postcss,
    fuentes, `index.css` portado, design system (`components/ui/*`, `Icons`),
    `lib/cn`, `constants`, `hooks/useToast`, capa `src/api/*`.
  - F3 `wordsearch_ui` — pantalla completa, `useActivityGenerator` async contra la
    API, grilla + toggle solución.
  - F6 `crossword_ui` — `CrosswordGrid` + `Clues` (casillas negras, numeración,
    pistas H/V).
  - F7 `export_print` — salida imprimible `@media print`, hoja ejercicio + solución
    con page-break, para sopa y crucigrama.
- **Decisión registrada:** F4 implementada con *greedy + reintentos* en lugar de
  backtracking (reinterpretación del plan); aceptada en review.
- **Verificación final:** `./init.sh` verde (exit 0); pytest backend verde
  (46 tests), `pnpm lint` y `pnpm build` verdes. Detalle en
  `progress/final_verification.md` e informes `impl_*`/`review_*`.
- **Incidencias de orquestación:** (1) marcar 2 features `in_progress` a la vez
  rompe `init.sh` ("máximo 1") → en adelante se secuenció una a una. (2) Los
  subagentes heredan el `CLAUDE.md` y se autoidentifican como leader; hubo que
  añadir una aclaración de rol explícita en cada prompt de implementer/reviewer.
- **Pendiente (no bloqueante):** decisiones abiertas §8 del plan — fuentes Google
  por red en Docker, `seed` en la respuesta, validación cliente/servidor duplicada
  (`lib/validation.js`), smoke E2E con `docker compose`.

---

## 2026-06-02 — Migración completa del frontend a TypeScript (feature #9, cierre)
- **Agente:** implementer (cierre de feature orquestada por capas).
- **Feature:** #9 `frontend_typescript_migration` — migración completa de
  `frontend/src` de JavaScript (`.js`/`.jsx`) a TypeScript (`.ts`/`.tsx`).
- **Qué se hizo (8 capas, cada una con implementer + reviewer, todas APROBADAS):**
  1. **Tooling:** deps (`typescript`, `typescript-eslint`, `@types/node`),
     `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json`,
     `vite.config.ts`, ESLint con `typescript-eslint`, `vite-env.d.ts`, scripts y
     globs de Tailwind.
  2. **Tipos centrales:** `src/types/` (`api.ts` + `domain.ts`) que **espejan los
     schemas Pydantic** del backend (nombres exactos: `dir_id`, `number`, etc.).
  3. **lib + constantes:** `cn`, `validation`, `constants` tipados.
  4. **Capa API:** `client`, `wordsearch`, `crossword` tipados contra `types/api`.
  5. **Primitivos UI:** `components/ui/*` + `Icons` migrados a `.tsx`.
  6. **Hooks + context:** `toast-context`, `useToast`, `Toast`,
     `useActivityGenerator`.
  7. **Componentes de dominio:** `ConfigPanel`, `TopBar`, `words/`, `settings/`,
     `preview/`.
  8. **Top-level + cierre:** `App`, `main`, `index.html`; `allowJs:false` en la
     config final; `init.sh` ahora exige un paso de **typecheck** del frontend
     antes de cerrar.
- **Decisiones:** `strict:true` (strict mode pragmático), alias `@/` -> `src/*`
  operativo en `tsconfig` y `vite.config.ts`, tipos que reflejan los contratos
  HTTP del backend. Sin cambios de comportamiento (sin regresión funcional).
- **Verificación final:** `./init.sh` verde (EXIT=0) — 46 tests backend, typecheck
  del frontend en verde, lint en verde. `find src -name '*.js' -o -name '*.jsx'`
  vacío: no queda código de producto en JS/JSX.
- **Evidencia:** informes por capa `progress/impl_ts_capa1.md` … `capa8.md` y
  revisiones `progress/review_ts_capa1.md` … `capa8.md`; cierre en
  `progress/impl_ts_cierre.md`. Feature #9 -> `done`.

---

## 2026-06-02 — Chatbot conversacional con Google Gemini (features #10, #11, #12)
- **Agente:** leader (orquestando implementers + reviewers).
- **Qué se hizo:** se añadió un chatbot conversacional (Google Gemini) que genera
  sopas de letras y crucigramas a partir de prompts en lenguaje natural. El LLM
  produce SOLO contenido (palabras, pistas, parámetros); el armado de la
  cuadrícula sigue siendo algorítmico y determinista, reutilizando los
  generadores existentes (`wordsearch.py` / `crossword.py`). Descompuesto en 3
  features, las 3 cerradas (`done`) con implementer + reviewer aprobado:
  - **F10 `chat_llm_service`** — `backend/app/services/chat.py` con
    `run_chat(messages, ...)`: SDK `google-genai`, system prompt de asistente
    educativo en español y dos *function declarations* (`generar_sopa`,
    `generar_crucigrama`) hacia los generadores deterministas. Function calling
    automático desactivado: el servicio controla la ejecución y mapea a
    `WordSearchResponse`/`CrosswordResponse`. Si Gemini solo responde texto,
    `activity` queda en `None`. Error de dominio `ChatConfigError` si falta
    `GEMINI_API_KEY` (no stack trace). Tests con Gemini mockeado (sin red):
    function call -> generador correcto, solo texto -> activity None, clave
    ausente -> error controlado.
  - **F11 `chat_api`** — `POST /api/chat` (`backend/app/routers/chat.py` incluido
    en `main.py`). Schemas en `backend/app/schemas/chat.py`: `ChatMessage(role,
    content)`, `ChatRequest(messages)`, `ChatResponse(reply, activity)`, con
    `activity` como unión discriminada por `kind` reutilizando
    `WordSearchResponse`/`CrosswordResponse` (sin duplicar contratos). Valida
    entrada (lista no vacía, roles válidos -> 422) y traduce `ChatConfigError` a
    HTTP 503 sin filtrar `GEMINI_API_KEY`. Tests con `run_chat` mockeado.
  - **F12 `chat_ui`** — pestaña "Asistente" en el frontend (tabs
    Formulario/Asistente en `App.tsx`), `frontend/src/components/chat/ChatPanel.tsx`
    (burbujas usuario/asistente, input, estado de carga, errores). Llamada a la
    API centralizada en `frontend/src/api/chat.ts` (tipada con `src/types`, sin
    `fetch` suelto). Historial mantenido en el cliente y enviado completo en cada
    petición (backend stateless). La actividad generada reutiliza el preview y el
    export existentes vía `applyExternalResult` (extensión PURAMENTE ADITIVA del
    hook `useActivityGenerator`), sin duplicar la vista previa.
- **Decisiones / infraestructura:** backend **stateless**, sin base de datos (el
  historial viaja en cada petición). `GEMINI_API_KEY` se lee por entorno y nunca
  llega al frontend; se añadió `.env.example`, la dependencia `google-genai` en
  `backend/requirements.txt` y la variable en `docker-compose.yml`.
- **Verificación final:** `./init.sh` verde (EXIT=0) — **60 tests** del backend
  (46 previos + 6 de F10 + 8 de F11), typecheck y lint del frontend en verde.
  Nota: los tests del chat usan el cliente de Gemini mockeado; la **prueba real
  end-to-end requiere poner una `GEMINI_API_KEY` válida en un `.env`**.
- **Evidencia:** `progress/impl_chat_llm_service.md`, `progress/impl_chat_api.md`,
  `progress/impl_chat_ui.md` y revisiones `progress/review_chat_llm_service.md`,
  `progress/review_chat_api.md`, `progress/review_chat_ui.md` (todas APROBADAS).
  Features #10, #11 y #12 -> `done`.
