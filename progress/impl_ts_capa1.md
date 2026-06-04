# Impl — Feature #9, Capa 1: tooling y configuración TypeScript

Andamiaje TypeScript del frontend. NO se migró ningún componente: `.jsx`/`.js`
siguen funcionando vía `allowJs:true` + `checkJs:false` (temporal hasta capa 8).

## Dependencias dev instaladas (pnpm add -D)

| Paquete            | Versión |
|--------------------|---------|
| typescript         | 6.0.3   |
| typescript-eslint  | 8.60.1  |
| @types/node        | 25.9.1  |

`@types/react` (19.2.14) y `@types/react-dom` (19.2.3) ya estaban. `pnpm-lock.yaml`
actualizado.

## Archivos creados

- `frontend/tsconfig.json` — solo references a app/node.
- `frontend/tsconfig.app.json` — strict pragmático. **Sin** `noUncheckedIndexedAccess`
  (decisión del usuario). `allowJs:true`, `checkJs:false` (andamiaje temporal).
- `frontend/tsconfig.node.json` — config para `vite.config.ts`.
- `frontend/src/vite-env.d.ts` — `/// <reference types="vite/client" />`.
- `frontend/vite.config.ts` — convertido desde `.js`, añadido alias `@` → `./src`,
  proxy `/api` intacto.

## Archivos modificados

- `frontend/eslint.config.js` — conservado bloque `**/*.{js,jsx}`; añadido bloque
  `**/*.{ts,tsx}` con `tseslint.configs.recommendedTypeChecked` + `projectService`.
- `frontend/tailwind.config.js` — glob `content` ahora `./src/**/*.{js,jsx,ts,tsx}`.
- `frontend/package.json` — scripts `typecheck: "tsc -b"` y `build: "tsc -b && vite build"`;
  `dev`/`lint`/`preview` sin cambios.

## Archivos eliminados

- `frontend/vite.config.js` (reemplazado por `.ts`; confirmado que solo existe `.ts`).

## Ajuste respecto a las instrucciones

- **`baseUrl` eliminado de `tsconfig.app.json`.** TypeScript 6.0.3 (versión que
  resolvió pnpm con el rango `^`) marca `baseUrl` como deprecado:
  `error TS5101: Option 'baseUrl' is deprecated... (TS 7.0)`. Como `paths` se
  resuelve relativo al propio `tsconfig` cuando no hay `baseUrl`, el alias `@/*`
  sigue funcionando. El resto del `tsconfig.app.json` quedó idéntico a lo pedido.
- `typescript-eslint` 8.60.1 SÍ exporta `configs.recommendedTypeChecked`
  (verificado), por lo que el `eslint.config.js` quedó tal cual se indicó.

## Verificación (todo verde)

```
pnpm install   -> Already up to date (lockfile up to date)
pnpm typecheck -> tsc -b sin errores
pnpm lint      -> eslint . limpio (sin warnings/errores)
pnpm build     -> tsc -b && vite build OK
                  53 modules transformed; built in ~344ms
                  dist/index.html, index-*.css (27.14 kB), index-*.js (237.68 kB)
```

App sin cambios de comportamiento. `vite.config.js` ya no existe; solo `.ts`.
