<!-- BEGIN:workflow-rules -->
# Flujo de trabajo (obligatorio)

- **Antes de iniciar cualquier tarea de desarrollo** (feature, arreglo, refactor o documento), el agente **DEBE consultar y seguir la skill [`lenio-flujo-de-trabajo`](.agents/skills/lenio-flujo-de-trabajo/SKILL.md)**.
- Una rama por feature desde `dev`; `main` es producción. **Se termina la feature abierta antes de empezar otra**: si el usuario propone algo distinto a mitad de camino, el agente lo anota en `docs/pendientes-siguiente-version.md` y propone terminar primero.
- Al terminar una feature se actualiza `docs/catalogo-de-funcionalidades.md`.
<!-- END:workflow-rules -->

<!-- BEGIN:no-hardcoding-rules -->
# Reglas Críticas del Proyecto: Cero Hardcoding

## 1. Prohibición Absoluta de Hardcoding
- **Ninguna información se debe quemar (hardcodear) en el código.**
- Está estrictamente prohibido inventar o quemar en el código rangos numéricos, notas, umbrales, fechas, listas ficticias, identificadores o fórmulas arbitrarias.
- **Si no encuentras de dónde proviene una información o no está disponible en la API/modelo, DEBES PREGUNTAR AL USUARIO DE DÓNDE SACARLA antes de escribir cualquier valor asumido.**

## 2. Consumo Estricto de Fuentes de Verdad
- Toda la configuración académica (escalas, desempeños, periodos, ponderaciones, etc.) debe provenir directamente de la API (`useClassGradingSetup`, endpoints del backend) o de las definiciones oficiales del sistema.
- En formularios o diálogos de edición, el estado inicial debe ser siempre el retornado por la consulta (`setup`) de la clase.

## 3. Presentación y Formateo
- La configuración de decimales (`decimalPlaces`) solo debe formatear para la UI (`.toFixed(decimalPlaces)`) los datos reales obtenidos de la clase o ingresados conscientemente por el usuario.
- Nunca se deben inventar rangos intermedios ni forzar valores numéricos quemados en condicionales.
<!-- END:no-hardcoding-rules -->

<!-- BEGIN:ui-design-rules -->
# Reglas de Diseño UI/UX: Lenio Design System

- **Invocación Obligatoria de la Skill**: Siempre que se cree, modifique o refactorice cualquier componente de interfaz visual, vista, página, modal, diálogo, tabla o formulario, el agente **DEBE consultar y aplicar estrictamente la skill [`lenio-design-system`](file:///c:/Users/cetit/Desktop/Lenio/frontend/apps/.agents/skills/lenio-design-system/SKILL.md)**.
- **Principios Clave Innegociables**:
  - Estética minimalista, sobria y eficiente. Cero colores chillones o saturados; utilizar únicamente tokens semánticos oficiales.
  - Esquinas de contenedores y cards estrictamente con `rounded-lg` y bordes sutiles `border border-border`.
  - Uso obligatorio y canónico de componentes shadcn/ui desde `@workspace/ui/components/...`. Prohibido inventar componentes "de afán" o con HTML nativo estilizado a mano.
  - Tipografía y tamaños normales estándar de shadcn (`text-sm`, `text-xs text-muted-foreground`, botones `size="default"` o `size="sm"`).
<!-- END:ui-design-rules -->
