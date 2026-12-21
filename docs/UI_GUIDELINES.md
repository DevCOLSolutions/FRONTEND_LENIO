# Guía de UI e Infraestructura Frontend — Lenio (CETI OS)

Esta guía resume las reglas oficiales de interfaz y arquitectura del monorepo `frontend`. Todo módulo nuevo o refactorizado debe adherirse estrictamente a estos lineamientos.

## 1. Tokens y Colores (`packages/ui/src/styles/globals.css`)
- **Única fuente de verdad:** usar únicamente tokens semánticos OKLCH (`bg-background`, `bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-secondary`, `bg-muted`, `bg-success-subtle text-success`, `bg-warning-subtle text-warning`, `bg-info-subtle text-info`, `bg-destructive-subtle text-destructive`).
- **Prohibido:** colores directos de Tailwind (`bg-blue-500`, `text-zinc-900`, `bg-white`, `bg-black`) y colores hexadecimales hardcodeados en JSX.
- **Marca (logo de Lenio):** `primary` es el petróleo del logo; `brand-ink`, `brand-yellow` y `brand-orange` están disponibles como `bg-brand-*`. El amarillo y el naranja se usan como fondo con texto `text-foreground`, nunca como color de texto sobre blanco.
- **Planos del shell:** `bg-shell` (marco: navbar y riel) < `bg-panel` (panel contextual) < `bg-background` (contenido). No usar estos tokens fuera del shell.
- **Radios:** un solo radio para toda la app: `rounded-lg`. Los tokens `sm`, `md`, `xl`, `2xl`, `3xl` y `4xl` resuelven al mismo valor; solo `rounded-full` queda aparte (avatares, interruptores).
- **Tipografía:** Inter para toda la interfaz (`font-sans` y `font-heading`). Etiquetas de navegación (etiquetas del riel y título del panel contextual): clase `nav-label` (peso 300, gris) más el tamaño de cada uso: `text-2xs` (12 px) en el riel y `text-sm` en el título del panel; el estado activo del riel añade `font-normal text-foreground`. Escala estándar (`text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`). Prohibido usar tamaños arbitrarios (`text-[10px]`, `text-[11px]`).

## 2. Componentes Oficiales (`@workspace/ui/components/*`)
Ninguna vista en `apps/web` debe reimplementar un patrón que ya existe en `@workspace/ui`:
- `PageHeader`: encabezados de pantalla con título, descripción, badge, botón de regreso y acciones.
- `StatCard` / `StatGrid`: tarjetas métricas con estado `isLoading` integrado (muestra `<Skeleton />`, nunca `0` falso).
- `DataTableShell`: tabla con buscador, barra de filtros, skeleton de filas y estado vacío.
- `EmptyState` y `ErrorState`: estados vacíos y de error con tono cálido en español.
- `ConfirmDialog`: diálogos de confirmación (destructivos y estándar).
- `SegmentedControl`: filtros segmentados accesibles (`role="tablist"`).
- `PageSkeleton`: presets (`list`, `grid`, `detail`, `settings`, `table`) para archivos `loading.tsx`.
- `AppShell`, `AppNavbar`, `NavbarSearch`, `AppRail`, `ContextPanel`, `ContextPanelGroup`, `ContextPanelItem`: estructura de la app (navbar fijo a todo el ancho; debajo, riel + panel contextual + contenido). Reciben `linkComponent` (en Next.js, `Link`) y no dependen del router.
- `Badge`: variantes `default`, `secondary`, `outline`, `success`, `warning`, `info`, `destructive`.

## 3. Plantillas de Página (`apps/web/components/application/layouts/`)
- `ListPageTemplate`: listados y tableros (Equipos, Clases, Cursos, Estudiantes, Formatos).
- `DetailPageTemplate`: vistas de detalle con botón de regreso y pestañas.
- `SettingsPageTemplate` + `SettingsSectionCard`: configuración institucional y del workspace.
- `FormWizardTemplate`: formularios multipaso con navegación lateral.

## 4. Rendimiento y Datos
- **Modales:** globales en `useModalStore` (cargados con `next/dynamic` en `ModalProvider`); privados de una pantalla con `ConfirmDialog` o `<Dialog>` estándar (lazy si pesan >30 KB).
- **Confirmaciones (eliminar, archivar, vaciar):** siempre `ConfirmDialog` de `@workspace/ui`, con el diseño del diálogo de eliminar año escolar: etiqueta arriba que dice de qué se trata (`tag`), título y texto cercanos, acción destructiva a la izquierda en rojo suave y Cancelar como botón principal. Lo que se pierde o no se puede deshacer se dice en el texto, sin Alert ni íconos dentro del diálogo. Para lo que no se puede deshacer (borrar para siempre, vaciar), se usa `confirmText`: hay que escribir el nombre (con botón para copiarlo) antes de poder confirmar. No se crean diálogos de confirmación a mano ni se usan comillas «» en el nombre.
- **Avisos:** `notify` (`store/alert-store.ts`) con Alert de shadcn, abajo al centro, con el ícono de lo que se hizo y textos cercanos. No se usa `sileo` en código nuevo. Los textos de cada pantalla viven en `lib/*-notices.tsx`.
- **Librerías pesadas (`xlsx`, `jspdf`, `emoji-picker-react`, `@dnd-kit`):** siempre con `import()` dinámico o `next/dynamic(..., { ssr: false })`.
- **Zustand:** siempre con selector explícito (`useStore((s) => s.field)`), nunca `useStore()`.
- **TanStack Query:** `gcTime` global de 30 min; leer `nanoId` desde `useParams()` como fallback para evitar waterfalls con `WorkspaceLayout`.
- **Galería en desarrollo:** `/w/[nanoId]/dev/ui-gallery` (disponible solo en `NODE_ENV=development`).

