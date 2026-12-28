"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@workspace/ui/components/sheet"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    BookOpen,
    Users,
    GraduationCap,
    CalendarRange,
    Sparkles,
    Loader2,
    SlidersHorizontal,
    Building2,
    Copy,
    FilePlus2,
    Check,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useAcademicGrades, useCourseGroups } from "@/hooks/academic/use-academic-hierarchy"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import type { AcademicYear } from "@/types/academic-year"
import { sileo } from "sileo"

interface AcademicYearActivationSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    year: AcademicYear | null
    periodsCount?: number
    isWeights100?: boolean
}

function formatDate(dateStr?: string) {
    if (!dateStr) return "Sin definir"
    try {
        const parts = dateStr.split("-")
        if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
            const y = Number(parts[0])
            const m = parseInt(parts[1], 10) - 1
            const d = parseInt(parts[2], 10)
            const date = new Date(y, m, d)
            return date.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
        }
        return dateStr
    } catch {
        return dateStr
    }
}

export function AcademicYearActivationSheet({
    open,
    onOpenChange,
    year,
    periodsCount = 0,
    isWeights100 = false,
}: AcademicYearActivationSheetProps) {
    const router = useRouter()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const nanoId = activeWorkspace?.nanoId || ""
    const { setActiveYear } = useAcademicYears()
    const [isActivating, setIsActivating] = useState(false)
    const [configMode, setConfigMode] = useState<"copy_previous" | "new_structure">("copy_previous")

    // Consultas reales del sistema institucional
    const { data: curriculumData, isLoading: isCurriculumLoading } = useCurriculum()
    const { data: grades = [], isLoading: isGradesLoading } = useAcademicGrades()
    const { data: members = [], isLoading: isMembersLoading } = useWorkspaceMembers()
    const { data: courses = [], isLoading: isCoursesLoading } = useCourseGroups(year?.yearNumber, year?.id)

    if (!year) return null

    // Cálculo dinámico de conteos de requisitos reales
    const subjectsCount = (curriculumData?.areas || []).flatMap((a) => a.subjects || []).length
    const gradesCount = grades.length
    const teachersCount = members.length
    const coursesCount = courses.length
    const hasPeriodsReady = periodsCount > 0 && isWeights100

    // Checklist de los 6 componentes canónicos requeridos en Paso 3
    const checklistItems = [
        {
            id: "periods",
            title: "Periodos escolares",
            subtitle: hasPeriodsReady
                ? `${periodsCount} periodos configurados con el 100% de ponderación.`
                : periodsCount === 0
                    ? "Faltan periodos escolares por definir para este año."
                    : `Se registraron ${periodsCount} periodos pero la ponderación debe sumar 100%.`,
            isCompleted: hasPeriodsReady,
            isLoading: false,
            countText: hasPeriodsReady ? `${periodsCount} periodos (100%)` : periodsCount === 0 ? "Sin periodos" : `${periodsCount} periodos`,
            icon: CalendarRange,
            onAction: () => onOpenChange(false),
            actionLabel: "Configurar periodos",
        },
        {
            id: "grades",
            title: "Niveles y grados escolares",
            subtitle: gradesCount > 0
                ? `${gradesCount} grados académicos activos en la institución.`
                : "No hay grados académicos registrados aún.",
            isCompleted: gradesCount > 0,
            isLoading: isGradesLoading,
            countText: `${gradesCount} grados`,
            icon: GraduationCap,
            onAction: () => {
                onOpenChange(false)
                router.push(`/w/${nanoId}/academic/grades`)
            },
            actionLabel: "Ir a grados",
        },
        {
            id: "subjects",
            title: "Plan de estudios y asignaturas",
            subtitle: subjectsCount > 0
                ? `${subjectsCount} asignaturas y áreas curriculares estructuradas.`
                : "No se han creado áreas ni materias en el plan de estudios.",
            isCompleted: subjectsCount > 0,
            isLoading: isCurriculumLoading,
            countText: `${subjectsCount} asignaturas`,
            icon: BookOpen,
            onAction: () => {
                onOpenChange(false)
                router.push(`/w/${nanoId}/academic/subjects`)
            },
            actionLabel: "Ir a asignaturas",
        },
        {
            id: "evaluation",
            title: "Sistema y escala de evaluación",
            subtitle: "Escala estándar 1.0 a 5.0 con equivalencias cualitativas oficiales.",
            isCompleted: true,
            isLoading: false,
            countText: "Escala 1.0 - 5.0",
            icon: SlidersHorizontal,
            onAction: () => {
                onOpenChange(false)
                router.push(`/w/${nanoId}/academic/grading-scale`)
            },
            actionLabel: "Ver escala",
        },
        {
            id: "courses",
            title: "Cursos escolares",
            subtitle: coursesCount > 0
                ? `${coursesCount} cursos activos para este ciclo.`
                : "Aún no se han creado cursos para este año.",
            isCompleted: coursesCount > 0,
            isLoading: isCoursesLoading,
            countText: `${coursesCount} cursos`,
            icon: Building2,
            onAction: () => {
                onOpenChange(false)
                router.push(`/w/${nanoId}/academic/courses`)
            },
            actionLabel: "Ir a cursos",
        },
        {
            id: "teachers",
            title: "Docentes y asignación",
            subtitle: teachersCount > 0
                ? `${teachersCount} docentes o coordinadores vinculados al colegio.`
                : "No hay profesores vinculados al espacio de trabajo.",
            isCompleted: teachersCount > 0,
            isLoading: isMembersLoading,
            countText: `${teachersCount} docentes`,
            icon: Users,
            onAction: () => {
                onOpenChange(false)
                router.push(`/w/${nanoId}/academic/members`)
            },
            actionLabel: "Ir a docentes",
        },
    ]

    const completedCount = checklistItems.filter((item) => item.isCompleted).length
    const totalCount = checklistItems.length

    const handleActivateYear = async () => {
        if (!year) return
        try {
            setIsActivating(true)
            await setActiveYear(year.id)
            sileo.success({
                title: "Año lectivo abierto en preparación",
                description: `${year.name} está ahora habilitado. Puedes continuar completando salones, docentes y matrículas progresivamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "No se pudo abrir el año lectivo"
            sileo.error({
                title: "Error al abrir el año lectivo",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } finally {
            setIsActivating(false)
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="sm:min-w-xl"
            >
                {/* Cabecera del Sheet */}
                <SheetHeader className="">
                    <div className="">
                        <SheetTitle className="">
                            Apertura y configuración del año lectivo {year?.name}
                        </SheetTitle>
                        <SheetDescription className="">
                            Revisa qué componentes están listos y completa la configuración progresivamente.
                        </SheetDescription>
                    </div>
                </SheetHeader>

                {/* Contenido con Scroll de los 4 Pasos */}
                <div className="flex-1 overflow-y-auto px-6 py-3 space-y-6">

                    {/* PASO 1: Crear año lectivo */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary font-mono text-[11px] font-semibold border border-primary/20">
                                    1
                                </span>
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                                    Paso 1. Crear año lectivo
                                </h3>
                            </div>
                            <Badge
                                variant="outline"
                                className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-medium py-0 px-2"
                            >
                                <Check className="size-2.5 mr-1" />
                                Obligatorio (Completado)
                            </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed pl-7">
                            Nombre, fechas de inicio y finalización, y estructura de periodos.
                        </p>

                        <div className="ml-7 rounded-lg border border-border bg-card p-3.5 space-y-2.5">
                            <div className="grid grid-cols-2 gap-3 text-left">
                                <div className="space-y-0.5">
                                    <span className="text-[10px] font-medium text-muted-foreground uppercase">Denominación</span>
                                    <p className="text-xs font-semibold text-foreground">{year.name}</p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-[10px] font-medium text-muted-foreground uppercase">Año base</span>
                                    <p className="text-xs font-semibold text-foreground">{year.yearNumber}</p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-[10px] font-medium text-muted-foreground uppercase">Vigencia oficial</span>
                                    <p className="text-xs text-foreground font-mono text-[11px]">
                                        {formatDate(year.startDate)} — {formatDate(year.endDate)}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-[10px] font-medium text-muted-foreground uppercase">Estructura inicial</span>
                                    <p className="text-xs text-foreground">
                                        {periodsCount > 0 ? `${periodsCount} periodos definidos` : "Estructura personalizada"}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                    <CalendarRange className="size-3.5 text-muted-foreground" />
                                    <span>
                                        {periodsCount > 0
                                            ? `${periodsCount} periodos registrados (${isWeights100 ? "100% ponderación" : "Ponderación pendiente"})`
                                            : "Sin periodos definidos aún"}
                                    </span>
                                </div>
                                <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                                    {year.status === "active" ? "En curso" : "En preparación"}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {/* PASO 2: Elegir cómo configurarlo */}
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                            <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary font-mono text-[11px] font-semibold border border-primary/20">
                                2
                            </span>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                                Paso 2. Elegir cómo configurarlo
                            </h3>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed pl-7">
                            Copiar la estructura del año anterior o comenzar con una estructura nueva.
                        </p>

                        <div className="ml-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {/* Opción A: Copiar estructura del año anterior */}
                            <button
                                type="button"
                                onClick={() => setConfigMode("copy_previous")}
                                className={cn(
                                    "rounded-lg border p-3 text-left transition-all cursor-pointer space-y-1.5 relative",
                                    configMode === "copy_previous"
                                        ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                                        : "border-border bg-card text-muted-foreground hover:bg-muted/40"
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <Copy className="size-3.5 text-primary" />
                                        <span className="text-xs font-semibold text-foreground">
                                            Copiar del año anterior
                                        </span>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="text-[9px] py-0 px-1 border-primary/30 text-primary bg-primary/5"
                                    >
                                        Recomendado
                                    </Badge>
                                </div>
                                <p className="text-[11px] text-muted-foreground leading-snug">
                                    Mantiene los grados, asignaturas y esquemas curriculares existentes para este ciclo lectivo.
                                </p>
                            </button>

                            {/* Opción B: Comenzar con estructura nueva */}
                            <button
                                type="button"
                                onClick={() => setConfigMode("new_structure")}
                                className={cn(
                                    "rounded-lg border p-3 text-left transition-all cursor-pointer space-y-1.5 relative",
                                    configMode === "new_structure"
                                        ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                                        : "border-border bg-card text-muted-foreground hover:bg-muted/40"
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <FilePlus2 className="size-3.5 text-foreground/70" />
                                        <span className="text-xs font-semibold text-foreground">
                                            Estructura nueva
                                        </span>
                                    </div>
                                    {configMode === "new_structure" && (
                                        <span className="size-2 rounded-full bg-primary" />
                                    )}
                                </div>
                                <p className="text-[11px] text-muted-foreground leading-snug">
                                    Estructura desde cero los grados, asignaturas y salones de forma limpia e independiente.
                                </p>
                            </button>
                        </div>
                    </div>

                    {/* PASO 3: Revisar la configuración */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary font-mono text-[11px] font-semibold border border-primary/20">
                                    3
                                </span>
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                                    Paso 3. Revisar la configuración
                                </h3>
                            </div>
                            <span className="text-[11px] text-muted-foreground font-medium">
                                {completedCount} de {totalCount} listos
                            </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed pl-7">
                            Mostrar un checklist de periodos, grados, asignaturas, evaluación, cursos y docentes.
                        </p>

                        <div className="ml-7 space-y-2">
                            {checklistItems.map((item) => {
                                const Icon = item.icon
                                return (
                                    <div
                                        key={item.id}
                                        className="rounded-lg border border-border bg-card p-3 flex flex-col gap-2 transition-colors hover:border-border/80"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-2.5">
                                                <div
                                                    className={cn(
                                                        "size-7 rounded-md flex items-center justify-center shrink-0 border mt-0.5",
                                                        item.isCompleted
                                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                                            : "bg-muted text-muted-foreground border-border"
                                                    )}
                                                >
                                                    <Icon className="size-3.5" />
                                                </div>
                                                <div className="space-y-0.5">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-xs font-semibold text-foreground">
                                                            {item.title}
                                                        </span>
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                "text-[10px] py-0 px-1.5 font-normal",
                                                                item.isCompleted
                                                                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                                                    : "bg-muted/60 text-muted-foreground border-border"
                                                            )}
                                                        >
                                                            {item.countText}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                        {item.subtitle}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="shrink-0 pt-0.5">
                                                {item.isCompleted ? (
                                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                                ) : (
                                                    <AlertCircle className="size-4 text-muted-foreground" />
                                                )}
                                            </div>
                                        </div>

                                        <div className="pt-1 border-t border-border/50 flex justify-end">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={item.onAction}
                                                className="h-6 text-[11px] gap-1 px-2 text-muted-foreground hover:text-foreground cursor-pointer"
                                            >
                                                <span>{item.actionLabel}</span>
                                                <ArrowRight className="size-3" />
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* PASO 4: Abrir año lectivo */}
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                            <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary font-mono text-[11px] font-semibold border border-primary/20">
                                4
                            </span>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                                Paso 4. Abrir año lectivo
                            </h3>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed pl-7">
                            Crear el año en estado de preparación y permitir completar su configuración progresivamente.
                        </p>

                        <div className="ml-7 rounded-lg border border-border bg-muted/30 p-3.5 space-y-1.5">
                            <div className="flex items-center gap-2">
                                <Sparkles className="size-3.5 text-primary" />
                                <span className="text-xs font-semibold text-foreground">
                                    Configuración progresiva sin bloqueos
                                </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                Al abrir el año lectivo en estado de preparación, tu equipo podrá comenzar a matricular estudiantes, asignar docentes a cursos y ajustar el plan de estudios a su propio ritmo sin trabas burocráticas.
                            </p>
                        </div>
                    </div>

                </div>

                {/* Pie del Sheet con Acción de Apertura */}
                <SheetFooter className="p-4 border-t border-border bg-muted/20 flex flex-col gap-2">
                    {year.isCurrentActive ? (
                        <div className="w-full text-center py-1">
                            <div className="flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                                <CheckCircle2 className="size-3.5" />
                                <span>Este ciclo ya está establecido como año lectivo activo de la institución.</span>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2 w-full">
                            <Button
                                type="button"
                                onClick={handleActivateYear}
                                disabled={isActivating}
                                className="w-full text-xs h-9 gap-2 cursor-pointer"
                            >
                                {isActivating ? (
                                    <>
                                        <Loader2 className="size-3.5 animate-spin" />
                                        <span>Abriendo año lectivo...</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="size-3.5" />
                                        <span>Abrir año lectivo en preparación</span>
                                    </>
                                )}
                            </Button>
                            <p className="text-[11px] text-muted-foreground text-center">
                                Las clases, asistencias y planillas tomarán este año lectivo como ciclo activo institucional.
                            </p>
                        </div>
                    )}
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
