"use client"

import React, { useState, useMemo, useEffect } from "react"
import {
    Search,
    Plus,
    Edit3,
    Trash2,
    GraduationCap,
    Users,
    Clock,
    BookOpen,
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
import { useWorkspaceStore } from "@/store/workspace-store"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useCourseGroups, useAcademicGrades } from "@/hooks/academic/use-academic-hierarchy"
import { useClases } from "@/hooks/classes/use-clases"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useAcademicYearStore } from "@/store/academic-year-store"
import { sileo } from "sileo"

export interface WorkloadAssignment {
    id: string
    subject: string
    grade: string
    hoursPerWeek: number
}

export interface TeacherWorkload {
    id: string
    userId?: string
    name: string
    email: string
    role?: string
    mainArea?: string
    maxWeeklyHours: number
    assignments: WorkloadAssignment[]
}

// Semilla inicial representativa si el colegio aún no ha cargado asignaciones
const DEFAULT_INITIAL_TEACHERS: TeacherWorkload[] = [
    {
        id: "t-1",
        name: "Carlos Alberto Rodríguez",
        email: "carlos.rodriguez@institucion.edu.co",
        role: "Docente",
        mainArea: "Matemáticas",
        maxWeeklyHours: 24,
        assignments: [
            { id: "a-1", subject: "Matemáticas", grade: "6°A", hoursPerWeek: 4 },
            { id: "a-2", subject: "Matemáticas", grade: "6°B", hoursPerWeek: 4 },
            { id: "a-3", subject: "Geometría", grade: "7°A", hoursPerWeek: 2 },
            { id: "a-4", subject: "Física", grade: "10°1", hoursPerWeek: 4 },
        ],
    },
    {
        id: "t-2",
        name: "María Fernanda Gómez",
        email: "maria.gomez@institucion.edu.co",
        role: "Docente",
        mainArea: "Lengua Castellana",
        maxWeeklyHours: 22,
        assignments: [
            { id: "a-5", subject: "Español y Literatura", grade: "8°A", hoursPerWeek: 5 },
            { id: "a-6", subject: "Lengua Castellana", grade: "9°A", hoursPerWeek: 5 },
            { id: "a-7", subject: "Plan Lector", grade: "6°A", hoursPerWeek: 2 },
        ],
    },
    {
        id: "t-3",
        name: "Andrés Felipe Valencia",
        email: "andres.valencia@institucion.edu.co",
        role: "Docente",
        mainArea: "Ciencias Naturales",
        maxWeeklyHours: 22,
        assignments: [
            { id: "a-8", subject: "Biología", grade: "7°A", hoursPerWeek: 4 },
            { id: "a-9", subject: "Química", grade: "10°1", hoursPerWeek: 4 },
        ],
    },
    {
        id: "t-4",
        name: "Diana Marcela Ospina",
        email: "diana.ospina@institucion.edu.co",
        role: "Docente",
        mainArea: "Ciencias Sociales",
        maxWeeklyHours: 20,
        assignments: [], // Docente sin carga asignada para demostrar el estado
    },
    {
        id: "t-5",
        name: "Javier Eduardo Morales",
        email: "javier.morales@institucion.edu.co",
        role: "Docente",
        mainArea: "Idiomas Extranjeros",
        maxWeeklyHours: 22,
        assignments: [], // Docente sin carga asignada para demostrar el estado
    },
]

export function AcademicWorkloadTab() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId || activeWorkspace?.nanoId || ""

    const { years, activeYear, selectedYear } = useAcademicYears()
    const currentYear = selectedYear ?? activeYear
    const activeYearStr = currentYear ? String(currentYear.yearNumber) : (years[0] ? String(years[0].yearNumber) : "")
    const [academicYear, setAcademicYear] = useState<string>(activeYearStr)

    useEffect(() => {
        if (activeYearStr) {
            setAcademicYear(activeYearStr)
        }
    }, [activeYearStr])

    const [search, setSearch] = useState<string>("")
    const [statusFilter, setStatusFilter] = useState<"all" | "assigned" | "unassigned">("all")

    const resolvedYear = academicYear || activeYearStr
    const resolvedYearNumber = resolvedYear ? Number(resolvedYear) : 0

    // Fuentes de verdad oficiales del workspace
    const { data: serverMembers = [] } = useWorkspaceMembers()
    const { data: curriculum } = useCurriculum({
        academicYear: resolvedYearNumber || undefined,
    })
    const { data: courseGroups = [] } = useCourseGroups(resolvedYearNumber)
    const { data: academicGrades = [] } = useAcademicGrades(false)
    const { data: classesData } = useClases({ año: resolvedYearNumber })

    const storageKey = `lenio_workload_${workspaceId}_${resolvedYear || "none"}`

    // Estado local de profesores y sus cargas
    const [teachers, setTeachers] = useState<TeacherWorkload[]>([])
    const [isInitialized, setIsInitialized] = useState<boolean>(false)

    // Modal de edición de carga
    const [selectedTeacher, setSelectedTeacher] = useState<TeacherWorkload | null>(null)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [modalAssignments, setModalAssignments] = useState<WorkloadAssignment[]>([])

    // Opciones dinámicas para el formulario del modal
    const availableSubjects = useMemo(() => {
        if (!curriculum?.areas) return []
        const list: { id: string; name: string; areaName: string; defaultHours: number }[] = []
        curriculum.areas.forEach((area) => {
            area.subjects?.forEach((sub) => {
                list.push({
                    id: sub.id,
                    name: sub.name,
                    areaName: area.name,
                    defaultHours: sub.weeklyHours || 1,
                })
            })
        })
        return list
    }, [curriculum])

    const availableCourses = useMemo(() => {
        if (courseGroups.length > 0) {
            return courseGroups.map((c) => ({ id: c.id, name: c.name }))
        }
        if (academicGrades.length > 0) {
            return academicGrades.map((g) => ({ id: g.id, name: g.name }))
        }
        return []
    }, [courseGroups, academicGrades])

    // Campos del formulario modal para agregar asignación
    const [formSubject, setFormSubject] = useState<string>("")
    const [formGrade, setFormGrade] = useState<string>("")
    const [formHours, setFormHours] = useState<string>("3")

    // Inicializar o sincronizar la lista de docentes y asignaciones
    useEffect(() => {
        if (typeof window === "undefined") return

        // 1. Intentar cargar desde localStorage
        let storedTeachers: TeacherWorkload[] | null = null
        try {
            const raw = localStorage.getItem(storageKey)
            if (raw) {
                storedTeachers = JSON.parse(raw)
            }
        } catch {
            storedTeachers = null
        }

        // 2. Si ya hay datos en localStorage, usarlos
        if (storedTeachers && Array.isArray(storedTeachers) && storedTeachers.length > 0) {
            // Incorporar nuevos miembros del servidor si existen y no están en la lista
            if (serverMembers.length > 0) {
                const existingUserIds = new Set(storedTeachers.map((t) => t.userId || t.email.toLowerCase()))
                const newTeachers: TeacherWorkload[] = []

                serverMembers.forEach((m) => {
                    const identifier = m.userId || m.email.toLowerCase()
                    if (!existingUserIds.has(identifier)) {
                        newTeachers.push({
                            id: `m-${m.userId}`,
                            userId: m.userId,
                            name: m.fullName || `${m.firstName || ""} ${m.lastName || ""}`.trim() || m.email,
                            email: m.email,
                            role: m.role || "Docente",
                            mainArea: "Docente General",
                            maxWeeklyHours: 22,
                            assignments: [],
                        })
                    }
                })

                if (newTeachers.length > 0) {
                    const merged = [...storedTeachers, ...newTeachers]
                    setTeachers(merged)
                    localStorage.setItem(storageKey, JSON.stringify(merged))
                    setIsInitialized(true)
                    return
                }
            }

            setTeachers(storedTeachers)
            setIsInitialized(true)
            return
        }

        // 3. Si hay miembros de servidor reales, inicializarlos
        if (serverMembers.length > 0) {
            const mapped: TeacherWorkload[] = serverMembers.map((m) => {
                // Verificar si tiene clases asociadas en /classes
                const teacherClasses = (classesData?.items || []).filter(
                    (c) => c.teacherId === m.userId
                )
                const assignments: WorkloadAssignment[] = teacherClasses.map((tc, idx) => ({
                    id: `cls-${tc.id}-${idx}`,
                    subject: tc.subject || tc.area || tc.name || "Asignatura",
                    grade: tc.grade || tc.grado || "General",
                    hoursPerWeek: 4,
                }))

                return {
                    id: `m-${m.userId}`,
                    userId: m.userId,
                    name: m.fullName || `${m.firstName || ""} ${m.lastName || ""}`.trim() || m.email,
                    email: m.email,
                    role: m.role || "Docente",
                    mainArea: "Docente",
                    maxWeeklyHours: 22,
                    assignments,
                }
            })

            setTeachers(mapped)
            localStorage.setItem(storageKey, JSON.stringify(mapped))
            setIsInitialized(true)
            return
        }

        // 4. Fallback inicial con docentes de demostración
        setTeachers(DEFAULT_INITIAL_TEACHERS)
        localStorage.setItem(storageKey, JSON.stringify(DEFAULT_INITIAL_TEACHERS))
        setIsInitialized(true)
    }, [serverMembers, storageKey, classesData?.items])

    // Configurar valores predeterminados cuando se abre el modal
    useEffect(() => {
        if (availableSubjects.length > 0 && !formSubject) {
            setFormSubject(availableSubjects[0]?.name || "")
            setFormHours(String(availableSubjects[0]?.defaultHours || 3))
        }
        if (availableCourses.length > 0 && !formGrade) {
            setFormGrade(availableCourses[0]?.name || "")
        }
    }, [availableSubjects, availableCourses, formSubject, formGrade])

    const handleSubjectSelectChange = (subjectName: string) => {
        setFormSubject(subjectName)
        const found = availableSubjects.find((s) => s.name === subjectName)
        if (found) {
            setFormHours(String(found.defaultHours))
        }
    }

    const handleOpenEdit = (teacher: TeacherWorkload) => {
        setSelectedTeacher(teacher)
        setModalAssignments([...teacher.assignments])
        setIsEditModalOpen(true)
    }

    const handleAddAssignment = () => {
        const subjectName = formSubject.trim() || (availableSubjects[0]?.name ?? "Asignatura")
        const gradeName = formGrade.trim() || (availableCourses[0]?.name ?? "Curso")
        const hours = parseInt(formHours, 10)

        if (isNaN(hours) || hours <= 0) {
            sileo.error({
                title: "Horas inválidas",
                description: "Ingresa un número válido de horas semanales (mínimo 1).",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        const newAssign: WorkloadAssignment = {
            id: `assign-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            subject: subjectName,
            grade: gradeName,
            hoursPerWeek: hours,
        }

        setModalAssignments((prev) => [...prev, newAssign])
    }

    const handleRemoveAssignment = (id: string) => {
        setModalAssignments((prev) => prev.filter((a) => a.id !== id))
    }

    const handleSaveAssignments = () => {
        if (!selectedTeacher) return

        const updatedTeachers = teachers.map((t) =>
            t.id === selectedTeacher.id
                ? { ...t, assignments: modalAssignments }
                : t
        )

        setTeachers(updatedTeachers)
        try {
            localStorage.setItem(storageKey, JSON.stringify(updatedTeachers))
        } catch {
            // ignore
        }

        setIsEditModalOpen(false)
        sileo.success({
            title: "Carga académica actualizada",
            description: `Se guardaron los cambios de asignación para ${selectedTeacher.name}.`,
            fill: "black",
            styles: {
                title: "text-white!",
                description: "text-white/75!",
            },
        })
    }

    // Filtros de búsqueda y estado
    const filteredTeachers = useMemo(() => {
        const q = search.trim().toLowerCase()
        return teachers.filter((t) => {
            const matchesSearch =
                !q ||
                t.name.toLowerCase().includes(q) ||
                t.email.toLowerCase().includes(q) ||
                (t.mainArea && t.mainArea.toLowerCase().includes(q)) ||
                t.assignments.some(
                    (a) =>
                        a.subject.toLowerCase().includes(q) ||
                        a.grade.toLowerCase().includes(q)
                )

            const hasAssignments = t.assignments.length > 0
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "assigned" && hasAssignments) ||
                (statusFilter === "unassigned" && !hasAssignments)

            return matchesSearch && matchesStatus
        })
    }, [teachers, search, statusFilter])

    // Estadísticas globales sutiles
    const stats = useMemo(() => {
        const totalHours = teachers.reduce(
            (acc, t) => acc + t.assignments.reduce((sum, a) => sum + a.hoursPerWeek, 0),
            0
        )
        const teachersWithLoad = teachers.filter((t) => t.assignments.length > 0).length
        const totalTeachers = teachers.length
        return { totalHours, teachersWithLoad, totalTeachers }
    }, [teachers])

    return (
        <div className="space-y-4">
            {/* Barra superior de métricas y filtros sutiles */}
            <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Búsqueda */}
                    <div className="relative flex-1 max-w-sm">
                        <Search className="size-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar profesor, área o materia..."
                            className="pl-8.5 bg-background/50"
                        />
                    </div>

                    {/* Filtro por estado y año */}
                    <div className="flex items-center gap-2">
                        <Select
                            value={statusFilter}
                            onValueChange={(val: "all" | "assigned" | "unassigned") => setStatusFilter(val)}
                        >
                            <SelectTrigger className="w-[160px] bg-background/50">
                                <SelectValue placeholder="Filtrar por estado" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">
                                    Todos los profesores
                                </SelectItem>
                                <SelectItem value="assigned" className="text-xs">
                                    Con carga asignada
                                </SelectItem>
                                <SelectItem value="unassigned" className="text-xs">
                                    Sin carga asignada
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        {years.length === 0 ? (
                            <Select value="none" disabled>
                                <SelectTrigger className="w-[170px] bg-background/50 text-muted-foreground">
                                    <SelectValue placeholder="No hay periodos vigentes" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none" className="text-xs">
                                        No hay periodos vigentes
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        ) : (
                            <Select
                                value={resolvedYear}
                                onValueChange={(val) => {
                                    setAcademicYear(val)
                                    const matching = years.find((y) => String(y.yearNumber) === val)
                                    if (matching) {
                                        useAcademicYearStore.getState().setSelectedYearId(matching.id)
                                    }
                                }}
                            >
                                <SelectTrigger className="w-[110px] bg-background/50">
                                    <SelectValue placeholder="Año escolar" />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map((y) => (
                                        <SelectItem key={y.id} value={String(y.yearNumber)} className="text-xs">
                                            {y.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                </div>

                {/* Resumen sutil en línea */}
                <div className="flex flex-wrap items-center gap-4 pt-3 mt-3 border-t border-border text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <Users className="size-3.5" />
                        <span>
                            <strong className="text-foreground font-medium">{stats.teachersWithLoad}</strong> de{" "}
                            <strong className="text-foreground font-medium">{stats.totalTeachers}</strong> docentes con carga
                        </span>
                    </span>
                    <span className="text-border">•</span>
                    <span className="flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        <span>
                            <strong className="text-foreground font-medium">{stats.totalHours}h</strong> semanales asignadas
                        </span>
                    </span>
                    <span className="text-border">•</span>
                    <span className="text-xs">
                        Mostrando {filteredTeachers.length} profesores
                    </span>
                </div>
            </div>

            {/* Tabla sutil y sobria de profesores y carga */}
            <div className="rounded-lg border border-border bg-card overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/40 hover:bg-muted/40 border-b border-border">
                            <TableHead className="font-semibold text-foreground text-xs py-2.5 w-[240px]">
                                Profesor
                            </TableHead>
                            <TableHead className="font-semibold text-foreground text-xs py-2.5 w-[140px]">
                                Estado
                            </TableHead>
                            <TableHead className="font-semibold text-foreground text-xs py-2.5">
                                Carga Asignada
                            </TableHead>
                            <TableHead className="font-semibold text-foreground text-xs py-2.5 text-right w-[110px]">
                                Acción
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTeachers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="py-10 text-center text-xs text-muted-foreground">
                                    {search || statusFilter !== "all"
                                        ? "No se encontraron profesores con los filtros aplicados."
                                        : "No hay profesores registrados en el espacio de trabajo."}
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTeachers.map((teacher) => {
                                const hasAssignments = teacher.assignments.length > 0
                                const totalHours = teacher.assignments.reduce(
                                    (sum, a) => sum + a.hoursPerWeek,
                                    0
                                )

                                return (
                                    <TableRow
                                        key={teacher.id}
                                        className="hover:bg-muted/30 border-b border-border last:border-b-0 transition-colors"
                                    >
                                        {/* Columna: Nombre del profesor */}
                                        <TableCell className="py-3 align-middle">
                                            <div className="space-y-0.5">
                                                <p className="font-medium text-sm text-foreground leading-tight">
                                                    {teacher.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate max-w-[220px]">
                                                    {teacher.email}
                                                </p>
                                            </div>
                                        </TableCell>

                                        {/* Columna: Estado de carga */}
                                        <TableCell className="py-3 align-middle">
                                            {hasAssignments ? (
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs font-normal border-border bg-muted/40 text-foreground"
                                                >
                                                    Con carga ({totalHours}h)
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs font-normal border-dashed text-muted-foreground"
                                                >
                                                    Sin carga
                                                </Badge>
                                            )}
                                        </TableCell>

                                        {/* Columna: Detalle de carga asignada */}
                                        <TableCell className="py-3 align-middle">
                                            {hasAssignments ? (
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    {teacher.assignments.map((assign) => (
                                                        <Badge
                                                            key={assign.id}
                                                            variant="outline"
                                                            className="text-xs font-normal bg-background/60 border-border py-0.5 px-2 gap-1"
                                                        >
                                                            <span className="font-medium text-foreground">
                                                                {assign.subject}
                                                            </span>
                                                            <span className="text-muted-foreground font-mono">
                                                                · {assign.grade}
                                                            </span>
                                                            <span className="text-muted-foreground font-mono">
                                                                ({assign.hoursPerWeek}h)
                                                            </span>
                                                        </Badge>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-muted-foreground italic">
                                                    Sin materias asignadas
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Columna: Acción */}
                                        <TableCell className="py-3 align-middle text-right">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleOpenEdit(teacher)}
                                                className="h-7 text-xs px-2.5 gap-1.5"
                                            >
                                                <Edit3 className="size-3 text-muted-foreground" />
                                                <span>{hasAssignments ? "Editar" : "Asignar"}</span>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Modal para Asignar y Gestionar Carga Académica */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent className="max-w-lg rounded-lg border border-border bg-card p-6">
                    <DialogHeader className="space-y-1">
                        <DialogTitle className="text-base font-semibold text-foreground">
                            Asignación de Carga: {selectedTeacher?.name}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Año lectivo {academicYear} · Define las asignaturas y grupos correspondientes a este docente.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-3">
                        {/* Formulario para agregar una nueva asignatura */}
                        <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-3">
                            <h4 className="text-xs font-semibold text-foreground">
                                Agregar Asignatura y Grupo
                            </h4>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                {/* Asignatura */}
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">
                                        Asignatura
                                    </Label>
                                    {availableSubjects.length > 0 ? (
                                        <Select
                                            value={formSubject}
                                            onValueChange={handleSubjectSelectChange}
                                        >
                                            <SelectTrigger className="bg-background/50">
                                                <SelectValue placeholder="Selecciona..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {availableSubjects.map((sub) => (
                                                    <SelectItem
                                                        key={sub.id}
                                                        value={sub.name}
                                                        className="text-xs"
                                                    >
                                                        {sub.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <Input
                                            value={formSubject}
                                            onChange={(e) => setFormSubject(e.target.value)}
                                            placeholder="Ej: Matemáticas"
                                            className="bg-background/50"
                                        />
                                    )}
                                </div>

                                {/* Grado / Curso */}
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">
                                        Curso / Grado
                                    </Label>
                                    {availableCourses.length > 0 ? (
                                        <Select
                                            value={formGrade}
                                            onValueChange={setFormGrade}
                                        >
                                            <SelectTrigger className="bg-background/50">
                                                <SelectValue placeholder="Selecciona..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {availableCourses.map((c) => (
                                                    <SelectItem
                                                        key={c.id}
                                                        value={c.name}
                                                        className="text-xs"
                                                    >
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <Input
                                            value={formGrade}
                                            onChange={(e) => setFormGrade(e.target.value)}
                                            placeholder="Ej: 6°A"
                                            className="bg-background/50"
                                        />
                                    )}
                                </div>

                                {/* Horas semanales */}
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">
                                        Horas / Sem.
                                    </Label>
                                    <div className="flex gap-1.5">
                                        <Input
                                            type="number"
                                            min={1}
                                            max={20}
                                            value={formHours}
                                            onChange={(e) => setFormHours(e.target.value)}
                                            className="bg-background/50"
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={handleAddAssignment}
                                            className="h-8 text-xs px-2.5"
                                        >
                                            <Plus className="size-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Listado de asignaciones actuales en el modal */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-foreground">
                                    Materias Asignadas ({modalAssignments.length})
                                </span>
                                <span className="text-muted-foreground font-mono">
                                    Total: {modalAssignments.reduce((acc, a) => acc + a.hoursPerWeek, 0)}h / semana
                                </span>
                            </div>

                            {modalAssignments.length === 0 ? (
                                <div className="p-4 rounded-lg border border-dashed border-border text-center text-xs text-muted-foreground">
                                    No hay materias asignadas para este docente.
                                </div>
                            ) : (
                                <div className="rounded-lg border border-border divide-y divide-border overflow-hidden max-h-48 overflow-y-auto">
                                    {modalAssignments.map((a) => (
                                        <div
                                            key={a.id}
                                            className="px-3 py-2 flex items-center justify-between gap-3 text-xs bg-card hover:bg-muted/20 transition-colors"
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="font-medium text-foreground">
                                                    {a.subject}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs py-0 px-1.5 font-mono"
                                                >
                                                    {a.grade}
                                                </Badge>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="font-mono text-xs text-muted-foreground">
                                                    {a.hoursPerWeek}h / sem
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => handleRemoveAssignment(a.id)}
                                                    className="size-6 text-muted-foreground hover:text-destructive"
                                                    title="Eliminar asignación"
                                                >
                                                    <Trash2 className="size-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsEditModalOpen(false)}
                            className="text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleSaveAssignments}
                            className="text-xs"
                        >
                            Guardar Carga Académica
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
