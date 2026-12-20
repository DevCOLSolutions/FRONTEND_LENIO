---
name: lenio-design-system
description: >-
  Estándar y lineamientos oficiales de diseño UI/UX para Lenio. Usar siempre que se creen, editen o refactoricen componentes visuales, páginas, diálogos, formularios, tablas o vistas en la aplicación. Garantiza una estética limpia, cálida y con identidad de marca (paleta del logo: tinta, petróleo, amarillo y naranja), bordes rounded-lg, uso estricto de componentes shadcn/ui y tipografía estandarizada (Inter para toda la interfaz).
---

# Lenio Design System & UI Guidelines

Esta guía establece el estándar de diseño visual y desarrollo de interfaz para la plataforma **Lenio**. Toda nueva interfaz, vista, modal o componente debe regirse bajo los principios de **sobriedad, minimalismo, eficiencia y consistencia estricta con shadcn/ui**.

---

## 1. Filosofía de Diseño

- **Sobriedad y Eficiencia**: La interfaz de Lenio es una herramienta de trabajo profesional para docentes y administradores. La prioridad es la claridad visual, velocidad de lectura y agilidad en la interacción, evitando adornos innecesarios, animaciones lentas o distracciones visuales.
- **Sin Componentes "de Afán"**: Jamás improvisar elementos HTML nativos estilizados a mano (`<button className="...">`, `<div className="fixed inset-0 bg-black/50">`, etc.) si existe un componente equivalente en el catálogo de shadcn/ui.
- **Identidad de marca con medida**: La paleta sale del logo (petróleo como `primary`, tinta, amarillo y naranja como acentos) y se usa únicamente a través de los tokens semánticos oficiales (`bg-primary`, `bg-brand-yellow`, `bg-brand-orange`). Prohibidos los colores directos de Tailwind y los hex en JSX.
- **Shell de la app**: navbar fijo a todo el ancho y, debajo, riel + panel contextual + contenido, con tres planos (`bg-shell` < `bg-panel` < `bg-background`). Usar `AppShell`, `AppNavbar`, `AppRail` y `ContextPanel` de `@workspace/ui`; no reimplementarlos.

---

## 2. Bordes y Esquinas: Estándar `rounded-lg`

El estándar oficial de esquinas en Lenio es **`rounded-lg`** (basado en el token de radio configurado `--radius: 0.625rem`).

- **Contenedores, Cards, Modales y Tableros**: Usar siempre `rounded-lg` con bordes sutiles `border border-border`.
- **Inputs, Botones, Badges y Selects**: Usan el radio natural del diseño (`rounded-md` o `rounded-lg` provisto por el componente de shadcn).
- **Lo que NO se debe hacer**:
  - NO usar esquinas totalmente cuadradas (`rounded-none`).
  - Regla única: todo usa `rounded-lg`. Los demás tamaños de radio resuelven al mismo valor.
  - NO usar radios píldora exagerados (`rounded-full` o `rounded-3xl`) salvo en avatares, toggles o elementos de scrollbar.
  - NO sobrecargar con sombras oscuras o pesadas; preferir bordes nítidos (`border border-border`) y sombras muy sutiles (`shadow-sm`).

```tsx
// ✅ Correcto: Contenedor sobrio con borde sutil y rounded-lg
<div className="rounded-lg border border-border bg-card p-6 shadow-sm">
  <h3 className="text-base font-medium text-foreground">Título de la sección</h3>
</div>

// ❌ Incorrecto: Radios exagerados o sombras pesadas
<div className="rounded-3xl shadow-2xl bg-white p-8 border-2 border-slate-300">
  ...
</div>
```

---

## 3. Uso Obligatorio de Componentes shadcn/ui

Todos los componentes de interfaz deben importarse desde el paquete UI de la plataforma:
`@workspace/ui/components/<nombre-componente>`

### Componentes Oficiales Disponibles
| Elemento | Componente Canónico | Importación |
| :--- | :--- | :--- |
| **Botones** | `Button` | `@workspace/ui/components/button` |
| **Entradas de texto** | `Input` | `@workspace/ui/components/input` |
| **Formularios / Campos** | `Field`, `FieldLabel` | `@workspace/ui/components/field` |
| **Grupos de entrada** | `InputGroup`, `InputGroupInput` | `@workspace/ui/components/input-group` |
| **Áreas de texto** | `Textarea` | `@workspace/ui/components/textarea` |
| **Desplegables** | `Select`, `SelectContent`, `SelectItem`, `SelectTrigger`, `SelectValue` | `@workspace/ui/components/select` |
| **Modales / Diálogos** | `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter` | `@workspace/ui/components/dialog` |
| **Paneles laterales** | `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle` | `@workspace/ui/components/sheet` |
| **Tarjetas** | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` | `@workspace/ui/components/card` |
| **Pestañas** | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | `@workspace/ui/components/tabs` |
| **Tablas** | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`, `TableHead` | `@workspace/ui/components/table` |
| **Etiquetas / Badges** | `Badge` | `@workspace/ui/components/badge` |
| **Separadores** | `Separator` | `@workspace/ui/components/separator` |
| **Tooltips** | `Tooltip`, `TooltipTrigger`, `TooltipContent` | `@workspace/ui/components/tooltip` |
| **Menús contextuales** | `DropdownMenu`, `DropdownMenuContent`, `DropdownMenuItem` | `@workspace/ui/components/dropdown-menu` |
| **Interruptores** | `Switch` | `@workspace/ui/components/switch` |
| **Spinners de carga** | `Spinner` o `Loader2` de Lucide | `@workspace/ui/components/spinner` o `lucide-react` |

> [!IMPORTANT]
> **Regla de oro**: Antes de maquetar cualquier elemento interactivo, verifica si ya existe en `@workspace/ui/components/`. Está estrictamente prohibido crear botones o modales "ad-hoc" con divs y estilos inline.

---

## 4. Tipografía y Textos Estrictos (Estándar shadcn/ui)

No inventar tamaños de fuente arbitrarios ni clases personalizadas de tipografía (no usar `text-[13px]`, `text-[15px]`, o pesos raros). Apegarse estrictamente a la escala estándar de shadcn:

| Jerarquía | Clases Recomendadas | Uso |
| :--- | :--- | :--- |
| **Título de página / Vista** | `text-2xl font-bold tracking-tight text-foreground` (usa Inter por `h1`) | Encabezados principales de pantalla |
| **Título de diálogo / Card** | `text-lg font-semibold text-foreground` o `text-base font-semibold` | Cabeceras de modales, tarjetas principales |
| **Subtítulos de sección** | `text-sm font-medium text-foreground` | Secciones internas, títulos de grupos de campos |
| **Cuerpo de texto / Inputs** | `text-sm font-normal text-foreground` | Todo texto de lectura, contenido de inputs y selects |
| **Texto secundario / Muted** | `text-xs text-muted-foreground` | Descripciones debajo de campos, metadatos, fechas |
| **Badges / Métricas compactas** | `text-xs font-medium` | Indicadores de estado o etiquetas breves |

---

## 5. Tamaños Normales para Botones y Controles

Se deben utilizar las dimensiones estándar de shadcn/ui. No crear botones hipertrofiados ni controles enanos.

### Botones (`Button`)
- **Tamaño por defecto (`size="default"` o sin prop)**: `h-9 px-4 py-2 text-sm`. Es el estándar para el 90% de acciones en pantallas, modales y barras de herramientas.
- **Tamaño compacto (`size="sm"` )**: `h-8 px-3 text-xs`. Ideal para filas de tablas, chips de acción o barras de filtros compactas.
- **Tamaño icono (`size="icon"` o `size="icon-sm"`)**: `size-9` o `size-8`. Uso exclusivo para botones que solo contienen un icono (ej. cerrar modal, opciones `...`).
- **Variantes permitidas**:
  - `variant="default"`: Acción principal de la vista o modal (máximo 1 botón primario destacado por contexto).
  - `variant="outline"`: Acciones secundarias estándar (cancelar, volver, exportar).
  - `variant="secondary"`: Acciones complementarias neutras.
  - `variant="ghost"`: Acciones terciarias en listas, filas o barras de navegación.
  - `variant="destructive"`: Exclusivo para eliminación o acciones irreversibles.

```tsx
// ✅ Correcto: Uso estándar de botones shadcn
<div className="flex items-center justify-end gap-2">
  <Button variant="outline" size="sm" onClick={onCancel}>
    Cancelar
  </Button>
  <Button size="sm" onClick={onSave}>
    Guardar cambios
  </Button>
</div>
```

---

## 6. Paleta de Colores: la del logo

Lenio utiliza la paleta del logo expresada en OKLCH / variables semánticas.

- **Prohibido**:
  - Usar colores chillones o muy saturados (ej. `bg-pink-500`, `text-purple-600`, `bg-blue-600`, `bg-emerald-500` directos de Tailwind).
  - Gradientes llamativos o efectos fosforescentes.
- **Tokens Semánticos Permitidos**:
  - **Superficies**: `bg-background` (fondo principal), `bg-card` (tarjetas), `bg-popover` (menús/popovers).
  - **Bordes**: `border-border` (divisores y bordes estándar).
  - **Textos**: `text-foreground` (texto principal), `text-muted-foreground` (texto secundario/atenuado).
  - **Fondo interactivo / Hover**: `hover:bg-muted` o `hover:bg-accent`.
  - **Acción Primaria**: `bg-primary text-primary-foreground` (petróleo en light mode, turquesa claro en dark mode).
  - **Acentos de marca**: `bg-brand-yellow` (elemento activo, siempre con texto `text-brand-ink` o `text-foreground`), `bg-brand-orange` y `bg-warning-subtle` (avisos y contadores). Nunca como color de texto sobre fondo blanco.
  - **Acción Secundaria**: `bg-secondary text-secondary-foreground`.
  - **Estados de Alerta / Destructivo**: Usar `text-destructive` o `bg-destructive/10 text-destructive` de forma mesurada y justificada, nunca como color ornamental.

### Colores de estado (siempre los mismos en todas las pantallas)

Cada estado tiene **un color propio de `lenioPalette`** (`lib/palette.ts`), distinto de los demás. Se pinta con un fondo suave de ese color (el hex al ~15 % de opacidad) y el texto en `text-foreground`, **sin puntos ni bordes de color fuerte**. Un estado nunca cambia de color de una pantalla a otra: si se agrega una pantalla o una función con estos estados, se reutiliza el componente que ya existe, no se vuelven a elegir colores.

| Estado del año escolar | Color (paleta) |
| --- | --- |
| Actual (activo) | Salvia `sage` |
| En planeación | Ámbar `amber` |
| Cerrado | Pizarra `slate` |
| Archivado | Lavanda `lavender` |

- Fuente única: `components/application/academic/school-years/school-year-status.tsx` (`yearStatus` y `YearStatusBadge`). Para cambiar un color, se cambia ahí y se actualiza esta tabla.
- Los estados de otras entidades (clases, periodos, documentos…) siguen la misma regla: un color de la paleta por estado, definido una sola vez en un componente y anotado en esta guía antes de usarse en otra pantalla.

---

## 7. Iconografía y Espaciado

- **Librería de Iconos**: Utilizar únicamente `lucide-react`.
- **Tamaño de Iconos**:
  - Dentro de botones y campos: `size-4` (`h-4 w-4`).
  - En cabeceras o cards destacadas: `size-5` (`h-5 w-5`).
  - Evitar iconos desproporcionados mayores a `size-6` salvo en estados vacíos (empty states).
- **Espaciado y Layout**:
  - Espaciado entre elementos en línea: `gap-2` (8px) o `gap-3` (12px).
  - Espaciado entre secciones de formulario: `space-y-4` o `gap-4`.
  - Padding interno de diálogos y cards: `p-4` a `p-6`.

---

## 8. Integración con Reglas Críticas del Proyecto (Cero Hardcoding)

Al diseñar o maquetar componentes:
1. **Datos Reales**: Formularios, opciones de selects y datos de tabla deben recibir sus valores desde props, APIs (`useQuery`, `hooks`) o constantes oficiales de configuración tipadas (ej. tipos de documento oficiales).
2. **Cero Valores Ficticios en el Código**: No quemar notas, nombres de asignaturas, IDs fijos o rangos numéricos inventados.
3. **Formateo**: Utilizar los helpers de formateo y no forzar decimales o monedas con strings arbitrarios.
