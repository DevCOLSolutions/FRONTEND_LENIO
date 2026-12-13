"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core"
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import {
    Bell,
    CalendarClock,
    CheckSquare,
    ChevronLeft,
    ClipboardList,
    GraduationCap,
    Info,
    Layers,
    PackageOpen,
    PanelRightClose,
    Plus,
    RotateCcw,
    Sparkles,
    TriangleAlert,
    Users,
    type LucideIcon,
} from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { Clase } from "@/types/classes"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useTareas } from "@/hooks/homeworks/use-homeworks"
import { emptyClassBoardLayout, useClassBoardStore } from "@/store/class-board-store"
import { BoardWidgetFrame } from "./board-widget-frame"

interface ClassDetailBoardProps {
    clase: Clase
}

/* ───────────────────────── Piezas de contenido ───────────────────────── */

function SoonBody({ text }: { text: string }) {
    return <p className="m-auto max-w-56 text-center text-sm text-muted-foreground">{text}</p>
}

function Stat({ value, caption }: { value: React.ReactNode; caption: string }) {
    return (
        <div className="mt-auto space-y-1">
            <p className="font-heading text-3xl font-semibold tracking-tight text-foreground">{value}</p>
            <p className="text-sm text-muted-foreground">{caption}</p>
        </div>
    )
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-0.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm text-foreground">{children}</dd>
        </div>
    )
}

const DAY_LABEL: Record<string, string> = {
    lunes: "Lun", martes: "Mar", miercoles: "Mié", miércoles: "Mié", jueves: "Jue",
    viernes: "Vie", sabado: "Sáb", sábado: "Sáb", domingo: "Dom",
}

function ClassInfoList({ clase }: { clase: Clase }) {
    const schedule = (clase.horario ?? []).filter((h) => h.horaInicio && h.horaFin)
    const created = clase.createdAtUtc
        ? new Date(clase.createdAtUtc).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })
        : null

    return (
        <dl className="space-y-4 px-4 pb-4">
            {clase.descripcion && <InfoRow label="Descripción">{clase.descripcion}</InfoRow>}
            {clase.area && <InfoRow label="Área">{clase.area}</InfoRow>}
            {clase.subject && <InfoRow label="Asignatura">{clase.subject}</InfoRow>}
            {clase.grado && <InfoRow label="Grado">{clase.grado}</InfoRow>}
            {clase.año && <InfoRow label="Año lectivo">{clase.año}</InfoRow>}
            {clase.lugar && <InfoRow label="Aula o salón">{clase.lugar}</InfoRow>}
            {schedule.length > 0 && (
                <InfoRow label="Horario semanal">
                    <ul className="space-y-1">
                        {schedule.map((h, i) => (
                            <li key={`${h.dia}-${i}`} className="flex justify-between gap-3">
                                <span>{DAY_LABEL[String(h.dia).toLowerCase()] ?? h.dia}</span>
                                <span className="text-muted-foreground tabular-nums">{h.horaInicio} – {h.horaFin}</span>
                            </li>
                        ))}
                    </ul>
                </InfoRow>
            )}
            {created && <InfoRow label="Creada el">{created}</InfoRow>}
        </dl>
    )
}

/* ───────────────────────── Registro de widgets ───────────────────────── */

interface WidgetContext {
    basePath: string
    totalStudents: number
    students: { id?: string; nombre?: string; apellido?: string; codigo?: string | null }[]
    loadingStudents: boolean
    publishedTasks: number
    periodsCount: number
    gradingSetup?: { minGrade: number; maxGrade: number; passingGrade: number; decimalPlaces: number } | null
}

interface WidgetDef {
    id: string
    title: string
    icon: LucideIcon
    soon?: boolean
    defaultSpan: number
    href?: (c: WidgetContext) => string
    render: (c: WidgetContext) => React.ReactNode
}

const WIDGETS: WidgetDef[] = [
    {
        id: "students", title: "Estudiantes", icon: Users, defaultSpan: 1,
        href: (c) => `${c.basePath}/students`,
        render: (c) => <Stat value={c.totalStudents} caption={c.totalStudents === 1 ? "estudiante matriculado" : "estudiantes matriculados"} />,
    },
    {
        id: "tasks", title: "Tareas publicadas", icon: ClipboardList, defaultSpan: 1,
        href: (c) => `${c.basePath}/homeworks`,
        render: (c) => <Stat value={c.publishedTasks} caption={c.publishedTasks === 1 ? "tarea en curso" : "tareas en curso"} />,
    },
    {
        id: "periods", title: "Periodos", icon: Layers, defaultSpan: 1,
        href: (c) => `${c.basePath}/evaluations`,
        render: (c) => <Stat value={c.periodsCount} caption={c.periodsCount === 1 ? "periodo académico" : "periodos académicos"} />,
    },
    {
        id: "attendance", title: "Asistencia", icon: CheckSquare, defaultSpan: 1, soon: true,
        render: () => <SoonBody text="Aquí verás cómo viene la asistencia de tu grupo." />,
    },
    {
        id: "recent-students", title: "Estudiantes recientes", icon: Users, defaultSpan: 2,
        href: (c) => `${c.basePath}/students`,
        render: (c) =>
            c.loadingStudents ? (
                <p className="m-auto text-sm text-muted-foreground">Cargando estudiantes…</p>
            ) : c.students.length === 0 ? (
                <div className="m-auto space-y-3 text-center">
                    <p className="text-sm text-muted-foreground">Aún no tienes estudiantes en esta clase.</p>
                    <Button asChild variant="outline" className="h-10 gap-2 text-sm">
                        <Link href={`${c.basePath}/students`}>
                            <Plus className="size-4" />
                            Agregar estudiantes
                        </Link>
                    </Button>
                </div>
            ) : (
                <ul className="grid gap-2 sm:grid-cols-2">
                    {c.students.slice(0, 6).map((est, i) => (
                        <li key={est.id || i} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
                            <Avatar className="size-8">
                                <AvatarFallback className="bg-primary/10 text-sm text-primary">
                                    {est.nombre?.charAt(0) || "E"}
                                </AvatarFallback>
                            </Avatar>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm text-foreground">{est.nombre} {est.apellido}</span>
                                {est.codigo && <span className="block truncate text-xs text-muted-foreground">{est.codigo}</span>}
                            </span>
                        </li>
                    ))}
                </ul>
            ),
    },
    {
        id: "grading", title: "Sistema evaluativo", icon: Sparkles, defaultSpan: 2,
        href: (c) => `${c.basePath}/evaluations`,
        render: (c) =>
            c.gradingSetup ? (
                <dl className="divide-y divide-border text-sm">
                    <div className="flex justify-between py-2"><dt className="text-muted-foreground">Escala</dt><dd>{c.gradingSetup.minGrade} – {c.gradingSetup.maxGrade}</dd></div>
                    <div className="flex justify-between py-2"><dt className="text-muted-foreground">Nota para aprobar</dt><dd>{c.gradingSetup.passingGrade}</dd></div>
                    <div className="flex justify-between py-2"><dt className="text-muted-foreground">Decimales</dt><dd>{c.gradingSetup.decimalPlaces}</dd></div>
                </dl>
            ) : (
                <SoonBody text="Cuando configures las valoraciones, verás aquí el resumen." />
            ),
    },
    { id: "next-class", title: "Próxima clase", icon: CalendarClock, defaultSpan: 2, soon: true, render: () => <SoonBody text="Te avisaremos cuándo es tu siguiente encuentro con este grupo." /> },
    { id: "due-tasks", title: "Tareas por vencer", icon: GraduationCap, defaultSpan: 2, soon: true, render: () => <SoonBody text="Las entregas que se acercan aparecerán aquí." /> },
    { id: "alerts", title: "Estudiantes en alerta", icon: TriangleAlert, defaultSpan: 2, soon: true, render: () => <SoonBody text="Verás quiénes necesitan un poco más de apoyo." /> },
    { id: "activity", title: "Actividad reciente", icon: Bell, defaultSpan: 2, soon: true, render: () => <SoonBody text="Anuncios, entregas y cambios de la clase, en un solo lugar." /> },
    { id: "files", title: "Archivos recientes", icon: PackageOpen, defaultSpan: 4, soon: true, render: () => <SoonBody text="Los materiales que subas se mostrarán aquí." /> },
]

const DEFAULT_ORDER = WIDGETS.map((w) => w.id)

/* ───────────────────────── Inicio de la clase ───────────────────────── */

export default function ClassDetailBoard({ clase }: ClassDetailBoardProps) {
    const params = useParams<{ nanoId: string; claseId: string }>()
    const workspaceId = params?.nanoId ?? clase.workspaceId
    const claseId = params?.claseId ?? clase.nanoId ?? clase.id
    const basePath = `/w/${workspaceId}/classes/${claseId}`

    const [infoOpen, setInfoOpen] = useState(false)

    // Distribución guardada
    const layout = useClassBoardStore((s) => s.byClass[claseId]) ?? emptyClassBoardLayout
    const { setOrder, setSize, hide, show, reset } = useClassBoardStore.getState()

    const order = useMemo(() => {
        const known = layout.order.filter((id) => DEFAULT_ORDER.includes(id))
        return [...known, ...DEFAULT_ORDER.filter((id) => !known.includes(id))]
    }, [layout.order])
    const visible = order.filter((id) => !layout.hidden.includes(id))
    const hiddenDefs = WIDGETS.filter((w) => layout.hidden.includes(w.id))

    // Columnas según el ancho real disponible
    const gridRef = useRef<HTMLDivElement>(null)
    const [gridWidth, setGridWidth] = useState(0)
    useEffect(() => {
        const el = gridRef.current
        if (!el) return
        const ro = new ResizeObserver(([entry]) => setGridWidth(entry?.contentRect.width ?? 0))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const cols = gridWidth >= 880 ? 4 : gridWidth >= 520 ? 2 : 1

    // Datos
    const { data: estudiantesData, isLoading: loadingStudents } = useEstudiantes(clase.id || claseId)
    const { data: gradingSetup } = useClassGradingSetup(clase.id || claseId)
    const { data: tareasData } = useTareas(clase.id || claseId)
    const students = estudiantesData?.items ?? []
    const ctx: WidgetContext = {
        basePath,
        totalStudents: estudiantesData?.items ? students.length : (clase.estudiantesCount ?? 0),
        students,
        loadingStudents,
        publishedTasks: (tareasData?.items ?? []).filter((t) => t.estado === "published").length,
        periodsCount: gradingSetup?.academicPeriods?.length ?? 0,
        gradingSetup,
    }

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    )

    function onDragEnd({ active, over }: DragEndEvent) {
        if (!over || active.id === over.id) return
        const from = visible.indexOf(String(active.id))
        const to = visible.indexOf(String(over.id))
        if (from < 0 || to < 0) return
        const movedVisible = arrayMove(visible, from, to)
        // Los widgets ocultos conservan su lugar al final
        setOrder(claseId, [...movedVisible, ...order.filter((id) => layout.hidden.includes(id))])
    }

    return (
        <div className="flex min-h-full items-start gap-4">
            <div className="min-w-0 flex-1 space-y-4">
                {/* Barra de personalización */}
                <div className="flex items-center justify-end gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="outline" className="h-10 gap-2 bg-card px-4 text-sm">
                                <Plus className="size-4" />
                                Agregar widget
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Widgets quitados</DropdownMenuLabel>
                            {hiddenDefs.length === 0 ? (
                                <p className="px-2 py-2 text-sm text-muted-foreground">Todos tus widgets están a la vista.</p>
                            ) : (
                                hiddenDefs.map((w) => (
                                    <DropdownMenuItem key={w.id} onSelect={() => show(claseId, w.id)}>
                                        <w.icon className="size-4" />
                                        {w.title}
                                    </DropdownMenuItem>
                                ))
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => reset(claseId)}>
                                <RotateCcw className="size-4" />
                                Restablecer distribución
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                    <SortableContext items={visible} strategy={rectSortingStrategy}>
                        <div
                            ref={gridRef}
                            className="grid gap-4"
                            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                        >
                            {visible.map((id) => {
                                const def = WIDGETS.find((w) => w.id === id)
                                if (!def) return null
                                const size = layout.sizes[id]
                                return (
                                    <BoardWidgetFrame
                                        key={id}
                                        id={id}
                                        title={def.title}
                                        icon={def.icon}
                                        href={def.href?.(ctx)}
                                        soon={def.soon}
                                        span={size?.span ?? def.defaultSpan}
                                        height={size?.height}
                                        cols={cols}
                                        gridWidth={gridWidth}
                                        onResize={(s) => setSize(claseId, id, s)}
                                        onHide={() => hide(claseId, id)}
                                    >
                                        {def.render(ctx)}
                                    </BoardWidgetFrame>
                                )
                            })}
                        </div>
                    </SortableContext>
                </DndContext>

                {visible.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border p-10 text-center">
                        <p className="text-sm text-muted-foreground">
                            Quitaste todos los widgets. Usa “Agregar widget” para traer de vuelta los que quieras.
                        </p>
                    </div>
                )}
            </div>

            {/* Información de la clase: cerrada es una pestaña vertical en el borde derecho */}
            {infoOpen ? (
                <aside className="sticky top-0 w-72 shrink-0 rounded-lg border border-border bg-card">
                    <div className="flex items-center gap-2 p-4">
                        <Info className="size-4 text-muted-foreground" aria-hidden="true" />
                        <h3 className="flex-1 text-sm font-medium text-foreground">Información de la clase</h3>
                        <Button
                            type="button"
                            variant="ghost"
                            className="size-8 p-0 text-muted-foreground"
                            onClick={() => setInfoOpen(false)}
                            aria-label="Cerrar información de la clase"
                            aria-expanded
                        >
                            <PanelRightClose className="size-4" />
                        </Button>
                    </div>
                    <ClassInfoList clase={clase} />
                </aside>
            ) : (
                <button
                    type="button"
                    onClick={() => setInfoOpen(true)}
                    aria-expanded={false}
                    title="Abrir la información de la clase"
                    className={cn(
                        "sticky top-0 flex w-10 shrink-0 flex-col items-center gap-3 rounded-lg border border-border bg-card py-4 text-sm text-muted-foreground outline-none",
                        "transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    )}
                >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    <span className="[writing-mode:vertical-rl]">Información de la clase</span>
                </button>
            )}
        </div>
    )
}
