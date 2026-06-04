# Review — feature #9, capa 6 (hooks + context)

**Veredicto:** APROBADO

## Checklist

- [x] Existen como `.ts/.tsx` y NO como JS:
  - `src/components/ui/toast-context.ts` (existe; no hay `.js`)
  - `src/components/ui/Toast.tsx` (existe; no hay `.jsx`)
  - `src/hooks/useToast.ts` (existe; no hay `.js`)
  - `src/hooks/useActivityGenerator.ts` (existe; no hay `.js`)
  - Confirmado por `ls src/components/ui/` y `ls src/hooks/`: solo quedan variantes TS.

- [x] `toast-context.ts`: `createContext<ToastContextValue | null>(null)` con
  `ToastContextValue` tipado (`push: (t: Omit<Toast, 'id'>) => void`). La firma de
  `push` es coherente con `Toast.tsx`, donde el provider tipa `useCallback<ToastContextValue['push']>`
  y genera el `id` internamente (`Math.random().toString(36).slice(2)`), por lo que
  el caller pasa el toast sin `id` (`Omit<Toast,'id'>` correcto).

- [x] `useToast.ts`: retorno no-nullable `ToastContextValue`, con guard
  `if (!ctx) throw new Error(...)`. Grep de consumidores: el único `useToast()`
  fuera de la definición es `src/App.jsx:12` (`const toast = useToast()`), montado
  bajo `<ToastProvider>` en `main.jsx`. Ningún consumidor depende de recibir `null`;
  el throw es seguro.

- [x] `useActivityGenerator.ts`: la lógica NO cambió respecto al informe:
  - `inputSignature(type, words, crosswordWords, settings)` con mismo shape
    (`type`, `items` como `[value, clue]`, `gridSize`, `orientations`, `alphabet`).
  - Race con `reqIdRef` (`++reqIdRef.current`, descarte de respuestas obsoletas en
    ambas ramas y en el catch).
  - Effect diferido `setTimeout(() => generateRef.current(), 0)` con cleanup.
  - Condición de `phase` por `res.placements?.length ? 'ready' : 'error'`.
  - Retorno tipado con interfaz explícita `UseActivityGenerator`.
  - Sin `any`: `catch (e: unknown)` con narrowing `e instanceof Error ? e.message : ''`
    y fallback `'Error de red al generar la actividad.'`.
  - Payloads tipados `WordSearchRequest` / `CrosswordRequest`; `entries` derivado de
    `.map(...)` encaja sin casts. `seed` añadido condicionalmente.

## Punto crítico del build (import `.jsx` en main.jsx)

`src/main.jsx` mantiene imports con extensión explícita:
- línea 4: `import App from './App.jsx'`
- línea 5: `import { ToastProvider } from './components/ui/Toast.jsx'`

Toast pasó a `.tsx`, pero **el build resuelve correctamente**: Vite/tsc resuelven
el specifier `./components/ui/Toast.jsx` al archivo real `Toast.tsx`. `pnpm build`
termina verde (53 módulos transformados, build OK). Por tanto el estado es el
aceptable: build VERDE. (Nota del implementer válida: en capa 8, al migrar
`main.jsx`, limpiar las extensiones `.jsx` explícitas.)

## Salida de comandos (desde frontend/)

- `pnpm typecheck` (`tsc -b`) -> EXIT 0 (verde)
- `pnpm lint` (`eslint .`) -> EXIT 0 (verde)
- `pnpm build` (`tsc -b && vite build`) -> EXIT 0 (verde; 53 módulos, build en ~334ms)

Los tres comandos en verde. Lógica del hook intacta, tipado sin `any`, guard de
useToast seguro. **APROBADO.**
