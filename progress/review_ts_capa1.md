# Review — Feature #9, Capa 1: tooling TypeScript

**Veredicto:** APROBADO

## Checklist

- [x] Existen y son coherentes `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`,
      `src/vite-env.d.ts`, `vite.config.ts`.
- [x] `vite.config.js` YA NO existe (`ls vite.config.js` -> No such file or directory).
- [x] `tsconfig.json` solo tiene `files: []` + references a app/node.
- [x] `tsconfig.app.json`: `strict:true` (l.9), `paths { "@/*": ["./src/*"] }` (l.22),
      `allowJs:true` (l.18), `checkJs:false` (l.19), `composite:true`.
- [x] `tsconfig.app.json` NO contiene `noUncheckedIndexedAccess` (confirmado).
- [x] `tsconfig.node.json`: `composite:true`, `types:["node"]`, `include:["vite.config.ts"]`.
- [x] `src/vite-env.d.ts`: `/// <reference types="vite/client" />`.
- [x] `vite.config.ts`: alias `@` -> `fileURLToPath(new URL('./src', import.meta.url))` (l.10-11),
      proxy `/api` conservado con `VITE_PROXY_TARGET || http://localhost:8000` (l.18-21).
- [x] `eslint.config.js`: bloque `**/*.{js,jsx}` conservado (l.11) + bloque `**/*.{ts,tsx}`
      con `tseslint.configs.recommendedTypeChecked` y `projectService:true` (l.22-37).
- [x] `tailwind.config.js`: `content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}']` (l.3).
- [x] `package.json`: `typecheck: "tsc -b"` (l.9), `build: "tsc -b && vite build"` (l.10);
      `dev`/`lint`/`preview` sin cambios.
- [x] Ningún componente de `src/` migrado: el árbol sigue siendo todo `.jsx`/`.js`;
      el único archivo nuevo en `src/` es `vite-env.d.ts`. No hay `.ts`/`.tsx` de producto.
- [x] `index.html` intacto (sigue apuntando a `/src/main.jsx`, l.18). `main.jsx` sin tocar.

## Salida de los 3 comandos (desde frontend/)

```
pnpm typecheck   -> tsc -b           EXIT 0  (sin errores)
pnpm lint        -> eslint .         EXIT 0  (sin warnings/errores)
pnpm build       -> tsc -b && vite build  EXIT 0
                    vite v8.0.16, 53 modules transformed, built in 324ms
                    dist/index.html 0.97 kB
                    dist/assets/index-*.css 27.14 kB (gzip 6.09 kB)
                    dist/assets/index-*.js  237.68 kB (gzip 73.25 kB)
```

Los tres terminan en verde (exit 0).

## Nota sobre la desviación reportada por el implementer

El implementer eliminó `baseUrl` de `tsconfig.app.json` porque TypeScript 6.0.3 lo
marca deprecado (TS5101). Aceptable: las instrucciones no exigían `baseUrl`, `paths`
se resuelve relativo al propio tsconfig y el alias `@/*` funciona (typecheck y build
verdes lo confirman). Sin impacto en los criterios de aceptación.

## Conclusión

APROBADO. Tooling TypeScript en su sitio, sin migración de componentes (correcto para
esta capa), y los tres comandos de verificación pasan en verde.
