# Impl TS — Capa 6: hooks + context (Toast)

## Archivos migrados (renombrados, originales borrados)

- `src/components/ui/toast-context.js` → `src/components/ui/toast-context.ts`
- `src/components/ui/Toast.jsx` → `src/components/ui/Toast.tsx`
- `src/hooks/useToast.js` → `src/hooks/useToast.ts`
- `src/hooks/useActivityGenerator.js` → `src/hooks/useActivityGenerator.ts`

Comportamiento 100% idéntico: solo se añadieron tipos. Lógica de race
(`reqIdRef`), `inputSignature`, generación diferida en el effect y los textos
(3000ms / `duration`, mensajes de error) se conservan tal cual.

## Context / guard de Toast

`toast-context.ts` expone:

```ts
export interface ToastContextValue {
  push: (t: Omit<Toast, 'id'>) => void
}
export const ToastContext = createContext<ToastContextValue | null>(null)
```

`push` usa `Omit<Toast, 'id'>` porque el provider genera el `id` internamente
(`Math.random().toString(36).slice(2)`) — el caller pasa el toast sin id.

En `Toast.tsx`, `push` se tipa con `useCallback<ToastContextValue['push']>(...)`
para garantizar que la firma del provider coincide con la del context. Estado
`useState<Toast[]>([])`. Props del provider: `{ children: ReactNode }`. El acceso
a variantes (`t.variant === 'error' | 'success'`) queda tipado por el union
`'error' | 'success'` de `Toast.variant`, sin `any`.

`useToast.ts`: se añade guard tipado que lanza si el context es `null`, eliminando
el `null` del tipo de retorno (`ToastContextValue`). Verificado con grep: el único
consumidor es `App.jsx` (`const toast = useToast()`), que siempre está bajo
`<ToastProvider>` (montado en `main.jsx`). El throw es seguro; ningún consumidor
dependía de recibir `null`.

## Firma final del retorno de useActivityGenerator

Interfaz explícita `UseActivityGenerator` anotada como tipo de retorno:

```ts
export interface UseActivityGenerator {
  type: ActivityType
  setType: Dispatch<SetStateAction<ActivityType>>
  words: Word[]
  setWords: Dispatch<SetStateAction<Word[]>>
  settings: Settings
  setSettings: Dispatch<SetStateAction<Settings>>
  pdf: PdfConfig
  setPdf: Dispatch<SetStateAction<PdfConfig>>
  result: ActivityResponse | null
  phase: Phase
  error: string | null
  showAnswers: boolean
  setShowAnswers: Dispatch<SetStateAction<boolean>>
  dirty: boolean
  generate: () => Promise<void>
}
```

Detalles de tipado interno:

- `setWords` se expone como `setActiveWords`, que es uno de los dos setters de
  estado (`setWordsState` / `setCrosswordWords`), ambos
  `Dispatch<SetStateAction<Word[]>>` — encaja sin casts.
- `reqIdRef = useRef<number>(0)`; `generateRef = useRef(generate)`.
- `inputSignature(type, words, crosswordWords, settings)` con parámetros tipados
  (`ActivityType`, `Word[]`, `Word[]`, `Settings`) y retorno `string`.
- Payloads anotados como `WordSearchRequest` / `CrosswordRequest`; `entries`
  derivado de `.map(...)` encaja con `CrosswordEntry[]` sin casts.
- `catch (e: unknown)` con narrowing `e instanceof Error ? e.message : ''`;
  se mantiene el fallback `'Error de red al generar la actividad.'`.
- `res.placements?.length` para decidir `'ready' | 'error'`: válido sobre el
  union `ActivityResponse` (ambos miembros tienen `placements`).

## import type / alias

`import type` para todos los tipos (`verbatimModuleSyntax` activo lo exige).
Alias `@/` usado en todos los imports de los hooks; en `Toast.tsx` se conservaron
los imports relativos existentes (`../../lib/cn`, `../Icons`) y `./toast-context`,
añadiendo `@/types/domain` para el tipo.

## Extensión `.jsx` explícita en main.jsx

No hubo problema. `main.jsx` importa `'./components/ui/Toast.jsx'`, pero el build
de Vite resuelve correctamente a `Toast.tsx` (la extensión `.jsx` en el specifier
no impide la resolución al archivo real). **No se editó `main.jsx`** (es capa 8).
El build pasó verde. Nota para capa 8: al migrar `main.jsx`, limpiar las
extensiones explícitas `.jsx` de los imports.

## Verificación (desde frontend/)

- `pnpm typecheck` → EXIT 0 (verde)
- `pnpm lint` → EXIT 0 (verde)
- `pnpm build` → EXIT 0 (verde; `tsc -b && vite build`, 53 módulos, build OK)
