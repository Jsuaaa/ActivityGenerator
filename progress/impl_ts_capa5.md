# Capa 5 — Primitivos UI (TypeScript)

Migración de `components/ui/*` (excepto sistema Toast) y `components/Icons.jsx` a TSX.

## Archivos migrados (.jsx → .tsx, .jsx borrado)

- `src/components/Icons.tsx`
- `src/components/ui/Accordion.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Checkbox.tsx`
- `src/components/ui/Dialog.tsx`
- `src/components/ui/Input.tsx`
- `src/components/ui/Label.tsx`
- `src/components/ui/Segmented.tsx`
- `src/components/ui/Select.tsx`
- `src/components/ui/Switch.tsx`
- `src/components/ui/Tabs.tsx`
- `src/components/ui/Textarea.tsx`
- `src/components/ui/Tip.tsx`

EXCLUIDOS (capa 6): `ui/Toast.jsx`, `ui/toast-context.js`. No tocados.

## Decisiones de tipado

### forwardRef (Button, Input, Textarea)
Patrón `forwardRef<HTMLElement, Props>(function Name(...))` con `Props extends
ComponentPropsWithoutRef<'button'|'input'|'textarea'>`.
- `Button`: uniones `ButtonVariant`/`ButtonSize` declaradas explícitamente; los
  diccionarios `sizes`/`variants` tipados como `Record<ButtonVariant, string>` /
  `Record<ButtonSize, string>` para que `sizes[size]`/`variants[variant]` sean
  accesos tipados.
- `Input`: añade `invalid?: boolean` sobre las props nativas.
- `Textarea`: alias directo de `ComponentPropsWithoutRef<'textarea'>`.

### Accordion (Context con Set<string>)
- `interface AccordionCtx { open: Set<string>; toggle: (id: string) => void }`,
  `createContext<AccordionCtx | null>(null)`.
- Para no cambiar el comportamiento (el original destructuraba el context sin
  guard), introduje un hook interno `useAccordion()` que lanza si se usa fuera
  del provider. En uso correcto nunca dispara, así que el comportamiento
  observable es idéntico y TS no se queja del posible `null`.
- Estado tipado `useState<Set<string>>`.

### Tabs (Children.map + cloneElement con props internos)
- Tipo interno `type InjectedTabProps = { __tabsValue?: string; __tabsOnChange?: (v: string) => void }`.
- `TabsList`/`TabsTrigger` extienden `InjectedTabProps` en sus props públicos.
- Mecanismo intacto. Para que `cloneElement` acepte los props inyectados se usa
  un **cast acotado**: `cloneElement(child as ReactElement<InjectedTabProps>, {...})`.
  No es `any`: se castea solo el elemento hijo al tipo concreto de props
  inyectables, que es exactamente lo que `cloneElement` va a fusionar. Se añadió
  `isValidElement(child)` como guard en lugar del `child ? ... : null` original;
  es funcionalmente equivalente (filtra null/undefined/primitivos no-elemento) y
  estrecha el tipo para el cast. Nota: el fichero fuente solo exporta
  `Tabs`, `TabsList`, `TabsTrigger` (no hay `TabsContent`); se respetó tal cual.

### Select / Segmented (onChange "de valor")
- `Select`: `onChange?: (value: string) => void`; el `<select>` interno hace
  `onChange={(e) => onChange?.(e.target.value)}`. Props extienden
  `Omit<ComponentPropsWithoutRef<'select'>, 'onChange'>` para que `...rest` siga
  fluyendo al DOM sin chocar con la firma de valor.
- `Segmented`: `onChange: (value: string) => void`, `options: { value: string; label: ReactNode }[]`.

### Simples sin ref (Badge, Card, Checkbox, Dialog, Label, Switch, Tip)
- Interfaces locales; `children: ReactNode` donde aplica.
- `Card` esparce `...rest` → `ComponentPropsWithoutRef<'div'>`. Sub-componentes
  (`CardHeader`, `CardTitle` con `dot?: boolean`, `CardDescription`,
  `CardContent`) con props acotados (no esparcen rest, igual que el original).
- `Dialog`: handler de teclado tipado `(e: KeyboardEvent)`.
- `Checkbox`/`Switch`: `onChange?: (checked: boolean) => void`.
- `Label`: sin spread (igual que el original), `hint?: ReactNode`.

### Icons.tsx
- `Icon` recibe `IconProps extends ComponentPropsWithoutRef<'svg'>` con `size?`
  y `strokeWidth?` extra.
- `Icons` tipado como `Record<string, (p: IconComponentProps) => React.ReactElement>`
  (`IconComponentProps = Omit<IconProps, 'children'>`), preservando el wrapper.
- Se conservó `// eslint-disable-next-line react-refresh/only-export-components`.

## Reglas aplicadas
- `import type` para todos los tipos (verbatimModuleSyntax).
- Alias `@/` para imports cruzados (`@/lib/cn`, `@/components/Icons`).
- Sin `any`. Único cast: `as ReactElement<InjectedTabProps>` en Tabs (justificado arriba).
- Clases, variantes y defaults idénticos al original.

## Verificación (desde frontend/)

- `pnpm typecheck` → verde (`tsc -b`, sin salida de error).
- `pnpm lint` → verde (`eslint .`, sin warnings).
- `pnpm build` → verde (`tsc -b && vite build`, 53 módulos transformados).
  El build confirma que los componentes de dominio aún en `.jsx`
  (ConfigPanel, etc.) resuelven sus imports sin extensión hacia los `.tsx`.

## Estado
No quedan `.jsx` de los archivos migrados. Los `.jsx` restantes pertenecen a
dominio (capa 7) y al sistema Toast (capa 6). Pendiente de revisión por el
reviewer.
