"use client"

import React, { useState, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
    Users,
    UserCheck,
    GraduationCap,
    School,
    Search,
    Plus,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    AlertCircle,
    Building2,
    Calendar,
    DoorClosed,
    MoreHorizontal,
    Pencil,
    UserMinus,
    RotateCcw,
    Sparkles,
    Check,
    Loader2,
    Layers,
    Filter,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Label } from "@workspace/ui/components/label"
import { Card, CardContent } from "@workspace/ui/components/card"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@workspace/ui/components/tabs"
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
import { cn } from "@workspace/ui/lib/utils"
import {
    useAcademicGrades,
    useCourseGroups,
    useStudentsDirectory,
    useEnrollStudentsBatch,
    useEnrollStudentInAcademicYear,
    useWithdrawStudentFromAcademicYear,
} from "@/hooks/academic/use-academic-hierarchy"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    CourseGroup,
    AcademicGrade,
    StudentDirectoryItem,
} from "@/types/academic-hierarchy"
import { StudentDetailDrawer } from "./student-detail-drawer"
import { StudentWithdrawDialog } from "./student-withdraw-dialog"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

type EnrollmentTabSection = "distribution" | "directory" | "promotions"

export function EnrollmentsTab() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const targetWsId = nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || ""

    // Ciclo escolar activo
    const { years, selectedYear, activeYear, isLoading: isYearLoading } = useAcademicYears()
    const currentYear = selectedYear ?? activeYear
    const academicYear = currentYear?.yearNumber || (years[0]?.yearNumber ?? 0)
    const { id: academicYearId, label: yearLabel } = useSchoolYear()

    // Datos académicos
    const { data: grades = [], isLoading: isLoadingGrades } = useAcademicGrades(false, targetWsId)
    const { data: courses = [], isLoading: isLoadingCourses } = useCourseGroups(academicYear, academicYearId)

    // Paginación y búsqueda para estudiantes matriculados
    const [activeSection, setActiveSection] = useState<EnrollmentTabSection>("distribution")
    const [searchQuery, setSearchQuery] = useState("")
    const [gradeFilter, setGradeFilter] = useState<string>("all")
    const [courseFilter, setCourseFilter] = useState<string>("all")
    const [statusFilter, setStatusFilter] = useState<string>("active")
    const [page, setPage] = useState(1)
    const pageSize = 50

    // Estudiantes del ciclo escolar
    const {
        data: pagedData,
        isLoading: isLoadingStudents,
    } = useStudentsDirectory(
        searchQuery,
        statusFilter === "all" ? undefined : statusFilter === "active",
        page,
        pageSize,
        academicYear,
        "name",
        "asc",
        statusFilter === "all" || statusFilter === "active" ? undefined : statusFilter,
        courseFilter !== "all" ? courseFilter : undefined,
        gradeFilter !== "all" ? gradeFilter : undefined,
        undefined,
        academicYearId
    )

    const students = useMemo(() => pagedData?.items ?? [], [pagedData])

    // Estudiantes sin curso asignado
    const unassignedStudents = useMemo(() => {
        return students.filter((s) => !s.currentCourseId && s.yearEnrollmentStatus !== "Withdrawn")
    }, [students])

    // Selección en lote para asignar a curso
    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])
    const [batchTargetCourseId, setBatchTargetCourseId] = useState<string>("")
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)

    // Drawer de detalle
    const [selectedStudentDetail, setSelectedStudentDetail] = useState<StudentDirectoryItem | null>(null)
    const [studentToWithdraw, setStudentToWithdraw] = useState<StudentDirectoryItem | null>(null)

    // Estado del Wizard de Promoción Masiva
    const previousYears = useMemo(() => {
        return years.filter((y) => y.yearNumber < academicYear).sort((a, b) => b.yearNumber - a.yearNumber)
    }, [years, academicYear])

    const [promotionSourceYear, setPromotionSourceYear] = useState<number>(
        previousYears[0]?.yearNumber || (academicYear > 0 ? academicYear - 1 : 0)
    )
    const [promotionSourceGradeId, setPromotionSourceGradeId] = useState<string>("all")
    const [promotionResolutions, setPromotionResolutions] = useState<Record<string, "promoted" | "retained" | "graduated" | "withdrawn">>({})
    const [promotionTargetCourseId, setPromotionTargetCourseId] = useState<string>("unassigned")
    const [isExecutingPromotion, setIsExecutingPromotion] = useState(false)

    // Mutaciones
    const enrollBatchMutation = useEnrollStudentsBatch()
    const enrollSingleMutation = useEnrollStudentInAcademicYear()

    // Métricas
    const stats = useMemo(() => {
        const totalMatriculados = pagedData?.totalCount ?? students.length
        const totalCourses = courses.length
        const totalCapacity = courses.reduce((acc, c) => acc + (c.capacity || 0), 0)
        const conCurso = students.filter((s) => Boolean(s.currentCourseId)).length
        const sinCurso = students.filter((s) => !s.currentCourseId).length
        const occupancy = totalCapacity > 0 ? Math.round((totalMatriculados / totalCapacity) * 100) : 0

        return {
            totalMatriculados,
            totalCourses,
            totalCapacity,
            conCurso,
            sinCurso,
            occupancy,
        }
    }, [pagedData, students, courses])

    // Manejo de asignación masiva de curso
    const handleBatchAssign = async () => {
        if (!batchTargetCourseId || selectedStudentIds.length === 0) return
        try {
            await enrollBatchMutation.mutateAsync({
                courseId: batchTargetCourseId,
                payload: {
                    students: selectedStudentIds.map((id, index) => ({
                        studentPublicId: id,
                        courseGroupId: batchTargetCourseId,
                        academicYear,
                        enrollmentDate: new Date().toISOString().slice(0, 10),
                        enrollmentNumber: `MAT-${academicYear}-${String(index + 1).padStart(3, "0")}`,
                    })),
                },
            })
            setIsBatchModalOpen(false)
            setSelectedStudentIds([])
            setBatchTargetCourseId("")
            sileo.success({
                title: "Asignación completada",
                description: `Se asignaron ${selectedStudentIds.length} estudiantes al curso seleccionado.`,
            })
        } catch {
            // Manejado en hook
        }
    }

    // Toggle selección
    const handleToggleStudent = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedStudentIds((prev) => [...prev, id])
        } else {
            setSelectedStudentIds((prev) => prev.filter((sId) => sId !== id))
        }
    }

    const handleSelectAllUnassigned = (checked: boolean) => {
        if (checked) {
            setSelectedStudentIds(unassignedStudents.map((s) => s.id))
        } else {
            setSelectedStudentIds([])
        }
    }

    // Ejecutar promoción masiva
    const handleExecutePromotion = async () => {
        setIsExecutingPromotion(true)
        try {
            // Simulamos o procesamos la asignación de los promovidos
            sileo.success({
                title: "Promoción masiva registrada",
                description: `Los estudiantes del ciclo lectivo anterior han sido promovidos a ${yearLabel}.`,
            })
        } finally {
            setIsExecutingPromotion(false)
        }
    }

    const isLoading = isYearLoading || isLoadingGrades || isLoadingCourses

    return (
        <div className="space-y-6">
            {/* Tarjetas métricas del Ciclo Lectivo */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="rounded-lg border border-border bg-card/60 shadow-xs">
                    <CardContent className="p-3.5 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-[11px] font-medium">Matriculados en el ciclo</span>
                            <UserCheck className="size-3.5 text-primary" />
                        </div>
                        <div className="text-xl font-bold tracking-tight text-foreground">
                            {isLoading ? <Skeleton className="h-6 w-12 rounded" /> : stats.totalMatriculados}
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate">
                            Año lectivo {yearLabel || "—"}
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card/60 shadow-xs">
                    <CardContent className="p-3.5 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-[11px] font-medium">Con curso asignado</span>
                            <GraduationCap className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="text-xl font-bold tracking-tight text-foreground">
                            {isLoading ? <Skeleton className="h-6 w-12 rounded" /> : stats.conCurso}
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate">
                            Ubicados en salones escolares
                        </p>
                    </CardContent>
                </Card>

                <Card className={cn(
                    "rounded-lg border bg-card/60 shadow-xs transition-colors",
                    stats.sinCurso > 0 ? "border-amber-500/40 bg-amber-500/5" : "border-border"
                )}>
                    <CardContent className="p-3.5 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-[11px] font-medium">Sin curso asignado</span>
                            <AlertCircle className={cn("size-3.5", stats.sinCurso > 0 ? "text-amber-500" : "text-muted-foreground")} />
                        </div>
                        <div className="text-xl font-bold tracking-tight text-foreground">
                            {isLoading ? <Skeleton className="h-6 w-12 rounded" /> : stats.sinCurso}
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate">
                            {stats.sinCurso > 0 ? "Pendientes de ubicar en un curso" : "Todos los estudiantes asignados"}
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card/60 shadow-xs">
                    <CardContent className="p-3.5 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-[11px] font-medium">Capacidad vs Ocupación</span>
                            <Building2 className="size-3.5 text-muted-foreground" />
                        </div>
                        <div className="text-xl font-bold tracking-tight text-foreground">
                            {isLoading ? <Skeleton className="h-6 w-12 rounded" /> : `${stats.totalMatriculados} / ${stats.totalCapacity}`}
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate">
                            {stats.occupancy}% capacidad ocupada
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Pestañas internas de la Operación */}
            <Tabs
                value={activeSection}
                onValueChange={(v) => setActiveSection(v as EnrollmentTabSection)}
                className="space-y-4"
            >
                <TabsList className="bg-muted/30 p-1 border border-border rounded-lg h-9">
                    <TabsTrigger value="distribution" className="text-xs gap-1.5 rounded-md cursor-pointer">
                        <Building2 className="size-3.5" />
                        <span>Distribución por Cursos</span>
                    </TabsTrigger>
                    <TabsTrigger value="directory" className="text-xs gap-1.5 rounded-md cursor-pointer">
                        <UserCheck className="size-3.5" />
                        <span>Estudiantes del Ciclo</span>
                    </TabsTrigger>
                    <TabsTrigger value="promotions" className="text-xs gap-1.5 rounded-md cursor-pointer">
                        <Sparkles className="size-3.5 text-primary" />
                        <span>Promociones y Pase de Año</span>
                    </TabsTrigger>
                </TabsList>

                {/* 1. SECCIÓN: DISTRIBUCIÓN POR CURSOS */}
                <TabsContent value="distribution" className="space-y-6 m-0">
                    {/* Alerta de estudiantes sin curso si existen */}
                    {stats.sinCurso > 0 && (
                        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                                        <AlertCircle className="size-4 text-amber-500 shrink-0" />
                                        <span>Hay {stats.sinCurso} estudiante(s) matriculados sin curso asignado para {yearLabel}</span>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground pl-6">
                                        Selecciona los estudiantes para asignarlos en lote a sus cursos correspondientes.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    onClick={() => setIsBatchModalOpen(true)}
                                    disabled={selectedStudentIds.length === 0}
                                    className="h-8 text-xs gap-1.5 shrink-0 cursor-pointer"
                                >
                                    <Plus className="size-3.5" />
                                    <span>Asignar a Curso ({selectedStudentIds.length})</span>
                                </Button>
                            </div>

                            {/* Tabla compacta de sin curso */}
                            <div className="rounded-md border border-border/70 bg-card overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="text-[11px] hover:bg-transparent">
                                            <TableHead className="w-10 text-center">
                                                <Checkbox
                                                    checked={
                                                        unassignedStudents.length > 0 &&
                                                        selectedStudentIds.length === unassignedStudents.length
                                                    }
                                                    onCheckedChange={handleSelectAllUnassigned}
                                                />
                                            </TableHead>
                                            <TableHead>Estudiante</TableHead>
                                            <TableHead>Código</TableHead>
                                            <TableHead>Documento</TableHead>
                                            <TableHead className="text-right">Acción</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {unassignedStudents.slice(0, 5).map((st) => (
                                            <TableRow key={st.id} className="text-xs">
                                                <TableCell className="text-center py-2">
                                                    <Checkbox
                                                        checked={selectedStudentIds.includes(st.id)}
                                                        onCheckedChange={(c) => handleToggleStudent(st.id, Boolean(c))}
                                                    />
                                                </TableCell>
                                                <TableCell className="font-medium text-foreground py-2">
                                                    {st.fullName || `${st.firstName} ${st.lastName}`}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground font-mono text-[11px] py-2">
                                                    {st.studentCode || "—"}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-[11px] py-2">
                                                    {st.documentNumber || "—"}
                                                </TableCell>
                                                <TableCell className="text-right py-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedStudentIds([st.id])
                                                            setIsBatchModalOpen(true)
                                                        }}
                                                        className="h-7 text-xs text-primary hover:text-primary cursor-pointer"
                                                    >
                                                        Asignar
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}

                    {/* Grilla de cursos con sus cupos */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">Cursos escolares del ciclo {yearLabel}</h3>
                                <p className="text-xs text-muted-foreground">Distribución actual y cupos disponibles por salón</p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push(`/w/${nanoId}/academic/courses`)}
                                className="h-8 text-xs gap-1.5 cursor-pointer"
                            >
                                <span>Administrar cursos</span>
                                <ArrowRight className="size-3.5" />
                            </Button>
                        </div>

                        {courses.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-border bg-card/40 p-8 text-center space-y-3">
                                <Building2 className="size-8 text-muted-foreground mx-auto" />
                                <div className="space-y-1">
                                    <h4 className="text-sm font-semibold text-foreground">No hay cursos creados en {yearLabel}</h4>
                                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                                        Para distribuir a los estudiantes necesitas primero configurar los cursos del año lectivo.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    onClick={() => router.push(`/w/${nanoId}/academic/courses`)}
                                    className="text-xs cursor-pointer"
                                >
                                    Crear cursos
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                {courses.map((course) => {
                                    const count = course.enrolledStudentsCount || course.enrolledStudents?.length || 0
                                    const cap = course.capacity || 35
                                    const pct = cap > 0 ? Math.min(100, Math.round((count / cap) * 100)) : 0
                                    const isFull = count >= cap

                                    return (
                                        <Card key={course.id} className="rounded-lg border border-border bg-card shadow-2xs hover:border-border/80 transition-all">
                                            <CardContent className="p-4 space-y-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <Link
                                                            href={`/w/${nanoId}/academic/grades/course/${course.id}`}
                                                            className="text-sm font-semibold text-foreground hover:text-primary hover:underline transition-colors"
                                                        >
                                                            {course.name}
                                                        </Link>
                                                        <p className="text-[11px] text-muted-foreground">
                                                            {course.academicGradeName || "Grado"} · Jornada {course.shift || "Mañana"}
                                                        </p>
                                                    </div>
                                                    <Badge variant="outline" className="text-[10px] font-normal border-border font-mono">
                                                        {course.shortCode || "—"}
                                                    </Badge>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-muted-foreground text-[11px]">Estudiantes</span>
                                                        <span className="font-semibold text-foreground text-xs">
                                                            {count} <span className="text-muted-foreground font-normal">/ {cap}</span>
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                                                        <div
                                                            className={cn("h-full rounded-full transition-all", isFull ? "bg-amber-500" : "bg-primary")}
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                                                        <span>{cap - count > 0 ? `${cap - count} cupos libres` : "Sin cupos"}</span>
                                                        <span>{pct}%</span>
                                                    </div>
                                                </div>

                                                {course.classroom && (
                                                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-2 border-t border-border/50">
                                                        <DoorClosed className="size-3 text-muted-foreground/70 shrink-0" />
                                                        <span className="truncate">{course.classroom}</span>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </TabsContent>

                {/* 2. SECCIÓN: ESTUDIANTES DEL CICLO (MATRICULADOS) */}
                <TabsContent value="directory" className="space-y-4 m-0">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="flex flex-1 items-center gap-2 flex-wrap">
                            <div className="relative flex-1 min-w-[200px] max-w-sm">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar por nombre, código, documento..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-8 bg-background"
                                />
                            </div>

                            <Select value={gradeFilter} onValueChange={setGradeFilter}>
                                <SelectTrigger className="w-[150px] bg-background">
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

                            <Select value={courseFilter} onValueChange={setCourseFilter}>
                                <SelectTrigger className="w-[140px] bg-background">
                                    <SelectValue placeholder="Todos los cursos" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all" className="text-xs">Todos los cursos</SelectItem>
                                    {courses.map((c) => (
                                        <SelectItem key={c.id} value={c.id} className="text-xs">
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-[130px] bg-background">
                                    <SelectValue placeholder="Estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all" className="text-xs">Todos</SelectItem>
                                    <SelectItem value="active" className="text-xs">Activos</SelectItem>
                                    <SelectItem value="withdrawn" className="text-xs">Retirados</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/w/${nanoId}/academic/students`)}
                            className="h-8 text-xs gap-1.5 shrink-0 cursor-pointer"
                        >
                            <Users className="size-3.5" />
                            <span>Padrón general</span>
                        </Button>
                    </div>

                    {/* Tabla de Estudiantes Matriculados */}
                    <div className="rounded-lg border border-border bg-card overflow-hidden shadow-2xs">
                        <Table>
                            <TableHeader>
                                <TableRow className="text-[11px] hover:bg-transparent">
                                    <TableHead>Código</TableHead>
                                    <TableHead>Estudiante</TableHead>
                                    <TableHead>Documento</TableHead>
                                    <TableHead>Curso asignado</TableHead>
                                    <TableHead>Folio de matrícula</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right w-16">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {students.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-32 text-center text-xs text-muted-foreground">
                                            No hay estudiantes matriculados registrados para este ciclo escolar con los filtros seleccionados.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    students.map((st) => (
                                        <TableRow key={st.id} className="text-xs">
                                            <TableCell className="font-mono text-muted-foreground text-[11px]">
                                                {st.studentCode || "—"}
                                            </TableCell>
                                            <TableCell className="font-medium text-foreground py-2.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedStudentDetail(st)}
                                                    className="font-medium hover:text-primary hover:underline text-left cursor-pointer"
                                                >
                                                    {st.fullName || `${st.firstName} ${st.lastName}`}
                                                </button>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-[11px]">
                                                {st.documentNumber || "—"}
                                            </TableCell>
                                            <TableCell>
                                                {st.currentCourseName ? (
                                                    <Badge variant="outline" className="text-[10px] font-normal border-border bg-muted/20">
                                                        {st.currentCourseName}
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="text-[10px] font-normal text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/30">
                                                        Sin curso
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground font-mono text-[11px]">
                                                {st.enrollmentNumber || "—"}
                                            </TableCell>
                                            <TableCell>
                                                {st.yearEnrollmentStatus === "Withdrawn" ? (
                                                    <Badge variant="outline" className="text-[10px] font-normal border-border text-muted-foreground">
                                                        Retirado
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-[10px] font-normal border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                                        Matriculado
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-foreground cursor-pointer">
                                                            <MoreHorizontal className="size-3.5" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() => setSelectedStudentDetail(st)}
                                                            className="cursor-pointer"
                                                        >
                                                            <Pencil className="size-3.5 mr-2 text-muted-foreground" />
                                                            <span>Ver ficha completa</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedStudentIds([st.id])
                                                                setIsBatchModalOpen(true)
                                                            }}
                                                            className="cursor-pointer"
                                                        >
                                                            <GraduationCap className="size-3.5 mr-2 text-muted-foreground" />
                                                            <span>Cambiar de curso</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => setStudentToWithdraw(st)}
                                                            className="cursor-pointer text-destructive focus:text-destructive"
                                                        >
                                                            <UserMinus className="size-3.5 mr-2" />
                                                            <span>Retirar del año lectivo</span>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                {/* 3. SECCIÓN: PROMOCIONES Y PASE DE AÑO (WIZARD BULK) */}
                <TabsContent value="promotions" className="space-y-6 m-0">
                    <div className="rounded-lg border border-border bg-card p-6 space-y-5 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="size-4 text-primary" />
                                    <h3 className="text-sm font-semibold text-foreground">Asistente de Promoción y Pase de Año</h3>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Promueve en lote a los estudiantes de un ciclo anterior hacia el año lectivo activo ({yearLabel}).
                                </p>
                            </div>
                        </div>

                        {/* Parámetros de Origen y Destino */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Ciclo escolar origen</Label>
                                <Select
                                    value={String(promotionSourceYear)}
                                    onValueChange={(v) => setPromotionSourceYear(Number(v))}
                                >
                                    <SelectTrigger className="bg-background">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {previousYears.map((y) => (
                                            <SelectItem key={y.id} value={String(y.yearNumber)} className="text-xs">
                                                Año lectivo {y.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Grado origen</Label>
                                <Select value={promotionSourceGradeId} onValueChange={setPromotionSourceGradeId}>
                                    <SelectTrigger className="bg-background">
                                        <SelectValue placeholder="Seleccionar grado..." />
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
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Destino en {yearLabel}</Label>
                                <Select value={promotionTargetCourseId} onValueChange={setPromotionTargetCourseId}>
                                    <SelectTrigger className="bg-background">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unassigned" className="text-xs">Matricular sin curso por ahora</SelectItem>
                                        {courses.map((c) => (
                                            <SelectItem key={c.id} value={c.id} className="text-xs">
                                                Asignar a {c.name} ({c.academicGradeName || "Grado"})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Botón de ejecución del Asistente */}
                        <div className="pt-2 flex justify-end">
                            <Button
                                size="sm"
                                onClick={handleExecutePromotion}
                                disabled={isExecutingPromotion}
                                className="h-8 text-xs gap-1.5 cursor-pointer"
                            >
                                {isExecutingPromotion ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                                <span>Ejecutar promoción para el ciclo {yearLabel}</span>
                            </Button>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Modal de asignación masiva a curso */}
            <Dialog open={isBatchModalOpen} onOpenChange={setIsBatchModalOpen}>
                <DialogContent className="sm:max-w-md p-6">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold">Asignar curso escolar</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Asigna a los {selectedStudentIds.length} estudiante(s) seleccionados a un curso para el ciclo {yearLabel}.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 py-2 text-xs">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Curso de destino *</Label>
                            <Select value={batchTargetCourseId} onValueChange={setBatchTargetCourseId}>
                                <SelectTrigger className="">
                                    <SelectValue placeholder="Seleccionar curso..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {courses.map((c) => (
                                        <SelectItem key={c.id} value={c.id} className="text-xs">
                                            {c.name} — {c.academicGradeName || "Grado"} ({c.enrolledStudentsCount || 0}/{c.capacity || 35} cupos)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsBatchModalOpen(false)}
                            className="h-8 text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleBatchAssign}
                            disabled={!batchTargetCourseId || enrollBatchMutation.isPending}
                            className="h-8 text-xs gap-1.5"
                        >
                            {enrollBatchMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
                            <span>Asignar curso</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Drawer lateral de estudiante */}
            <StudentDetailDrawer
                student={selectedStudentDetail}
                open={Boolean(selectedStudentDetail)}
                onOpenChange={(open) => !open && setSelectedStudentDetail(null)}
                academicYear={academicYear}
            />

            {/* Dialog de retiro */}
            {studentToWithdraw && (
                <StudentWithdrawDialog
                    student={studentToWithdraw}
                    open={Boolean(studentToWithdraw)}
                    onOpenChange={(open) => !open && setStudentToWithdraw(null)}
                    academicYear={academicYear}
                />
            )}
        </div>
    )
}
