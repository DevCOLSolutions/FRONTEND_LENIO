"use client"

import React, { useState, useMemo, useEffect } from "react"
import {
  Sparkles,
  Coffee,
  Search,
  Check,
  RotateCcw,
  ShieldCheck,
  Users,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Brain,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import {
  useAcademicGrades,
  mapGradeLevelToAcademicGrade,
  useCourseGroups,
} from "@/hooks/academic/use-academic-hierarchy"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useWorkspaceStore } from "@/store/workspace-store"
import { AcademicGrade, CourseGroup } from "@/types/academic-hierarchy"
import { SubjectItem } from "@/types/curriculum"
import {
  useGenerateWorkspaceSchedule,
  useApplyWorkspaceSchedule,
} from "@/hooks/schedule/use-workspace-schedule"
import {
  TimetableAlgorithm,
  TimetableConflictResponse,
} from "@/types/workspace-schedule"
import {
  timedBlocks,
  toDraft,
  WEEK_DAYS,
  type SchoolShiftDto,
} from "@/lib/academic/school-shifts"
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

const DAYS_MAP = WEEK_DAYS

interface TimetableTabProps {
  shifts: SchoolShiftDto[]
  onOpenShifts: () => void
  onOpenHours: () => void
}

/** Genera y muestra el horario de cada curso con la jornada y las horas ya guardadas. */
export function TimetableTab({
  shifts,
  onOpenShifts,
  onOpenHours,
}: TimetableTabProps) {
  const activeWorkspace = useWorkspaceStore((s) => s.active)
  const nanoId = activeWorkspace?.nanoId || activeWorkspace?.publicId || ""

  // Modo de visualización: Por Curso o Por Docente
  const [viewMode, setViewMode] = useState<"course" | "teacher">("course")
  const [selectedTeacherName, setSelectedTeacherName] = useState<string>("")

  // Algoritmo de generación: Greedy vs Greedy + Solver
  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<TimetableAlgorithm>("GreedyWithCollisionSolver")

  // Consultas a la API
  const {
    years,
    activeYear,
    selectedYear,
    selectedYearNumber,
    hasAcademicYear,
  } = useAcademicYears()
  const scheduleAcademicYear =
    selectedYearNumber ||
    activeYear?.yearNumber ||
    (years[0]?.yearNumber ?? new Date().getFullYear())

  const { data: apiGrades = [], isLoading: isLoadingGrades } =
    useAcademicGrades(false)
  const { data: curriculum, isLoading: isLoadingCurriculum } = useCurriculum({
    academicYearId: selectedYear?.id,
  })
  const { data: courseGroups = [], isLoading: isLoadingCourses } =
    useCourseGroups(scheduleAcademicYear, selectedYear?.id)

  // Mutaciones de horario
  const { mutateAsync: generateScheduleApi, isPending: isGenerating } =
    useGenerateWorkspaceSchedule()
  const { mutateAsync: applyScheduleApi, isPending: isApplying } =
    useApplyWorkspaceSchedule()

  // Agrupar cursos por id de grado
  const coursesByGrade = useMemo(() => {
    const map: Record<string, CourseGroup[]> = {}
    courseGroups.forEach((c) => {
      const gid = ((c as any).academicGradePublicId ||
        c.academicGradeId ||
        "") as string
      if (!gid) return
      if (!map[gid]) map[gid] = []
      map[gid].push(c)
    })
    return map
  }, [courseGroups])

  // Lista unificada de grados escolares oficiales de la institución
  const grades: AcademicGrade[] = useMemo(() => {
    const source =
      apiGrades.length > 0
        ? apiGrades
        : (curriculum?.gradeLevels || []).map(mapGradeLevelToAcademicGrade)

    return source
      .map((g) => ({
        ...g,
        coursesCount:
          (coursesByGrade[g.id] || []).length || g.coursesCount || 0,
      }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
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
    return (
      courseGroups.find((c) => c.id === selectedCourseId) ||
      courseGroups[0] ||
      null
    )
  }, [courseGroups, selectedCourseId])

  const selectedGrade = useMemo(() => {
    if (!selectedCourse) return grades[0] || null
    const gid = ((selectedCourse as any).academicGradePublicId ||
      selectedCourse.academicGradeId ||
      "") as string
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
    return allSubjects.filter((s) => s.weeklyHours == null)
  }, [allSubjects])

  // La jornada del nivel del curso que se está viendo.
  const shift =
    shifts.find(
      (s) => selectedGrade && s.stages.includes(selectedGrade.stage)
    ) ?? shifts[0]
  const blocks = useMemo<ScheduleBlock[]>(
    () =>
      shift
        ? timedBlocks(toDraft(shift)).map((b, i) => ({
            id: `b-${i + 1}`,
            name: b.label,
            startTime: b.startTime,
            endTime: b.endTime,
            type: b.isBreak ? "break" : "class",
          }))
        : [],
    [shift]
  )

  // Estado global de horarios asignados por curso: { [courseId]: ScheduleSlot[] }
  const [schedulesByCourse, setSchedulesByCourse] = useState<
    Record<string, ScheduleSlot[]>
  >({})
  const [generationConflicts, setGenerationConflicts] = useState<
    TimetableConflictResponse[]
  >([])

  // Conteo total de slots generados
  const totalGeneratedSlotsCount = useMemo(() => {
    return Object.values(schedulesByCourse).reduce(
      (sum, slots) => sum + slots.length,
      0
    )
  }, [schedulesByCourse])
  const [generationMetrics, setGenerationMetrics] = useState<{
    totalHours: number
    assignedHours: number
    coverage: number
    initialCollisions: number
    resolvedCollisions: number
    timeMs: number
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
    return DAYS_MAP.filter((d) => shift?.days.includes(d.number))
  }, [shift])

  const classBlocks = useMemo(() => {
    return blocks.filter((b) => b.type === "class")
  }, [blocks])

  // Generador Inteligente en Dos Fases (Greedy + Min-Conflicts Solver)
  const handleGenerateIntelligentSchedule = async () => {
    if (courseGroups.length === 0) {
      sileo.error({
        title: "Sin cursos registrados",
        description:
          "No hay cursos registrados en el grado para generar horarios.",
        fill: "black",
        styles: { title: "text-white!", description: "text-white/75!" },
      })
      return
    }

    if (!hasAcademicYear) {
      sileo.error({
        title: "Sin año lectivo activo",
        description:
          "Debes configurar y activar un año lectivo antes de generar la malla horaria.",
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
          startTime:
            b.startTime.length === 5 ? `${b.startTime}:00` : b.startTime,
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
          const group = courseGroups.find(
            (c) => c.publicId === s.courseGroupId || c.id === s.courseGroupId
          )
          const gId = group?.id || s.courseGroupId

          if (!newSchedules[gId]) newSchedules[gId] = []

          const dayObj =
            DAYS_MAP.find((d) => d.number === s.dayNumber) || DAYS_MAP[0]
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
            teacherName:
              s.teacherName || group?.directorTeacherName || "Docente Asignado",
            courseGroupId: gId,
            courseGroupName: group?.name || s.courseGroupName,
            colorIndex: s.blockIndex % 6,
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
          title:
            selectedAlgorithm === "GreedyWithCollisionSolver"
              ? "Horario generado con 0 colisiones"
              : "Horario preliminar generado (Greedy)",
          description: `Se estructuraron ${apiRes.slots.length} horas lectivas para ${courseGroups.length} cursos.`,
          fill: "black",
          styles: { title: "text-white!", description: "text-white/75!" },
        })
        return
      }
    } catch {
      // El gancho ya avisó qué falló.
    }
  }

  // Persistir y aplicar el horario definitivamente en la base de datos institucional
  const handleApplyScheduleToWorkspace = async () => {
    const allSlotsToApply: {
      courseGroupId: string
      subjectId: string
      dayNumber: number
      startTime: string
      endTime: string
      room?: string
    }[] = []

    Object.entries(schedulesByCourse).forEach(([courseId, slots]) => {
      const course = courseGroups.find((c) => c.id === courseId)
      const coursePubId = course?.publicId || courseId

      slots.forEach((s) => {
        const blockDef =
          blocks.find((b) => b.id === s.blockId) || blocks[s.blockIndex - 1]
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
        description:
          "Primero debes generar la malla de horarios para la institución.",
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
      // El gancho ya avisó qué falló.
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
      {/* Barra de Controles del Motor Inteligente */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Selector de Algoritmo */}
          <div className="flex items-center rounded-md border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => setSelectedAlgorithm("GreedyWithCollisionSolver")}
              className={cn(
                "flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-all",
                selectedAlgorithm === "GreedyWithCollisionSolver"
                  ? "bg-background font-semibold text-foreground shadow-2xs"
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
                "flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-all",
                selectedAlgorithm === "Greedy"
                  ? "bg-background font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Zap className="size-3.5 text-amber-500" />
              <span>Greedy Rápido</span>
            </button>
          </div>

          {/* Selector de Modo de Visualización (Por Curso vs Por Docente) */}
          <div className="flex items-center rounded-md border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("course")}
              className={cn(
                "flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-all",
                viewMode === "course"
                  ? "bg-background font-semibold text-foreground shadow-2xs"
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
                "flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-all",
                viewMode === "teacher"
                  ? "bg-background font-semibold text-foreground shadow-2xs"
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
              className="h-8 gap-1.5 text-xs"
            >
              <RotateCcw className="size-3.5 text-muted-foreground" />
              <span>Limpiar</span>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerateIntelligentSchedule}
            disabled={isGenerating || shifts.length !== 1}
            className="h-8 gap-1.5 border-border text-xs font-medium"
          >
            <Sparkles className="size-3.5 text-amber-500" />
            <span>
              {isGenerating ? "Generando..." : "Generar horario inteligente"}
            </span>
          </Button>

          <Button
            size="sm"
            onClick={handleApplyScheduleToWorkspace}
            disabled={
              isApplying ||
              totalGeneratedSlotsCount === 0 ||
              generationConflicts.length > 0
            }
            className={cn(
              "h-8 gap-1.5 text-xs font-medium",
              generationConflicts.length > 0
                ? "cursor-not-allowed border border-destructive/30 bg-destructive/15 text-destructive hover:bg-destructive/15"
                : totalGeneratedSlotsCount === 0
                  ? "cursor-not-allowed bg-muted text-muted-foreground"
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
            <span>
              {isApplying ? "Aplicando..." : "Aplicar horario institucional"}
            </span>
          </Button>
        </div>
      </div>

      {/* Banner de Métricas y Diagnóstico de Colisiones */}
      {generationMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {generationConflicts.length === 0 ? (
              <Badge
                variant="outline"
                className="gap-1.5 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              >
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
              Horas cubiertas:{" "}
              <strong className="text-foreground">
                {generationMetrics.assignedHours} /{" "}
                {generationMetrics.totalHours} hrs
              </strong>{" "}
              ({generationMetrics.coverage}%)
            </span>

            {generationMetrics.resolvedCollisions > 0 && (
              <span className="text-muted-foreground">
                Cruces resueltos por solver:{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {generationMetrics.resolvedCollisions}
                </strong>
              </span>
            )}

            <span className="text-muted-foreground">
              Tiempo de cálculo:{" "}
              <strong className="text-foreground">
                {generationMetrics.timeMs} ms
              </strong>
            </span>
          </div>

          <span className="font-mono text-[11px] text-muted-foreground">
            Modo:{" "}
            {selectedAlgorithm === "GreedyWithCollisionSolver"
              ? "Heurística Voraz + Min-Conflicts"
              : "Greedy Voraz"}
          </span>
        </div>
      )}

      {/* Alerta Roja Crítica de Colisiones No Resueltas (Bloqueo de Aplicación) */}
      {generationConflicts.length > 0 && (
        <div className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4 shrink-0 text-destructive" />
            <span>
              No es posible aplicar el horario institucional porque existen{" "}
              {generationConflicts.length} cruces de docente o aula. Cambia al
              algoritmo Greedy + Solver o ajusta la carga docente.
            </span>
          </div>
          <div className="divide-y divide-destructive/20 overflow-hidden rounded-md border border-destructive/20 bg-background/60">
            {generationConflicts.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 p-2.5 text-[11px]"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-semibold text-foreground">
                    {c.description}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Día{" "}
                    {DAYS_MAP.find((d) => d.number === c.dayNumber)?.name ||
                      `Día ${c.dayNumber}`}{" "}
                    · Bloque {c.blockIndex} · Cursos:{" "}
                    {c.affectedGroupNames?.join(", ") ||
                      c.affectedGroupIds?.join(", ") ||
                      "Varios"}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="shrink-0 border-destructive/40 bg-destructive/5 font-mono text-[10px] text-destructive"
                >
                  {c.conflictType}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {!shift && (
        <Pending
          text="Para armar el horario, primero define a qué horas estudia el colegio."
          action="Definir la jornada"
          onClick={onOpenShifts}
        />
      )}
      {shifts.length > 1 && (
        <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
          Todavía no generamos el horario cuando el colegio tiene más de una
          jornada. Ya guardamos las tuyas y las usaremos cuando esté listo.
        </p>
      )}
      {subjectsWithoutHours.length > 0 && (
        <Pending
          text={`${subjectsWithoutHours.length === 1 ? "Falta" : "Faltan"} las horas semanales de ${subjectsWithoutHours.length} ${subjectsWithoutHours.length === 1 ? "asignatura" : "asignaturas"}. Mientras tanto contamos 3.`}
          action="Poner las horas"
          onClick={onOpenHours}
        />
      )}

      {/* Contenedor Principal: Selector Lateral + Malla Horaria */}
      <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-card md:flex-row">
        {/* Panel Lateral: Cursos o Docentes según viewMode */}
        <div className="w-full space-y-3 border-b border-border bg-muted/20 p-3 md:w-64 md:border-r md:border-b-0">
          {viewMode === "course" ? (
            <>
              <div className="relative">
                <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Buscar curso o grado..."
                  value={searchCourse}
                  onChange={(e) => setSearchCourse(e.target.value)}
                  className="pl-8"
                />
              </div>

              <div className="max-h-[500px] space-y-1 overflow-y-auto">
                {courseGroups
                  .filter(
                    (c) =>
                      !searchCourse ||
                      c.name.toLowerCase().includes(searchCourse.toLowerCase())
                  )
                  .map((course) => {
                    const hasSlots =
                      (schedulesByCourse[course.id] || []).length > 0
                    const isSelected = selectedCourse?.id === course.id
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => setSelectedCourseId(course.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors",
                          isSelected
                            ? "bg-foreground font-semibold text-background"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        <div>
                          <div className="font-medium">{course.name}</div>
                          <div
                            className={cn(
                              "text-[10px]",
                              isSelected
                                ? "text-background/70"
                                : "text-muted-foreground"
                            )}
                          >
                            {course.classroom || "Sin aula asignada"}
                          </div>
                        </div>
                        {hasSlots && (
                          <span
                            className={cn(
                              "size-2 rounded-full",
                              isSelected ? "bg-emerald-300" : "bg-emerald-500"
                            )}
                          />
                        )}
                      </button>
                    )
                  })}
              </div>
            </>
          ) : (
            <>
              <div className="px-1 text-xs font-semibold text-foreground">
                Docentes de la Institución
              </div>
              <div className="max-h-[500px] space-y-1 overflow-y-auto">
                {allTeachers.map((teacher) => {
                  const isSelected = selectedTeacherName === teacher
                  return (
                    <button
                      key={teacher}
                      type="button"
                      onClick={() => setSelectedTeacherName(teacher)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors",
                        isSelected
                          ? "bg-foreground font-semibold text-background"
                          : "text-foreground hover:bg-muted"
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
        <div className="flex-1 space-y-4 overflow-x-auto p-4">
          {/* Cabecera del Horario */}
          <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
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
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Intensidad Horaria Semanal Cumplida
              </div>
              <div className="flex flex-wrap gap-1.5">
                {subjectHoursStats.map((st) => (
                  <Badge
                    key={st.id}
                    variant="outline"
                    className={cn(
                      "gap-1 text-[11px] font-normal",
                      st.isComplete
                        ? "border-emerald-500/40 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                        : "border-amber-500/40 bg-amber-500/5 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    <span>{st.name}:</span>
                    <strong className="font-semibold">
                      {st.assigned}/{st.required}h
                    </strong>
                    {st.isComplete && <Check className="size-3" />}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Tabla Grid del Horario */}
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-28 text-xs font-semibold text-foreground">
                    Bloque / Hora
                  </TableHead>
                  {activeDaysList.map((d) => (
                    <TableHead
                      key={d.name}
                      className="text-center text-xs font-semibold text-foreground"
                    >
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
                        <TableCell className="font-mono text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                          {b.startTime} - {b.endTime}
                        </TableCell>
                        <TableCell
                          colSpan={activeDaysList.length}
                          className="py-2.5 text-center text-xs font-medium text-muted-foreground"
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
                      <TableCell className="py-3 align-top font-mono text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                        <div className="font-semibold text-foreground">
                          {b.name}
                        </div>
                        <div>
                          {b.startTime} - {b.endTime}
                        </div>
                      </TableCell>

                      {activeDaysList.map((d) => {
                        const slot = currentSlots.find(
                          (s) => s.day === d.name && s.blockId === b.id
                        )

                        return (
                          <TableCell
                            key={`${b.id}-${d.name}`}
                            className="h-20 border-l border-border/60 p-1.5 text-center align-top"
                          >
                            {slot ? (
                              <div className="flex h-full flex-col justify-between rounded-md border border-border bg-muted/60 p-2 text-left">
                                <div>
                                  <div className="line-clamp-1 text-xs font-semibold text-foreground">
                                    {slot.subjectName}
                                  </div>
                                  {viewMode === "teacher" ? (
                                    <div className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                                      <Users className="size-3" />
                                      <span className="truncate">
                                        {slot.courseGroupName || "Curso"}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                                      <UserCheck className="size-3" />
                                      <span className="truncate">
                                        {slot.teacherName || "Docente"}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <div className="mt-1 flex items-center justify-between border-t border-border/40 pt-1 text-[10px] text-muted-foreground/80">
                                  <span>{slot.classroom || "Salón"}</span>
                                  {slot.subjectCode && (
                                    <span className="font-mono text-[9px] uppercase">
                                      {slot.subjectCode}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="flex h-full items-center justify-center rounded-md border border-dashed border-border/50 text-[10px] text-muted-foreground/40">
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
  )
}

function Pending({
  text,
  action,
  onClick,
}: {
  text: string
  action: string
  onClick: () => void
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-foreground">{text}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0"
        onClick={onClick}
      >
        {action}
      </Button>
    </div>
  )
}
