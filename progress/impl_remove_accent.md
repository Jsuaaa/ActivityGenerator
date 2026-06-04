# Implementación: eliminar "Color de acento" de la UI

Enfoque: Opción B simplificada. Se elimina el CONTROL de usuario pero se conserva
un acento FIJO (`#1a1a1a`) para no romper ring de foco, badges, toasts ni el
resaltado de respuestas en la vista previa.

## Archivos tocados

1. `frontend/src/constants.js`
2. `frontend/src/components/settings/PdfCustomization.jsx`
3. `frontend/src/App.jsx`

(No se tocó: WordSearchGrid.jsx, CrosswordGrid.jsx, PreviewSheet.jsx, Badge.jsx,
Toast.jsx, index.css, ni backend.)

## Diff conceptual por archivo

### `frontend/src/constants.js`
- Eliminada por completo la definición y export de `ACCENT_PALETTE` (las 6 opciones
  de color).
- `DEFAULT_PDF.accent: '#1a1a1a'` se MANTIENE intacto (sigue siendo el color fijo
  que consumen los grids de preview vía `pdf.accent`).

### `frontend/src/components/settings/PdfCustomization.jsx`
- Eliminado `ACCENT_PALETTE` del import desde `../../constants` (queda solo
  `PDF_FONTS`).
- Eliminada toda la sección JSX del selector "Color de acento": el `<Label>Color de
  acento</Label>` y el contenedor con los botones circulares que mapeaban
  `ACCENT_PALETTE`.
- El bloque era un `grid grid-cols-2` que contenía "Fuente" + "Color de acento". Al
  quitar la columna del acento, se desenvolvió el grid y el selector de "Fuente"
  quedó como bloque `space-y-1.5` a ancho completo (bien formado).
- El handler `onClick={() => set({ accent: c.value })}` desapareció con el JSX. La
  función `set()` se sigue usando (título, subtítulo, fuente, logo, answer key), así
  que se conserva.
- Eliminado el import de `cn` (`../../lib/cn`): quedó huérfano tras retirar el
  selector (era su único uso en el archivo; verificado con grep `cn(`).
- Resto del componente intacto.

### `frontend/src/App.jsx`
- Eliminado el `useEffect` que hacía
  `document.documentElement.style.setProperty('--accent', gen.pdf.accent)`.
  Era código muerto: el acento ahora es fijo y `index.css` ya define
  `--accent: #1a1a1a` en `:root` (verificado: línea 8 de index.css).
- `useEffect` sigue importado y usado (modo oscuro, atajo Cmd/Ctrl+Enter), no se
  toca el import.

## Verificación de que index.css define el fallback
`grep -n "accent" frontend/src/index.css` → línea 8: `--accent: #1a1a1a;` dentro de
`:root`. Confirmado, por eso fue seguro eliminar el effect.

## Salida de lint
```
> frontend@0.0.0 lint
> eslint .
```
(sin warnings ni errores)

## Salida de build (resumida)
```
> vite build
✓ 53 modules transformed.
dist/index.html                   0.97 kB
dist/assets/index-GQfDu_Cq.css   27.14 kB
dist/assets/index-oMpCoatn.js   237.68 kB
✓ built in 336ms
```

## Greps de confirmación
```
grep -rn "ACCENT_PALETTE" frontend/src/   -> (none)
grep -rn "Color de acento" frontend/src/  -> (none)
```

## Notas
- No es una feature de `feature_list.json`; no se añadieron features ni se cambiaron
  estados.
- No se introdujeron dependencias nuevas ni base de datos.
- No quedaron imports sin usar, código muerto ni console.log.
</content>
</invoke>
