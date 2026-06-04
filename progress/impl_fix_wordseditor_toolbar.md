# Fix gráfico: toolbar de WordsEditor se desborda en anchos estrechos

Tipo: bug gráfico de UI (no es feature de `feature_list.json`).

## Diagnóstico

En `frontend/src/components/words/WordsEditor.jsx` (línea 115) el contenedor de
los botones de acción ("Añadir palabra", "Importar lista", "Limpiar vacías")
usaba `className="flex items-center gap-2 pt-1"` sin `flex-wrap`. Al no envolver,
en anchos estrechos el último botón ("Limpiar vacías", empujado con `ml-auto`) se
desborda y su texto se corta ("Limpiar vací…").

Respecto al paso 2 (asegurar `whitespace-nowrap` en los `<Button>`): se revisó
`frontend/src/components/ui/Button.jsx` y la clase base del componente ya incluye
`whitespace-nowrap` (línea 9). Por tanto NO se duplicó y el paso 2 se omite, tal
como indican las instrucciones.

## Archivos tocados

- `frontend/src/components/words/WordsEditor.jsx` (1 línea modificada)

## Diff aplicado

```diff
--- a/frontend/src/components/words/WordsEditor.jsx
+++ b/frontend/src/components/words/WordsEditor.jsx
@@ -112,7 +112,7 @@
         </ul>

-        <div className="flex items-center gap-2 pt-1">
+        <div className="flex flex-wrap items-center gap-2 pt-1">
           <Button variant="outline" size="sm" onClick={add} disabled={words.length >= 30}>
```

Cambio quirúrgico: solo se añadió `flex-wrap`. No se alteró lógica ni el
`ml-auto` del botón "Limpiar vacías" (sigue a la derecha cuando hay espacio; al
faltar espacio, envuelve a la siguiente línea en lugar de truncarse).

## Verificación

- `./init.sh` desde la raíz -> EXIT=0. Todos los bloques en verde, incluido
  "[OK] Lint del frontend en verde" y los 46 tests de backend.
- `pnpm build` en `frontend/` -> EXIT=0, build de producción correcto
  (`✓ built in 321ms`).
