"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
    Plus,
    Search,
    GraduationCap,
    School,
    Users,
    MoreHorizontal,
    Pencil,
    Trash2,
    ArrowRight,
    Loader2,
    DoorClosed,
    Building2,
    Eye,
    BookOpen,
    Layers,
    UserCheck,
    ChevronDown,
    ChevronUp,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Card, CardContent } from "@workspace/ui/components/card"
import {
    useAcademicGrades,
    useCourseGroups,
    useDeleteCourseGroup,
} from "@/hooks/academic/use-academic-hierarchy"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useWorkspaceStore } from "@/store/workspace-store"
import { CourseGroup, AcademicGrade, EducationalStage } from "@/types/academic-hierarchy"
import { CourseCreateDialog } from "./course-create-dialog"
import { CourseEditDialog } from "./course-edit-dialog"
import { CourseBulkCreateDialog } from "./course-bulk-create-dialog"
import { sileo } from "sileo"

function getStageLabel(stage?: EducationalStage): string {
    switch (stage) {
        case "EarlyChildhood":
        case "Preschool":
            return "Preescolar"
        case "Primary":
            return "Primaria"
        case "Secondary":
            return "Secundaria"
        case "HighSchool":
        case "Middle":
            return "Media"
        case "HigherEducation":
        case "Higher":
            return "Superior"
        default:
            return "General"
    }
}

interface GradeStudyPlanSummary {
    subjectsCount: number
    areasCount: number
    weeklyHours: number
    areaGroups: Array<{
        areaId: string
        areaName: string
        subjects: Array<{
            id: string
            name: string
            weeklyHours?: number | null
        }>
    }>
}

export function CoursesTab() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const searchParams = useSearchParams()
    const initialGradeParam = searchParams.get("grade")

    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const targetWsId = nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || ""

    const { selectedYear, activeYear, isLoading: isYearLoading } = useAcademicYears()
    const currentYear = selectedYear ?? activeYear
    const academicYearNumber = currentYear?.yearNumber
    const yearLabel = currentYear?.name

    const { data: grades = [], isLoading: isLoadingGrades } = useAcademicGrades(false, targetWsId)
    const { data: courses = [], isLoading: isLoadingCourses } = useCourseGroups(academicYearNumber, currentYear?.id)
    const { data: curriculum } = useCurriculum({
        workspaceId: targetWsId || undefined,
        academicYear: academicYearNumber,
        academicYearId: currentYear?.id,
    })
    const { data: members = [] } = useWorkspaceMembers()

    const [searchQuery, setSearchQuery] = useState("")
    const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>(initialGradeParam || "all")
    const [selectedShiftFilter, setSelectedShiftFilter] = useState<string>("all")
    const [expandedStudyPlanGrades, setExpandedStudyPlanGrades] = useState<Record<string, boolean>>({})

    useEffect(() => {
        if (initialGradeParam && grades.some((g) => g.id === initialGradeParam)) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Sincroniza filtro inicial desde query string ?grade=
            setSelectedGradeFilter(initialGradeParam)
        }
    }, [initialGradeParam, grades])

    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [isBulkCreateOpen, setIsBulkCreateOpen] = useState(false)
    const [preselectedGradeId, setPreselectedGradeId] = useState<string | undefined>()
    const [courseToEdit, setCourseToEdit] = useState<CourseGroup | null>(null)
    const [courseToDelete, setCourseToDelete] = useState<CourseGroup | null>(null)

    const deleteCourseMutation = useDeleteCourseGroup()

    const membersMap = useMemo(() => {
        const map = new Map<string, string>()
        members.forEach((m) => {
            if (m.userId) {
                map.set(m.userId, m.fullName || m.email)
            }
        })
        return map
    }, [members])

    const studyPlanByGrade = useMemo(() => {
        const map = new Map<string, GradeStudyPlanSummary>()
        const areas = curriculum?.areas || []

        for (const grade of grades) {
            const areaGroups: GradeStudyPlanSummary["areaGroups"] = []
            let subjectsCount = 0
            let weeklyHours = 0

            for (const area of areas) {
                const matchingSubjects = (area.subjects || []).filter((sub) => {
                    if (sub.isActive === false) return false
                    const subGrade = sub.gradeId || sub.academicGradeId
                    return !subGrade || subGrade === "all" || subGrade === grade.id
                })

                if (matchingSubjects.length > 0) {
                    subjectsCount += matchingSubjects.length
                    weeklyHours += matchingSubjects.reduce((acc, s) => acc + (s.weeklyHours ?? 0), 0)
                    areaGroups.push({
                        areaId: area.id,
                        areaName: area.name,
                        subjects: matchingSubjects.map((s) => ({
                            id: s.id,
                            name: s.name,
                            weeklyHours: s.weeklyHours,
                        })),
                    })
                }
            }

            map.set(grade.id, {
                subjectsCount,
                areasCount: areaGroups.length,
                weeklyHours,
                areaGroups,
            })
        }

        return map
    }, [curriculum?.areas, grades])

    const toggleGradeStudyPlan = (gradeId: string) => {
        setExpandedStudyPlanGrades((prev) => ({
            ...prev,
            [gradeId]: !prev[gradeId],
        }))
    }

    const handleDeleteCourse = async () => {
        if (!courseToDelete) return
        try {
            await deleteCourseMutation.mutateAsync({
                courseId: courseToDelete.id || courseToDelete.publicId || "",
                permanent: true,
            })
            setCourseToDelete(null)
            sileo.success({
                title: "Curso eliminado",
                description: `El curso "${courseToDelete.name}" fue eliminado correctamente.`,
            })
        } catch {
            // El error es manejado por la mutación
        }
    }

    const handleOpenCreateForGrade = (gradeId?: string) => {
        setPreselectedGradeId(gradeId)
        setIsCreateOpen(true)
    }

    const filteredCourses = useMemo(() => {
        return courses.filter((c) => {
            if (selectedGradeFilter !== "all" && c.academicGradeId !== selectedGradeFilter) {
                return false
            }
            if (selectedShiftFilter !== "all" && (c.shift || "Mañana") !== selectedShiftFilter) {
                return false
            }
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim()
                const directorName =
                    c.directorTeacherName ||
                    (c.directorTeacherId ? membersMap.get(c.directorTeacherId) : "") ||
                    ""
                const matchName = c.name?.toLowerCase().includes(q)
                const matchCode = c.shortCode?.toLowerCase().includes(q)
                const matchClassroom = c.classroom?.toLowerCase().includes(q)
                const matchGrade = c.academicGradeName?.toLowerCase().includes(q)
                const matchDirector = directorName.toLowerCase().includes(q)
                if (!matchName && !matchCode && !matchClassroom && !matchGrade && !matchDirector) {
                    return false
                }
            }
            return true
        })
    }, [courses, selectedGradeFilter, selectedShiftFilter, searchQuery, membersMap])

    const coursesByGrade = useMemo(() => {
        const sortedGrades = [...grades].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        const map = new Map<string, { grade: AcademicGrade; courses: CourseGroup[] }>()

        sortedGrades.forEach((g) => {
            map.set(g.id, { grade: g, courses: [] })
        })

        const orphanCourses: CourseGroup[] = []

        filteredCourses.forEach((c) => {
            const entry = map.get(c.academicGradeId)
            if (entry) {
                entry.courses.push(c)
            } else {
                orphanCourses.push(c)
            }
        })

        const result: Array<{ grade: AcademicGrade; courses: CourseGroup[] }> = []

        map.forEach((value) => {
            if (selectedGradeFilter !== "all" && value.grade.id !== selectedGradeFilter) return
            if (searchQuery.trim() && value.courses.length === 0) return
            result.push(value)
        })

        if (orphanCourses.length > 0 && selectedGradeFilter === "all") {
            result.push({
                grade: {
                    id: "unassigned",
                    name: "Otros cursos",
                    stage: "Other",
                    order: 999,
                },
                courses: orphanCourses,
            })
        }

        return result
    }, [grades, filteredCourses, selectedGradeFilter, searchQuery])

    const stats = useMemo(() => {
        const totalCourses = courses.length
        const totalCapacity = courses.reduce((acc, c) => acc + (c.capacity || 0), 0)
        const totalEnrolled = courses.reduce(
            (acc, c) => acc + (c.enrolledStudentsCount || c.enrolledStudents?.length || 0),
            0
        )
        const activeGradesCount = grades.filter((g) =>
            courses.some((c) => c.academicGradeId === g.id)
        ).length

        return {
            totalCourses,
            totalCapacity,
            totalEnrolled,
            activeGradesCount,
            totalGrades: grades.length,
        }
    }, [courses, grades])

    const isLoading = (isLoadingGrades || isLoadingCourses || isYearLoading) && courses.length === 0

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="rounded-lg border border-border bg-card shadow-sm">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Cursos activos</span>
                            <GraduationCap className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? <Skeleton className="h-7 w-12 rounded" /> : stats.totalCourses}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            Año lectivo {yearLabel || "—"}
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card shadow-sm">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Grados con grupos</span>
                            <School className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? (
                                <Skeleton className="h-7 w-16 rounded" />
                            ) : (
                                `${stats.activeGradesCount} / ${stats.totalGrades}`
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            Niveles con oferta habilitada
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card shadow-sm">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Cupos configurados</span>
                            <Building2 className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? (
                                <Skeleton className="h-7 w-12 rounded" />
                            ) : stats.totalCapacity > 0 ? (
                                stats.totalCapacity
                            ) : (
                                "—"
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            {stats.totalCapacity > 0 ? "Capacidad acumulada" : "Sin límite global definido"}
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card shadow-sm">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Estudiantes matriculados</span>
                            <Users className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? <Skeleton className="h-7 w-12 rounded" /> : stats.totalEnrolled}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            {stats.totalCapacity > 0
                                ? `${Math.round((stats.totalEnrolled / stats.totalCapacity) * 100)}% de ocupación`
                                : "Asignados a cursos del año"}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex flex-1 items-center gap-2 flex-wrap">
                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                            placeholder="Buscar por curso, salón o director..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8 bg-background"
                        />
                    </div>

                    <Select value={selectedGradeFilter} onValueChange={setSelectedGradeFilter}>
                        <SelectTrigger className="w-[165px] bg-background">
                            <SelectValue placeholder="Todos los grados" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">Todos los grados</SelectItem>
                            {grades.map((g) => (
                                <SelectItem key={g.id} value={g.id} className="text-xs">
                                    {g.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedShiftFilter} onValueChange={setSelectedShiftFilter}>
                        <SelectTrigger className="w-[150px] bg-background">
                            <SelectValue placeholder="Todas las jornadas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">Todas las jornadas</SelectItem>
                            <SelectItem value="Mañana" className="text-xs">Mañana</SelectItem>
                            <SelectItem value="Tarde" className="text-xs">Tarde</SelectItem>
                            <SelectItem value="Única" className="text-xs">Jornada Única</SelectItem>
                            <SelectItem value="Completa" className="text-xs">Completa</SelectItem>
                            <SelectItem value="Nocturna" className="text-xs">Nocturna</SelectItem>
                            <SelectItem value="Sabatina" className="text-xs">Sabatina</SelectItem>
                        </SelectContent>
                    </Select>

                    {(searchQuery || selectedGradeFilter !== "all" || selectedShiftFilter !== "all") && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearchQuery("")
                                setSelectedGradeFilter("all")
                                setSelectedShiftFilter("all")
                            }}
                            className="text-muted-foreground hover:text-foreground"
                        >
                            Limpiar
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsBulkCreateOpen(true)}
                        disabled={grades.length === 0 || !academicYearNumber}
                        className="gap-1.5"
                    >
                        <Layers className="size-4" />
                        <span>Generar en lote</span>
                    </Button>

                    <Button
                        size="sm"
                        onClick={() => handleOpenCreateForGrade()}
                        disabled={grades.length === 0 || !academicYearNumber}
                        className="gap-1.5"
                    >
                        <Plus className="size-4" />
                        <span>Crear curso</span>
                    </Button>
                </div>
            </div>

            {grades.length === 0 && !isLoadingGrades && (
                <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center space-y-3">
                    <School className="size-6 text-muted-foreground mx-auto" />
                    <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-foreground">
                            No hay grados escolares configurados
                        </h3>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Antes de crear cursos anuales, configura la estructura institucional de niveles y grados.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/w/${nanoId}/academic/grades`)}
                        className="gap-1.5"
                    >
                        <span>Configurar grados escolares</span>
                        <ArrowRight className="size-4" />
                    </Button>
                </div>
            )}

            {grades.length > 0 && courses.length === 0 && !isLoading && (
                <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center space-y-3">
                    <GraduationCap className="size-6 text-muted-foreground mx-auto" />
                    <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-foreground">
                            Sin cursos registrados para {yearLabel || "este año"}
                        </h3>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Puedes generar todos los grupos del año en lote (ej. A y B para cada grado) o crear cursos individualmente.
                        </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-1">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsBulkCreateOpen(true)}
                            className="gap-1.5"
                        >
                            <Layers className="size-4" />
                            <span>Generar en lote</span>
                        </Button>
                        <Button
                            size="sm"
                            onClick={() => handleOpenCreateForGrade()}
                            className="gap-1.5"
                        >
                            <Plus className="size-4" />
                            <span>Crear primer curso</span>
                        </Button>
                    </div>
                </div>
            )}

            {coursesByGrade.length > 0 && (
                <div className="space-y-5">
                    {coursesByGrade.map(({ grade, courses: gradeCourses }) => {
                        const hasCourses = gradeCourses.length > 0
                        const studyPlan = studyPlanByGrade.get(grade.id)
                        const isPlanExpanded = Boolean(expandedStudyPlanGrades[grade.id])

                        return (
                            <div
                                key={grade.id}
                                className="rounded-lg border border-border bg-card overflow-hidden shadow-sm"
                            >
                                <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between gap-3 flex-wrap">
                                    <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                                        <div className="size-7 rounded-md bg-background border border-border flex items-center justify-center shrink-0">
                                            <span className="text-xs font-semibold text-foreground">
                                                {grade.shortCode
                                                    ? grade.shortCode
                                                    : grade.order !== undefined && grade.order !== 999
                                                      ? `${grade.order}°`
                                                      : "—"}
                                            </span>
                                        </div>

                                        <h3 className="text-sm font-semibold text-foreground">
                                            {grade.name}
                                        </h3>

                                        <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                                            {getStageLabel(grade.stage)}
                                        </Badge>

                                        <Badge variant="secondary" className="text-xs font-normal">
                                            {gradeCourses.length} {gradeCourses.length === 1 ? "curso" : "cursos"}
                                        </Badge>

                                        {grade.id !== "unassigned" && studyPlan && (
                                            <button
                                                type="button"
                                                onClick={() => toggleGradeStudyPlan(grade.id)}
                                                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                                            >
                                                <BookOpen className="size-3.5" />
                                                <span>
                                                    {studyPlan.subjectsCount}{" "}
                                                    {studyPlan.subjectsCount === 1 ? "asignatura" : "asignaturas"} ·{" "}
                                                    {studyPlan.areasCount}{" "}
                                                    {studyPlan.areasCount === 1 ? "área" : "áreas"}
                                                    {studyPlan.weeklyHours > 0 ? ` · ${studyPlan.weeklyHours}h/sem` : ""}
                                                </span>
                                                {isPlanExpanded ? (
                                                    <ChevronUp className="size-3.5" />
                                                ) : (
                                                    <ChevronDown className="size-3.5" />
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    {grade.id !== "unassigned" && (
                                        <div className="flex items-center gap-1.5">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                                className="text-muted-foreground hover:text-foreground"
                                            >
                                                <Link href={`/w/${nanoId}/academic/subjects?grade=${grade.id}&view=grades`}>
                                                    Plan de estudios
                                                </Link>
                                            </Button>

                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleOpenCreateForGrade(grade.id)}
                                                className="gap-1"
                                            >
                                                <Plus className="size-3.5" />
                                                <span>Añadir curso</span>
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {grade.id !== "unassigned" && isPlanExpanded && studyPlan && (
                                    <div className="px-4 py-3 border-b border-border bg-muted/10 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-foreground">
                                                Asignaturas por área que cursa {grade.name} en {yearLabel || "este año"}
                                            </span>
                                            <Link
                                                href={`/w/${nanoId}/academic/subjects?grade=${grade.id}&view=grades`}
                                                className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4"
                                            >
                                                Configurar asignaturas del grado
                                            </Link>
                                        </div>

                                        {studyPlan.areaGroups.length === 0 ? (
                                            <p className="text-xs text-muted-foreground">
                                                Este grado aún no tiene asignaturas asignadas para el año lectivo {yearLabel || ""}.
                                            </p>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                                {studyPlan.areaGroups.map((group) => (
                                                    <div
                                                        key={group.areaId}
                                                        className="rounded-lg border border-border bg-background p-2.5 space-y-1.5"
                                                    >
                                                        <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                                                            <Layers className="size-3.5 text-muted-foreground shrink-0" />
                                                            <span className="truncate">{group.areaName}</span>
                                                        </div>
                                                        <div className="flex flex-wrap gap-1">
                                                            {group.subjects.map((sub) => (
                                                                <Badge
                                                                    key={sub.id}
                                                                    variant="secondary"
                                                                    className="text-xs font-normal"
                                                                >
                                                                    {sub.name}
                                                                    {typeof sub.weeklyHours === "number" && sub.weeklyHours > 0
                                                                        ? ` · ${sub.weeklyHours}h`
                                                                        : ""}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {hasCourses ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="text-xs w-[180px]">Curso</TableHead>
                                                <TableHead className="text-xs">Jornada / Aula</TableHead>
                                                <TableHead className="text-xs">Director de curso</TableHead>
                                                <TableHead className="text-xs">Plan de estudios</TableHead>
                                                <TableHead className="text-xs">Matrícula / Cupo</TableHead>
                                                <TableHead className="text-xs">Estado</TableHead>
                                                <TableHead className="text-xs text-right w-[80px]">Acciones</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {gradeCourses.map((course) => {
                                                const enrolledCount =
                                                    course.enrolledStudentsCount ??
                                                    course.enrolledStudents?.length ??
                                                    0
                                                const hasCap = typeof course.capacity === "number" && course.capacity > 0
                                                const occupancyPercent = hasCap
                                                    ? Math.min(100, Math.round((enrolledCount / course.capacity!) * 100))
                                                    : 0

                                                const directorName =
                                                    course.directorTeacherName ||
                                                    (course.directorTeacherId
                                                        ? membersMap.get(course.directorTeacherId)
                                                        : undefined)

                                                const resolvedSubjectsCount =
                                                    typeof course.subjectsCount === "number"
                                                        ? course.subjectsCount
                                                        : studyPlan?.subjectsCount ?? 0
                                                const resolvedWeeklyHours =
                                                    typeof course.weeklyHoursTotal === "number"
                                                        ? course.weeklyHoursTotal
                                                        : studyPlan?.weeklyHours ?? 0

                                                const courseHref = `/w/${nanoId}/academic/courses/${course.id}`

                                                return (
                                                    <TableRow key={course.id} className="text-sm">
                                                        <TableCell className="py-2.5">
                                                            <div className="flex items-center gap-2">
                                                                <Link
                                                                    href={courseHref}
                                                                    className="font-medium text-foreground hover:underline"
                                                                >
                                                                    {course.name}
                                                                </Link>
                                                                {course.shortCode && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="font-mono text-xs font-normal text-muted-foreground"
                                                                    >
                                                                        {course.shortCode}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="py-2.5">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <Badge variant="outline" className="text-xs font-normal">
                                                                    {course.shift || "Mañana"}
                                                                </Badge>
                                                                {course.classroom && (
                                                                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                                        <DoorClosed className="size-3.5 shrink-0" />
                                                                        <span>{course.classroom}</span>
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="py-2.5 text-xs">
                                                            {directorName ? (
                                                                <span className="inline-flex items-center gap-1.5 text-foreground">
                                                                    <UserCheck className="size-3.5 text-muted-foreground shrink-0" />
                                                                    <span className="truncate max-w-[180px]">{directorName}</span>
                                                                </span>
                                                            ) : (
                                                                <span className="text-muted-foreground">Sin asignar</span>
                                                            )}
                                                        </TableCell>

                                                        <TableCell className="py-2.5">
                                                            <Link
                                                                href={`${courseHref}?tab=subjects`}
                                                                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                                                            >
                                                                <BookOpen className="size-3.5 shrink-0" />
                                                                <span>
                                                                    {resolvedSubjectsCount}{" "}
                                                                    {resolvedSubjectsCount === 1 ? "asignatura" : "asignaturas"}
                                                                    {resolvedWeeklyHours > 0 ? ` · ${resolvedWeeklyHours}h` : ""}
                                                                </span>
                                                            </Link>
                                                        </TableCell>

                                                        <TableCell className="py-2.5">
                                                            {hasCap ? (
                                                                <div className="space-y-1 max-w-[140px]">
                                                                    <div className="flex items-center justify-between text-xs">
                                                                        <span className="font-medium text-foreground">
                                                                            {enrolledCount}{" "}
                                                                            <span className="text-muted-foreground font-normal">
                                                                                / {course.capacity}
                                                                            </span>
                                                                        </span>
                                                                        <span className="text-xs text-muted-foreground font-mono">
                                                                            {occupancyPercent}%
                                                                        </span>
                                                                    </div>
                                                                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                                                                        <div
                                                                            className="h-full rounded-full bg-primary transition-all"
                                                                            style={{ width: `${occupancyPercent}%` }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground">
                                                                    <strong className="font-medium text-foreground">{enrolledCount}</strong>{" "}
                                                                    {enrolledCount === 1 ? "estudiante" : "estudiantes"}
                                                                </span>
                                                            )}
                                                        </TableCell>

                                                        <TableCell className="py-2.5">
                                                            <Badge
                                                                variant={course.isActive !== false ? "secondary" : "outline"}
                                                                className="text-xs font-normal"
                                                            >
                                                                {course.isActive !== false ? "Activo" : "Inactivo"}
                                                            </Badge>
                                                        </TableCell>

                                                        <TableCell className="py-2.5 text-right">
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon-sm"
                                                                        className="text-muted-foreground hover:text-foreground"
                                                                    >
                                                                        <MoreHorizontal className="size-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem asChild>
                                                                        <Link
                                                                            href={courseHref}
                                                                            className="cursor-pointer flex items-center gap-2 text-xs"
                                                                        >
                                                                            <Eye className="size-4 text-muted-foreground" />
                                                                            <span>Ver estudiantes</span>
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem asChild>
                                                                        <Link
                                                                            href={`${courseHref}?tab=subjects`}
                                                                            className="cursor-pointer flex items-center gap-2 text-xs"
                                                                        >
                                                                            <BookOpen className="size-4 text-muted-foreground" />
                                                                            <span>Ver plan de estudios</span>
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        onClick={() => setCourseToEdit(course)}
                                                                        className="cursor-pointer flex items-center gap-2 text-xs"
                                                                    >
                                                                        <Pencil className="size-4 text-muted-foreground" />
                                                                        <span>Editar curso</span>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        onClick={() => setCourseToDelete(course)}
                                                                        className="cursor-pointer text-destructive focus:text-destructive flex items-center gap-2 text-xs"
                                                                    >
                                                                        <Trash2 className="size-4" />
                                                                        <span>Eliminar curso</span>
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="p-4 text-center text-xs text-muted-foreground bg-muted/10">
                                        Sin cursos habilitados para {grade.name} en el año lectivo {yearLabel || ""}.
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}

            <CourseCreateDialog
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
                grades={grades}
                initialGradeId={preselectedGradeId}
                academicYear={academicYearNumber}
            />

            <CourseBulkCreateDialog
                open={isBulkCreateOpen}
                onOpenChange={setIsBulkCreateOpen}
                grades={grades}
                existingCourses={courses}
                academicYear={academicYearNumber}
            />

            <CourseEditDialog
                open={Boolean(courseToEdit)}
                onOpenChange={(open) => !open && setCourseToEdit(null)}
                course={courseToEdit}
                grades={grades}
            />

            <Dialog open={Boolean(courseToDelete)} onOpenChange={(open) => !open && setCourseToDelete(null)}>
                <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-semibold text-foreground">
                            Eliminar curso escolar
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            ¿Estás seguro de que deseas eliminar el curso{" "}
                            {courseToDelete?.name ? `"${courseToDelete.name}"` : ""}? Esta acción solo se permite si el curso no tiene estudiantes matriculados activos.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCourseToDelete(null)}
                            disabled={deleteCourseMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleDeleteCourse}
                            disabled={deleteCourseMutation.isPending}
                            className="gap-1.5"
                        >
                            {deleteCourseMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                            <span>Eliminar</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
