# Estandarización de Diseño: Shadcn UI Premium

## 1. Prohibición de Fuentes y Pesos Arbitrarios
- No importar fuentes externas ni utilizar clases de peso exagerado como `font-black` o `font-extrabold`.
- Utilizar exclusivamente la tipografía base de Shadcn UI:
  - Títulos: `text-base` o `text-lg`, `font-semibold`.
  - Secciones y Labels: `text-xs`, `font-medium`.
  - Inputs y Textareas: `text-xs`, `font-normal`.
  - Textos de ayuda / subtítulos: `text-[11px]` o `text-xs`, `font-normal`, `text-muted-foreground`.

## 2. Prohibición de Colores Hardcodeados (Tokens Semánticos)
- Prohibido el uso de clases de escala fija de Tailwind (`slate-50`, `slate-700`, `slate-900`, `zinc-800`, `gray-100`, etc.) para fondos, bordes o textos estructurales.
- Usar siempre tokens semánticos:
  - Fondos de agrupadores: `bg-muted/20` o `bg-muted/30`.
  - Fondos de tarjetas / filas: `bg-background`.
  - Bordes: `border-border`.
  - Textos: `text-foreground`, `text-muted-foreground`.
  - Estados: `emerald-500/10`, `destructive/10`, `amber-500/10`.

## 3. Tamaños y Bordes Estandarizados
- Contenedores y diálogos: `rounded-lg`.
- Inputs, controles, icon buttons, badges: `rounded-md`.
- Alturas compactas para formularios en diálogos: `h-7` o `h-8` para inputs y botones auxiliares.

## 4. Patrón Collapsible para Contenido Secundario
- En diálogos de creación (ejes, instrumentos, actividades), los elementos hermanos ya existentes deben agruparse dentro de un componente `Collapsible` cerrado por defecto con resumen de porcentaje asignado, evitando saturar verticalmente el modal.
