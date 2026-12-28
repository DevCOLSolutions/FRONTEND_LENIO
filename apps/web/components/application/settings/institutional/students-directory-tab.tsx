"use client"

import React, { useState, useMemo, useEffect } from "react"
import dynamic from "next/dynamic"
import { useQueryClient } from "@tanstack/react-query"
import {
    Users,
    UserPlus,
    Search,
    GraduationCap,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Calendar,
    Mail,
    Phone,
    HeartPulse,
    Shield,
    School,
    Pencil,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Settings2,
    Sparkles,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    FileSpreadsheet,
    UserMinus,
    MapPin,
    SlidersHorizontal,
    RotateCcw,
    Check,
    X,
    Plus,
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Switch } from "@workspace/ui/components/switch"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Textarea } from "@workspace/ui/components/textarea"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@workspace/ui/components/tabs"
import {
    useStudentCodeConsecutive,
    formatStudentCode,
    StudentCodeConsecutiveConfig,
} from "@/hooks/students/use-student-code-consecutive"
import { useNextStudentCode } from "@/hooks/students/use-next-student-code"
import { useUpdateStudentCodeSettings } from "@/hooks/students/use-update-student-code-settings"
import { StudentCodeInputWithOnboarding } from "@/components/application/students/student-code-input-with-onboarding"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    useStudentsDirectory,
    useRegisterStudent,
    useAcademicGrades,
    useCourseGroups,
    useEnrollStudentsBatch,
} from "@/hooks/academic/use-academic-hierarchy"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import {
    StudentDirectoryItem,
    StudentDocumentType,
    RegisterStudentPayload,
    PagedResult,
    CourseGroup,
    AcademicGrade,
} from "@/types/academic-hierarchy"
import { StudentDetailDrawer } from "./student-detail-drawer"
import { StudentDeleteDialog } from "./student-delete-dialog"
import { GradeCreateDialog } from "./grade-create-dialog"
import { CourseCreateDialog } from "./course-create-dialog"
import { StudentRegisterDialog } from "./student-register-dialog"

const StudentImportExcelDialog = dynamic(
    () => import("./student-import-excel-dialog").then((m) => m.StudentImportExcelDialog),
    { ssr: false }
)

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
    TarjetaIdentidad: "T.I. - Tarjeta de Identidad",
    CedulaCiudadania: "C.C. - Cédula de Ciudadanía",
    RegistroCivil: "R.C. - Registro Civil",
    CedulaExtranjeria: "C.E. - Cédula de Extranjería",
    Pasaporte: "PAS - Pasaporte",
    None: "Sin documento oficial",
}

function toTitleCase(str?: string | null): string {
    if (!str) return ""
    const isAllCaps = str === str.toUpperCase() && str !== str.toLowerCase()
    if (!isAllCaps) return str
    return str
        .toLowerCase()
        .replace(/(?:^|\s|\/|-)\S/g, (c) => c.toUpperCase())
}

export function StudentsDirectoryTab() {
    const queryClient = useQueryClient()
    const [search, setSearch] = useState("")
    const { years, activeYear, selectedYear } = useAcademicYears()
    const currentAcademicYear = selectedYear ?? activeYear
    const academicYear = currentAcademicYear?.yearNumber || (years[0]?.yearNumber ?? 0)
    const { id: academicYearId, label: yearLabel } = useSchoolYear()
    const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>("all")
    const [statusFilter, setStatusFilter] = useState<"active" | "withdrawn" | "transferred" | "inactive" | "all">("active")

    // Estado de Paginación y Ordenamiento
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [sortBy, setSortBy] = useState<"code" | "name" | "createdAt">("code")
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

    const activeOnlyParam = statusFilter === "all" ? undefined : statusFilter === "active"

    const parsedFilter = useMemo(() => {
        let courseGroupId: string | undefined = undefined
        let gradeId: string | undefined = undefined
        let onlyEnrolledInYear: boolean | undefined = undefined

        if (selectedCourseFilter === "assigned") {
            onlyEnrolledInYear = true
        } else if (selectedCourseFilter === "unassigned") {
            onlyEnrolledInYear = false
        } else if (selectedCourseFilter.startsWith("grade:")) {
            const parts = selectedCourseFilter.split(":")
            gradeId = parts[1]
        } else if (selectedCourseFilter.startsWith("course:")) {
            const parts = selectedCourseFilter.split(":")
            courseGroupId = parts[1]
        }
        return { courseGroupId, gradeId, onlyEnrolledInYear }
    }, [selectedCourseFilter])

    // Data queries
    const {
        data: pagedData,
        isLoading: isLoadingStudents,
    } = useStudentsDirectory(
        search,
        activeOnlyParam,
        page,
        pageSize,
        academicYear,
        sortBy,
        sortDirection,
        statusFilter === "active" || statusFilter === "all" ? undefined : statusFilter,
        parsedFilter.courseGroupId,
        parsedFilter.gradeId,
        parsedFilter.onlyEnrolledInYear,
        academicYearId
    )

    // Consulta del próximo código desde el backend
    const {
        nextStudentCode: apiNextCode,
        totalStudents: apiTotalStudents,
    } = useNextStudentCode()

    const rawStudents = pagedData?.items ?? []

    // Filtrado secundario de estado si la API no filtra estrictamente
    const students = useMemo(() => {
        if (statusFilter === "all") return rawStudents
        if (statusFilter === "active") return rawStudents.filter((s) => s.isActive !== false && s.yearEnrollmentStatus !== "Withdrawn")
        if (statusFilter === "withdrawn") return rawStudents.filter((s) => s.yearEnrollmentStatus === "Withdrawn")
        if (statusFilter === "transferred") return rawStudents.filter((s) => s.yearEnrollmentStatus === "Transferred")
        return rawStudents.filter((s) => s.isActive === false)
    }, [rawStudents, statusFilter])

    const totalCount = pagedData?.totalCount ?? apiTotalStudents ?? students.length
    const totalPages = pagedData?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize))
    const hasPreviousPage = pagedData?.hasPreviousPage ?? page > 1
    const hasNextPage = pagedData?.hasNextPage ?? page < totalPages
    const effectiveNextCode = apiNextCode || pagedData?.nextStudentCode || "EST-0001"

    const handleToggleSort = (column: "code" | "name") => {
        if (sortBy === column) {
            setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
        } else {
            setSortBy(column)
            setSortDirection("asc")
        }
    }

    const { data: grades = [] } = useAcademicGrades(false)
    const { data: courseGroups = [] } = useCourseGroups(academicYear, academicYearId)

    // Reiniciar a página 1 al modificar filtros
    useEffect(() => {
        setPage(1)
    }, [search, statusFilter, selectedCourseFilter])

    // Mutations
    const registerStudentMutation = useRegisterStudent()
    const enrollBatchMutation = useEnrollStudentsBatch()
    const updateCodeSettingsMutation = useUpdateStudentCodeSettings()

    // Modals state
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)
    const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false)
    const [isImportExcelOpen, setIsImportExcelOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [deleteTargetStudent, setDeleteTargetStudent] = useState<StudentDirectoryItem | null>(null)
    const [isCreateGradeOpen, setIsCreateGradeOpen] = useState(false)
    const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false)
    const [createCourseInitialGradeId, setCreateCourseInitialGradeId] = useState<string | undefined>(undefined)

    const handleOpenCreateCourse = (gradeId?: string) => {
        setCreateCourseInitialGradeId(gradeId)
        setIsCreateCourseOpen(true)
    }

    // Configuración de Consecutivo de Estudiantes
    const {
        config: consecutiveConfig,
        nextCode,
        updateConfig: updateConsecutiveConfig,
        advanceConsecutive,
    } = useStudentCodeConsecutive()
    const [isConsecutiveOpen, setIsConsecutiveOpen] = useState(false)
    const [tempConfig, setTempConfig] = useState<StudentCodeConsecutiveConfig>(consecutiveConfig)

    const handleOpenConsecutive = () => {
        setTempConfig({ ...consecutiveConfig })
        setIsConsecutiveOpen(true)
    }

    const handleOpenRegister = () => {
        setIsRegisterOpen(true)
    }

    // Student Detail Drawer state
    const [drawerStudent, setDrawerStudent] = useState<StudentDirectoryItem | null>(null)
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const [drawerInitialEdit, setDrawerInitialEdit] = useState(false)

    const handleRowClick = (student: StudentDirectoryItem) => {
        setDrawerStudent(student)
        setDrawerInitialEdit(false)
        setIsDrawerOpen(true)
    }

    const handleEditStudent = (student: StudentDirectoryItem) => {
        setDrawerStudent(student)
        setDrawerInitialEdit(true)
        setIsDrawerOpen(true)
    }

    const handleEnrollSingleStudent = (studentId: string) => {
        setSelectedStudentIds([studentId])
        setIsEnrollModalOpen(true)
    }

    const handleDeleteClick = (student: StudentDirectoryItem) => {
        setDeleteTargetStudent(student)
        setIsDeleteDialogOpen(true)
    }

    // Multi-selection for batch enrollment
    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])

    // Enrollment Form State
    const [targetCourseId, setTargetCourseId] = useState("")
    const [enrollmentDate, setEnrollmentDate] = useState(() => new Date().toISOString().slice(0, 10))
    const [enrollmentObservation, setEnrollmentObservation] = useState("")

    // Jerarquía de Grados y grupos para el submenú de filtros
    const gradeHierarchy = useMemo(() => {
        const map = new Map<string, { id: string; name: string; orderIndex: number; courses: CourseGroup[] }>()

        // Registrar primero los grados académicos oficiales
        grades.forEach((g) => {
            map.set(g.id, {
                id: g.id,
                name: g.name,
                orderIndex: typeof g.order === "number" ? g.order : 999,
                courses: [],
            })
        })

        // Agrupar los grupos por grado
        courseGroups.forEach((cg) => {
            const gradeKey = cg.academicGradeId || "otros"
            if (!map.has(gradeKey)) {
                map.set(gradeKey, {
                    id: gradeKey,
                    name: cg.academicGradeName || "Otros cursos",
                    orderIndex: 999,
                    courses: [],
                })
            }
            map.get(gradeKey)!.courses.push(cg)
        })

        const list = Array.from(map.values())
        const withCourses = list.filter((g) => g.courses.length > 0)
        const result = withCourses.length > 0 ? withCourses : list

        return result.sort((a, b) => a.orderIndex - b.orderIndex || a.name.localeCompare(b.name))
    }, [grades, courseGroups])

    // Filter students by selected course / assignment
    const filteredStudents = useMemo(() => {
        if (selectedCourseFilter === "all") return students
        if (selectedCourseFilter === "assigned") {
            return students.filter((s) => Boolean(s.currentCourseId))
        }
        if (selectedCourseFilter === "unassigned") {
            return students.filter((s) => !s.currentCourseId)
        }
        if (selectedCourseFilter.startsWith("grade:")) {
            const parts = selectedCourseFilter.split(":")
            const gradeId = parts[1]
            const gradeName = parts[2]
            const targetGrade = gradeHierarchy.find((g) => g.id === gradeId || g.name === gradeName)
            const courseIds = new Set(targetGrade?.courses.map((c) => c.id) ?? [])
            return students.filter((s) => {
                if (s.currentCourseId && courseIds.has(s.currentCourseId)) return true
                if (s.academicGradeName && gradeName && s.academicGradeName.toLowerCase() === gradeName.toLowerCase()) return true
                if (s.currentGradeName && gradeName && s.currentGradeName.toLowerCase() === gradeName.toLowerCase()) return true
                return false
            })
        }
        if (selectedCourseFilter.startsWith("course:")) {
            const parts = selectedCourseFilter.split(":")
            const courseId = parts[1]
            return students.filter((s) => s.currentCourseId === courseId)
        }
        return students.filter((s) => s.currentCourseId === selectedCourseFilter)
    }, [students, selectedCourseFilter, gradeHierarchy])

    const hasActiveFilters = selectedCourseFilter !== "all" || statusFilter !== "active"
    const activeFiltersCount = (statusFilter !== "active" ? 1 : 0) + (selectedCourseFilter !== "all" ? 1 : 0)

    const filterButtonLabel = useMemo(() => {
        if (selectedCourseFilter === "assigned") return "Con curso asignado"
        if (selectedCourseFilter === "unassigned") return "Sin curso asignado"
        if (selectedCourseFilter.startsWith("grade:")) {
            const parts = selectedCourseFilter.split(":")
            return `Grado: ${parts[2] || parts[1]}`
        }
        if (selectedCourseFilter.startsWith("course:")) {
            const parts = selectedCourseFilter.split(":")
            return `Curso: ${parts[2] || parts[1]}`
        }
        if (statusFilter !== "active") {
            if (statusFilter === "withdrawn") return "Retirados"
            if (statusFilter === "transferred") return "Trasladados"
            if (statusFilter === "inactive") return "Inactivos"
            return "Todos los estados"
        }
        return "Filtros"
    }, [selectedCourseFilter, statusFilter])

    const handleResetFilters = () => {
        setStatusFilter("active")
        setSelectedCourseFilter("all")
    }

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedStudentIds(filteredStudents.map((s) => s.id))
        } else {
            setSelectedStudentIds([])
        }
    }

    const handleToggleStudent = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedStudentIds((prev) => [...prev, id])
        } else {
            setSelectedStudentIds((prev) => prev.filter((item) => item !== id))
        }
    }

    const handleEnrollBatchSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!targetCourseId || selectedStudentIds.length === 0) return

        try {
            await enrollBatchMutation.mutateAsync({
                courseId: targetCourseId,
                payload: {
                    students: selectedStudentIds.map((id, index) => ({
                        studentPublicId: id,
                        courseGroupId: targetCourseId,
                        academicYear,
                        enrollmentDate,
                        enrollmentNumber: `MAT-${academicYear}-${String(index + 1).padStart(3, "0")}`,
                        observations: enrollmentObservation.trim() || undefined,
                    })),
                },
            })
            setIsEnrollModalOpen(false)
            setSelectedStudentIds([])
            setTargetCourseId("")
            setEnrollmentObservation("")
        } catch {
            // Error manejado en hook
        }
    }

    const unassignedCount = students.filter((s) => !s.currentCourseId).length

    return (
        <div className="space-y-5">
            {/* Toolbar Superior: Acciones y Código Correlativo */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">


                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {/* {selectedStudentIds.length > 0 && (
                        <Button
                            onClick={() => setIsEnrollModalOpen(true)}
                            size="sm"
                            variant="secondary"
                            className="text-xs gap-1.5"
                        >
                            <School className="size-3.5" />
                            <span>Matricular ({selectedStudentIds.length})</span>
                        </Button>
                    )} */}

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleOpenConsecutive}
                        className="text-xs gap-1.5"
                        title="Configurar prefijo y numeración correlativa"
                    >
                        <Settings2 className="size-3.5" />
                        <span>Ajustes</span>
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsImportExcelOpen(true)}
                        className="text-xs gap-1.5"
                        title="Carga masiva desde archivo Excel (.xlsx)"
                    >
                        <FileSpreadsheet className="size-3.5" />
                        <span>Importar</span>
                    </Button>

                    <Button
                        onClick={handleOpenRegister}
                        size="sm"
                        className="text-xs gap-1.5"
                    >
                        <UserPlus className="size-3.5" />
                        <span>Registrar estudiante</span>
                    </Button>
                </div>
            </div>


            {/* Barra de Filtros y Búsqueda */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 w-full max-w-lg">


                    {/* Botón de Filtros con Dropdown Menu */}
                    <div className="flex items-center gap-1 shrink-0">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-8 gap-1.5 shrink-0 cursor-pointer"
                                >
                                    <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                                    <span>{filterButtonLabel}</span>
                                    {hasActiveFilters && (
                                        <Badge
                                            variant="secondary"
                                            className="h-4 min-w-4 px-1 rounded-full text-[10px] font-medium leading-none"
                                        >
                                            {activeFiltersCount}
                                        </Badge>
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                                    Filtrar por
                                </DropdownMenuLabel>

                                <DropdownMenuItem
                                    onClick={() => setSelectedCourseFilter("all")}
                                    className="text-xs flex items-center justify-between cursor-pointer"
                                >
                                    <span>Todos</span>
                                    {selectedCourseFilter === "all" && <Check className="size-3.5 text-primary" />}
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    onClick={() => setSelectedCourseFilter("assigned")}
                                    className="text-xs flex items-center justify-between cursor-pointer"
                                >
                                    <span>Con curso asignado</span>
                                    {selectedCourseFilter === "assigned" && <Check className="size-3.5 text-primary" />}
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    onClick={() => setSelectedCourseFilter("unassigned")}
                                    className="text-xs flex items-center justify-between cursor-pointer"
                                >
                                    <span>Sin curso asignado</span>
                                    {selectedCourseFilter === "unassigned" && <Check className="size-3.5 text-primary" />}
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                {/* Submenú curso con Grados */}
                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="flex items-center justify-between">
                                        <span>Curso</span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent>
                                        {gradeHierarchy.length === 0 ? (
                                            <div className="p-2 text-xs text-muted-foreground">
                                                {academicYear ? `No hay cursos configurados en ${yearLabel}` : "No hay cursos configurados"}
                                            </div>
                                        ) : (
                                            gradeHierarchy.map((grade) => (
                                                <DropdownMenuSub key={grade.id}>
                                                    <DropdownMenuSubTrigger className="flex items-center justify-between">
                                                        <span className="truncate">{grade.name}</span>

                                                    </DropdownMenuSubTrigger>
                                                    <DropdownMenuSubContent>
                                                        <DropdownMenuItem
                                                            onClick={() => setSelectedCourseFilter(`grade:${grade.id}:${grade.name}`)}
                                                            className="text-xs  flex items-center justify-between cursor-pointer"
                                                        >
                                                            <span>Todos en {grade.name}</span>
                                                            {selectedCourseFilter === `grade:${grade.id}:${grade.name}` && (
                                                                <Check className="size-3.5 text-primary" />
                                                            )}
                                                        </DropdownMenuItem>
                                                        {grade.courses.length > 0 && <DropdownMenuSeparator />}
                                                        {grade.courses.map((course) => (
                                                            <DropdownMenuItem
                                                                key={course.id}
                                                                onClick={() => setSelectedCourseFilter(`course:${course.id}:${course.name}`)}
                                                                className="text-xs flex items-center justify-between cursor-pointer"
                                                            >
                                                                <span className="truncate">{course.name}</span>
                                                                {selectedCourseFilter === `course:${course.id}:${course.name}` && (
                                                                    <Check className="size-3.5 text-primary" />
                                                                )}
                                                            </DropdownMenuItem>
                                                        ))}

                                                        {/* Separador e item para añadir un curso a este grado */}
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => handleOpenCreateCourse(grade.id)}
                                                            className="text-xs text-primary font-medium flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            <Plus className="size-3.5" />
                                                            <span>Añadir curso en {grade.name}</span>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuSubContent>
                                                </DropdownMenuSub>
                                            ))
                                        )}

                                        {/* Separador e items para añadir nuevo Grado y nuevo Curso */}
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => setIsCreateGradeOpen(true)}
                                            className="text-xs text-primary font-medium flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Plus className="size-3.5" />
                                            <span>Añadir grado</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => handleOpenCreateCourse()}
                                            className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Plus className="size-3.5" />
                                            <span>Añadir curso</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>

                                <DropdownMenuSeparator />

                                {/* Submenú Estado */}
                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="flex items-center justify-between">
                                        <span>
                                            Estado:{" "}
                                            {statusFilter === "active"
                                                ? "Activos"
                                                : statusFilter === "withdrawn"
                                                    ? "Retirados"
                                                    : statusFilter === "transferred"
                                                        ? "Trasladados"
                                                        : statusFilter === "inactive"
                                                            ? "Inactivos"
                                                            : "Todos"}
                                        </span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent>
                                        <DropdownMenuItem
                                            onClick={() => setStatusFilter("active")}
                                            className="text-xs flex items-center justify-between cursor-pointer"
                                        >
                                            <span>Activos</span>
                                            {statusFilter === "active" && <Check className="size-3.5 text-primary" />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => setStatusFilter("withdrawn")}
                                            className="text-xs flex items-center justify-between cursor-pointer"
                                        >
                                            <span>Retirados {academicYear ? `(${yearLabel})` : ""}</span>
                                            {statusFilter === "withdrawn" && <Check className="size-3.5 text-primary" />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => setStatusFilter("transferred")}
                                            className="text-xs flex items-center justify-between cursor-pointer"
                                        >
                                            <span>Trasladados {academicYear ? `(${yearLabel})` : ""}</span>
                                            {statusFilter === "transferred" && <Check className="size-3.5 text-primary" />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => setStatusFilter("inactive")}
                                            className="text-xs flex items-center justify-between cursor-pointer"
                                        >
                                            <span>Inactivos generales</span>
                                            {statusFilter === "inactive" && <Check className="size-3.5 text-primary" />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => setStatusFilter("all")}
                                            className="text-xs flex items-center justify-between cursor-pointer"
                                        >
                                            <span>Todos los estados</span>
                                            {statusFilter === "all" && <Check className="size-3.5 text-primary" />}
                                        </DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>

                                {hasActiveFilters && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={handleResetFilters}
                                            className="text-muted-foreground hover:text-foreground flex items-center"
                                        >
                                            <RotateCcw className="size-3" />
                                            <span>Restablecer filtros</span>
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {hasActiveFilters && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleResetFilters}
                                className="size-8 text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                                title="Restablecer filtros"
                            >
                                <X className="size-3.5" />
                            </Button>
                        )}
                    </div>

                    <div className="relative flex-1">
                        <Search className="size-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por código, nombres, apellidos o documento..."
                            className="pl-8 bg-card"
                        />
                    </div>
                </div>

                <div className="text-xs text-muted-foreground self-center">
                    {filteredStudents.length} de {totalCount} estudiantes
                </div>
            </div>

            {/* Tabla de Estudiantes */}
            {isLoadingStudents ? (
                <div className="border border-border rounded-lg overflow-hidden">
                    <div className="px-4 py-3 grid grid-cols-[auto_1fr_2fr_1.5fr_1.5fr_1fr_auto] gap-4 ">
                        {["", "Código", "Estudiante", "Documento", "Acudiente / Contacto", "Curso", "Acciones"].map((h, i) => (
                            <div key={i} className="h-4 bg-muted rounded animate-pulse" />
                        ))}
                    </div>
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="px-4 py-3 last:border-b-0 grid grid-cols-[auto_1fr_2fr_1.5fr_1.5fr_1fr_auto] gap-4 items-center"
                        >
                            {[...Array(7)].map((_, j) => (
                                <div key={j} className="h-4 bg-muted rounded animate-pulse" />
                            ))}
                        </div>
                    ))}
                </div>
            ) : filteredStudents.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-border rounded-lg bg-card space-y-3">
                    <div className="size-10 rounded-lg border border-border bg-muted/40 text-muted-foreground flex items-center justify-center mx-auto">
                        <Users className="size-5" />
                    </div>
                    <div>
                        <h4 className="text-sm  text-foreground">
                            {search ? "No se encontraron estudiantes" : "No hay estudiantes registrados"}
                        </h4>
                        <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
                            {search
                                ? "Intenta con otro término de búsqueda o limpia los filtros activos."
                                : academicYear
                                    ? `Registra a los estudiantes del colegio para organizar sus expedientes y asignarlos a sus respectivos salones para el año ${yearLabel}.`
                                    : "Registra a los estudiantes del colegio para organizar sus expedientes y asignarlos a sus respectivos salones escolares."}
                        </p>
                    </div>
                    {!search && (
                        <div className="flex items-center justify-center gap-2 pt-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsImportExcelOpen(true)}
                                className="text-xs gap-1.5"
                            >
                                <FileSpreadsheet className="size-3.5" />
                                <span>Importar</span>
                            </Button>
                            <Button
                                onClick={handleOpenRegister}
                                size="sm"
                                className="text-xs gap-1.5"
                            >
                                <UserPlus className="size-3.5" />
                                <span>Registrar estudiante</span>
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className=" rounded-lg border overflow-hidden ">
                    <Table>
                        <TableHeader>
                            <TableRow className="">
                                <TableHead className="w-9 py-2 px-2 text-center">
                                    <div className="flex items-center justify-center">
                                        <Checkbox
                                            checked={
                                                filteredStudents.length > 0 &&
                                                selectedStudentIds.length === filteredStudents.length
                                            }
                                            onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                                            aria-label="Seleccionar todos los estudiantes"
                                        />
                                    </div>
                                </TableHead>
                                <TableHead className="py-2 px-2.5 w-[130px]">
                                    <button
                                        type="button"
                                        onClick={() => handleToggleSort("code")}
                                        className="flex items-center gap-1 text-xs  text-foreground hover:text-foreground transition-colors cursor-pointer select-none"
                                        title="Ordenar por código"
                                    >
                                        <span>Código</span>
                                        {sortBy === "code" ? (
                                            sortDirection === "asc" ? (
                                                <ArrowUp className="size-3 text-foreground" />
                                            ) : (
                                                <ArrowDown className="size-3 text-foreground" />
                                            )
                                        ) : (
                                            <ArrowUpDown className="size-3 text-muted-foreground/60" />
                                        )}
                                    </button>
                                </TableHead>
                                <TableHead className="py-2 px-2.5">
                                    <button
                                        type="button"
                                        onClick={() => handleToggleSort("name")}
                                        className="flex items-center gap-1 text-xs text-foreground hover:text-foreground transition-colors cursor-pointer select-none"
                                        title="Ordenar por nombre"
                                    >
                                        <span>Estudiante</span>
                                        {sortBy === "name" ? (
                                            sortDirection === "asc" ? (
                                                <ArrowUp className="size-3 text-foreground" />
                                            ) : (
                                                <ArrowDown className="size-3 text-foreground" />
                                            )
                                        ) : (
                                            <ArrowUpDown className="size-3 text-muted-foreground/60" />
                                        )}
                                    </button>
                                </TableHead>

                                <TableHead className="text-xs  text-foreground py-2 px-2.5">
                                    Responsable
                                </TableHead>
                                <TableHead className="text-xs text-foreground py-2 px-2.5 text-center">
                                    Curso
                                </TableHead>
                                <TableHead className="text-xs  text-foreground py-2 px-2.5 text-center">
                                    Estado
                                </TableHead>
                                <TableHead className="text-xs text-foreground py-2 pr-3 text-right">
                                    Acciones
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudents.map((st) => {
                                const rawName = st.fullName || `${st.firstName} ${st.lastName}`
                                const name = toTitleCase(rawName)
                                const initials =
                                    name
                                        .split(" ")
                                        .map((p) => p[0])
                                        .slice(0, 2)
                                        .join("")
                                        .toUpperCase() || "E"

                                const isSelected = selectedStudentIds.includes(st.id)

                                return (
                                    <TableRow
                                        key={st.id}
                                        onClick={() => handleRowClick(st)}
                                        className="hover:bg-muted/30 border-b border-border/60 last:border-b-0 transition-colors cursor-pointer"
                                    >
                                        <TableCell className="text-center py-2 px-2" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-center">
                                                <Checkbox
                                                    checked={isSelected}
                                                    onCheckedChange={(checked) => handleToggleStudent(st.id, Boolean(checked))}
                                                    aria-label={`Seleccionar ${name}`}
                                                />
                                            </div>
                                        </TableCell>

                                        {/* Código Correlativo */}
                                        <TableCell className="py-2 px-2.5">
                                            {st.studentCode ? (
                                                <span className="text-xs text-foreground">
                                                    {st.studentCode}
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">—</span>
                                            )}
                                        </TableCell>

                                        {/* Estudiante y correo */}
                                        <TableCell className="py-2 px-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="size-7 rounded-full border border-border bg-muted/60 text-foreground flex items-center justify-center text-xs shrink-0">
                                                    {initials}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs  text-foreground truncate">{name}</p>

                                                </div>
                                            </div>
                                        </TableCell>



                                        {/* Responsable */}
                                        <TableCell className="py-2 px-2.5">
                                            <div className="space-y-0.5">
                                                <p className="text-xs text-foreground truncate leading-tight">
                                                    {toTitleCase(st.guardianName) || "Sin acudiente"}

                                                </p>
                                                {st.guardianPhone && (
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1 leading-none">
                                                        <Phone className="size-2.5" />
                                                        <span>{st.guardianPhone}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </TableCell>

                                        {/* Grupo escolar */}
                                        <TableCell className="text-center py-2 px-2.5">
                                            {st.currentCourseName ? (
                                                <Badge variant="outline" className="text-xs font-normal py-0.5 px-2 bg-muted/20 border-border">
                                                    {st.currentCourseName}
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs text-muted-foreground font-normal py-0.5 px-1.5"
                                                >
                                                    Sin curso
                                                </Badge>
                                            )}
                                        </TableCell>

                                        {/* Estado */}
                                        <TableCell className="text-center py-2 px-2.5">
                                            {st.yearEnrollmentStatus === "Withdrawn" ? (
                                                <Badge variant="outline" className="text-xs font-normal py-0.5 px-2 bg-muted text-muted-foreground border-border">
                                                    Retirado
                                                </Badge>
                                            ) : st.yearEnrollmentStatus === "Transferred" ? (
                                                <Badge variant="outline" className="text-xs font-normal py-0.5 px-2 bg-muted text-muted-foreground border-border">
                                                    Trasladado
                                                </Badge>
                                            ) : st.isActive !== false ? (
                                                <Badge variant="outline" className="text-xs font-normal py-0.5 px-2 border-border text-foreground">
                                                    Activo
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-xs font-normal py-0.5 px-2 border-destructive/40 text-destructive">
                                                    Inactivo
                                                </Badge>
                                            )}
                                        </TableCell>

                                        {/* Acciones */}
                                        <TableCell className="text-right pr-3 py-2" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    onClick={() => handleEditStudent(st)}
                                                    title="Ver y editar expediente"
                                                >
                                                    <Pencil className="size-3.5" />
                                                </Button>

                                                {!st.currentCourseId && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                                                        onClick={() => handleEnrollSingleStudent(st.id)}
                                                        title="Matricular en curso escolar"
                                                    >
                                                        <School className="size-3.5" />
                                                    </Button>
                                                )}

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7 text-muted-foreground hover:text-destructive cursor-pointer"
                                                    onClick={() => handleDeleteClick(st)}
                                                    title={st.isActive !== false ? "Retirar / Inactivar estudiante" : "Reactivar o eliminar estudiante"}
                                                >
                                                    <UserMinus className="size-3.5" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>

                    {/* Barra de Paginación */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground bg-muted/5">
                        <div className="flex items-center gap-2">
                            <span>
                                Mostrando <strong className="font-medium text-foreground">{totalCount > 0 ? (page - 1) * pageSize + 1 : 0}</strong> a{" "}
                                <strong className="font-medium text-foreground">{Math.min(page * pageSize, totalCount)}</strong> de{" "}
                                <strong className="font-medium text-foreground">{totalCount}</strong> estudiantes
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            {/* Selector de tamaño de página */}
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs">Por página:</span>
                                <Select
                                    value={String(pageSize)}
                                    onValueChange={(val) => {
                                        setPageSize(Number(val))
                                        setPage(1)
                                    }}
                                >
                                    <SelectTrigger className="w-[70px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="5" className="text-xs">5</SelectItem>
                                        <SelectItem value="10" className="text-xs">10</SelectItem>
                                        <SelectItem value="20" className="text-xs">20</SelectItem>
                                        <SelectItem value="50" className="text-xs">50</SelectItem>
                                        <SelectItem value="100" className="text-xs">100</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Indicador de página */}
                            <span className="text-xs font-mono whitespace-nowrap">
                                Página <strong className="font-medium text-foreground">{page}</strong> de{" "}
                                <strong className="font-medium text-foreground">{totalPages}</strong>
                            </span>

                            {/* Botones de navegación */}
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="size-7 cursor-pointer"
                                    onClick={() => setPage(1)}
                                    disabled={!hasPreviousPage || page === 1}
                                    title="Primera página"
                                >
                                    <ChevronsLeft className="size-3.5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="size-7 cursor-pointer"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={!hasPreviousPage}
                                    title="Página anterior"
                                >
                                    <ChevronLeft className="size-3.5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="size-7 cursor-pointer"
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={!hasNextPage}
                                    title="Página siguiente"
                                >
                                    <ChevronRight className="size-3.5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="size-7 cursor-pointer"
                                    onClick={() => setPage(totalPages)}
                                    disabled={!hasNextPage || page === totalPages}
                                    title="Última página"
                                >
                                    <ChevronsRight className="size-3.5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Registrar Estudiante Completo con Pestañas */}
            <StudentRegisterDialog
                open={isRegisterOpen}
                onOpenChange={setIsRegisterOpen}
                nextCode={effectiveNextCode}
                consecutiveConfig={consecutiveConfig}
                onAdvanceConsecutive={advanceConsecutive}
                academicYear={academicYear}
                courseGroups={courseGroups}
            />

            {/* Modal: Configuración de Serie y Consecutivo */}
            <Dialog open={isConsecutiveOpen} onOpenChange={setIsConsecutiveOpen}>
                <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
                    <DialogHeader className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-foreground border border-border">
                                <Settings2 className="size-4" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-semibold text-foreground">
                                    Serie de Códigos de Estudiantes
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground">
                                    Configura el formato y correlativo institucional para {yearLabel}
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="space-y-3 py-2 text-xs">
                        <div className="p-3 rounded-lg border border-border bg-muted/40 space-y-1">
                            <span className="text-xs text-muted-foreground">Vista previa del siguiente código:</span>
                            <p className="font-mono text-base font-semibold text-foreground">
                                {formatStudentCode(tempConfig)}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Prefijo</Label>
                                <Input
                                    value={tempConfig.prefix}
                                    onChange={(e) =>
                                        setTempConfig((prev) => ({
                                            ...prev,
                                            prefix: e.target.value.toUpperCase(),
                                        }))
                                    }
                                    placeholder="Ej: EST"
                                    className="uppercase font-mono"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Próximo Número</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={tempConfig.nextNumber}
                                    onChange={(e) =>
                                        setTempConfig((prev) => ({
                                            ...prev,
                                            nextNumber: Math.max(1, parseInt(e.target.value, 10) || 1),
                                        }))
                                    }
                                    className="font-mono"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Relleno de Ceros (Padding)</Label>
                            <Select
                                value={String(tempConfig.padding)}
                                onValueChange={(val) => setTempConfig((prev) => ({ ...prev, padding: Number(val) }))}
                            >
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0" className="text-xs">Sin ceros a la izquierda (1, 2, 3...)</SelectItem>
                                    <SelectItem value="3" className="text-xs">3 dígitos (001, 002...)</SelectItem>
                                    <SelectItem value="4" className="text-xs">4 dígitos (0001, 0002...)</SelectItem>
                                    <SelectItem value="5" className="text-xs">5 dígitos (00001, 00002...)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20">
                            <div className="space-y-0.5 pr-3">
                                <Label className="text-xs font-medium cursor-pointer">
                                    Asignación automática
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Pre-llenar el código correlativo al abrir el formulario de registro
                                </p>
                            </div>
                            <Switch
                                checked={tempConfig.autoAssign}
                                onCheckedChange={(checked) => setTempConfig((prev) => ({ ...prev, autoAssign: checked }))}
                            />
                        </div>
                    </div>

                    <DialogFooter className="flex items-center justify-end gap-2 pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsConsecutiveOpen(false)}
                            disabled={updateCodeSettingsMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            size="sm"
                            disabled={updateCodeSettingsMutation.isPending}
                            onClick={async () => {
                                try {
                                    if (tempConfig.prefix) {
                                        await updateCodeSettingsMutation.mutateAsync({
                                            prefix: tempConfig.prefix.trim().toUpperCase(),
                                        })
                                    }
                                    updateConsecutiveConfig(tempConfig)
                                    setIsConsecutiveOpen(false)
                                    queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
                                    queryClient.invalidateQueries({ queryKey: ["students-directory"] })
                                } catch (error) {
                                    // Error ya reportado por el hook
                                }
                            }}
                        >
                            {updateCodeSettingsMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin mr-1.5" />
                            )}
                            Guardar Configuración
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal: Matricular en Lote en un grupo */}
            <Dialog open={isEnrollModalOpen} onOpenChange={setIsEnrollModalOpen}>
                <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
                    <DialogHeader className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-foreground border border-border">
                                <School className="size-4" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-semibold text-foreground">
                                    Matrícula de Estudiantes en curso
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground">
                                    Asigna a los {selectedStudentIds.length} estudiante(s) seleccionados en un curso para el año lectivo {yearLabel}.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <form onSubmit={handleEnrollBatchSubmit} className="space-y-3 py-2 text-xs">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Curso de Destino *</Label>
                            <Select value={targetCourseId} onValueChange={setTargetCourseId}>
                                <SelectTrigger className="">
                                    <SelectValue placeholder="Seleccionar curso escolar..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {courseGroups.map((cg) => (
                                        <SelectItem key={cg.id} value={cg.id} className="text-xs">
                                            {cg.name} — {cg.academicGradeName || "Grado"} ({cg.enrolledStudentsCount || 0}/{cg.capacity || 35} cupos)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Fecha de Matrícula</Label>
                            <Input
                                type="date"
                                value={enrollmentDate}
                                onChange={(e) => setEnrollmentDate(e.target.value)}
                                className="font-mono"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Observaciones de Matrícula (Opcional)</Label>
                            <Input
                                value={enrollmentObservation}
                                onChange={(e) => setEnrollmentObservation(e.target.value)}
                                placeholder={`Ej: Matrícula regular inicio de año ${yearLabel}`}
                                className=""
                            />
                        </div>

                        <DialogFooter className="flex items-center justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsEnrollModalOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={enrollBatchMutation.isPending || !targetCourseId}
                                className="gap-1.5"
                            >
                                {enrollBatchMutation.isPending && (
                                    <Loader2 className="size-3.5 animate-spin" />
                                )}
                                <span>Confirmar Matrícula</span>
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal: Importación Rápida desde Excel */}
            {isImportExcelOpen && (
                <StudentImportExcelDialog
                    open={isImportExcelOpen}
                    onOpenChange={setIsImportExcelOpen}
                    academicYear={academicYear}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: ["students-directory"] })
                        queryClient.invalidateQueries({ queryKey: ["students"] })
                        queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
                    }}
                />
            )}

            {/* Modal: Gestión de Estado, Retiro y Eliminación de Estudiante */}
            <StudentDeleteDialog
                student={deleteTargetStudent}
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["students-directory"] })
                    queryClient.invalidateQueries({ queryKey: ["students"] })
                    queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
                    setDeleteTargetStudent(null)
                }}
            />

            {/* Drawer: Detalle del Estudiante */}
            <StudentDetailDrawer
                student={drawerStudent}
                open={isDrawerOpen}
                onOpenChange={setIsDrawerOpen}
                academicYear={academicYear}
                initialIsEditing={drawerInitialEdit}
                onEnrollStudent={handleEnrollSingleStudent}
                onStudentUpdated={(updated) => {
                    setDrawerStudent(updated)
                    queryClient.invalidateQueries({ queryKey: ["students-directory"] })
                    queryClient.invalidateQueries({ queryKey: ["course-groups"] })
                    queryClient.invalidateQueries({ queryKey: ["students"] })
                }}
            />

            {/* Modal: Crear Grado Académico */}
            <GradeCreateDialog
                open={isCreateGradeOpen}
                onOpenChange={setIsCreateGradeOpen}
            />

            {/* Modal: Crear Curso o Salón (Grupo) */}
            <CourseCreateDialog
                open={isCreateCourseOpen}
                onOpenChange={setIsCreateCourseOpen}
                grades={grades}
                initialGradeId={createCourseInitialGradeId}
                academicYear={academicYear}
            />
        </div>
    )
}
