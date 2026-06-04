# Implementación: bordes 1px uniformes en el crucigrama (reimplementación)

Feature: crossword_borders
Archivo de producto tocado: `frontend/src/components/preview/CrosswordGrid.tsx`

## Qué se revirtió del intento anterior

El hack previo colapsaba bordes con desplazamiento negativo:

- Celdas activas usaban `-mt-px -ml-px border border-slate-900/80` (margen negativo
  de 1px para solapar el borde top/left sobre el bottom/right de la vecina).
- El contenedor `.grid` compensaba con `paddingTop: 1` y `paddingLeft: 1`.

Esto no producía 1px uniforme visualmente (los internos se veían más gruesos).
**Eliminado por completo:** ya no hay `-mt-px -ml-px`, ni `paddingTop`/`paddingLeft`
en el contenedor. El `.grid` vuelve a `gap: 0` limpio.

## Nuevo enfoque: bordes por vecindad (cada línea se dibuja una sola vez)

Para cada celda activa en (r,c):

- `border-t` y `border-l`: **siempre**.
- `border-b`: solo si la celda de abajo `grid[r+1]?.[c]` es `null` o fuera de rango.
- `border-r`: solo si la celda de la derecha `grid[r]?.[c+1]` es `null` o fuera de rango.

La frontera entre dos celdas activas adyacentes la pinta una única celda (la de
abajo con su `border-t`; la de la derecha con su `border-l`), nunca las dos → 1px
sin duplicar. Una palabra aislada conserva su contorno de 4 lados porque sus celdas
de borde tienen vecina no-activa en el lado exterior.

Celdas vacías (`ch === null`) sin cambios: `border-0 bg-transparent`.

## Fragmento final de la className de celda activa

```ts
const below = grid[r + 1]?.[c] ?? null
const right = grid[r]?.[c + 1] ?? null
cn(
  'cell text-[clamp(8px,1.5vw,18px)]',
  isLetter
    ? cn(
        'bg-white text-slate-900 border-slate-900/80 border-t border-l',
        below === null && 'border-b',
        right === null && 'border-r',
      )
    : 'border-0 bg-transparent',
)
```

Se mantienen intactos: `cell-num`, color de letra con `accent` cuando `showAnswers`,
fondo blanco de celdas con letra, `gridTemplateColumns`, `maxWidth`, `marginInline`,
`fontFamily`.

## Setup de Tailwind verificado

- `tailwindcss@3.4.19` (frontend/package.json).
- Utilidades `border-t`, `border-l`, `border-r`, `border-b` y `border-slate-900/80`
  confirmadas en el CSS compilado (`dist/assets/index-*.css`).
- La opacidad `/80` combina sin problemas con bordes por lado en Tailwind 3.

## Razonamiento sobre los 3 casos

- (a) **Internos vs externos = 1px:** cada frontera interna la pinta una sola celda
  (`border-t`/`border-l`); los externos los pintan las celdas cuya vecina es null.
  Todo 1px, uniforme.
- (b) **Palabra aislada:** cada celda extrema tiene vecina no-activa en su lado
  exterior → pinta los 4 lados en los extremos → contorno completo.
- (c) **Intersección H+V:** la celda de cruce y sus vecinas activas se tratan como
  cualquier par adyacente; cada línea se pinta una vez, sin huecos ni dobles.

## Verificación (salida)

- `pnpm -s lint` → LINT_EXIT=0 (limpio).
- `pnpm -s build` (tsc -b && vite build) → BUILD_EXIT=0; built in ~358ms, 53 módulos.

No se levantó ningún servidor de larga duración. No se tocó `feature_list.json`,
`WordSearchGrid.tsx` ni el backend.
