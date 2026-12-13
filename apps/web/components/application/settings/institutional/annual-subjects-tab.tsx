"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import {
    BookOpen,
    Library,
    School,
    Clock,
    Plus,
    Search,
    Scale,
    Copy,
    Pencil,
    Trash2,
    MoreHorizontal,
    Grid3X3,
    ArrowRight,
    Loader2,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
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
import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useAcademicGrades } from "@/hooks/academic/use-academic-hierarchy"
import {
    useCurriculum,
    useBulkCreateSubjects,
    useUpdateCurriculumSubject,
    useDeleteCurriculumSubject,
    useCloneAnnualSubjects,
} from "@/hooks/curriculum/use-curriculum"
import { AreaItem, SubjectItem } from "@/types/curriculum"
import type { EducationalStage } from "@/types/academic-hierarchy"
import { SubjectCreateDialog, SubjectCreateSaveData } from "./subject-create-dialog"
import { SubjectEditDialog } from "./subject-edit-dialog"
import { AreaWeightingDialog } from "./area-weighting-dialog"

interface GroupedSubjectInArea {
    key: string
    name: string
    code?: string | null
    description?: string | null
    isMandatory: boolean
    areaId: string
    areaName: string
    areaCode?: string | null
    instances: SubjectItem[]
    isTransversal: boolean
    minHours: number
    maxHours: number
}

function getStageLabel(stage?: EducationalStage | string): string {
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
        default:
            return "General"
    }
}

function getRuleShortLabel(rule?: string): string {
    switch (rule) {
        case "SimpleAverage":
            return "Promedio simple"
        case "IndependentApproval":
            return "Aprobación autónoma"
        case "WeeklyHoursRatio":
            return "Por intensidad horaria"
        case "WeightedAverage":
        default:
            return "Promedio ponderado"
    }
}

export function AnnualSubjectsTab() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const searchParams = useSearchParams()
    const initialGradeQuery = searchParams?.get("grade") || "all"
    const initialViewQuery = searchParams?.get("view")

    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const targetWsId = nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || ""

    const { years, selectedYear, activeYear, isLoading: isYearLoading } = useAcademicYears()
    const currentYear = selectedYear ?? activeYear
    const academicYearNumber = currentYear?.yearNumber
    const academicYearId = currentYear?.id
    const isYearEditable = Boolean(currentYear && currentYear.status !== "closed")

    const { data: curriculum, isLoading: isLoadingCurriculum } = useCurriculum({
        workspaceId: targetWsId || undefined,
        academicYear: academicYearNumber,
        academicYearId,
    })
    const { data: grades = [], isLoading: isLoadingGrades } = useAcademicGrades(false, targetWsId)

    const bulkCreateSubjectsMutation = useBulkCreateSubjects()
    const updateSubjectMutation = useUpdateCurriculumSubject()
    const deleteSubjectMutation = useDeleteCurriculumSubject()
    const cloneYearMutation = useCloneAnnualSubjects()

    // Navegación interna y filtros
    const [activeView, setActiveView] = useState<string>(
        initialViewQuery === "grades" || initialGradeQuery !== "all"
            ? "grades"
            : initialViewQuery === "matrix"
            ? "matrix"
            : "areas"
    )
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>("all")
    const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>(initialGradeQuery)

    // Estado de diálogos
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [createDefaultAreaId, setCreateDefaultAreaId] = useState<string | undefined>()
    const [createDefaultGradeIds, setCreateDefaultGradeIds] = useState<string[] | undefined>()
    const [createPresetSubject, setCreatePresetSubject] = useState<{
        name: string
        code?: string | null
        description?: string | null
        weeklyHours?: number | null
        type?: "Obligatoria" | "Optativa"
        alreadyAssignedGradeIds?: string[]
    } | null>(null)

    const [subjectToEdit, setSubjectToEdit] = useState<SubjectItem | null>(null)
    const [subjectsToDelete, setSubjectsToDelete] = useState<{
        label: string
        areaName: string
        ids: string[]
    } | null>(null)
    const [areaForWeighting, setAreaForWeighting] = useState<AreaItem | null>(null)
    const [isCloneOpen, setIsCloneOpen] = useState(false)
    const [sourceYearIdToClone, setSourceYearIdToClone] = useState<string>("")

    const sortedGrades = useMemo(
        () => [...grades].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        [grades]
    )

    const gradesById = useMemo(() => {
        const map = new Map<string, (typeof sortedGrades)[number]>()
        for (const g of sortedGrades) {
            map.set(g.id, g)
        }
        return map
    }, [sortedGrades])

    const areas = useMemo(() => {
        const list = curriculum?.areas || []
        return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }, [curriculum?.areas])

    const otherYears = useMemo(
        () => years.filter((y) => y.id !== currentYear?.id),
        [years, currentYear?.id]
    )

    // Agrupación de asignaturas por Área (consolidando múltiples grados por nombre de materia)
    const areasWithGroupedSubjects = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()

        return areas
            .filter((area) => selectedAreaFilter === "all" || area.id === selectedAreaFilter)
            .map((area) => {
                const rawSubjects = (area.subjects || []).filter((s) => s.isActive !== false)
                const groupMap = new Map<string, GroupedSubjectInArea>()

                for (const sub of rawSubjects) {
                    const subGradeId = sub.academicGradeId || sub.gradeId || null
                    if (
                        selectedGradeFilter !== "all" &&
                        subGradeId !== null &&
                        subGradeId !== selectedGradeFilter
                    ) {
                        continue
                    }

                    const normKey = sub.name.trim().toLowerCase()
                    if (q) {
                        const gradeEntity = subGradeId ? gradesById.get(subGradeId) : undefined
                        const matchSub =
                            normKey.includes(q) ||
                            (sub.code && sub.code.toLowerCase().includes(q)) ||
                            area.name.toLowerCase().includes(q) ||
                            (gradeEntity && gradeEntity.name.toLowerCase().includes(q))
                        if (!matchSub) continue
                    }

                    const hours = Number(sub.weeklyHours) || 0
                    const existing = groupMap.get(normKey)
                    if (!existing) {
                        groupMap.set(normKey, {
                            key: `${area.id}::${normKey}`,
                            name: sub.name,
                            code: sub.code,
                            description: sub.description,
                            isMandatory: sub.isMandatory !== false && sub.type !== "Optativa",
                            areaId: area.id,
                            areaName: area.name,
                            areaCode: area.code,
                            instances: [sub],
                            isTransversal: subGradeId === null,
                            minHours: hours,
                            maxHours: hours,
                        })
                    } else {
                        existing.instances.push(sub)
                        if (subGradeId === null) existing.isTransversal = true
                        if (hours < existing.minHours) existing.minHours = hours
                        if (hours > existing.maxHours) existing.maxHours = hours
                    }
                }

                // Ordenar instancias por orden de grado escolar
                const groups = Array.from(groupMap.values()).map((grp) => ({
                    ...grp,
                    instances: [...grp.instances].sort((a, b) => {
                        const ga = (a.academicGradeId || a.gradeId) ? gradesById.get(a.academicGradeId || a.gradeId || "") : undefined
                        const gb = (b.academicGradeId || b.gradeId) ? gradesById.get(b.academicGradeId || b.gradeId || "") : undefined
                        return (ga?.order ?? -1) - (gb?.order ?? -1)
                    }),
                }))

                return {
                    area,
                    groups,
                    rawSubjectsCount: rawSubjects.length,
                }
            })
            .filter(({ groups }) => {
                if (searchQuery.trim() || selectedGradeFilter !== "all") {
                    return groups.length > 0
                }
                return true
            })
    }, [areas, searchQuery, selectedAreaFilter, selectedGradeFilter, gradesById])

    // Vista por Grado Escolar: qué asignaturas y de qué áreas ve cada grado
    const subjectsByGrade = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()

        return sortedGrades
            .filter((g) => selectedGradeFilter === "all" || g.id === selectedGradeFilter)
            .map((grade) => {
                const items: Array<{
                    subject: SubjectItem
                    area: AreaItem
                    isTransversal: boolean
                }> = []

                for (const area of areas) {
                    if (selectedAreaFilter !== "all" && area.id !== selectedAreaFilter) continue
                    for (const sub of area.subjects || []) {
                        if (sub.isActive === false) continue
                        const subGradeId = sub.academicGradeId || sub.gradeId || null
                        const appliesToGrade = subGradeId === null || subGradeId === grade.id
                        if (!appliesToGrade) continue

                        if (q) {
                            const match =
                                sub.name.toLowerCase().includes(q) ||
                                (sub.code && sub.code.toLowerCase().includes(q)) ||
                                area.name.toLowerCase().includes(q) ||
                                grade.name.toLowerCase().includes(q)
                            if (!match) continue
                        }

                        items.push({
                            subject: sub,
                            area,
                            isTransversal: subGradeId === null,
                        })
                    }
                }

                const distinctAreasCount = new Set(items.map((i) => i.area.id)).size
                const totalWeeklyHours = items.reduce(
                    (acc, i) => acc + (Number(i.subject.weeklyHours) || 0),
                    0
                )

                return {
                    grade,
                    items,
                    distinctAreasCount,
                    totalWeeklyHours,
                }
            })
            .filter((entry) => !searchQuery.trim() || entry.items.length > 0)
    }, [sortedGrades, areas, selectedGradeFilter, selectedAreaFilter, searchQuery])

    // Métricas generales del año escolar
    const stats = useMemo(() => {
        let totalAssignments = 0
        const uniqueSubjectKeys = new Set<string>()
        let areasWithSubjects = 0

        for (const area of areas) {
            const activeSubs = (area.subjects || []).filter((s) => s.isActive !== false)
            if (activeSubs.length > 0) areasWithSubjects++
            for (const s of activeSubs) {
                totalAssignments++
                uniqueSubjectKeys.add(`${area.id}::${s.name.trim().toLowerCase()}`)
            }
        }

        const gradeTotals = sortedGrades.map((g) => {
            let count = 0
            let hours = 0
            for (const area of areas) {
                for (const s of area.subjects || []) {
                    if (s.isActive === false) continue
                    const gid = s.academicGradeId || s.gradeId || null
                    if (gid === null || gid === g.id) {
                        count++
                        hours += Number(s.weeklyHours) || 0
                    }
                }
            }
            return { count, hours }
        })

        const coveredGrades = gradeTotals.filter((gt) => gt.count > 0)
        const minGradeHours =
            coveredGrades.length > 0 ? Math.min(...coveredGrades.map((gt) => gt.hours)) : 0
        const maxGradeHours =
            coveredGrades.length > 0 ? Math.max(...coveredGrades.map((gt) => gt.hours)) : 0

        return {
            uniqueSubjectsCount: uniqueSubjectKeys.size,
            totalAssignments,
            areasWithSubjects,
            totalAreas: areas.length,
            coveredGradesCount: coveredGrades.length,
            totalGrades: sortedGrades.length,
            hoursSummary:
                coveredGrades.length === 0
                    ? "0 h/sem"
                    : minGradeHours === maxGradeHours
                    ? `${minGradeHours} h/sem`
                    : `${minGradeHours}–${maxGradeHours} h/sem`,
        }
    }, [areas, sortedGrades])

    const isLoading =
        (isYearLoading || isLoadingCurriculum || isLoadingGrades) && areas.length === 0

    // Handlers de apertura de modales
    function handleOpenCreateNew(areaId?: string, gradeId?: string) {
        setCreateDefaultAreaId(areaId)
        setCreateDefaultGradeIds(gradeId ? [gradeId] : undefined)
        setCreatePresetSubject(null)
        setIsCreateOpen(true)
    }

    function handleOpenExtendSubjectToMoreGrades(group: GroupedSubjectInArea, preselectGradeId?: string) {
        const assignedGradeIds = group.instances
            .map((s) => s.academicGradeId || s.gradeId)
            .filter((id): id is string => Boolean(id))

        setCreateDefaultAreaId(group.areaId)
        setCreateDefaultGradeIds(preselectGradeId ? [preselectGradeId] : undefined)
        setCreatePresetSubject({
            name: group.name,
            code: group.code,
            description: group.description,
            weeklyHours: group.maxHours || 3,
            type: group.isMandatory ? "Obligatoria" : "Optativa",
            alreadyAssignedGradeIds: assignedGradeIds,
        })
        setIsCreateOpen(true)
    }

    async function handleSaveCreateSubject(data: SubjectCreateSaveData) {
        if (!currentYear) return
        try {
            await bulkCreateSubjectsMutation.mutateAsync({
                areaId: data.areaId,
                payload: {
                    name: data.name,
                    code: data.code ?? null,
                    description: data.description ?? null,
                    academicYear: currentYear.yearNumber,
                    academicYearPublicId: currentYear.id,
                    academicGradeIds: data.applyToAllGrades ? null : (data.gradeIds || []),
                    weeklyHours: data.weeklyHours,
                    weightPercentage: data.weightPercentage ?? null,
                    isRequiredForAreaApproval: data.isRequiredForAreaApproval ?? false,
                    isMandatory: data.type !== "Optativa",
                },
            })
            setIsCreateOpen(false)
            setCreatePresetSubject(null)
        } catch {
            // Manejado en hook con notificación
        }
    }

    async function handleSaveEditSubject(updated: {
        id: string
        areaId: string
        name: string
        code?: string
        description?: string
        gradeId?: string
        weeklyHours: number
        academicYear?: number
        weightPercentage?: number | null
        isRequiredForAreaApproval?: boolean
        type: "Obligatoria" | "Optativa"
        isActive: boolean
    }) {
        if (!subjectToEdit) return
        try {
            await updateSubjectMutation.mutateAsync({
                subjectId: updated.id,
                payload: {
                    name: updated.name,
                    order: subjectToEdit.order ?? 1,
                    areaId: updated.areaId,
                    academicYear: updated.academicYear ?? academicYearNumber,
                    academicYearPublicId:
                        updated.academicYear === academicYearNumber ? academicYearId : null,
                    code: updated.code ?? null,
                    description: updated.description ?? null,
                    academicGradeId: updated.gradeId ?? null,
                    weeklyHours: updated.weeklyHours,
                    weightPercentage: updated.weightPercentage ?? null,
                    clearWeightPercentage: updated.weightPercentage === null,
                    isRequiredForAreaApproval: updated.isRequiredForAreaApproval ?? false,
                    isMandatory: updated.type !== "Optativa",
                    isActive: updated.isActive,
                },
            })
            setSubjectToEdit(null)
        } catch {
            // Manejado en hook
        }
    }

    async function handleConfirmDelete() {
        if (!subjectsToDelete) return
        try {
            for (const id of subjectsToDelete.ids) {
                await deleteSubjectMutation.mutateAsync(id)
            }
            setSubjectsToDelete(null)
        } catch {
            // Manejado en hook
        }
    }

    async function handleCloneFromYear() {
        if (!currentYear || !sourceYearIdToClone) return
        const sourceYear = years.find((y) => y.id === sourceYearIdToClone)
        if (!sourceYear) return

        try {
            await cloneYearMutation.mutateAsync({
                sourceAcademicYear: sourceYear.yearNumber,
                targetAcademicYear: currentYear.yearNumber,
                sourceAcademicYearPublicId: sourceYear.id,
                targetAcademicYearPublicId: currentYear.id,
            })
            setIsCloneOpen(false)
            setSourceYearIdToClone("")
        } catch {
            // Manejado en hook
        }
    }

    const availableGradeOptions = useMemo(
        () =>
            sortedGrades.map((g) => ({
                id: g.id,
                name: g.name,
                shortCode: g.shortCode,
                order: g.order,
                stage: g.stage,
            })),
        [sortedGrades]
    )

    return (
        <div className="space-y-6">
            {/* Tarjetas de resumen del plan de estudios anual */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Card className="rounded-lg border border-border bg-card shadow-xs">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Asignaturas del año</span>
                            <BookOpen className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? (
                                <Skeleton className="h-7 w-14 rounded" />
                            ) : (
                                stats.uniqueSubjectsCount
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            {stats.totalAssignments} asignaciones en grados ({currentYear?.name || "—"})
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card shadow-xs">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Áreas con carga</span>
                            <Library className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? (
                                <Skeleton className="h-7 w-16 rounded" />
                            ) : (
                                `${stats.areasWithSubjects} / ${stats.totalAreas}`
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            Áreas curriculares activas en el ciclo
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card shadow-xs">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Grados cubiertos</span>
                            <School className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? (
                                <Skeleton className="h-7 w-16 rounded" />
                            ) : (
                                `${stats.coveredGradesCount} / ${stats.totalGrades}`
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            Grados con plan de estudios anual
                        </p>
                    </CardContent>
                </Card>

                <Card className="rounded-lg border border-border bg-card shadow-xs">
                    <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Intensidad por grado</span>
                            <Clock className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                            {isLoading ? (
                                <Skeleton className="h-7 w-20 rounded" />
                            ) : (
                                stats.hoursSummary
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                            Horas semanales acumuladas por grado
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Estado vacío 1: No existen áreas institucionales */}
            {!isLoading && areas.length === 0 && (
                <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center space-y-3">
                    <Library className="size-6 text-muted-foreground mx-auto" />
                    <div className="space-y-1">
                        <h3 className="text-sm font-medium text-foreground">
                            Primero configura las áreas académicas de la institución
                        </h3>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Las áreas académicas (Matemáticas, Humanidades, Ciencias Naturales, etc.) son institucionales y agrupan las asignaturas que cambian cada año escolar.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/w/${nanoId}/academic/areas`)}
                        className="text-xs gap-1.5"
                    >
                        <span>Ir a Áreas académicas</span>
                        <ArrowRight className="size-3.5" />
                    </Button>
                </div>
            )}

            {/* Barra de vistas, filtros y acciones principales */}
            {areas.length > 0 && (
                <Tabs value={activeView} onValueChange={setActiveView} className="space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <TabsList className="bg-muted/40 p-1 border border-border rounded-lg h-9 w-fit">
                            <TabsTrigger value="areas" className="text-xs gap-1.5 rounded-md">
                                <Library className="size-3.5" />
                                <span>Por área y grados</span>
                            </TabsTrigger>
                            <TabsTrigger value="grades" className="text-xs gap-1.5 rounded-md">
                                <School className="size-3.5" />
                                <span>Por grado escolar</span>
                            </TabsTrigger>
                            <TabsTrigger value="matrix" className="text-xs gap-1.5 rounded-md">
                                <Grid3X3 className="size-3.5" />
                                <span>Matriz Grados × Áreas</span>
                            </TabsTrigger>
                        </TabsList>

                        <div className="flex items-center gap-2 flex-wrap">
                            {otherYears.length > 0 && isYearEditable && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSourceYearIdToClone(otherYears[0]?.id || "")
                                        setIsCloneOpen(true)
                                    }}
                                    className="text-xs gap-1.5"
                                >
                                    <Copy className="size-3.5" />
                                    <span>Copiar de otro año</span>
                                </Button>
                            )}

                            <Button
                                type="button"
                                size="sm"
                                disabled={!isYearEditable}
                                onClick={() =>
                                    handleOpenCreateNew(
                                        selectedAreaFilter !== "all" ? selectedAreaFilter : undefined,
                                        selectedGradeFilter !== "all" ? selectedGradeFilter : undefined
                                    )
                                }
                                className="text-xs gap-1.5"
                            >
                                <Plus className="size-3.5" />
                                <span>Nueva asignatura</span>
                            </Button>
                        </div>
                    </div>

                    {/* Filtros de búsqueda, área y grado */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-wrap">
                        <div className="relative flex-1 min-w-[220px] max-w-sm">
                            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar asignatura, código o área..."
                                className="pl-8 bg-background"
                            />
                        </div>

                        <Select value={selectedAreaFilter} onValueChange={setSelectedAreaFilter}>
                            <SelectTrigger className="w-full sm:w-[220px] bg-background">
                                <SelectValue placeholder="Todas las áreas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">
                                    Todas las áreas ({areas.length})
                                </SelectItem>
                                {areas.map((a) => (
                                    <SelectItem key={a.id} value={a.id} className="text-xs">
                                        {a.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={selectedGradeFilter} onValueChange={setSelectedGradeFilter}>
                            <SelectTrigger className="w-full sm:w-[190px] bg-background">
                                <SelectValue placeholder="Todos los grados" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">
                                    Todos los grados ({sortedGrades.length})
                                </SelectItem>
                                {sortedGrades.map((g) => (
                                    <SelectItem key={g.id} value={g.id} className="text-xs">
                                        {g.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {(searchQuery || selectedAreaFilter !== "all" || selectedGradeFilter !== "all") && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setSearchQuery("")
                                    setSelectedAreaFilter("all")
                                    setSelectedGradeFilter("all")
                                }}
                                className="h-8 text-xs text-muted-foreground hover:text-foreground"
                            >
                                Limpiar filtros
                            </Button>
                        )}
                    </div>

                    {/* Banner de ayuda cuando el año lectivo aún no tiene asignaturas */}
                    {!isLoading && stats.totalAssignments === 0 && (
                        <div className="rounded-lg border border-dashed border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <h3 className="text-sm font-medium text-foreground">
                                    Aún no hay asignaturas registradas para el año escolar {currentYear?.name || ""}
                                </h3>
                                <p className="text-xs text-muted-foreground max-w-2xl">
                                    Registra las asignaturas de cada área curricular e indica qué grados escolares las cursan este año, o copia la base del plan de estudios desde un año anterior y ajústala.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {otherYears.length > 0 && isYearEditable && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setSourceYearIdToClone(otherYears[0]?.id || "")
                                            setIsCloneOpen(true)
                                        }}
                                        className="text-xs gap-1.5"
                                    >
                                        <Copy className="size-3.5" />
                                        <span>Copiar de otro año</span>
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={!isYearEditable}
                                    onClick={() => handleOpenCreateNew()}
                                    className="text-xs gap-1.5"
                                >
                                    <Plus className="size-3.5" />
                                    <span>Registrar asignatura</span>
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* VISTA 1: POR ÁREA CURRICULAR Y GRADOS QUE LA VEN */}
                    <TabsContent value="areas" className="m-0 space-y-4">
                        {areasWithGroupedSubjects.map(({ area, groups }) => (
                            <div
                                key={area.id}
                                className="rounded-lg border border-border bg-card overflow-hidden shadow-xs"
                            >
                                <div className="px-4 py-3 border-b border-border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                                        {area.code && (
                                            <Badge variant="outline" className="font-mono text-xs font-normal border-border bg-background">
                                                {area.code}
                                            </Badge>
                                        )}
                                        <h3 className="text-sm font-semibold text-foreground">
                                            {area.name}
                                        </h3>
                                        <Badge variant="secondary" className="text-xs font-normal text-muted-foreground">
                                            {groups.length} {groups.length === 1 ? "asignatura" : "asignaturas"}
                                        </Badge>
                                        <Badge variant="outline" className="text-xs font-normal text-muted-foreground border-border">
                                            {getRuleShortLabel(area.evaluationRule)}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        {area.subjects && area.subjects.length > 0 && isYearEditable && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setAreaForWeighting(area)}
                                                className="h-7 px-2.5 text-xs gap-1.5"
                                            >
                                                <Scale className="size-3.5 text-muted-foreground" />
                                                <span>Ponderación</span>
                                            </Button>
                                        )}

                                        {isYearEditable && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    handleOpenCreateNew(
                                                        area.id,
                                                        selectedGradeFilter !== "all" ? selectedGradeFilter : undefined
                                                    )
                                                }
                                                className="h-7 px-2.5 text-xs gap-1 text-muted-foreground hover:text-foreground"
                                            >
                                                <Plus className="size-3.5" />
                                                <span>Añadir asignatura</span>
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {groups.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent bg-muted/10 text-xs">
                                                <TableHead className="w-[240px]">Asignatura</TableHead>
                                                <TableHead>Grados que la ven ({currentYear?.name || "Año"})</TableHead>
                                                <TableHead className="w-[120px] text-center">Intensidad</TableHead>
                                                <TableHead className="w-[110px] text-center">Carácter</TableHead>
                                                <TableHead className="w-[90px] text-right">Acciones</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {groups.map((grp) => {
                                                const hoursLabel =
                                                    grp.minHours === grp.maxHours
                                                        ? `${grp.maxHours || 0}h / sem`
                                                        : `${grp.minHours}–${grp.maxHours}h / sem`

                                                return (
                                                    <TableRow key={grp.key} className="text-xs">
                                                        <TableCell className="py-3 align-top">
                                                            <div className="space-y-0.5">
                                                                <div className="flex items-center gap-2">
                                                                    {grp.code && (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="font-mono text-xs px-1.5 py-0 border-border text-muted-foreground font-normal"
                                                                        >
                                                                            {grp.code}
                                                                        </Badge>
                                                                    )}
                                                                    <span className="font-medium text-foreground">
                                                                        {grp.name}
                                                                    </span>
                                                                </div>
                                                                {grp.description && (
                                                                    <p className="text-xs text-muted-foreground line-clamp-1">
                                                                        {grp.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="py-3 align-top">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                {grp.isTransversal ? (
                                                                    <Badge variant="secondary" className="text-xs font-normal">
                                                                        Todos los grados ({sortedGrades.length})
                                                                    </Badge>
                                                                ) : (
                                                                    grp.instances.map((inst) => {
                                                                        const gid = inst.academicGradeId || inst.gradeId || ""
                                                                        const gradeObj = gradesById.get(gid)
                                                                        const label =
                                                                            gradeObj?.name ||
                                                                            inst.academicGradeName ||
                                                                            inst.gradeName ||
                                                                            "Grado"
                                                                        return (
                                                                            <button
                                                                                key={inst.id}
                                                                                type="button"
                                                                                disabled={!isYearEditable}
                                                                                onClick={() => setSubjectToEdit(inst)}
                                                                                title={
                                                                                    isYearEditable
                                                                                        ? `Editar ${grp.name} en ${label} (${inst.weeklyHours ?? 0}h/sem)`
                                                                                        : `${label} (${inst.weeklyHours ?? 0}h/sem)`
                                                                                }
                                                                                className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 hover:bg-muted px-2 py-0.5 text-xs text-foreground transition-colors cursor-pointer disabled:cursor-default"
                                                                            >
                                                                                <span>{label}</span>
                                                                                {grp.minHours !== grp.maxHours && inst.weeklyHours ? (
                                                                                    <span className="font-mono text-muted-foreground">
                                                                                        · {inst.weeklyHours}h
                                                                                    </span>
                                                                                ) : null}
                                                                            </button>
                                                                        )
                                                                    })
                                                                )}

                                                                {!grp.isTransversal &&
                                                                    isYearEditable &&
                                                                    grp.instances.length < sortedGrades.length && (
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                handleOpenExtendSubjectToMoreGrades(grp)
                                                                            }
                                                                            className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground border border-dashed border-border"
                                                                        >
                                                                            <Plus className="size-3 mr-0.5" />
                                                                            <span>Grado</span>
                                                                        </Button>
                                                                    )}
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="py-3 text-center font-mono text-muted-foreground align-top">
                                                            {hoursLabel}
                                                        </TableCell>

                                                        <TableCell className="py-3 text-center align-top">
                                                            <Badge
                                                                variant={grp.isMandatory ? "secondary" : "outline"}
                                                                className="text-xs font-normal"
                                                            >
                                                                {grp.isMandatory ? "Obligatoria" : "Optativa"}
                                                            </Badge>
                                                        </TableCell>

                                                        <TableCell className="py-3 text-right align-top">
                                                            {isYearEditable && (
                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="size-7 text-muted-foreground hover:text-foreground"
                                                                        >
                                                                            <MoreHorizontal className="size-3.5" />
                                                                        </Button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent align="end">
                                                                        {grp.instances.length === 1 ? (
                                                                            <DropdownMenuItem
                                                                                onClick={() =>
                                                                                    setSubjectToEdit(grp.instances[0] ?? null)
                                                                                }
                                                                                className="gap-2 cursor-pointer"
                                                                            >
                                                                                <Pencil className="size-3.5 text-muted-foreground" />
                                                                                <span>Editar asignatura</span>
                                                                            </DropdownMenuItem>
                                                                        ) : (
                                                                            grp.instances.map((inst) => {
                                                                                const gid =
                                                                                    inst.academicGradeId || inst.gradeId || ""
                                                                                const gLabel =
                                                                                    gradesById.get(gid)?.name ||
                                                                                    inst.gradeName ||
                                                                                    "Todos"
                                                                                return (
                                                                                    <DropdownMenuItem
                                                                                        key={inst.id}
                                                                                        onClick={() => setSubjectToEdit(inst)}
                                                                                        className="gap-2 cursor-pointer"
                                                                                    >
                                                                                        <Pencil className="size-3.5 text-muted-foreground" />
                                                                                        <span>Editar en {gLabel}</span>
                                                                                    </DropdownMenuItem>
                                                                                )
                                                                            })
                                                                        )}

                                                                        {!grp.isTransversal &&
                                                                            grp.instances.length < sortedGrades.length && (
                                                                                <DropdownMenuItem
                                                                                    onClick={() =>
                                                                                        handleOpenExtendSubjectToMoreGrades(grp)
                                                                                    }
                                                                                    className="gap-2 cursor-pointer"
                                                                                >
                                                                                    <Plus className="size-3.5 text-muted-foreground" />
                                                                                    <span>Asignar a más grados</span>
                                                                                </DropdownMenuItem>
                                                                            )}

                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                setSubjectsToDelete({
                                                                                    label: grp.name,
                                                                                    areaName: area.name,
                                                                                    ids: grp.instances.map((i) => i.id),
                                                                                })
                                                                            }
                                                                            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                                                                        >
                                                                            <Trash2 className="size-3.5" />
                                                                            <span>
                                                                                {grp.instances.length > 1
                                                                                    ? `Eliminar de ${grp.instances.length} grados`
                                                                                    : "Eliminar asignatura"}
                                                                            </span>
                                                                        </DropdownMenuItem>
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="p-4 text-center text-xs text-muted-foreground">
                                        Sin asignaturas configuradas en esta área para el ciclo {currentYear?.name || ""}.
                                    </div>
                                )}
                            </div>
                        ))}
                    </TabsContent>

                    {/* VISTA 2: POR GRADO ESCOLAR (QUÉ ASIGNATURAS DE QUÉ ÁREAS VE CADA GRADO) */}
                    <TabsContent value="grades" className="m-0 space-y-4">
                        {sortedGrades.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center space-y-3">
                                <School className="size-6 text-muted-foreground mx-auto" />
                                <div className="space-y-1">
                                    <h3 className="text-sm font-medium text-foreground">
                                        No hay grados escolares registrados
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        Configura primero los niveles y grados escolares de la institución.
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => router.push(`/w/${nanoId}/academic/grades`)}
                                    className="text-xs"
                                >
                                    Configurar grados escolares
                                </Button>
                            </div>
                        ) : (
                            subjectsByGrade.map(({ grade, items, distinctAreasCount, totalWeeklyHours }) => (
                                <div
                                    key={grade.id}
                                    className="rounded-lg border border-border bg-card overflow-hidden shadow-xs"
                                >
                                    <div className="px-4 py-3 border-b border-border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <div className="size-7 rounded-md bg-background border border-border flex items-center justify-center shrink-0">
                                                <span className="text-xs font-semibold text-foreground">
                                                    {grade.shortCode || `${grade.order}°`}
                                                </span>
                                            </div>
                                            <h3 className="text-sm font-semibold text-foreground">
                                                {grade.name}
                                            </h3>
                                            <Badge variant="outline" className="text-xs font-normal border-border text-muted-foreground">
                                                {getStageLabel(grade.stage)}
                                            </Badge>
                                            <Badge variant="secondary" className="text-xs font-normal">
                                                {items.length} {items.length === 1 ? "asignatura" : "asignaturas"} · {distinctAreasCount}{" "}
                                                {distinctAreasCount === 1 ? "área" : "áreas"}
                                            </Badge>
                                            <Badge variant="outline" className="text-xs font-mono font-normal border-border text-muted-foreground">
                                                {totalWeeklyHours}h / sem
                                            </Badge>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                                className="h-7 px-2.5 text-xs"
                                            >
                                                <Link href={`/w/${nanoId}/academic/courses?grade=${grade.id}`}>
                                                    Ver cursos
                                                </Link>
                                            </Button>

                                            {isYearEditable && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleOpenCreateNew(undefined, grade.id)}
                                                    className="h-7 px-2.5 text-xs gap-1 text-muted-foreground hover:text-foreground"
                                                >
                                                    <Plus className="size-3.5" />
                                                    <span>Asignar asignatura</span>
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    {items.length > 0 ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="hover:bg-transparent bg-muted/10 text-xs">
                                                    <TableHead className="w-[260px]">Asignatura</TableHead>
                                                    <TableHead>Área curricular</TableHead>
                                                    <TableHead className="w-[120px] text-center">Intensidad</TableHead>
                                                    <TableHead className="w-[120px] text-center">Peso en área</TableHead>
                                                    <TableHead className="w-[110px] text-center">Carácter</TableHead>
                                                    <TableHead className="w-[80px] text-right">Acciones</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {items.map(({ subject, area, isTransversal }) => (
                                                    <TableRow key={`${grade.id}-${subject.id}`} className="text-xs">
                                                        <TableCell className="py-2.5 font-medium text-foreground">
                                                            <div className="flex items-center gap-2">
                                                                {subject.code && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="font-mono text-xs px-1.5 py-0 border-border text-muted-foreground font-normal"
                                                                    >
                                                                        {subject.code}
                                                                    </Badge>
                                                                )}
                                                                <span>{subject.name}</span>
                                                                {isTransversal && (
                                                                    <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                                                                        Transversal
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-2.5 text-muted-foreground">
                                                            <div className="flex items-center gap-1.5">
                                                                {area.code && (
                                                                    <span className="font-mono text-xs text-foreground/80">
                                                                        {area.code} ·
                                                                    </span>
                                                                )}
                                                                <span>{area.name}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-2.5 text-center font-mono text-muted-foreground">
                                                            {subject.weeklyHours ? `${subject.weeklyHours}h / sem` : "—"}
                                                        </TableCell>
                                                        <TableCell className="py-2.5 text-center font-mono text-muted-foreground">
                                                            {subject.effectiveWeightPercentage !== undefined
                                                                ? `${Number(subject.effectiveWeightPercentage).toFixed(0)}%`
                                                                : subject.weightPercentage !== null &&
                                                                  subject.weightPercentage !== undefined
                                                                ? `${subject.weightPercentage}%`
                                                                : "Auto"}
                                                        </TableCell>
                                                        <TableCell className="py-2.5 text-center">
                                                            <Badge
                                                                variant={
                                                                    subject.isMandatory !== false && subject.type !== "Optativa"
                                                                        ? "secondary"
                                                                        : "outline"
                                                                }
                                                                className="text-xs font-normal"
                                                            >
                                                                {subject.isMandatory !== false && subject.type !== "Optativa"
                                                                    ? "Obligatoria"
                                                                    : "Optativa"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="py-2.5 text-right">
                                                            {isYearEditable && (
                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="size-7 text-muted-foreground hover:text-foreground"
                                                                        >
                                                                            <MoreHorizontal className="size-3.5" />
                                                                        </Button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent align="end">
                                                                        <DropdownMenuItem
                                                                            onClick={() => setSubjectToEdit(subject)}
                                                                            className="gap-2 cursor-pointer"
                                                                        >
                                                                            <Pencil className="size-3.5 text-muted-foreground" />
                                                                            <span>Editar asignatura</span>
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            onClick={() =>
                                                                                setSubjectsToDelete({
                                                                                    label: `${subject.name} (${isTransversal ? "todos los grados" : grade.name})`,
                                                                                    areaName: area.name,
                                                                                    ids: [subject.id],
                                                                                })
                                                                            }
                                                                            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                                                                        >
                                                                            <Trash2 className="size-3.5" />
                                                                            <span>Quitar del plan</span>
                                                                        </DropdownMenuItem>
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    ) : (
                                        <div className="p-4 text-center text-xs text-muted-foreground">
                                            Este grado aún no tiene asignaturas asignadas para el ciclo {currentYear?.name || ""}.
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </TabsContent>

                    {/* VISTA 3: MATRIZ SINÓPTICA GRADOS × ÁREAS / ASIGNATURAS */}
                    <TabsContent value="matrix" className="m-0">
                        {sortedGrades.length === 0 ? (
                            <div className="rounded-lg border border-border bg-card p-6 text-center text-xs text-muted-foreground">
                                Configura primero los grados escolares para visualizar la matriz curricular anual.
                            </div>
                        ) : (
                            <div className="rounded-lg border border-border bg-card overflow-x-auto shadow-xs">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent bg-muted/20 text-xs">
                                            <TableHead className="min-w-[260px] sticky left-0 bg-muted/30 z-10 border-r border-border">
                                                Área / Asignatura
                                            </TableHead>
                                            {sortedGrades.map((g) => (
                                                <TableHead
                                                    key={g.id}
                                                    className="text-center min-w-[68px] px-2 font-medium"
                                                    title={g.name}
                                                >
                                                    {g.shortCode || g.name}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {areasWithGroupedSubjects.map(({ area, groups }) => (
                                            <React.Fragment key={area.id}>
                                                <TableRow className="bg-muted/15 hover:bg-muted/15">
                                                    <TableCell
                                                        colSpan={sortedGrades.length + 1}
                                                        className="py-2 px-3 text-xs font-semibold text-foreground"
                                                    >
                                                        {area.code ? `${area.code} · ` : ""}
                                                        {area.name}
                                                    </TableCell>
                                                </TableRow>

                                                {groups.length === 0 ? (
                                                    <TableRow className="text-xs">
                                                        <TableCell
                                                            colSpan={sortedGrades.length + 1}
                                                            className="py-2.5 px-4 text-muted-foreground italic"
                                                        >
                                                            Sin asignaturas en este año
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    groups.map((grp) => (
                                                        <TableRow key={grp.key} className="text-xs">
                                                            <TableCell className="py-2 px-3 font-medium text-foreground sticky left-0 bg-card z-10 border-r border-border">
                                                                <div className="flex items-center gap-1.5 truncate max-w-[250px]">
                                                                    {grp.code && (
                                                                        <span className="font-mono text-muted-foreground">
                                                                            {grp.code}
                                                                        </span>
                                                                    )}
                                                                    <span className="truncate">{grp.name}</span>
                                                                </div>
                                                            </TableCell>

                                                            {sortedGrades.map((g) => {
                                                                const matchedInstance = grp.instances.find((inst) => {
                                                                    const gid = inst.academicGradeId || inst.gradeId || null
                                                                    return gid === null || gid === g.id
                                                                })

                                                                return (
                                                                    <TableCell
                                                                        key={g.id}
                                                                        className="py-1.5 px-1.5 text-center"
                                                                    >
                                                                        {matchedInstance ? (
                                                                            <button
                                                                                type="button"
                                                                                disabled={!isYearEditable}
                                                                                onClick={() =>
                                                                                    setSubjectToEdit(matchedInstance)
                                                                                }
                                                                                title={`${grp.name} en ${g.name}: ${matchedInstance.weeklyHours ?? 0}h/sem`}
                                                                                className={cn(
                                                                                    "inline-flex items-center justify-center rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground transition-colors",
                                                                                    isYearEditable &&
                                                                                        "hover:bg-primary hover:text-primary-foreground cursor-pointer"
                                                                                )}
                                                                            >
                                                                                {matchedInstance.weeklyHours ?? 0}h
                                                                            </button>
                                                                        ) : isYearEditable ? (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleOpenExtendSubjectToMoreGrades(
                                                                                        grp,
                                                                                        g.id
                                                                                    )
                                                                                }
                                                                                title={`Asignar ${grp.name} a ${g.name}`}
                                                                                className="inline-flex items-center justify-center size-6 rounded-md text-muted-foreground/40 hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                                                                            >
                                                                                —
                                                                            </button>
                                                                        ) : (
                                                                            <span className="text-muted-foreground/40">
                                                                                —
                                                                            </span>
                                                                        )}
                                                                    </TableCell>
                                                                )
                                                            })}
                                                        </TableRow>
                                                    ))
                                                )}
                                            </React.Fragment>
                                        ))}

                                        {/* Fila totalizadora de intensidad semanal por grado */}
                                        <TableRow className="bg-muted/30 hover:bg-muted/30 font-semibold text-xs border-t-2 border-border">
                                            <TableCell className="py-2.5 px-3 sticky left-0 bg-muted/40 z-10 border-r border-border text-foreground">
                                                Total horas / semana
                                            </TableCell>
                                            {sortedGrades.map((g) => {
                                                const gradeTotal = subjectsByGrade.find(
                                                    (entry) => entry.grade.id === g.id
                                                )?.totalWeeklyHours ?? 0
                                                return (
                                                    <TableCell
                                                        key={g.id}
                                                        className="py-2.5 px-2 text-center font-mono text-foreground"
                                                    >
                                                        {gradeTotal > 0 ? `${gradeTotal}h` : "0h"}
                                                    </TableCell>
                                                )
                                            })}
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            )}

            {/* Modal Crear / Asignar Asignatura Multi-grado */}
            <SubjectCreateDialog
                open={isCreateOpen}
                onOpenChange={(open) => {
                    setIsCreateOpen(open)
                    if (!open) setCreatePresetSubject(null)
                }}
                areas={areas}
                availableGrades={availableGradeOptions}
                defaultAreaId={createDefaultAreaId}
                defaultGradeIds={createDefaultGradeIds}
                defaultSubjectPreset={createPresetSubject}
                academicYearLabel={currentYear?.name}
                allowMultiGrade={true}
                isSubmitting={bulkCreateSubjectsMutation.isPending}
                onSave={handleSaveCreateSubject}
            />

            {/* Modal Editar Asignatura */}
            <SubjectEditDialog
                open={Boolean(subjectToEdit)}
                onOpenChange={(open) => !open && setSubjectToEdit(null)}
                subject={subjectToEdit}
                areas={areas}
                availableGrades={availableGradeOptions}
                onSave={handleSaveEditSubject}
            />

            {/* Modal Reglas y Ponderación del Área en el Año */}
            <AreaWeightingDialog
                open={Boolean(areaForWeighting)}
                onOpenChange={(open) => !open && setAreaForWeighting(null)}
                area={areaForWeighting}
                availableGrades={availableGradeOptions}
            />

            {/* Modal Confirmar Eliminación */}
            <Dialog
                open={Boolean(subjectsToDelete)}
                onOpenChange={(open) => !open && setSubjectsToDelete(null)}
            >
                <DialogContent className="sm:max-w-md rounded-lg border border-border">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold text-foreground">
                            Eliminar asignatura del plan anual
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            ¿Confirmas que deseas eliminar{" "}
                            <strong className="text-foreground">{subjectsToDelete?.label}</strong> del área{" "}
                            {subjectsToDelete?.areaName} en el ciclo escolar {currentYear?.name || ""}? Si tiene clases activas vinculadas, el sistema protegerá la integridad académica.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSubjectsToDelete(null)}
                            disabled={deleteSubjectMutation.isPending}
                            className="text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={handleConfirmDelete}
                            disabled={deleteSubjectMutation.isPending}
                            className="text-xs gap-1.5"
                        >
                            {deleteSubjectMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin" />
                            )}
                            <span>Eliminar</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal Copiar Plan de Estudios de Otro Año Escolar */}
            <Dialog open={isCloneOpen} onOpenChange={setIsCloneOpen}>
                <DialogContent className="sm:max-w-md rounded-lg border border-border">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold text-foreground">
                            Copiar asignaturas desde otro año escolar
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Copia todas las asignaturas, grados asignados, horas semanales y ponderaciones hacia el año escolar{" "}
                            <strong className="text-foreground">{currentYear?.name}</strong>. Las asignaturas que ya existan en este año no se duplicarán.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-2 py-2">
                        <Label className="text-xs font-medium">Año escolar de origen</Label>
                        <Select value={sourceYearIdToClone} onValueChange={setSourceYearIdToClone}>
                            <SelectTrigger className="">
                                <SelectValue placeholder="Selecciona el año de origen" />
                            </SelectTrigger>
                            <SelectContent>
                                {otherYears.map((y) => (
                                    <SelectItem key={y.id} value={y.id} className="text-xs">
                                        {y.name} {y.isCurrentActive ? "(Oficial activo)" : ""}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsCloneOpen(false)}
                            disabled={cloneYearMutation.isPending}
                            className="text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleCloneFromYear}
                            disabled={!sourceYearIdToClone || cloneYearMutation.isPending}
                            className="text-xs gap-1.5"
                        >
                            {cloneYearMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin" />
                            )}
                            <span>Copiar plan de estudios</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
