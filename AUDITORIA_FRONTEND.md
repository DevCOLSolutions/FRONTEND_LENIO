# Auditoría Integral y Propuesta de Infraestructura — Frontend Lenio (CETI OS)

> **Alcance:** Auditoría de solo lectura del monorepo `frontend` (`apps/web`, `packages/ui`, `packages/eslint-config`, `packages/typescript-config`) + propuesta de infraestructura (Fase 2) lista para aprobación. **No se modificó ningún archivo de código fuente.**
>
> **Fecha:** 2026-12-12 · **Stack verificado:** Next.js `16.2.6` (Turbopack), React `19.2.4`, Tailwind CSS `v4`, shadcn/ui (`radix-ui`), TanStack Query `5.101.2`, Zustand `5.0.14`, MSW `2.14.6`, next-intl `4.13.5`, Turborepo `2.10.0`.

---

## Resumen Ejecutivo: Los 10 Problemas de Mayor Impacto

| # | Severidad | Área | Problema | Evidencia principal |
|---:|---|---|---|---|
| **1** | Crítica | Rendimiento | **JS compartido inflado a 867.7 KB raw (254.9 KB gzip) en TODAS las rutas del workspace**, incluyendo páginas vacías (`/w/[nanoId]`, `/agenda`). `ModalProvider` monta 12 modales de forma síncrona en el layout raíz autenticado y `ReactQueryDevtools` se incluye en el árbol global. | `apps/web/app/(application)/layout.tsx:7`, `apps/web/components/providers/modal-provider.tsx:3-32`, `apps/web/components/providers/query-provider.tsx:21` |
| **2** | Crítica | Rendimiento | **Waterfall serial en `/w/[nanoId]/teams` (y en toda navegación)**: `AuthProvider` dispara un `GET /workspaces` sin caché **en cada cambio de `pathname`**; `WorkspaceLayout` bloquea toda la shell con `<WorkspaceSkeleton />`; `Navbar` dispara `useAcademicYearNavigation()` + `useAcademicYears()` en todas las rutas; y `useTeams()` espera a Zustand (`activeWorkspace`) en lugar de leer `nanoId` de la URL. | `apps/web/components/providers/auth-provider.tsx:66-99`, `apps/web/app/(application)/w/[nanoId]/layout.tsx:16-37`, `apps/web/components/application/navbar/navbar.tsx:58-65`, `apps/web/hooks/teams/use-teams.ts:84-98` |
| **3** | Crítica | Rendimiento | **Cero lazy loading (`0` usos de `next/dynamic`)**: librerías pesadas (`jspdf` 551 KB, `xlsx` 421 KB duplicado en 2 chunks, `@dnd-kit` 164 KB, `emoji-picker-react`, `canvas-confetti`) se cargan de forma estática al abrir la ruta, llevando `/classes/[claseId]/students` a **1.87 MB raw (574 KB gz)** y `/academic/students` a **1.49 MB raw (443 KB gz)**. | `apps/web/lib/export-students-table.ts:1-3`, `apps/web/components/application/settings/institutional/student-import-excel-dialog.tsx`, `apps/web/components/application/builderTemplates/builder/builder-canvas.tsx` |
| **4** | Crítica | Uniformidad UI | **Caos de colores, tipografía y radios hardcodeados**: **3,666** clases de color Tailwind directas (`bg-blue-50`, `text-zinc-900`, `border-emerald-500`, etc.) en **157 archivos**, **210** `bg-white`/`bg-black` (rompen modo oscuro), **205** colores hex en TSX, **938** tamaños arbitrarios (`text-[10px]`, `text-[11px]`) y **512** radios fuera del estándar `rounded-lg` (`rounded-xl/2xl/3xl`). | `apps/web/components/application/teams/teams-dashboard.tsx:126-155`, `apps/web/components/application/classes/details/evaluations/annual-gradebook-spreadsheet.tsx` (157 ocurrencias), `apps/web/components/application/modals/new-class/steps/step-evaluation.tsx` (156 ocurrencias) |
| **5** | Alta | Calidad / Monorepo | **`pnpm run typecheck` (Turborepo) FALLA en `@workspace/ui`** con 3 errores TS, bloqueando el pipeline del monorepo: `packages/ui/tsconfig.json` incluye un archivo de `apps/web` y `sidebar.tsx` importa `@/hooks/use-mobile` (alias inexistente en `packages/ui`). | `packages/ui/tsconfig.json:10-13`, `packages/ui/src/components/sidebar.tsx:7` |
| **6** | Alta | Uniformidad UI / CSS | **CSS roto en scrollbars y tokens incompletos**: `apps/web/app/global.css` envuelve variables OKLCH con `hsl(var(--border))` (CSS inválido en todos los navegadores); `packages/ui/src/styles/globals.css` tiene `--font-sans: var(--font-sans)` autorreferenciado y omite `--font-mono` y tokens semánticos de estado (`success`, `warning`, `info`). | `apps/web/app/global.css:28,41,47`, `packages/ui/src/styles/globals.css:50,53-86` |
| **7** | Alta | UX / Resiliencia | **Cero `error.tsx` en las 58 rutas y solo 8 `loading.tsx`**: rutas clave como `/teams` y todo `/academic/*` carecen de `loading.tsx` propio. En `/teams`, durante la carga se pintan `0 / 0 / 0` en las métricas y un spinner solitario en lugar de skeletons reales. | `apps/web/app/(application)/w/[nanoId]/teams/` (sin `loading.tsx`), `apps/web/components/application/teams/teams-dashboard.tsx:125-155,201-205` |
| **8** | Alta | Uniformidad UI / Convenciones | **Fragmentación de patrones y convenciones**: **199 `<button>` nativos** vs 718 `<Button>`, **1 modal hecho a mano** con `fixed inset-0` (`new-class.tsx:432`), **81 archivos** con `<Dialog open=...>` local vs 28 con `useModalStore`, **37 usos de `localStorage`** vs 4 de `sessionStorage`, y **7 archivos** con `useSearchParams` (incluyendo `Navbar` sin `<Suspense>`). | `apps/web/components/application/modals/new-class.tsx:432`, `apps/web/components/application/navbar/navbar.tsx:38`, `apps/web/components/application/teams/teams-dashboard.tsx:40-47,161-185` |
| **9** | Media-Alta | Rendimiento / React | **Re-renders evitables e invalidaciones masivas**: **39 usos de stores Zustand sin selector** (ej. `const { open } = useModalStore()`, `useTemplateBuilderStore()`), **47 warnings de `react-hooks/set-state-in-effect`**, **206 invalidaciones amplias** de TanStack Query (`queryKey: ["..."]`), **0 `prefetchQuery`** y **0 `gcTime`** explícito. | `apps/web/app/(application)/w/[nanoId]/classes/page.tsx:16`, `apps/web/components/application/builderTemplates/builder/builder-container.tsx:55`, `apps/web/components/application/sidebar/app-sidebar.tsx:35` |
| **10** | Media | Calidad / Mantenibilidad | **808 warnings de ESLint** (`386` unused vars, `287` `any`), **2 imports circulares**, **rutas duplicadas** (`/anuncios` + `/announcements`, `/favs` + `/favorites`, `/mensajes` + `/inbox`, `/academic-years` + `/temporality`), **dependencias muertas/duplicadas** (`cn` npm con 0 usos, `react-icons` en 1 solo archivo, 7 deps duplicadas entre `web` y `ui`). | `apps/web/package.json:24,40`, `apps/web/components/application/classes/details/students/class-students-list.tsx`, `apps/web/components/application/builderTemplates/renderer/draggable-node.tsx` |

---

# FASE 1: AUDITORÍA TÉCNICA (SOLO LECTURA)

## A. Rendimiento

### A.1. Medición de Build de Producción (`next build` + `next start`)

Build ejecutado con `pnpm exec next build` en `apps/web` (Next.js `16.2.6` con Turbopack):
- **Compilación:** `36.8s` · **TypeScript en build:** `41.0s` · **Generación de páginas:** `649ms` · **Rutas totales:** `58` (todas `ƒ Dynamic` server-rendered on demand).
- **Totales estáticos generados:** `96` chunks JS (`5,731.4 KB` raw / `1,635.5 KB` gzip) y `2` archivos CSS (`296.0 KB` raw / `41.3 KB` gzip — el principal `150slf261cne9.css` pesa `292.0 KB` raw / `40.2 KB` gzip).
- **JS compartido (presente en ≥80% de las rutas):** `16` chunks = **`867.7 KB` raw (`254.9 KB` gzip)**.

#### Tamaño de bundle por ruta (Top 15 + `/w/[nanoId]/teams` + referencia)

| Ruta | JS Total (raw) | JS Total (gzip) | JS específico de ruta (raw / gz) | Chunks |
|---|---:|---:|---:|---:|
| `/w/[nanoId]/classes/[claseId]/students` | **1,871.9 KB** | **574.0 KB** | 1,004.2 KB / 319.2 KB | 20 |
| `/w/[nanoId]/academic/students` | **1,485.7 KB** | **443.2 KB** | 618.0 KB / 188.3 KB | 21 |
| `/w/[nanoId]/classes/[claseId]/evaluations` | **1,158.5 KB** | **323.6 KB** | 290.8 KB / 68.8 KB | 19 |
| `/w/[nanoId]/academic/academic-years` (y `/temporality`) | 1,087.4 KB | 309.4 KB | 219.6 KB / 54.5 KB | 21 |
| `/w/[nanoId]/forms/[templateNanoId]/builder` (y detalle) | 1,081.5 KB | 311.8 KB | 213.8 KB / 57.0 KB | 18 |
| `/w/[nanoId]/academic/academic-years/[yearId]` | 1,038.3 KB | 298.1 KB | 170.6 KB / 43.3 KB | 20 |
| `/w/[nanoId]/calendar` | 998.9 KB | 289.5 KB | 131.1 KB / 34.7 KB | 19 |
| `/w/[nanoId]/academic/subjects` | 989.0 KB | 286.3 KB | 121.3 KB / 31.4 KB | 20 |
| `/w/[nanoId]/academic/enrollments` | 988.5 KB | 283.6 KB | 120.8 KB / 28.7 KB | 19 |
| `/w/[nanoId]/academic/courses/[courseId]` | 965.9 KB | 280.3 KB | 98.2 KB / 25.5 KB | 19 |
| `/w/[nanoId]/classes/[claseId]/attendance` | 960.3 KB | 277.5 KB | 92.6 KB / 22.6 KB | 19 |
| `/w/[nanoId]/settings` (y `/settings/[section]`) | 958.8 KB | 275.8 KB | 91.1 KB / 20.9 KB | 19 |
| `/w/[nanoId]/academic/courses` | 950.8 KB | 277.1 KB | 83.1 KB / 22.3 KB | 19 |
| `/w/[nanoId]/repository` (y subrutas) | 912.3 KB | 266.6 KB | 44.5 KB / 11.7 KB | 17 |
| **`/w/[nanoId]/teams`** | **898.0 KB** | **262.3 KB** | **30.3 KB / 7.4 KB** | **17** |
| `/w/[nanoId]/classes` | 884.3 KB | 259.6 KB | 16.6 KB / 4.7 KB | 17 |
| `/w/[nanoId]` (y `/agenda`) — *base compartida* | 867.7 KB | 254.9 KB | 0.0 KB / 0.0 KB | 16 |
| `/onboarding` | 465.3 KB | 148.2 KB | 129.8 KB / 44.6 KB | 10 |
| `/auth` | 386.9 KB | 122.0 KB | 76.3 KB / 26.4 KB | 8 |

#### Chunks JS individuales más grandes en `.next/static/chunks/`

| Chunk | Tamaño raw | Tamaño gzip | Contenido detectado |
|---|---:|---:|---|
| `0~~~ftb~gpx7f.js` | 551.1 KB | 166.8 KB | `jspdf` + `jspdf-autotable` + TanStack Query + Sileo |
| `0dihx_t7-jiby.js` | 421.1 KB | 142.3 KB | `xlsx` (SheetJS) + `react-dom` *(copia 1)* |
| `0hsq0tutkx49i.js` | 421.1 KB | 142.3 KB | `xlsx` (SheetJS) + `react-dom` *(copia 2 duplicada)* |
| `0yarhvz4dc0n~.js` | 261.9 KB | 59.2 KB | Radix UI + TanStack Query + Sileo |
| `0..royinqpdgu.js` | 222.1 KB | 69.4 KB | `react-dom` |
| `0q-i91wriwc7~.js` | 163.7 KB | 42.9 KB | `@dnd-kit` + TanStack Query + Sileo |

#### TTFB en servidor de producción (`next start -p 3099`, sin backend autenticado)

| Ruta | Frío (ms) | Caliente (ms) | HTML enviado | `<script>` tags | ¿Pinta skeleton SSR? |
|---|---:|---:|---:|---:|---|
| `/` | 2,033.3 ms | 18.7 ms | 12.8 KB (307) | 17 | No |
| `/auth` | 86.1 ms | 17.4 ms | 18.3 KB | 23 | Sí |
| `/w/3x18tox8jqoo/teams` | 171.5 ms | **19.9 ms** | 37.9 KB | **34** | Sí (`WorkspaceSkeleton`) |
| `/w/3x18tox8jqoo/classes` | 40.0 ms | **20.8 ms** | 44.4 KB | **36** | Sí |
| `/w/3x18tox8jqoo/academic/students` | 75.5 ms | **26.0 ms** | 40.7 KB | **38** | Sí |

> **Nota explícita de medición:** El TTFB del servidor Next.js en producción es rápido (~20 ms caliente). **No se midieron LCP, INP ni tiempos de respuesta del backend .NET en un navegador autenticado en vivo** porque la auditoría es de solo lectura y no había sesión autenticada ni backend levantado en este paso. La lentitud percibida por el usuario proviene de la combinación de descarga/hidratación de 898 KB–1.87 MB de JS + waterfalls de peticiones cliente + BFF + ausencia de skeletons de módulo.

---

### A.2. Diagnóstico profundo: `/w/[nanoId]/teams` y las 3 rutas más pesadas

#### 1. `/w/[nanoId]/teams` (898.0 KB raw / 262.3 KB gz — solo 30.3 KB propios)
¿Por qué tarda y se ve mal mientras carga?
1. **Waterfall de 4 etapas en el cliente**:
   - **Etapa 1 (Hidratación pesada):** Descarga `867.7 KB` de JS compartido (incluyendo los 12 modales de `ModalProvider` montados en `apps/web/app/(application)/layout.tsx:7`).
   - **Etapa 2 (`AuthProvider` dispara red en cada navegación):** En `apps/web/components/providers/auth-provider.tsx:66-99`, el `useEffect` depende de `pathname` y ejecuta `apiClient.get("/workspaces")` **en cada cambio de ruta**, sin pasar por TanStack Query (sin caché, sin deduplicación).
   - **Etapa 3 (`WorkspaceLayout` bloqueante):** `apps/web/app/(application)/w/[nanoId]/layout.tsx:1,18,37` es `"use client"`, llama `useWorkspace(nanoId)` y hace `if (isLoading && !active) return <WorkspaceSkeleton />`, bloqueando todo el árbol hijo hasta que el workspace llega y se escribe en Zustand (`useEffect`, línea 27).
   - **Etapa 4 (`useTeams` encadenado a Zutostand + queries innecesarias en `Navbar`):** `apps/web/hooks/teams/use-teams.ts:84-98` lee `wsId` de `useWorkspaceStore((s) => s.active)` con `enabled: !!wsId`, por lo que `GET /teams` **no puede empezar** hasta que `WorkspaceLayout` termine. Además, `Navbar` (`apps/web/components/application/navbar/navbar.tsx:58-65`) dispara `useAcademicYearNavigation()` + `useAcademicYears()` en **todas** las rutas (incluso `/teams`), generando tráfico de años escolares y periodos que `/teams` no usa.
2. **Por qué "se ve mal mientras carga"**:
   - No existe `app/(application)/w/[nanoId]/teams/loading.tsx`.
   - `app/(application)/w/[nanoId]/teams/page.tsx:1` es `"use client"` innecesario (solo envuelve `<TeamsDashboard />`).
   - En `apps/web/components/application/teams/teams-dashboard.tsx:125-155,201-205`, mientras `isLoading === true`, las 3 tarjetas superiores renderizan `0`, `0`, `0` en lugar de `<Skeleton />` y debajo aparece un spinner centrado (`<Loader2 />`) sin estructura de tarjetas — causando un salto visual brusco (CLS) cuando llegan los datos.
   - Al abrir el modal de miembros (`ManageTeamMembersModal`), `useWorkspaceMembers()` (`apps/web/hooks/teams/use-teams.ts:123-165`) intenta secuencialmente hasta 3 endpoints (`/members` → `/users` → `/workspaces/{id}`) con `try/catch` en cascada si el primero falla o devuelve vacío.

#### 2. Ruta #1 más pesada: `/w/[nanoId]/classes/[claseId]/students` (1,871.9 KB raw / 574.0 KB gz)
- **Causa principal del peso (+1,004 KB propios):** `apps/web/lib/export-students-table.ts:1-3` importa estáticamente `xlsx`, `jspdf` y `jspdf-autotable` en el nivel superior, aunque solo se usan cuando el profesor pulsa explícitamente "Exportar Excel/PDF".
- **Waterfall bloqueante doble:** `WorkspaceLayout` (`"use client"`) → `ClassDetailLayout` (`apps/web/app/(application)/w/[nanoId]/classes/[claseId]/layout.tsx:1,20-22` bloquea con `<ClassDetailSkeleton />` hasta `useClase`) → `ClassStudentsPage` (`app/(application)/w/[nanoId]/classes/[claseId]/students/page.tsx:1,11-14` vuelve a llamar `useClase(claseId)` y retorna `null` si no hay clase) → `ClassStudentsContainer` dispara estudiantes.
- **Re-renders:** `class-students-list.tsx:53`, `class-students-toolbar.tsx:52`, `class-students-empty-state.tsx:60` llaman `useModalStore()` sin selector.

#### 3. Ruta #2 más pesada: `/w/[nanoId]/academic/students` (1,485.7 KB raw / 443.2 KB gz)
- **Causa principal del peso (+618 KB propios):** `student-import-excel-dialog.tsx` importa estáticamente `xlsx` (421 KB) dentro del monolito `apps/web/components/application/settings/institutional/students-directory-tab.tsx` (1,376 líneas), aun cuando el diálogo de importación está cerrado.
- **Ausencia de `loading.tsx`** en todo el subárbol `/academic/*`.

#### 4. Ruta #3 más pesada: `/w/[nanoId]/classes/[claseId]/evaluations` (1,158.5 KB raw / 323.6 KB gz)
- **Causa principal del peso (+290.8 KB propios):** `apps/web/components/application/classes/details/evaluations/class-evaluations-container.tsx:11-22` importa estáticamente 8 diálogos y ambas hojas de cálculo (`GradebookSpreadsheet` + `AnnualGradebookSpreadsheet`) sin `next/dynamic`.
- **Waterfall de 4 niveles:** `WorkspaceLayout` → `ClassDetailLayout` (`useClase`) → `useClassGradingSetup` (resuelve periodos) → `useEstudiantes(classId, selectedPeriodId)` + `useGradebookGrid` (con `staleTime: 15s` en `use-gradebook-grid.ts:481`).

*(Mención adicional: `/w/[nanoId]/forms/[templateNanoId]/builder` pesa **1,081.5 KB raw / 311.8 KB gz** por `@dnd-kit` sin `next/dynamic` y `useTemplateBuilderStore()` sin selector en `builder-container.tsx:55`.)*

---

### A.3. Layouts, `"use client"`, Prefetch, Zustand y BFF

- **Páginas y layouts cliente:** `22` de `56` páginas y `2` de `6` layouts son `"use client"`. Los dos layouts cliente (`w/[nanoId]/layout.tsx` y `w/[nanoId]/classes/[claseId]/layout.tsx`) **bloquean la renderización de `children`** con checks `if (isLoading) return <Skeleton />`.
- **Prefetch:** `AppSidebar` (`apps/web/components/application/sidebar/app-sidebar.tsx:94,135`) sí usa `prefetch={true}` en `<Link>` (prefetch de chunks JS), pero existen **`0` llamadas a `queryClient.prefetchQuery`** en toda la app: al hacer clic en una pestaña, los datos siempre arrancan desde cero.
- **Zustand sin selectores:** **39 ocurrencias** de `use*Store()` sin selector (ej. `useModalStore()` en 14+ componentes y `useSidebarModeStore()` en `app-sidebar.tsx:35`, `useTemplateBuilderStore()` en `builder-container.tsx:55`). Cada apertura/cierre de cualquier modal re-renderiza listas y páginas completas suscritas a `useModalStore()`.
- **BFF (`apps/web/app/api/v1/[...path]/route.ts`):**
  - No usa `rewrites` de `next.config.ts`, sino un Route Handler Node.js (`export const dynamic = "force-dynamic"`, línea 5) que **bufera toda la respuesta en memoria** (`Buffer.concat(chunks)`, línea 63) antes de reenviarla al navegador.
  - En desarrollo desactiva `keepAlive` (`keepAlive: process.env.NODE_ENV === "production"`, línea 11), añadiendo handshake TLS local (`https://localhost:7140`) en cada request.
  - Timeout de `15s` (línea 95) y reintento de hasta 3 intentos con `350ms * attempt` en errores transitorios (líneas 129-141), lo cual si el backend tarda o falla puede multiplicar la espera percibida.

---

### A.4. Configuración de TanStack Query

- **Configuración global (`apps/web/components/providers/query-provider.tsx:8-21`):**
  - `staleTime: 5 * 60 * 1000` (5 min), `retry: 1`, `refetchOnWindowFocus: false`.
  - **`gcTime` no configurado** (usa el default de 5 min; al navegar entre módulos por más de 5 min se descarta caché útil).
  - **`ReactQueryDevtools` se renderiza sin guard de entorno** en `query-provider.tsx:21` (aunque el paquete hace no-op en prod, conviene envolverlo o cargarlo condicionalmente).
- **Overrides inconsistentes:** `16` hooks sobrescriben `staleTime` con valores dispares (`15s` en `use-gradebook-grid.ts:481`, `30s` en `use-curriculum.ts:125` y `use-annual-gradebook.ts:62`, `2 min` en `use-academic-years.ts:402`, `10 min` en `use-onboarding.ts:117`).
- **Invalidaciones demasiado amplias:** **206 llamadas** a `invalidateQueries({ queryKey: ["..."] })` con clave de 1 solo segmento (por ejemplo `["curriculum"]`, `["course-groups"]`, `["students-directory"]`), invalidando todos los años y filtros en caché a la vez.
- **Claves inconsistentes de `workspaceId`:** unos hooks usan `activeWorkspace?.nanoId || activeWorkspace?.publicId` (`use-teams.ts:85`) y otros `activeWorkspace?.publicId || activeWorkspace?.nanoId` (`use-academic-hierarchy.ts:417`, `use-curriculum.ts:79`), lo que puede fragmentar entradas de caché si `nanoId !== publicId`.

---

### A.5. Imágenes, Fuentes e Iconos

- **Fuentes (`apps/web/app/layout.tsx:1,13-18`):** Bien configuradas con `next/font/google` (`Inter` y `Geist_Mono`), **pero** `packages/ui/src/styles/globals.css:50` declara `--font-sans: var(--font-sans)` (circular) y no registra `--font-mono` en `@theme inline`.
- **Imágenes:** `5` archivos usan `next/image`, pero **`6` archivos usan `<img>` nativo** (`image-renderer.tsx:23`, `file-preview-modal.tsx:180`, `institutional-info-tab.tsx:469`, `student-detail-drawer.tsx:614`, `workspace-settings-container.tsx:489`, `hooks/classes/use-student-photo.ts:50`).
- **Iconos:** Se mezcla `lucide-react` (estándar) con `react-icons` importado en **1 solo archivo** (`components/application/builderTemplates/inspector/fields/border-side-selector.tsx`).

---

## B. Uniformidad de UI

### B.1. Inventario de duplicados y divergencias

| Elemento | Estado actual (evidencia) |
|---|---|
| **Botones** | `718` usos de `<Button>` (shadcn) vs **`199` `<button>` HTML nativos** estilizados a mano (ej. segmented controls en `teams-dashboard.tsx:161-185`, tabs manuales, items de listas). |
| **Modales / Diálogos** | `28` archivos usan `useModalStore` + `ModalProvider`, **`81` archivos** usan `<Dialog open={state}>` local y **`1` modal hecho a mano** con `fixed inset-0` sin `Dialog` ni focus trap (`components/application/modals/new-class.tsx:432`). |
| **Headers de página** | Al menos 4 implementaciones distintas: `AcademicPageWrapper` (`academic-page-wrapper.tsx:173-205`), header propio en `TeamsDashboard` (`teams-dashboard.tsx:94-122` con icono en caja `bg-primary/10`), `AgendaHeader` (`agenda-header.tsx`), y headers inline en Clases/Repositorio/Formatos. |
| **Cards y KPIs** | Mezcla de `<Card>` de shadcn con `<div>` manuales `rounded-xl border bg-white shadow-xs` (`teams-dashboard.tsx:126-154`, `workspace-settings-container.tsx`). |
| **Empty states** | Recreados en cada pantalla con radios distintos (`rounded-lg`, `rounded-xl`, `rounded-2xl`), tamaños de icono distintos (`size-4` a `size-12`) y copys heterogéneos (`teams-dashboard.tsx:207-223`, `courses-tab.tsx:403-421`, `class-students-empty-state.tsx`). |
| **Loading states** | Mezcla de `<WorkspaceSkeleton />`, `<ClassDetailSkeleton />`, `<Skeleton />` ad-hoc (`evaluations/page.tsx:19-20` con `rounded-xl`/`rounded-2xl`) y spinners centrados `<Loader2>` (`teams-dashboard.tsx:202-205`, `course-detail-view.tsx:53-57`). |
| **Error states** | **0 `error.tsx`** en el App Router; errores inline ad-hoc como `<div className="p-6 text-red-500 font-medium">` (`classes/[claseId]/layout.tsx:21`). |
| **Tablas** | Combinación de `<Table>` de shadcn, tablas con scrollbars y alturas inconsistentes (`h-8`, `h-9`, `py-2.5`), y hojas de cálculo personalizadas (`annual-gradebook-spreadsheet.tsx`). |

### B.2. Valores hardcodeados que deberían ser tokens

- **Colores Tailwind de paleta directa:** **3,666 ocurrencias** repartidas en **157 archivos**. Top archivos:
  1. `annual-gradebook-spreadsheet.tsx` (157)
  2. `modals/new-class/steps/step-evaluation.tsx` (156)
  3. `modals/new-class/steps/step-basic-info.tsx` (122)
  4. `modals/new-class/period-date-picker.tsx` (105)
  5. `modals/new-class/steps/step-academic-structure.tsx` (95)
  6. `calendar/academic-calendar-view.tsx` (94)
  7. `evaluations/dialogs/student-period-breakdown-dialog.tsx` (94)
  8. `evaluations/dialogs/grading-settings-sheet.tsx` (90)
  9. `forms/create-format-modal.tsx` (89)
- **`bg-white` / `bg-black` literales:** **210 ocurrencias** (top: `workspace-settings-container.tsx` 23, `grading-settings-sheet.tsx` 10, `annual-gradebook-spreadsheet.tsx` 8, `teams-dashboard.tsx` 7, `app-sidebar.tsx:79`). Rompen el soporte de modo oscuro.
- **Colores hexadecimales en TSX:** **205 ocurrencias** (ej. `teams-dashboard.tsx:227` `"#10B981"`, `app/layout.tsx:47,55`).
- **Tamaños tipográficos arbitrarios (`text-[10px]`, `text-[11px]`, etc.):** **938 ocurrencias** (incluso dentro de `academic-page-wrapper.tsx:75-130`).
- **Radios fuera del estándar `rounded-lg`:** **512 ocurrencias** (`rounded-xl`: 371, `rounded-2xl`: 126, `rounded-3xl`: 15).

### B.3. Inconsistencias de layout entre módulos y microcopy

- **Padding y ancho máximo:** `AcademicPageWrapper` usa `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-11 pb-6`, mientras `TeamsDashboard` usa `p-6` sin `max-w-*`, `ClassDetailLayout` usa `p-3`, y `Settings` tiene otro contenedor distinto.
- **Idioma / Microcopy:** `AppSidebar` (`apps/web/components/application/sidebar/app-sidebar.tsx:25`) muestra `"Calendar"` en inglés junto a `"Inicio"`, `"Clases"`, `"Equipos"`.

### B.4. Accesibilidad básica

- **Divs clickeables sin `role` ni soporte de teclado:** `academic-year-temporality-detail.tsx:1239`, `academic-years-table.tsx:814,1081`.
- **Modal custom sin focus trap ni Escape/ARIA dialog:** `components/application/modals/new-class.tsx:432` (`fixed inset-0`).
- **Contraste y modo oscuro:** Los `210` `bg-white` + `text-zinc-900` sobre contenedores con `.dark` producen bloques blancos brillantes o texto ilegible en dark mode.
- **Foco y botones icono:** Varios `<button>` nativos usan `outline-hidden` sin `focus-visible:ring-2` (`app-sidebar.tsx:96,137`).

---

## C. Calidad y Errores

### C.1. Resultados de `typecheck` y `lint`

| Comando | Resultado | Detalle |
|---|---|---|
| `pnpm run typecheck` (raíz / Turbo) | **FALLA (exit 2)** | Falla en `@workspace/ui`: `packages/ui/tsconfig.json:12` incluye `../../apps/web/components/application/color-picker.tsx` (TS2307 `@/lib/palette`, TS7006 implicit `any`) y `packages/ui/src/components/sidebar.tsx:7` importa `@/hooks/use-mobile` (TS2307). |
| `pnpm --filter web typecheck` | **PASA (0 errores)** | `apps/web` compila sin errores TS de forma aislada, pero `turbo typecheck` no llega a ejecutarlo por el fallo previo en `@workspace/ui`. |
| `pnpm run lint` (raíz / Turbo) | **Exit 0 · 808 warnings** | `@workspace/ui`: `2` warnings (`InlineEdit.tsx:35,112`). `apps/web`: **`806` warnings** (`0` errors porque el preset los marca como `warn`). |

#### Desglose de warnings de ESLint (`apps/web` + `@workspace/ui`)
- `@typescript-eslint/no-unused-vars`: **386**
- `@typescript-eslint/no-explicit-any`: **287**
- `react-hooks/set-state-in-effect` (riesgo de cascading renders): **47**
- `no-useless-escape`: **31**
- `react/no-unescaped-entities`: **16**
- `react-hooks/exhaustive-deps`: **14**
- `no-empty`: **5** · `react-hooks/purity` / `immutability`: **5** · `turbo/no-undeclared-env-vars` (`BACKEND_URL`, `NODE_ENV`): **4** · `react-hooks/preserve-manual-memoization`: **4** · `no-undef`: **2** · `no-constant-binary-expression`: **2**.

> **Nota sobre errores/warnings de consola en navegador:** No se ejecutó una sesión interactiva autenticada en Chrome durante esta auditoría de solo lectura; sin embargo, el análisis estático detectó causas directas de warnings en runtime: (1) `Navbar` llama `useSearchParams()` sin `<Suspense>` padre en `WorkspaceLayout` (`navbar.tsx:38`), (2) `47` `setState` síncronos dentro de `useEffect`, (3) `hsl(oklch(...))` inválido en `apps/web/app/global.css:28,41,47`, y (4) `useWorkspaceMembers` dispara hasta 3 requests consecutivas que pueden registrar `404` en consola de red.

### C.2. Código muerto, dependencias, imports circulares y violaciones de convenciones

- **Imports circulares detectados (2):**
  1. `components/application/classes/details/students/class-students-list.tsx` ↔ `class-students-detail-student.tsx`
  2. `components/application/builderTemplates/renderer/draggable-node.tsx` → `template-renderer.tsx` → `nodes/section-renderer.tsx` → `draggable-node.tsx`
- **Dependencias sin uso o duplicadas (`apps/web/package.json`):**
  - **Sin uso detectado:** `cn` (`^0.2.6`, 0 imports), `@dnd-kit/sortable`, `input-otp`, `react-day-picker` (estas dos últimas viven en `@workspace/ui`).
  - **Sobredimensionada:** `react-icons` usada en **1 solo archivo** (`border-side-selector.tsx`).
  - **Duplicadas entre `apps/web` y `packages/ui`:** `date-fns`, `input-otp`, `lucide-react`, `next-themes`, `react`, `react-day-picker`, `react-dom`.
- **Rutas duplicadas / legado conviviendo:**
  - `/classes/[claseId]/announcements` y `/anuncios`
  - `/repository/favorites` y `/favs`
  - `/inbox` y `/mensajes`
  - `/agenda` y `/calendar`
  - `/forms` y `/constructor`
  - `/academic/academic-years` y `/temporality`
  - `/academic/courses/[courseId]`, `/academic/grades/course/[courseId]` y `/settings/grades/course/[courseId]`
- **Violaciones a las convenciones del proyecto:**
  - `useModalStore`: 81 archivos gestionan modales con `useState` local en vez de `useModalStore` (ej. `teams-dashboard.tsx:40-47`).
  - `sessionStorage` para estado de secciones: 37 usos de `localStorage` vs solo 4 de `sessionStorage`.
  - URLs limpias sin query params: 7 archivos leen `useSearchParams` (ej. `navbar.tsx:38` `?yearId=`, `courses-tab.tsx` `?grade=`).
  - Container/Presentational: varios componentes grandes mezclan fetching, lógica de negocio y UI en un solo archivo (`students-directory-tab.tsx` 1,376 líneas, `teams-dashboard.tsx` 361 líneas).

### C.3. Estructura del monorepo (`packages/` vs `apps/`)

- **Qué ya vive en `packages/`:** `packages/ui` (componentes base shadcn + `globals.css`), `packages/eslint-config`, `packages/typescript-config`.
- **Problemas de fronteras:**
  - `packages/ui/tsconfig.json:12` referencia `apps/web/.../color-picker.tsx` (inversión de dependencia).
  - `packages/ui/src/components/sidebar.tsx:7` depende de `@/hooks/use-mobile` en vez de `@workspace/ui/hooks/use-mobile` (el directorio `packages/ui/src/hooks/` hoy solo tiene `.gitkeep`).
  - Componentes transversales de patrón UI (`PageHeader`, `EmptyState`, `ErrorState`, `DataTable`, `KpiCard`, `ConfirmDialog`, `LoadingSkeleton`) no existen en `packages/ui` y se reescriben en cada módulo dentro de `apps/web`.
  - Los tokens de diseño (`globals.css`) están parcialmente en `packages/ui` y parcialmente en `apps/web/app/global.css` (scrollbars rotos, z-index de Sileo).

---

# FASE 2: PROPUESTA DE INFRAESTRUCTURA (SIN IMPLEMENTAR AÚN)

## 1. Design System y Tokens en Tailwind v4 (`@theme`)

Unificar **una sola fuente de verdad** en `packages/ui/src/styles/tokens.css` (importado por `packages/ui/src/styles/globals.css`), eliminando el CSS inválido en `apps/web/app/global.css`:

- **Paleta semántica OKLCH (claro + oscuro real):**
  - Superficies: `--background`, `--card`, `--popover`, `--muted`, `--sidebar`.
  - Texto y bordes: `--foreground`, `--muted-foreground`, `--border`, `--input`, `--ring`.
  - Acción: `--primary`, `--secondary`, `--accent`.
  - **Nuevos tokens semánticos de estado** (reemplazan los 3,666 colores directos):
    - `--success` / `--success-foreground` / `--success-subtle`
    - `--warning` / `--warning-foreground` / `--warning-subtle`
    - `--info` / `--info-foreground` / `--info-subtle`
    - `--destructive` / `--destructive-foreground` / `--destructive-subtle`
  - **Tokens de acento de entidad** (para equipos/materias con color elegido por usuario, limitados a una paleta curada de 8 tokens `--accent-1`..`--accent-8` en lugar de hex arbitrarios).
- **Tipografía:** Corregir `@theme inline` para mapear `--font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;` y `--font-mono: var(--font-geist-mono), ui-monospace, monospace;`, y restringir la escala a `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl` (cero `text-[10px]`/`text-[11px]`).
- **Radios y sombras:** Estándar `rounded-lg` (`--radius: 0.625rem`) para cards/contenedores/modales, `rounded-md` para controles, `shadow-xs`/`shadow-sm` únicamente.
- **Scrollbars:** Corregir `apps/web/app/global.css` para usar `var(--border)` y `color-mix(in oklch, var(--muted-foreground) 45%, transparent)` en lugar de `hsl(var(--border))`.

## 2. Paquete de UI Compartido (`@workspace/ui`)

Consolidar en `packages/ui/src/` (y mover `use-mobile.ts` a `packages/ui/src/hooks/use-mobile.ts` para arreglar `turbo typecheck`):
- **Primitivos shadcn existentes (con variantes cerradas y tipadas):** `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `Badge` (añadir variantes `success`, `warning`, `info`, `neutral`), `Card`, `Dialog`, `Sheet`, `Tabs`, `Table`, `DropdownMenu`, `Tooltip`, `Skeleton`, `Separator`, `Avatar`, `Sidebar`.
- **Nuevos componentes compuestos obligatorios en `@workspace/ui`:**
  1. `PageHeader`: título, descripción, badge de estado/año, botón de regreso y slot de acciones (unifica `AcademicPageWrapper`, `TeamsDashboard`, `AgendaHeader`, etc.).
  2. `StatCard` / `StatGrid`: tarjetas KPI uniformes con estado `isLoading` integrado (muestra `<Skeleton />` en vez de `0`).
  3. `EmptyState`: icono en caja `rounded-lg`, título, descripción cálida en español y CTA opcional.
  4. `ErrorState`: tarjeta de error amigable para profesores con botón "Reintentar" (usada también en los `error.tsx`).
  5. `DataTable`: wrapper sobre `Table` con toolbar estándar (buscador, filtros, paginación), skeleton de filas y empty state integrado.
  6. `ConfirmDialog`: modal estándar de confirmación destructiva/no destructiva.
  7. `SegmentedControl`: reemplaza los `<button>` nativos hechos a mano para filtros tipo "Todos / Mis Equipos".
  8. `PageSkeleton`: presets de skeleton (`list`, `grid`, `detail`, `settings`, `table`) para todos los `loading.tsx`.

> **Regla:** Ninguna pantalla en `apps/web` crea clases de color Tailwind directas, modales con `fixed inset-0` ni encabezados/empty states ad-hoc si existe el componente en `@workspace/ui`.

## 3. Plantillas de Página Estándar

Definir 4 layouts/templates en `apps/web/components/application/layouts/` (compuestos sobre `@workspace/ui`):
1. **`ListPageTemplate`**: `PageHeader` + opcional `StatGrid` + toolbar de filtros + `DataTable` o grid de `Card` + `EmptyState` (aplica a Equipos, Clases, Estudiantes, Cursos, Formatos, Repositorio).
2. **`DetailPageTemplate`**: breadcrumb/back + `PageHeader` + resumen superior (2 columnas) + `Tabs` de contenido (aplica a Detalle de Curso, Detalle de Clase, Detalle de Año Escolar).
3. **`SettingsPageTemplate`**: sidebar interno + `PageHeader` + secciones `Card` con guardado claro (aplica a Configuración Académica y Configuración del Workspace).
4. **`FormWizardTemplate`**: `Dialog`/`Sheet` con sidebar lateral (siguiendo `modal-with-sidebar`) o pasos limpios (aplica a Crear Clase, Registrar Estudiante, Crear Asignatura).

## 4. Estrategia de Carga y Rendimiento

### 4.1. Eliminar los waterfalls y el bloqueo del shell
1. **Corregir `AuthProvider`**: eliminar `pathname` del `useEffect` y reemplazar `apiClient.get("/workspaces")` por un hook `useWorkspaces()` de TanStack Query con `staleTime: 10 min`, evitando 1 request innecesaria por cada cambio de ruta.
2. **Desacoplar hooks del store Zustand**: `useTeams()`, `useAcademicYears()`, `useCurriculum()`, etc. deben aceptar/leer `nanoId` desde `useParams()` como fallback inmediato si `useWorkspaceStore.active` aún no se hidrató — así `GET /teams` se ejecuta **en paralelo** con `GET /workspaces/{nanoId}` en vez de en serie.
3. **No bloquear el shell en `WorkspaceLayout` / `ClassDetailLayout`**: renderizar la estructura del layout (Sidebar + Navbar + `children`) de inmediato, delegando los estados de carga a `loading.tsx` y skeletons internos.
4. **Limpiar `Navbar`**: mover `useAcademicYearNavigation()` / `useAcademicYears()` a un subcomponente que solo se monte/habilite cuando el workspace es institucional y/o en rutas académicas, y envolver `useSearchParams()` en `<Suspense>` (o eliminarlo en favor de URLs limpias).
5. **Lazy loading de `ModalProvider` y librerías pesadas**:
   - Cargar los 12 modales de `ModalProvider` con `next/dynamic(..., { ssr: false })` y montarlos **solo cuando `type === "..."`** esté activo (reduce el JS compartido drásticamente).
   - Cargar `xlsx`, `jspdf` y `jspdf-autotable` con `await import(...)` **dentro del handler de clic** de exportar/importar (ahorra ~972 KB raw / 309 KB gzip en `/classes/[claseId]/students` y ~421 KB raw / 142 KB gzip en `/academic/students`).
   - Cargar `BuilderContainer` (`@dnd-kit`), `EmojiPicker`, `canvas-confetti` y `ReactQueryDevtools` (solo `NODE_ENV === "development"`) con `next/dynamic`.
6. **Prefetch de rutas y datos**: en `AppSidebar`, añadir `onMouseEnter` / `onFocus` que dispare `queryClient.prefetchQuery` para las rutas principales (`teams`, `classes`, `repository`, `academic`).
7. **Política de caché TanStack Query**:
   - `staleTime`: `5 min` por defecto (`10 min` para catálogos estables como `workspaces`, `academic-grades`, `me`; `30s–1 min` para datos colaborativos como `gradebook-grid`).
   - `gcTime`: `30 min` global para conservar caché al navegar entre módulos durante una sesión docente.
   - Claves normalizadas en una fábrica `queryKeys` (`lib/query-keys.ts`) usando siempre un único `workspaceKey`, e invalidaciones granulares (por `workspaceId` y `academicYear`) en lugar de 206 invalidaciones globales.
8. **`loading.tsx` y `error.tsx`**: añadir `loading.tsx` con `PageSkeleton` en `/teams`, `/academic/*`, `/calendar`, `/forms/[templateNanoId]/builder` y añadir `error.tsx` en `/w/[nanoId]/` y sub-módulos clave.

### 4.2. Decisiones con trade-offs (requieren tu aprobación antes de implementar)

#### Decisión 1: ¿Dónde hacer el fetch inicial de datos de workspace y listas (ej. `/teams`)?
- **Opción A (Recomendada): Client-side en paralelo + `prefetchQuery` en sidebar + shell no bloqueante.** Mantiene intacto el flujo de auth actual con cookies/BFF, elimina el waterfall de 4 pasos a 1 paso paralelo, requiere menos riesgo de cambios en el backend y entrega navegación casi instantánea entre pestañas gracias a la caché de 30 min.
- **Opción B: Migrar páginas a Server Components con fetch SSR hacia el backend .NET + HydrationBoundary de TanStack Query.** Mejora el primer paint en carga fría (F5), pero obliga a reenviar cookies/auth server-to-server de forma consistente en todos los endpoints y añade un salto extra en el servidor antes de emitir el HTML.
- **Recomendación:** **Opción A** primero (mayor impacto/menor riesgo), y evaluar **Opción B** solo para las 2-3 vistas de entrada si tras la Fase 3 el primer F5 sigue por encima del objetivo.

#### Decisión 2: Gestión de modales (`useModalStore` vs estado local)
- **Opción A (Recomendada): Híbrido con regla clara.** `useModalStore` (con carga lazy en `ModalProvider`) para modales **globales/compartidos** entre rutas (Crear Clase, Eliminar, Subir/Previsualizar Archivo, Compartir), y `<Dialog>` controlado localmente (pero usando el componente estándar `ConfirmDialog` / `FormDialog` de `@workspace/ui`) para modales **privados de una sola pantalla** (ej. editar un equipo en `TeamsDashboard`), siempre con lazy load si pesan >30 KB.
- **Opción B: Migrar los 81 diálogos locales a `useModalStore`.** Cumple literalmente la convención global, pero infla el tipo unión de `ModalType` a >90 variantes y dificulta el tipado fuerte de callbacks por pantalla.
- **Recomendación:** **Opción A**, documentando la frontera exacta en `docs/UI_GUIDELINES.md`.

#### Decisión 3: Estrategia del BFF (`/api/v1/[...path]/route.ts`)
- **Opción A (Recomendada): Mantener el Route Handler pero hacer streaming del body (`ReadableStream`) en lugar de `Buffer.concat` y activar `keepAlive: true` también en desarrollo.** Mantiene los reintentos controlados y el manejo de errores JSON tipado sin romper nada.
- **Opción B: Reemplazar el Route Handler por `rewrites()` en `next.config.ts`.** Menor latencia de proxy, pero en desarrollo Windows con certificado autofirmado (`https://localhost:7140`) `rewrites` suele fallar por TLS o perder control de timeouts/reintentos.
- **Recomendación:** **Opción A**.

## 5. Reglas Automáticas para Blindar la Uniformidad

1. **ESLint (`packages/eslint-config/next.js`):**
   - Prohibir colores Tailwind de paleta directa (`bg-blue-*`, `text-zinc-*`, `bg-white`, etc.) y `text-[*px]` mediante regla `no-restricted-syntax` o plugin `eslint-plugin-tailwindcss` / regla custom liviana en `packages/eslint-config`.
   - Prohibir imports directos de `xlsx`, `jspdf`, `emoji-picker-react` fuera de módulos lazy (`no-restricted-imports`).
   - Elevar `react-hooks/set-state-in-effect`, `no-undef` y `turbo/no-undeclared-env-vars` a `error` una vez saneados; declarar `BACKEND_URL` y `NODE_ENV` en `turbo.json`.
   - Prohibir imports relativos cruzando paquetes (`../../apps/...` en `packages/ui`).
2. **Galería interna de componentes (solo desarrollo):** Ruta `/w/[nanoId]/dev/ui-gallery` (o `/ui-gallery` condicionada a `NODE_ENV === "development"`) mostrando todos los componentes de `@workspace/ui` en modo claro y oscuro, mucho más liviana de mantener que Storybook.
3. **Guía viva de UI (`docs/UI_GUIDELINES.md` + `CLAUDE.md`/`AGENTS.md`):** Reglas de uso de tokens, plantillas, microcopy en español y checklist de PR.

## 6. Plan por Fases (Ordenado por Impacto / Riesgo)

| Fase | Objetivo | Esfuerzo estimado | Riesgo | Criterios de "Terminado" medibles |
|---|---|---:|---|---|
| **Fase 2.1 — Fundaciones y Bloqueantes de Build** | Arreglar `@workspace/ui` (`tsconfig.json`, `use-mobile.ts`), arreglar `global.css` (OKLCH/scrollbars) y `@theme` (`--font-sans`/`--font-mono`/tokens de estado), declarar env vars en `turbo.json`, eliminar deps muertas (`cn`, `react-icons` → `lucide-react`, deps duplicadas) y los 2 imports circulares. | 1–2 días | Bajo | `pnpm run typecheck` (raíz) = **0 errores**; `pnpm run build` = **OK**; 0 imports circulares; 0 CSS inválido en scrollbars. |
| **Fase 2.2 — Velocidad: Bundle, Waterfalls y `/teams`** | Lazy load de `ModalProvider` (por modal activo), `import()` dinámico para `xlsx`/`jspdf`/`@dnd-kit`/`emoji-picker`, corregir `AuthProvider` (sin `GET /workspaces` por navegación), desacoplar `useTeams`/`WorkspaceLayout` del waterfall, limpiar `Navbar`, activar `prefetchQuery` en sidebar, añadir `loading.tsx` + `error.tsx` en `/teams` y `/academic/*`, optimizar BFF (streaming + `keepAlive`). | 3–4 días | Medio | JS compartido `< 450 KB` raw (`< 140 KB` gz); `/classes/[id]/students` `< 750 KB` raw; `/academic/students` `< 700 KB` raw; **0** `GET /workspaces` repetidos al navegar; `/teams` con skeleton de cards sin flash de `0/0/0`; LCP objetivo `< 1.8s` y navegación entre rutas cacheadas `< 200ms`. |
| **Fase 2.3 — Infraestructura UI (`@workspace/ui` + Plantillas)** | Crear `PageHeader`, `StatCard`, `EmptyState`, `ErrorState`, `DataTable`, `ConfirmDialog`, `SegmentedControl`, `PageSkeleton` en `@workspace/ui`, las 4 plantillas de página y la galería interna en dev. | 3–4 días | Bajo | Todos los componentes documentados en galería dev (claro + oscuro), `typecheck` y `lint` en 0 errores. |
| **Fase 2.4 — Migración de Módulos a Uniformidad Total** | Migrar módulo por módulo (en PRs/commits atómicos): (1) Equipos + Sidebar ("Calendar" → "Calendario"), (2) Clases y Detalle de Clase (incl. `new-class.tsx` a `Dialog`), (3) Académico y Configuración, (4) Repositorio, Agenda/Calendario y Constructor de Formatos. Consolidar rutas duplicadas con redirects limpios. | 5–7 días | Medio | **0** `bg-white`/`bg-black` hardcodeados; **0** colores Tailwind directos fuera de tokens; **0** `text-[*px]` arbitrarios; **0** modales `fixed inset-0`; dark mode legible en 100% de pantallas. |
| **Fase 2.5 — Saneamiento de Calidad y Guardrails** | Resolver los 808 warnings de ESLint (`no-unused-vars`, `no-explicit-any`, `set-state-in-effect`), corregir los 39 selectores Zustand faltantes, normalizar `queryKeys` e invalidaciones granulares, y activar reglas automáticas de ESLint para impedir regresiones. | 3–4 días | Bajo-Medio | `pnpm run typecheck` = **0 errores**; `pnpm run lint` = **0 errores y 0 warnings**; `pnpm run build` = **OK**. |

---

*Fin de la Fase 1 y propuesta de Fase 2. Esperando tu aprobación y decisiones sobre los 3 trade-offs antes de modificar cualquier archivo de código.*

