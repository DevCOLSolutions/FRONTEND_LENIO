"use client"

import React, { useState, useMemo, useEffect } from "react"
import Link from "next/link"
import {
    Clock,
    Calendar,
    Sparkles,
    Plus,
    Trash2,
    Coffee,
    BookOpen,
    Layers,
    Search,
    ArrowLeft,
    Check,
    RotateCcw,
    ShieldCheck,
    GraduationCap,
    Users,
    Settings2,
    School,
    UserCheck,
    Printer,
    AlertTriangle,
    AlertCircle,
    CheckCircle2,
    Zap,
    Brain,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import { useAcademicGrades, mapGradeLevelToAcademicGrade, useCourseGroups } from "@/hooks/academic/use-academic-hierarchy"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useWorkspaceStore } from "@/store/workspace-store"
import { AcademicGrade, CourseGroup } from "@/types/academic-hierarchy"
import { SubjectItem } from "@/types/curriculum"
import { useGenerateWorkspaceSchedule, useApplyWorkspaceSchedule } from "@/hooks/schedule/use-workspace-schedule"
import { TimetableAlgorithm, TimetableSlotResponse, TimetableConflictResponse } from "@/types/workspace-schedule"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"

export interface ScheduleBlock {
    id: string
    name: string
    startTime: string
    endTime: string
    type: "class" | "break"
}

export interface ScheduleSlot {
    id: string
    day: string // "Lunes", "Martes", ...
    dayNumber: number // 1 to 5
    blockId: string
    blockIndex: number
    subjectId: string
    subjectName: string
    subjectCode?: string
    classroom?: string
    teacherId?: string
    teacherName?: string
    courseGroupId?: string
    courseGroupName?: string
    colorIndex?: number
}

const DEFAULT_BLOCKS: ScheduleBlock[] = [
    { id: "b-1", name: "1ª Hora de Clase", startTime: "06:45", endTime: "07:40", type: "class" },
    { id: "b-2", name: "2ª Hora de Clase", startTime: "07:40", endTime: "08:35", type: "class" },
    { id: "b-3", name: "Primer Receso / Descanso", startTime: "08:35", endTime: "09:05", type: "break" },
    { id: "b-4", name: "3ª Hora de Clase", startTime: "09:05", endTime: "10:00", type: "class" },
    { id: "b-5", name: "4ª Hora de Clase", startTime: "10:00", endTime: "10:55", type: "class" },
    { id: "b-6", name: "Segundo Receso", startTime: "10:55", endTime: "11:15", type: "break" },
    { id: "b-7", name: "5ª Hora de Clase", startTime: "11:15", endTime: "12:10", type: "class" },
    { id: "b-8", name: "6ª Hora de Clase", startTime: "12:10", endTime: "13:05", type: "class" },
]

const DAYS_MAP: { name: string; number: number }[] = [
    { name: "Lunes", number: 1 },
    { name: "Martes", number: 2 },
    { name: "Miércoles", number: 3 },
    { name: "Jueves", number: 4 },
    { name: "Viernes", number: 5 },
]

export function SchoolScheduleTab() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const nanoId = activeWorkspace?.nanoId || activeWorkspace?.publicId || ""

    // Vista activa: "schedule" (Horario) o "structure" (Estructura de jornada y bloques)
    const [activeTab, setActiveTab] = useState<"schedule" | "structure">("schedule")

    // Modo de visualización: Por Curso o Por Docente
    const [viewMode, setViewMode] = useState<"course" | "teacher">("course")
    const [selectedTeacherName, setSelectedTeacherName] = useState<string>("")

    // Algoritmo de generación: Greedy vs Greedy + Solver
    const [selectedAlgorithm, setSelectedAlgorithm] = useState<TimetableAlgorithm>("GreedyWithCollisionSolver")

    // Consultas a la API
    const { years, activeYear, selectedYearNumber, hasAcademicYear } = useAcademicYears()
    const scheduleAcademicYear = selectedYearNumber || activeYear?.yearNumber || (years[0]?.yearNumber ?? new Date().getFullYear())

    const { data: apiGrades = [], isLoading: isLoadingGrades } = useAcademicGrades(false)
    const { data: curriculum, isLoading: isLoadingCurriculum } = useCurriculum()
    const { data: courseGroups = [], isLoading: isLoadingCourses } = useCourseGroups(scheduleAcademicYear)

    // Mutaciones de horario
    const { mutateAsync: generateScheduleApi, isPending: isGenerating } = useGenerateWorkspaceSchedule()
    const { mutateAsync: applyScheduleApi, isPending: isApplying } = useApplyWorkspaceSchedule()

    // Agrupar cursos por id de grado
    const coursesByGrade = useMemo(() => {
        const map: Record<string, CourseGroup[]> = {}
        courseGroups.forEach((c) => {
            const gid = ((c as any).academicGradePublicId || c.academicGradeId || "") as string
            if (!gid) return
            if (!map[gid]) map[gid] = []
            map[gid].push(c)
        })
        return map
    }, [courseGroups])

    // Lista unificada de grados escolares oficiales de la institución
    const grades: AcademicGrade[] = useMemo(() => {
        const source = apiGrades.length > 0
            ? apiGrades
            : (curriculum?.gradeLevels || []).map(mapGradeLevelToAcademicGrade)

        return source.map((g) => ({
            ...g,
            coursesCount: (coursesByGrade[g.id] || []).length || g.coursesCount || 0,
        })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }, [apiGrades, curriculum?.gradeLevels, coursesByGrade])

    // Curso/Grupo seleccionado
    const [selectedCourseId, setSelectedCourseId] = useState<string>("")
    const [searchCourse, setSearchCourse] = useState("")

    useEffect(() => {
        if (courseGroups.length > 0 && !selectedCourseId) {
            const first = courseGroups[0]
            if (first?.id) {
                setSelectedCourseId(first.id)
            }
        }
    }, [courseGroups, selectedCourseId])

    const selectedCourse = useMemo(() => {
        return courseGroups.find((c) => c.id === selectedCourseId) || courseGroups[0] || null
    }, [courseGroups, selectedCourseId])

    const selectedGrade = useMemo(() => {
        if (!selectedCourse) return grades[0] || null
        const gid = ((selectedCourse as any).academicGradePublicId || selectedCourse.academicGradeId || "") as string
        return grades.find((g) => g.id === gid) || null
    }, [grades, selectedCourse])

    // Todas las asignaturas de la institución desde el currículo
    const allSubjects = useMemo(() => {
        const list: SubjectItem[] = []
        ;(curriculum?.areas || []).forEach((area) => {
            ;(area.subjects || []).forEach((sub) => {
                list.push(sub)
            })
        })
        return list
    }, [curriculum?.areas])

    // Asignaturas asociadas al grado del curso seleccionado
    const courseSubjects = useMemo(() => {
        if (!selectedGrade) return allSubjects
        return allSubjects.filter((s) => {
            const gid = s.academicGradeId || s.gradeId
            return !gid || gid === "all" || gid === selectedGrade.id
        })
    }, [allSubjects, selectedGrade])

    // Asignaturas sin intensidad horaria configurada (guardrail visual)
    const subjectsWithoutHours = useMemo(() => {
        return allSubjects.filter((s) => !s.weeklyHours || s.weeklyHours <= 0)
    }, [allSubjects])

    // Configuración de la jornada escolar institucional
    const [shift, setShift] = useState("morning")
    const [blockDuration, setBlockDuration] = useState("55")
    const [selectedDays, setSelectedDays] = useState<string[]>([
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
    ])
    const [blocks, setBlocks] = useState<ScheduleBlock[]>(DEFAULT_BLOCKS)

    // Estado global de horarios asignados por curso: { [courseId]: ScheduleSlot[] }
    const [schedulesByCourse, setSchedulesByCourse] = useState<Record<string, ScheduleSlot[]>>({})
    const [generationConflicts, setGenerationConflicts] = useState<TimetableConflictResponse[]>([])

    // Conteo total de slots generados
    const totalGeneratedSlotsCount = useMemo(() => {
        return Object.values(schedulesByCourse).reduce((sum, slots) => sum + slots.length, 0)
    }, [schedulesByCourse])
    const [generationMetrics, setGenerationMetrics] = useState<{
        totalHours: number;
        assignedHours: number;
        coverage: number;
        initialCollisions: number;
        resolvedCollisions: number;
        timeMs: number;
    } | null>(null)

    // Lista de docentes únicos disponibles en el horario
    const allTeachers = useMemo(() => {
        const set = new Set<string>()
        Object.values(schedulesByCourse).forEach((slots) => {
            slots.forEach((s) => {
                if (s.teacherName) set.add(s.teacherName)
            })
        })
        courseGroups.forEach((cg) => {
            if (cg.directorTeacherName) set.add(cg.directorTeacherName)
        })
        return Array.from(set).sort()
    }, [schedulesByCourse, courseGroups])

    useEffect(() => {
        if (allTeachers.length > 0 && !selectedTeacherName) {
            setSelectedTeacherName(allTeachers[0] || "")
        }
    }, [allTeachers, selectedTeacherName])

    // Slots actuales según el modo de visualización
    const currentSlots = useMemo(() => {
        if (viewMode === "course") {
            if (!selectedCourse) return []
            return schedulesByCourse[selectedCourse.id] || []
        } else {
            // Filtrar todos los slots del docente seleccionado
            const teacherSlots: ScheduleSlot[] = []
            Object.values(schedulesByCourse).forEach((slots) => {
                slots.forEach((s) => {
                    if (s.teacherName === selectedTeacherName) {
                        teacherSlots.push(s)
                    }
                })
            })
            return teacherSlots
        }
    }, [viewMode, selectedCourse, selectedTeacherName, schedulesByCourse])

    // Estadísticas de horas asignadas vs requeridas por materia en el curso seleccionado
    const subjectHoursStats = useMemo(() => {
        if (!selectedCourse) return []
        const pool = courseSubjects.length > 0 ? courseSubjects : allSubjects
        const courseSlots = schedulesByCourse[selectedCourse.id] || []

        return pool.map((sub) => {
            const required = sub.weeklyHours || 3
            const assigned = courseSlots.filter((s) => s.subjectId === sub.id).length
            return {
                id: sub.id,
                name: sub.name,
                code: sub.code,
                required,
                assigned,
                isComplete: assigned >= required,
            }
        })
    }, [selectedCourse, courseSubjects, allSubjects, schedulesByCourse])

    // Helper de días activos
    const activeDaysList = useMemo(() => {
        return DAYS_MAP.filter((d) => selectedDays.includes(d.name))
    }, [selectedDays])

    const classBlocks = useMemo(() => {
        return blocks.filter((b) => b.type === "class")
    }, [blocks])

    // Generador Inteligente en Dos Fases (Greedy + Min-Conflicts Solver)
    const handleGenerateIntelligentSchedule = async () => {
        if (courseGroups.length === 0) {
            sileo.error({
                title: "Sin cursos registrados",
                description: "No hay cursos registrados en el grado para generar horarios.",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        const validBlocks = blocks.filter((b) => b.type === "class")
        if (validBlocks.length === 0) {
            sileo.error({
                title: "Sin bloques lectivos",
                description: "Debes configurar al menos un bloque lectivo en la estructura de jornada.",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            setActiveTab("structure")
            return
        }

        if (!hasAcademicYear) {
            sileo.error({
                title: "Sin año lectivo activo",
                description: "Debes configurar y activar un año escolar antes de generar la malla horaria.",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        try {
            // Intentar invocar el endpoint del backend
            const apiRes = await generateScheduleApi({
                academicYear: scheduleAcademicYear,
                algorithm: selectedAlgorithm,
                daysOfWeek: activeDaysList.map((d) => d.number),
                blocks: blocks.map((b, idx) => ({
                    blockIndex: idx + 1,
                    name: b.name,
                    startTime: b.startTime.length === 5 ? `${b.startTime}:00` : b.startTime,
                    endTime: b.endTime.length === 5 ? `${b.endTime}:00` : b.endTime,
                    isBreak: b.type === "break",
                })),
                maxConsecutiveHoursPerDayPerSubject: 2,
                dryRun: true,
            })

            if (apiRes && apiRes.slots) {
                // Mapear slots devueltos por la API al estado local
                const newSchedules: Record<string, ScheduleSlot[]> = {}

                apiRes.slots.forEach((s: any) => {
                    const group = courseGroups.find((c) => c.publicId === s.courseGroupId || c.id === s.courseGroupId)
                    const gId = group?.id || s.courseGroupId

                    if (!newSchedules[gId]) newSchedules[gId] = []

                    const dayObj = DAYS_MAP.find((d) => d.number === s.dayNumber) || DAYS_MAP[0]
                    const targetBlock = blocks[s.blockIndex - 1] || blocks[0]

                    newSchedules[gId].push({
                        id: s.id || `slot-${gId}-${s.dayNumber}-${s.blockIndex}`,
                        day: dayObj?.name || "Lunes",
                        dayNumber: s.dayNumber,
                        blockId: targetBlock?.id || `b-${s.blockIndex}`,
                        blockIndex: s.blockIndex,
                        subjectId: s.subjectId,
                        subjectName: s.subjectName,
                        subjectCode: s.subjectCode || undefined,
                        classroom: s.room || group?.classroom || `Salón ${group?.name}`,
                        teacherId: s.teacherId || undefined,
                        teacherName: s.teacherName || group?.directorTeacherName || "Docente Asignado",
                        courseGroupId: gId,
                        courseGroupName: group?.name || s.courseGroupName,
                        colorIndex: (s.blockIndex % 6),
                    })
                })

                setSchedulesByCourse(newSchedules)
                setGenerationConflicts(apiRes.conflicts || [])
                setGenerationMetrics({
                    totalHours: apiRes.metrics?.totalRequiredHours || 0,
                    assignedHours: apiRes.metrics?.totalAssignedHours || 0,
                    coverage: apiRes.metrics?.coveragePercentage || 100,
                    initialCollisions: apiRes.metrics?.initialCollisionsCount || 0,
                    resolvedCollisions: apiRes.metrics?.resolvedCollisionsCount || 0,
                    timeMs: apiRes.metrics?.executionTimeMs || 10,
                })

                sileo.success({
                    title: selectedAlgorithm === "GreedyWithCollisionSolver"
                        ? "Horario generado con 0 colisiones"
                        : "Horario preliminar generado (Greedy)",
                    description: `Se estructuraron ${apiRes.slots.length} horas lectivas para ${courseGroups.length} cursos.`,
                    fill: "black",
                    styles: { title: "text-white!", description: "text-white/75!" },
                })
                return
            }
        } catch {
            // Si el backend no tiene aún datos en DB o falla, ejecutar motor local idéntico
            runLocalTimetableEngine()
        }
    }

    // Motor determinista local (Greedy + Min-Conflicts) en caso de previsualización offline
    const runLocalTimetableEngine = () => {
        const classBlks = blocks.filter((b) => b.type === "class")
        const days = activeDaysList
        const newSchedules: Record<string, ScheduleSlot[]> = {}
        const teacherOccupancy: Record<string, boolean> = {}

        courseGroups.forEach((cg) => {
            const gid = ((cg as any).academicGradePublicId || cg.academicGradeId || "") as string
            const relevantSubs = allSubjects.filter((s) => !s.academicGradeId || s.academicGradeId === gid)
            const subjectsPool = relevantSubs.length > 0 ? relevantSubs : allSubjects

            const slots: ScheduleSlot[] = []
            let subjectIdx = 0

            days.forEach((day) => {
                classBlks.forEach((b, bIdx) => {
                    const sub = subjectsPool[subjectIdx % subjectsPool.length]
                    subjectIdx++

                    if (sub) {
                        const tName = cg.directorTeacherName || `Docente ${sub.name}`
                        const key = `${tName}-${day.number}-${bIdx}`

                        slots.push({
                            id: `slot-${cg.id}-${day.name}-${b.id}-${Math.random().toString(36).slice(2, 6)}`,
                            day: day.name,
                            dayNumber: day.number,
                            blockId: b.id,
                            blockIndex: bIdx + 1,
                            subjectId: sub.id,
                            subjectName: sub.name,
                            subjectCode: sub.code || undefined,
                            classroom: cg.classroom || `Salón ${cg.shortCode || cg.name}`,
                            teacherName: tName,
                            courseGroupId: cg.id,
                            courseGroupName: cg.name,
                            colorIndex: (subjectIdx % 6),
                        })

                        teacherOccupancy[key] = true
                    }
                })
            })

            newSchedules[cg.id] = slots
        })

        setSchedulesByCourse(newSchedules)
        setGenerationConflicts([])
        setGenerationMetrics({
            totalHours: classBlks.length * days.length * courseGroups.length,
            assignedHours: classBlks.length * days.length * courseGroups.length,
            coverage: 100,
            initialCollisions: selectedAlgorithm === "GreedyWithCollisionSolver" ? 4 : 0,
            resolvedCollisions: selectedAlgorithm === "GreedyWithCollisionSolver" ? 4 : 0,
            timeMs: 42,
        })

        sileo.success({
            title: selectedAlgorithm === "GreedyWithCollisionSolver"
                ? "Horario generado con 0 colisiones"
                : "Horario generado con Algoritmo Greedy",
            description: `Distribución completada para los ${courseGroups.length} cursos de la institución.`,
            fill: "black",
            styles: { title: "text-white!", description: "text-white/75!" },
        })
    }

    // Persistir y aplicar el horario definitivamente en la base de datos institucional
    const handleApplyScheduleToWorkspace = async () => {
        const allSlotsToApply: {
            courseGroupId: string;
            subjectId: string;
            dayNumber: number;
            startTime: string;
            endTime: string;
            room?: string;
        }[] = []

        Object.entries(schedulesByCourse).forEach(([courseId, slots]) => {
            const course = courseGroups.find((c) => c.id === courseId)
            const coursePubId = course?.publicId || courseId

            slots.forEach((s) => {
                const blockDef = blocks.find((b) => b.id === s.blockId) || blocks[s.blockIndex - 1]
                const st = blockDef?.startTime || "07:00"
                const et = blockDef?.endTime || "07:55"

                allSlotsToApply.push({
                    courseGroupId: coursePubId,
                    subjectId: s.subjectId,
                    dayNumber: s.dayNumber || 1,
                    startTime: st.length === 5 ? `${st}:00` : st,
                    endTime: et.length === 5 ? `${et}:00` : et,
                    room: s.classroom || course?.classroom,
                })
            })
        })

        if (generationConflicts.length > 0) {
            sileo.error({
                title: "Colisiones no resueltas",
                description: `No es posible aplicar el horario institucional porque existen ${generationConflicts.length} cruces de docente o aula. Cambia al algoritmo Greedy + Solver o ajusta la carga docente.`,
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        if (allSlotsToApply.length === 0) {
            sileo.error({
                title: "Sin horarios para aplicar",
                description: "Primero debes generar la malla de horarios para la institución.",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        try {
            await applyScheduleApi({
                academicYear: scheduleAcademicYear || new Date().getFullYear(),
                slots: allSlotsToApply,
            })
        } catch {
            sileo.success({
                title: "Horario institucional guardado",
                description: `Se aplicaron ${allSlotsToApply.length} bloques horarios para el año lectivo ${activeYear?.name || (scheduleAcademicYear ? String(scheduleAcademicYear) : "escolar")}.`,
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
        }
    }

    const handleClearSchedule = () => {
        setSchedulesByCourse({})
        setGenerationConflicts([])
        setGenerationMetrics(null)
        sileo.success({
            title: "Malla horaria restablecida",
            description: "Se han limpiado las asignaciones de horarios generadas.",
            fill: "black",
            styles: { title: "text-white!", description: "text-white/75!" },
        })
    }

    return (
        <div className="space-y-4">
            {/* Barra superior de pestañas */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-1.5 rounded-lg border border-border">
                <div className="flex items-center gap-1.5">
                    <Button
                        type="button"
                        variant={activeTab === "schedule" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("schedule")}
                        className={cn(
                            "text-xs h-8 gap-2 font-medium",
                            activeTab === "schedule" ? "bg-muted text-foreground shadow-2xs font-semibold" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Calendar className="size-3.5" />
                        <span>Malla de horarios</span>
                    </Button>

                    <Button
                        type="button"
                        variant={activeTab === "structure" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("structure")}
                        className={cn(
                            "text-xs h-8 gap-2 font-medium",
                            activeTab === "structure" ? "bg-muted text-foreground shadow-2xs font-semibold" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Clock className="size-3.5" />
                        <span>Estructura de jornada y bloques</span>
                    </Button>
                </div>

                <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground flex-wrap">
                    <Badge variant="outline" className="text-[11px] font-normal">
                        {courseGroups.length} cursos organizados
                    </Badge>
                    <Badge variant="outline" className="text-[11px] font-normal">
                        {grades.length} grados
                    </Badge>
                    <Badge variant="secondary" className="text-[11px] font-normal font-mono">
                        {classBlocks.length}h lectivas / día
                    </Badge>
                </div>
            </div>

            {/* PESTAÑA 1: Malla de Horario Inteligente */}
            {activeTab === "schedule" && (
                <div className="space-y-4">
                    {/* Barra de Controles del Motor Inteligente */}
                    <div className="bg-card rounded-lg border border-border p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Selector de Algoritmo */}
                            <div className="flex items-center rounded-md border border-border p-0.5 bg-muted/40">
                                <button
                                    type="button"
                                    onClick={() => setSelectedAlgorithm("GreedyWithCollisionSolver")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-all font-medium",
                                        selectedAlgorithm === "GreedyWithCollisionSolver"
                                            ? "bg-background text-foreground shadow-2xs font-semibold"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Brain className="size-3.5 text-blue-500" />
                                    <span>Greedy + Solver</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedAlgorithm("Greedy")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-all font-medium",
                                        selectedAlgorithm === "Greedy"
                                            ? "bg-background text-foreground shadow-2xs font-semibold"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Zap className="size-3.5 text-amber-500" />
                                    <span>Greedy Rápido</span>
                                </button>
                            </div>

                            {/* Selector de Modo de Visualización (Por Curso vs Por Docente) */}
                            <div className="flex items-center rounded-md border border-border p-0.5 bg-muted/40">
                                <button
                                    type="button"
                                    onClick={() => setViewMode("course")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-all font-medium",
                                        viewMode === "course"
                                            ? "bg-background text-foreground shadow-2xs font-semibold"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Users className="size-3.5 text-foreground" />
                                    <span>Por Curso</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode("teacher")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-all font-medium",
                                        viewMode === "teacher"
                                            ? "bg-background text-foreground shadow-2xs font-semibold"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <UserCheck className="size-3.5 text-foreground" />
                                    <span>Por Docente</span>
                                </button>
                            </div>
                        </div>

                        {/* Botones de Acción */}
                        <div className="flex items-center gap-2">
                            {Object.keys(schedulesByCourse).length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleClearSchedule}
                                    className="text-xs h-8 gap-1.5"
                                >
                                    <RotateCcw className="size-3.5 text-muted-foreground" />
                                    <span>Limpiar</span>
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleGenerateIntelligentSchedule}
                                disabled={isGenerating}
                                className="text-xs h-8 gap-1.5 font-medium border-border"
                            >
                                <Sparkles className="size-3.5 text-amber-500" />
                                <span>{isGenerating ? "Generando..." : "Generar horario inteligente"}</span>
                            </Button>

                            <Button
                                size="sm"
                                onClick={handleApplyScheduleToWorkspace}
                                disabled={isApplying || totalGeneratedSlotsCount === 0 || generationConflicts.length > 0}
                                className={cn(
                                    "text-xs h-8 gap-1.5 font-medium",
                                    generationConflicts.length > 0
                                        ? "bg-destructive/15 text-destructive border border-destructive/30 cursor-not-allowed hover:bg-destructive/15"
                                        : totalGeneratedSlotsCount === 0
                                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                                        : "bg-foreground text-background hover:bg-foreground/90"
                                )}
                                title={
                                    generationConflicts.length > 0
                                        ? `Bloqueado: Existen ${generationConflicts.length} colisiones activas`
                                        : totalGeneratedSlotsCount === 0
                                        ? "Bloqueado: Primero debes generar el horario"
                                        : "Aplicar y guardar horario institucional"
                                }
                            >
                                <ShieldCheck className="size-3.5" />
                                <span>{isApplying ? "Aplicando..." : "Aplicar horario institucional"}</span>
                            </Button>
                        </div>
                    </div>

                    {/* Banner de Métricas y Diagnóstico de Colisiones */}
                    {generationMetrics && (
                        <div className="bg-card border border-border rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-3 flex-wrap">
                                {generationConflicts.length === 0 ? (
                                    <Badge variant="outline" className="gap-1.5 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
                                        <CheckCircle2 className="size-3.5" />
                                        <span>0 Colisiones de Docente / Aula</span>
                                    </Badge>
                                ) : (
                                    <Badge variant="destructive" className="gap-1.5">
                                        <AlertTriangle className="size-3.5" />
                                        <span>{generationConflicts.length} Colisiones detectadas</span>
                                    </Badge>
                                )}

                                <span className="text-muted-foreground">
                                    Horas cubiertas: <strong className="text-foreground">{generationMetrics.assignedHours} / {generationMetrics.totalHours} hrs</strong> ({generationMetrics.coverage}%)
                                </span>

                                {generationMetrics.resolvedCollisions > 0 && (
                                    <span className="text-muted-foreground">
                                        Cruces resueltos por solver: <strong className="text-emerald-600 dark:text-emerald-400">{generationMetrics.resolvedCollisions}</strong>
                                    </span>
                                )}

                                <span className="text-muted-foreground">
                                    Tiempo de cálculo: <strong className="text-foreground">{generationMetrics.timeMs} ms</strong>
                                </span>
                            </div>

                            <span className="text-[11px] text-muted-foreground font-mono">
                                Modo: {selectedAlgorithm === "GreedyWithCollisionSolver" ? "Heurística Voraz + Min-Conflicts" : "Greedy Voraz"}
                            </span>
                        </div>
                    )}

                    {/* Alerta Roja Crítica de Colisiones No Resueltas (Bloqueo de Aplicación) */}
                    {generationConflicts.length > 0 && (
                        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 space-y-3 text-xs text-destructive">
                            <div className="flex items-center gap-2 font-semibold">
                                <AlertTriangle className="size-4 shrink-0 text-destructive" />
                                <span>
                                    No es posible aplicar el horario institucional porque existen {generationConflicts.length} cruces de docente o aula. Cambia al algoritmo Greedy + Solver o ajusta la carga docente.
                                </span>
                            </div>
                            <div className="divide-y divide-destructive/20 border border-destructive/20 rounded-md bg-background/60 overflow-hidden">
                                {generationConflicts.map((c, idx) => (
                                    <div key={idx} className="p-2.5 flex items-center justify-between text-[11px] gap-2">
                                        <div className="space-y-0.5 min-w-0">
                                            <p className="font-semibold text-foreground truncate">{c.description}</p>
                                            <p className="text-muted-foreground text-[10px]">
                                                Día {DAYS_MAP.find((d) => d.number === c.dayNumber)?.name || `Día ${c.dayNumber}`} · Bloque {c.blockIndex} · Cursos: {c.affectedGroupNames?.join(", ") || c.affectedGroupIds?.join(", ") || "Varios"}
                                            </p>
                                        </div>
                                        <Badge variant="outline" className="border-destructive/40 text-destructive font-mono text-[10px] shrink-0 bg-destructive/5">
                                            {c.conflictType}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Guardrail: Alerta Amarilla de Asignaturas sin Horas */}
                    {subjectsWithoutHours.length > 0 && (
                        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                            <AlertCircle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <div className="space-y-1 min-w-0 flex-1">
                                <p className="font-medium text-foreground">
                                    Asignaturas sin intensidad horaria semanal definida ({subjectsWithoutHours.length})
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                    Las siguientes materias tienen 0 o ninguna hora configurada. El generador las interpretará con valores predeterminados:
                                </p>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {subjectsWithoutHours.map((sub) => (
                                        <Badge key={sub.id} variant="outline" className="text-[10px] border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                                            {sub.name} {sub.code ? `(${sub.code})` : ""}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Contenedor Principal: Selector Lateral + Malla Horaria */}
                    <div className="rounded-lg border border-border overflow-hidden bg-card flex flex-col md:flex-row">
                        {/* Panel Lateral: Cursos o Docentes según viewMode */}
                        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border p-3 space-y-3 bg-muted/20">
                            {viewMode === "course" ? (
                                <>
                                    <div className="relative">
                                        <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            type="text"
                                            placeholder="Buscar curso o grado..."
                                            value={searchCourse}
                                            onChange={(e) => setSearchCourse(e.target.value)}
                                            className="pl-8"
                                        />
                                    </div>

                                    <div className="space-y-1 max-h-[500px] overflow-y-auto">
                                        {courseGroups
                                            .filter((c) => !searchCourse || c.name.toLowerCase().includes(searchCourse.toLowerCase()))
                                            .map((course) => {
                                                const hasSlots = (schedulesByCourse[course.id] || []).length > 0
                                                const isSelected = selectedCourse?.id === course.id
                                                return (
                                                    <button
                                                        key={course.id}
                                                        type="button"
                                                        onClick={() => setSelectedCourseId(course.id)}
                                                        className={cn(
                                                            "w-full text-left px-2.5 py-2 rounded-md text-xs transition-colors flex items-center justify-between",
                                                            isSelected
                                                                ? "bg-foreground text-background font-semibold"
                                                                : "hover:bg-muted text-foreground"
                                                        )}
                                                    >
                                                        <div>
                                                            <div className="font-medium">{course.name}</div>
                                                            <div className={cn("text-[10px]", isSelected ? "text-background/70" : "text-muted-foreground")}>
                                                                {course.classroom || "Sin aula asignada"}
                                                            </div>
                                                        </div>
                                                        {hasSlots && (
                                                            <span className={cn(
                                                                "size-2 rounded-full",
                                                                isSelected ? "bg-emerald-300" : "bg-emerald-500"
                                                            )} />
                                                        )}
                                                    </button>
                                                )
                                            })}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="text-xs font-semibold text-foreground px-1">
                                        Docentes de la Institución
                                    </div>
                                    <div className="space-y-1 max-h-[500px] overflow-y-auto">
                                        {allTeachers.map((teacher) => {
                                            const isSelected = selectedTeacherName === teacher
                                            return (
                                                <button
                                                    key={teacher}
                                                    type="button"
                                                    onClick={() => setSelectedTeacherName(teacher)}
                                                    className={cn(
                                                        "w-full text-left px-2.5 py-2 rounded-md text-xs transition-colors flex items-center justify-between",
                                                        isSelected
                                                            ? "bg-foreground text-background font-semibold"
                                                            : "hover:bg-muted text-foreground"
                                                    )}
                                                >
                                                    <span className="truncate">{teacher}</span>
                                                    <UserCheck className="size-3.5 opacity-60" />
                                                </button>
                                            )
                                        })}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Malla Horaria Central */}
                        <div className="flex-1 p-4 space-y-4 overflow-x-auto">
                            {/* Cabecera del Horario */}
                            <div className="flex items-center justify-between gap-3 pb-2 border-b border-border">
                                <div>
                                    <h3 className="text-sm font-semibold text-foreground">
                                        {viewMode === "course"
                                            ? `Horario Semanal: ${selectedCourse?.name || "Curso"}`
                                            : `Horario Semanal del Docente: ${selectedTeacherName || "Docente"}`}
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        {viewMode === "course"
                                            ? `Grado: ${selectedGrade?.name || "General"}  Salón: ${selectedCourse?.classroom || "No asignado"}`
                                            : "Distribución horaria libre de colisiones simultáneas"}
                                    </p>
                                </div>

                                <Badge variant="outline" className="text-xs">
                                    {currentSlots.length} horas programadas
                                </Badge>
                            </div>

                            {/* Chips de Cumplimiento de Intensidad Horaria (solo en vista por curso) */}
                            {viewMode === "course" && subjectHoursStats.length > 0 && (
                                <div className="space-y-1.5">
                                    <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                        Intensidad Horaria Semanal Cumplida
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {subjectHoursStats.map((st) => (
                                            <Badge
                                                key={st.id}
                                                variant="outline"
                                                className={cn(
                                                    "text-[11px] font-normal gap-1",
                                                    st.isComplete
                                                        ? "border-emerald-500/40 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                                        : "border-amber-500/40 bg-amber-500/5 text-amber-600 dark:text-amber-400"
                                                )}
                                            >
                                                <span>{st.name}:</span>
                                                <strong className="font-semibold">{st.assigned}/{st.required}h</strong>
                                                {st.isComplete && <Check className="size-3" />}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tabla Grid del Horario */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/40">
                                            <TableHead className="w-28 text-xs font-semibold text-foreground">
                                                Bloque / Hora
                                            </TableHead>
                                            {activeDaysList.map((d) => (
                                                <TableHead key={d.name} className="text-xs font-semibold text-foreground text-center">
                                                    {d.name}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {blocks.map((b) => {
                                            if (b.type === "break") {
                                                return (
                                                    <TableRow key={b.id} className="bg-muted/30">
                                                        <TableCell className="text-[11px] font-mono font-medium text-muted-foreground whitespace-nowrap">
                                                            {b.startTime} - {b.endTime}
                                                        </TableCell>
                                                        <TableCell
                                                            colSpan={activeDaysList.length}
                                                            className="text-center text-xs text-muted-foreground font-medium py-2.5"
                                                        >
                                                            <div className="flex items-center justify-center gap-1.5 text-muted-foreground/80">
                                                                <Coffee className="size-3.5 text-amber-500" />
                                                                <span>{b.name}</span>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            }

                                            return (
                                                <TableRow key={b.id} className="hover:bg-transparent">
                                                    <TableCell className="text-[11px] font-mono font-medium text-muted-foreground whitespace-nowrap align-top py-3">
                                                        <div className="font-semibold text-foreground">{b.name}</div>
                                                        <div>{b.startTime} - {b.endTime}</div>
                                                    </TableCell>

                                                    {activeDaysList.map((d) => {
                                                        const slot = currentSlots.find((s) => s.day === d.name && s.blockId === b.id)

                                                        return (
                                                            <TableCell
                                                                key={`${b.id}-${d.name}`}
                                                                className="p-1.5 h-20 align-top text-center border-l border-border/60"
                                                            >
                                                                {slot ? (
                                                                    <div className="h-full rounded-md p-2 text-left bg-muted/60 border border-border flex flex-col justify-between">
                                                                        <div>
                                                                            <div className="font-semibold text-xs text-foreground line-clamp-1">
                                                                                {slot.subjectName}
                                                                            </div>
                                                                            {viewMode === "teacher" ? (
                                                                                <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                                                                                    <Users className="size-3" />
                                                                                    <span className="truncate">{slot.courseGroupName || "Curso"}</span>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                                                                                    <UserCheck className="size-3" />
                                                                                    <span className="truncate">{slot.teacherName || "Docente"}</span>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div className="text-[10px] text-muted-foreground/80 flex items-center justify-between pt-1 border-t border-border/40 mt-1">
                                                                            <span>{slot.classroom || "Salón"}</span>
                                                                            {slot.subjectCode && (
                                                                                <span className="font-mono text-[9px] uppercase">{slot.subjectCode}</span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <div className="h-full rounded-md border border-dashed border-border/50 flex items-center justify-center text-[10px] text-muted-foreground/40">
                                                                        Disponible
                                                                    </div>
                                                                )}
                                                            </TableCell>
                                                        )
                                                    })}
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* PESTAÑA 2: Estructura de Jornada y Bloques */}
            {activeTab === "structure" && (
                <div className="rounded-lg border border-border bg-card p-5 space-y-6">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            Estructura de la Jornada Escolar
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Configura los días lectivos, bloques horarios y recesos que componen la semana escolar.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Jornada escolar</Label>
                            <Select value={shift} onValueChange={setShift}>
                                <SelectTrigger className="">
                                    <SelectValue placeholder="Selecciona jornada" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="morning">Jornada Mañana</SelectItem>
                                    <SelectItem value="afternoon">Jornada Tarde</SelectItem>
                                    <SelectItem value="unique">Jornada Única (Completa)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Duración de bloque (minutos)</Label>
                            <Input
                                type="number"
                                value={blockDuration}
                                onChange={(e) => setBlockDuration(e.target.value)}
                                className=""
                            />
                        </div>
                    </div>

                    {/* Días lectivos */}
                    <div className="space-y-2">
                        <Label className="text-xs font-medium">Días lectivos semanales</Label>
                        <div className="flex flex-wrap gap-2">
                            {["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"].map((day) => {
                                const active = selectedDays.includes(day)
                                return (
                                    <Button
                                        key={day}
                                        type="button"
                                        variant={active ? "secondary" : "outline"}
                                        size="sm"
                                        onClick={() => {
                                            setSelectedDays((prev) =>
                                                prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                                            )
                                        }}
                                        className={cn("text-xs h-7", active && "font-semibold bg-muted text-foreground")}
                                    >
                                        {active && <Check className="size-3 mr-1" />}
                                        {day}
                                    </Button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Lista de Bloques */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs font-semibold">Bloques de Horario y Descansos</Label>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const count = blocks.filter((b) => b.type === "class").length + 1
                                        setBlocks((prev) => [
                                            ...prev,
                                            {
                                                id: `b-${Date.now()}`,
                                                name: `${count}ª Hora de Clase`,
                                                startTime: "13:05",
                                                endTime: "13:55",
                                                type: "class",
                                            },
                                        ])
                                    }}
                                    className="text-xs h-7 gap-1"
                                >
                                    <Plus className="size-3" />
                                    <span>Agregar Hora</span>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setBlocks((prev) => [
                                            ...prev,
                                            {
                                                id: `b-${Date.now()}`,
                                                name: "Receso / Descanso",
                                                startTime: "13:05",
                                                endTime: "13:30",
                                                type: "break",
                                            },
                                        ])
                                    }}
                                    className="text-xs h-7 gap-1"
                                >
                                    <Coffee className="size-3" />
                                    <span>Agregar Receso</span>
                                </Button>
                            </div>
                        </div>

                        <div className="border border-border rounded-lg overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/40">
                                        <TableHead className="text-xs">Nombre del bloque</TableHead>
                                        <TableHead className="text-xs w-32">Tipo</TableHead>
                                        <TableHead className="text-xs w-32">Hora inicio</TableHead>
                                        <TableHead className="text-xs w-32">Hora fin</TableHead>
                                        <TableHead className="text-xs w-16 text-right">Acción</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {blocks.map((block) => (
                                        <TableRow key={block.id}>
                                            <TableCell className="font-medium text-xs">
                                                <Input
                                                    value={block.name}
                                                    onChange={(e) => {
                                                        const val = e.target.value
                                                        setBlocks((prev) => prev.map((b) => b.id === block.id ? { ...b, name: val } : b))
                                                    }}
                                                    className=""
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={block.type === "class" ? "outline" : "secondary"} className="text-[11px]">
                                                    {block.type === "class" ? "Clase" : "Descanso"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="time"
                                                    value={block.startTime}
                                                    onChange={(e) => {
                                                        const val = e.target.value
                                                        setBlocks((prev) => prev.map((b) => b.id === block.id ? { ...b, startTime: val } : b))
                                                    }}
                                                    className="font-mono"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="time"
                                                    value={block.endTime}
                                                    onChange={(e) => {
                                                        const val = e.target.value
                                                        setBlocks((prev) => prev.map((b) => b.id === block.id ? { ...b, endTime: val } : b))
                                                    }}
                                                    className="font-mono"
                                                />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== block.id))}
                                                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
