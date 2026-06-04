# Capa 8 — Top-level + cierre y retirada del andamiaje

Feature #9 (migración a TypeScript), capa 8 (última). Frontend 100% TS, sin
`.js`/`.jsx` de producto y sin andamiaje temporal.

## Archivos migrados (renombrados + original borrado)

- `frontend/src/App.jsx` → `frontend/src/App.tsx`
  - `export default App` conservado, sin cambios de comportamiento.
  - Imports cruzados con alias `@/` (hooks, components). `./index.css` queda
    relativo (CSS, igual que en main.tsx).
  - Estado tipado: `useState<boolean>` para `dark`.
  - Handler de teclado tipado: `(e: KeyboardEvent) => ...`.
  - Llamadas a `gen.generate()` (que devuelve `Promise<void>`) envueltas en
    `void`: `void gen.generate()` en el atajo de teclado y
    `onGenerate={() => void gen.generate()}` (la prop espera `() => void`).
- `frontend/src/main.jsx` → `frontend/src/main.tsx`
  - `createRoot(document.getElementById('root')!)` con non-null assertion.
  - Imports sin extensión: `'./App.jsx'` → `'./App'`,
    `'./components/ui/Toast.jsx'` → `'./components/ui/Toast'`.
  - `StrictMode` y `ToastProvider` conservados.

## Cambios de configuración / andamiaje retirado

- `frontend/index.html`: `<script ... src="/src/main.jsx">` →
  `src="/src/main.tsx"`.
- `frontend/tsconfig.app.json`: eliminadas las claves `allowJs` y `checkJs`
  (default es `false` → objetivo `allowJs:false` cumplido). `strict:true` y el
  resto intactos.
- `frontend/tailwind.config.js`: `content` reducido a
  `['./index.html', './src/**/*.{ts,tsx}']` (quitados js/jsx).
- `frontend/eslint.config.js`: bloque `**/*.{js,jsx}` reducido a `**/*.js`
  (solo cubre los configs de raíz: eslint/tailwind/postcss). Quitados los
  extends de react-hooks/react-refresh y `ecmaFeatures.jsx` (muertos: no hay
  JSX en `.js`). Añadido `globals.node` para esos configs. Bloque
  `**/*.{ts,tsx}` con typescript-eslint conservado.
- `init.sh` (sección 5): añadido paso de typecheck del frontend ANTES del lint,
  dentro del bloque `if [ -d "frontend/node_modules" ]`, con estilo `ok`/`fail`
  y `EXIT_CODE=1` si falla (`pnpm -s typecheck`).

## Verificación (desde `frontend/`)

```
pnpm typecheck   → exit 0 (verde)
pnpm lint        → exit 0 (verde, sin warnings)
pnpm build       → exit 0 (53 módulos, dist generado)
find src -name '*.js' -o -name '*.jsx'   → (vacío)
```

## Verificación (desde la raíz)

```
./init.sh → INIT_EXIT: 0  ([OK] Entorno listo)
  - 46 tests backend en verde
  - Typecheck del frontend en verde   ← nuevo paso
  - Lint del frontend en verde
```

## Notas

- Sin cambios de comportamiento de la app: la composición de `App` (hook
  `useActivityGenerator` + reparto de props a ConfigPanel/PreviewPanel/TopBar/
  PreviewSheet) es idéntica.
- Sin nuevas dependencias ni base de datos.
- No se marca la feature como `done` (lo decide el reviewer).
