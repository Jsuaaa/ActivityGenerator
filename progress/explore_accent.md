# Mapeo Completo: Eliminación de "Color de Acento" (Accent Color)

## 1. CONSTANTE `ACCENT_PALETTE`

**Archivo:** `/frontend/src/constants.js` (líneas 66-73)

```javascript
export const ACCENT_PALETTE = [
  { id: 'ink', value: '#1a1a1a', label: 'Tinta' },
  { id: 'slate', value: '#334155', label: 'Pizarra' },
  { id: 'indigo', value: '#4f46e5', label: 'Indigo' },
  { id: 'teal', value: '#0d9488', label: 'Teal' },
  { id: 'rose', value: '#e11d48', label: 'Rose' },
  { id: 'amber', value: '#d97706', label: 'Amber' },
]
```

- **Exportada desde:** `/frontend/src/constants.js`
- **Importada en:** `/frontend/src/components/settings/PdfCustomization.jsx`
- **Uso:** Define 6 opciones de color que el usuario puede seleccionar en el selector de colores.

---

## 2. SELECTOR UI "COLOR DE ACENTO"

**Archivo:** `/frontend/src/components/settings/PdfCustomization.jsx` (líneas 72-100)

### Componente Padre:
- **Función:** `PdfCustomization()` recibe `{ pdf, setPdf, onLogoTooLarge }`
- **Props:** `pdf.accent` (valor actual), `setPdf()` (setter)

### Selector (JSX):
```jsx
// Línea 73: Label
<Label>Color de acento</Label>

// Líneas 74-98: Grid de botones circulares
<div className="flex items-center gap-1.5 h-9">
  {ACCENT_PALETTE.map((c) => {
    const active = pdf.accent === c.value  // línea 76
    return (
      <button
        key={c.id}
        onClick={() => set({ accent: c.value })}  // línea 80 - HANDLER
        ...
```

### Handler:
- **Línea 80:** `onClick={() => set({ accent: c.value })}`
- **Función:** `set()` (línea 15) = `(patch) => setPdf({ ...pdf, ...patch })`
- **Efecto:** Actualiza `pdf.accent` en el estado React del hook `useActivityGenerator`

### Estilos del Botón:
- Clase activa: `scale-110 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900`
- Inline styles dinámicos: `background: c.value`, `borderColor: c.value`
- Box shadow personalizado en modo activo (línea 92)

---

## 3. ESTADO REACT Y FLUJO DE DATOS

### Estado Central:
**Archivo:** `/frontend/src/hooks/useActivityGenerator.js` (línea 31)
```javascript
const [pdf, setPdf] = useState(DEFAULT_PDF)
```

### Valor Inicial:
**Archivo:** `/frontend/src/constants.js` (línea 35)
```javascript
export const DEFAULT_PDF = {
  title: 'Animales de la sabana',
  subtitle: '...',
  font: 'serif',
  accent: '#1a1a1a',  // ACCENT COLOR por defecto
  logo: null,
  includeAnswerKey: false,
}
```

### Propagación:
1. `App.jsx` recibe `gen = useActivityGenerator()`
2. `App.jsx` → `ConfigPanel` (línea 96-106)
3. `ConfigPanel` → `PdfCustomization` (línea 40, prop `pdf` + `setPdf`)
4. `App.jsx` → `PreviewPanel` (línea 114, prop `pdf`)
5. `PreviewPanel` → `PreviewSheet` (línea 95, prop `pdf`)
6. `PreviewSheet` → `WordSearchGrid` / `CrosswordGrid` (línea 76, 83, prop `accent={pdf.accent}`)

### NO se persiste en localStorage:
- Búsqueda confirmó que solo `ag.dark` (tema) se guarda en localStorage
- El `accent` es volátil (se resetea a `DEFAULT_PDF.accent` al recargar)

---

## 4. SINCRONIZACIÓN CON CSS (Variable `--accent`)

**Archivo:** `/frontend/src/App.jsx` (líneas 32-35)
```javascript
// Sincroniza la variable --accent con el acento del PDF.
useEffect(() => {
  document.documentElement.style.setProperty('--accent', gen.pdf.accent)
}, [gen.pdf.accent])
```

**Efecto:**
- Cada vez que `gen.pdf.accent` cambia, se actualiza la variable CSS global `--accent`
- Esto afecta TODOS los estilos que usan `var(--accent)` en tiempo real

---

## 5. USOS DE LA VARIABLE CSS `--accent`

**Archivo:** `/frontend/src/index.css`

### Variables CSS Base (líneas 6-26):
```css
:root {
  /* --accent drives the PRINTED activity (user-selectable). Defaults to ink. */
  --accent: #1a1a1a;
  --accent-soft: #f4f3f1;
  --accent-fg: white;
  ...
}
html.dark {
  --accent-soft: hsl(239 40% 18%);  // línea 20: override en dark mode
  ...
}
```

### Clases CSS que Usan `--accent` (líneas 104-149):
```css
.bg-accent { background-color: var(--accent); }
.bg-accent\/10 { background-color: color-mix(in oklch, var(--accent) 10%, transparent); }
.bg-accent\/15 { background-color: color-mix(in oklch, var(--accent) 15%, transparent); }
.bg-accent-soft { background-color: var(--accent-soft); }
.text-accent { color: var(--accent); }
.text-accent-fg { color: var(--accent-fg); }
.border-accent { border-color: var(--accent); }
.ring-accent { --tw-ring-color: var(--accent); }
.hover\:bg-accent:hover { background-color: var(--accent); }
.btn-accent { background-color: var(--accent); color: var(--accent-fg); }
```

### Focus Ring (líneas 88-95):
```css
.ring-focus:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px white, 0 0 0 4px var(--accent);
}
.dark .ring-focus:focus-visible {
  box-shadow: 0 0 0 2px rgb(2 6 23), 0 0 0 4px var(--accent);
}
```

### Grid Cells - Highlight (líneas 142-149):
```css
/* Usado en WordSearch con respuestas mostradas */
.cell-hl {
  background: color-mix(in oklch, var(--accent) 22%, transparent);
}
.cell-hl-strong {
  background: color-mix(in oklch, var(--accent) 35%, transparent);
  color: var(--accent);
}
```

### Components que Usan Clases con `--accent`:
- `/frontend/src/components/ui/Badge.jsx` (línea 6): `'accent': 'bg-accent/10 text-accent'`
- `/frontend/src/components/ui/Toast.jsx` (línea 33): `'text-accent'` (para toasts sin variante específica)
- **IMPORTANTE:** Estos son usados en la CHROME UI, no en la actividad impresa.

---

## 6. APLICACIÓN DIRECTA EN PREVIEW (Inline Styles)

### WordSearchGrid (línea 11, parámetro `accent`)
**Archivo:** `/frontend/src/components/preview/WordSearchGrid.jsx` (líneas 11, 36-39)

```jsx
export function WordSearchGrid({ result, showAnswers, fontCss, accent }) {
  ...
  style={
    highlight
      ? {
          background: `color-mix(in oklch, ${accent} 22%, transparent)`,
          color: accent,
          fontWeight: 700,
        }
      : null
  }
```

**Uso:** Resalta celdas con palabras encontradas (modo respuestas ON)
- Color de fondo: mezcla del acento al 22%
- Color de texto: acento puro

### CrosswordGrid (línea 12, parámetro `accent`)
**Archivo:** `/frontend/src/components/preview/CrosswordGrid.jsx` (líneas 12, 43)

```jsx
export function CrosswordGrid({ result, showAnswers, fontCss, accent }) {
  ...
  style={isLetter && showAnswers ? { color: accent, fontWeight: 600 } : null}
```

**Uso:** Colorea respuestas del crucigrama (modo respuestas ON)
- Solo aplica color al texto (letras de respuesta)

---

## 7. FLUJO DE DATOS HACIA PREVIEW (IMPRESIÓN)

**Archivo:** `/frontend/src/components/preview/PreviewSheet.jsx` (línea 9)

```jsx
export function PreviewSheet({ result, pdf, showAnswers, isAnswerKey = false }) {
  ...
  // Línea 76, 83: Pasa accent a los grids
  <WordSearchGrid result={result} showAnswers={effectiveShow} fontCss={fontCss} accent={pdf.accent} />
  <CrosswordGrid result={result} showAnswers={effectiveShow} fontCss={fontCss} accent={pdf.accent} />
```

**Llamada desde App.jsx (línea 81-82, 95, 103, 142, 145):**
```jsx
const sheetPdf = { ...gen.pdf, showWordList: gen.settings.showWordList }
// Línea 142: <PreviewSheet result={gen.result} pdf={sheetPdf} showAnswers={false} />
// Línea 145: <PreviewSheet result={gen.result} pdf={sheetPdf} showAnswers isAnswerKey />
```

---

## 8. BACKEND / API

**Investigación:** Los datos del acento NO se envían al backend.

- **Payload a `/api/wordsearch`:** contiene solo `words`, `size`, `orientations`, `alphabet`, `seed` (opcional)
- **Payload a `/api/crossword`:** contiene solo `entries`, `size`, `alphabet`, `seed` (opcional)

**Archivos:**
- `/frontend/src/api/wordsearch.js`
- `/frontend/src/api/crossword.js`
- `/frontend/src/hooks/useActivityGenerator.js` (líneas 60-78): construcción de payloads

**Conclusión:** `accent` es puramente un parámetro de UI/impresión, no afecta la lógica de generación.

---

## 9. TESTS

**Resultado:** No hay tests del frontend en `/frontend/src/`
- Búsqueda de `*.test.js`, `*.spec.js` en `/src/` devolvió vacío
- Posibles tests en `/tests/` o `/__tests__/`: no encontrados en búsqueda inicial

**Riesgo:** Bajo (no hay tests a actualizar, pero tampoco hay cobertura)

---

## 10. RESUMEN: DISTINCIÓN IMPORTANTE

### `--accent` en CSS = SOLO PARA UI VISUAL (PUEDE ELIMINARSE)
- Variable CSS `--accent` afecta colores de BOTONES, BADGES, TOASTS, RINGS en la **CHROME UI**
- Usado en Badge variant `accent`, Toast sin variante, ring-focus
- **ELIMINABLE:** Las clases `.bg-accent`, `.text-accent`, etc. pueden removerse o reemplazarse por colores fijos

### `pdf.accent` = PARÁMETRO DE IMPRESIÓN (DEBE MANTENERSE O SER REEMPLAZADO)
- Valor seleccionado por usuario, controlable en `PdfCustomization`
- Se pasa a grids de preview para colorear respuestas en modo "showAnswers"
- **OPCIÓN 1:** Eliminar por completo (las respuestas se mostrarían sin color especial)
- **OPCION 2:** Reemplazar por color fijo (p. ej., siempre `#1a1a1a`, tinta)
- **OPCION 3:** Permitir solo 1 color sin selector

---

## ARCHIVOS A MODIFICAR PARA ELIMINAR ACCENT

### LISTA COMPLETA:

#### 1. **constants.js** (2 cambios)
- **Línea 35:** Eliminar `accent: '#1a1a1a',` de `DEFAULT_PDF` (o mantener con valor fijo)
- **Líneas 66-73:** Eliminar definición completa de `ACCENT_PALETTE`

#### 2. **App.jsx** (2 cambios)
- **Líneas 32-35:** Eliminar `useEffect()` que sincroniza `--accent`
- **Línea 34:** Eliminar en dependencia del effect si existe otra lógica

#### 3. **components/settings/PdfCustomization.jsx** (2 cambios)
- **Línea 11:** Eliminar `ACCENT_PALETTE` del import
- **Líneas 72-100:** Eliminar toda la sección `<div className="grid grid-cols-2 gap-3">` con el selector de colores
  - O mantener la estructura pero usar solo fuente (eliminar selector de color)

#### 4. **components/preview/WordSearchGrid.jsx** (2 cambios)
- **Línea 11:** Eliminar parámetro `accent` de la firma
- **Líneas 36-39:** Reemplazar color dinámico por color fijo (o eliminar resaltado)

#### 5. **components/preview/CrosswordGrid.jsx** (2 cambios)
- **Línea 12:** Eliminar parámetro `accent` de la firma
- **Línea 43:** Reemplazar `color: accent` por color fijo (o eliminar)

#### 6. **components/preview/PreviewSheet.jsx** (2 cambios)
- **Línea 76:** Cambiar `accent={pdf.accent}` a `accent="#1a1a1a"` (o eliminar si los grids no lo aceptan)
- **Línea 83:** Cambiar `accent={pdf.accent}` a `accent="#1a1a1a"` (o eliminar)

#### 7. **index.css** (OPCIONAL - solo si quieres eliminar las clases)
- **Línea 7:** Eliminar comentario sobre `--accent`
- **Línias 8-10:** Eliminar definiciones de `--accent`, `--accent-soft`, `--accent-fg` en `:root`
- **Línea 20:** Eliminar override de `--accent-soft` en `html.dark`
- **Líneas 104-119:** Eliminar o comentar todas las clases `.bg-accent*`, `.text-accent*`, `.border-accent`, `.ring-accent`, `.btn-accent`
- **Líneas 89, 94:** En `.ring-focus:focus-visible`, cambiar `var(--accent)` por color fijo (p. ej., `#1a1a1a` o `#4f46e5`)

#### 8. **components/ui/Badge.jsx** (1 cambio)
- **Línea 6:** Cambiar `'accent': 'bg-accent/10 text-accent'` a un color fijo (o eliminar variante)

#### 9. **components/ui/Toast.jsx** (1 cambio)
- **Línea 33:** Cambiar `'text-accent'` a `'text-slate-600 dark:text-slate-400'` (o similar)

---

## RIESGOS Y CONSIDERACIONES

### Riesgo ALTO:
- **Ring Focus:** La variable `--accent` se usa en `.ring-focus:focus-visible` que afecta TODOS los elementos focusables. Si se elimina sin reemplazo, perderá el anillo de foco con color acento. **SOLUCIÓN:** Reemplazar por color fijo (p. ej., `#4f46e5` para mantener indigo)

### Riesgo MEDIO:
- **Badge y Toast:** Las clases `accent` en Badge y Toast usan `var(--accent)`. Si solo se elimina la variable CSS sin actualizar las clases, los componentes verderán color. **SOLUCIÓN:** Actualizar clases a colores fijos o eliminabilitar la variante

### Riesgo BAJO:
- **GridCells:** Solo se usan en preview, y eliminar `accent` solo cambia cómo se ven las respuestas (sin colores especiales)
- **Parámetros de función:** Si se eliminan parámetros, simplemente no se pasarán props (JavaScript permite ignorar parámetros no usados)

### Riesgo NINGUNO:
- **Backend:** No se ve afectado (no recibe `accent`)
- **Lógica de generación:** `accent` no participa en la generación (wordsearch, crossword)
- **Tests:** No hay tests del frontend a romper

---

## RECOMENDACIÓN PARA ELIMINACIÓN LIMPIA

### OPCIÓN A: Eliminación Completa (Sin Color Especial en Respuestas)
1. Eliminar `ACCENT_PALETTE` de `constants.js`
2. Eliminar la sección de selector en `PdfCustomization.jsx`
3. Eliminar parámetro `accent` de `WordSearchGrid` y `CrosswordGrid`
4. En los grids, usar color fijo negro (`#1a1a1a`) o eliminar color personalizado
5. Eliminar todas las clases `--accent-*` de `index.css` (excepto `ring-focus`)
6. En `ring-focus`, reemplazar `var(--accent)` con color fijo (p. ej., `#4f46e5`)
7. Eliminar `useEffect` del `--accent` en `App.jsx`

### OPCIÓN B: Simplificación (Mantener Parámetro, Usar Color Fijo)
1. Eliminar `ACCENT_PALETTE` de `constants.js`
2. Cambiar `DEFAULT_PDF.accent` a `'#1a1a1a'` (fijo)
3. Eliminar selector en `PdfCustomization.jsx` pero mantener el parámetro `accent`
4. En los grids, usar `accent={pdf.accent}` (ahora siempre `#1a1a1a`)
5. Eliminar CSS `--accent` y clases asociadas
6. Mantener `useEffect` en `App.jsx` para compatibilidad, pero será un noop

---

## ARCHIVOS AFECTADOS (RESUMEN PARA CHECKLIST)

- [ ] `/frontend/src/constants.js`
- [ ] `/frontend/src/App.jsx`
- [ ] `/frontend/src/index.css`
- [ ] `/frontend/src/components/settings/PdfCustomization.jsx`
- [ ] `/frontend/src/components/ui/Badge.jsx`
- [ ] `/frontend/src/components/ui/Toast.jsx`
- [ ] `/frontend/src/components/preview/WordSearchGrid.jsx`
- [ ] `/frontend/src/components/preview/CrosswordGrid.jsx`
- [ ] `/frontend/src/components/preview/PreviewSheet.jsx`

---

## NOTAS FINALES

- **La variable `--accent` es global:** Cambios en `--accent` afectan TODA la UI en tiempo real debido al `useEffect` en `App.jsx`
- **No hay persistencia:** El acento NO se guarda (cada reload resetea a default)
- **El color afecta impresión y UI:** Mismo color se usa en selector PDF y en los grids de preview
- **CSS tiene dos capas:** Variables base (`--accent`) + clases utilitarias (`.bg-accent`, etc.)
