"use client"

import React, { useState, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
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
import {
    BookOpen,
    Search,
    Clock,
    Layers,
    Filter,
    Scale,
    BarChart3,
    ShieldCheck,
    ShieldAlert,
    X,
} from "lucide-react"
import { AreaItem, SubjectItem, AreaEvaluationRule } from "@/types/curriculum"

interface GradeOption {
    id: string
    publicId?: string
    name: string
    shortCode?: string
    order?: number
}

interface CurriculumPlanDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    areas: AreaItem[]
    availableGrades: GradeOption[]
}

const getRuleBadge = (rule?: AreaEvaluationRule) => {
    switch (rule) {
        case "SimpleAverage":
            return { label: "Promedio simple", icon: BarChart3 }
        case "IndependentApproval":
            return { label: "Aprobación autónoma", icon: ShieldCheck }
        case "WeeklyHoursRatio":
            return { label: "Intensidad horaria", icon: Clock }
        case "WeightedAverage":
        default:
            return { label: "Ponderada", icon: Scale }
    }
}

export function CurriculumPlanDialog({
    open,
    onOpenChange,
    areas,
    availableGrades,
}: CurriculumPlanDialogProps) {
    const [search, setSearch] = useState("")
    const [gradeFilter, setGradeFilter] = useState("all")
    const [typeFilter, setTypeFilter] = useState("all")
    const [onlyWithSubjects, setOnlyWithSubjects] = useState(false)

    // Helper para obtener el nombre del grado de una asignatura
    function getSubjectGradeName(sub: SubjectItem): string | null {
        if (sub.gradeName) return sub.gradeName
        const targetId = sub.academicGradeId || sub.gradeId
        if (!targetId || targetId === "all") return null

        const matched = availableGrades.find(
            (g) =>
                g.id === targetId ||
                g.publicId === targetId ||
                (g as any).academicGradeId === targetId ||
                g.name.toLowerCase() === targetId.toLowerCase()
        )
        return matched ? matched.name : null
    }

    // Estadísticas globales del plan de estudios
    const stats = useMemo(() => {
        let totalSubjects = 0
        let totalHours = 0
        let activeSubjects = 0
        let requiredApprovalSubjects = 0

        areas.forEach((a) => {
            (a.subjects || []).forEach((s) => {
                totalSubjects++
                if (s.weeklyHours) totalHours += Number(s.weeklyHours)
                if (s.isActive !== false) activeSubjects++
                if (s.isRequiredForAreaApproval) requiredApprovalSubjects++
            })
        })

        return {
            totalAreas: areas.length,
            totalSubjects,
            totalHours,
            activeSubjects,
            requiredApprovalSubjects,
        }
    }, [areas])

    // Filtrar áreas y sus asignaturas según los criterios de búsqueda
    const filteredAreas = useMemo(() => {
        const q = search.trim().toLowerCase()

        return areas
            .map((area) => {
                const matchesAreaText =
                    !q ||
                    area.name.toLowerCase().includes(q) ||
                    (area.code ? area.code.toLowerCase().includes(q) : false)

                const matchingSubjects = (area.subjects || []).filter((sub) => {
                    const matchesSubjectText =
                        !q ||
                        matchesAreaText ||
                        sub.name.toLowerCase().includes(q) ||
                        (sub.code ? sub.code.toLowerCase().includes(q) : false) ||
                        (sub.description ? sub.description.toLowerCase().includes(q) : false)

                    const subGradeId = sub.academicGradeId || sub.gradeId
                    const matchesGrade =
                        gradeFilter === "all" ||
                        subGradeId === gradeFilter ||
                        (() => {
                            if (!subGradeId) return false
                            const target = availableGrades.find(
                                (g) => g.id === gradeFilter || g.publicId === gradeFilter
                            )
                            if (!target) return false
                            return subGradeId === target.id || subGradeId === target.publicId
                        })()

                    const matchesType =
                        typeFilter === "all" ||
                        (sub.type || "Obligatoria").toLowerCase() === typeFilter.toLowerCase()

                    return matchesSubjectText && matchesGrade && matchesType
                })

                return {
                    ...area,
                    filteredSubjects: matchingSubjects,
                    totalAreaHours: matchingSubjects.reduce(
                        (acc, s) => acc + (Number(s.weeklyHours) || 0),
                        0
                    ),
                }
            })
            .filter((area) => {
                if (onlyWithSubjects && area.filteredSubjects.length === 0) return false
                if (!q && gradeFilter === "all" && typeFilter === "all" && !onlyWithSubjects) return true
                return area.filteredSubjects.length > 0 || (!q && !onlyWithSubjects)
            })
    }, [areas, search, gradeFilter, typeFilter, onlyWithSubjects, availableGrades])

    // Métricas calculadas para la selección actual
    const totalSubjectsCount = useMemo(() => {
        return filteredAreas.reduce((acc, a) => acc + a.filteredSubjects.length, 0)
    }, [filteredAreas])

    const totalHoursCount = useMemo(() => {
        return filteredAreas.reduce((acc, a) => acc + a.totalAreaHours, 0)
    }, [filteredAreas])

    const isFiltered = search !== "" || gradeFilter !== "all" || typeFilter !== "all" || onlyWithSubjects

    function handleResetFilters() {
        setSearch("")
        setGradeFilter("all")
        setTypeFilter("all")
        setOnlyWithSubjects(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-4xl lg:max-w-5xl max-h-[90vh] flex flex-col p-0 gap-0 rounded-lg overflow-hidden">
                {/* Cabecera del diálogo */}
                <DialogHeader className="p-5 pb-4 border-b border-border">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <BookOpen className="size-4.5 text-foreground" />
                                <DialogTitle className="text-base font-semibold text-foreground">
                                    Plan de estudios institucional
                                </DialogTitle>
                            </div>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Malla curricular consolidada por áreas de formación pedagógica, asignaturas y reglas de evaluación para el periodo lectivo.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Métricas clave institucionales */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 px-5 py-3 border-b border-border bg-muted/10">
                    <div className="rounded-md border border-border/70 bg-card p-2.5 flex items-center gap-3">
                        <div className="size-8 rounded-md bg-muted/50 flex items-center justify-center text-muted-foreground shrink-0 border border-border/50">
                            <Layers className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground font-medium truncate">Áreas Curriculares</p>
                            <p className="text-sm font-semibold text-foreground font-mono">{stats.totalAreas}</p>
                        </div>
                    </div>

                    <div className="rounded-md border border-border/70 bg-card p-2.5 flex items-center gap-3">
                        <div className="size-8 rounded-md bg-muted/50 flex items-center justify-center text-muted-foreground shrink-0 border border-border/50">
                            <BookOpen className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground font-medium truncate">Total Asignaturas</p>
                            <p className="text-sm font-semibold text-foreground font-mono">{stats.totalSubjects}</p>
                        </div>
                    </div>

                    <div className="rounded-md border border-border/70 bg-card p-2.5 flex items-center gap-3">
                        <div className="size-8 rounded-md bg-muted/50 flex items-center justify-center text-muted-foreground shrink-0 border border-border/50">
                            <Clock className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground font-medium truncate">Intensidad Horaria</p>
                            <p className="text-sm font-semibold text-foreground font-mono">{stats.totalHours}h / sem</p>
                        </div>
                    </div>

                    <div className="rounded-md border border-border/70 bg-card p-2.5 flex items-center gap-3">
                        <div className="size-8 rounded-md bg-muted/50 flex items-center justify-center text-muted-foreground shrink-0 border border-border/50">
                            <ShieldAlert className="size-4 text-amber-500" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground font-medium truncate">Aprobación Obligatoria</p>
                            <p className="text-sm font-semibold text-foreground font-mono">{stats.requiredApprovalSubjects}</p>
                        </div>
                    </div>
                </div>

                {/* Barra de filtros */}
                <div className="px-5 py-2.5 border-b border-border bg-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por asignatura, código o área..."
                            className="pl-8 pr-7"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                            >
                                <X className="size-3" />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Filtro por grado */}
                        <Select value={gradeFilter} onValueChange={setGradeFilter}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Todos los grados" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">
                                    Todos los grados
                                </SelectItem>
                                {availableGrades.map((g) => (
                                    <SelectItem key={g.id} value={g.id} className="text-xs">
                                        {g.name} {g.shortCode ? `(${g.shortCode})` : ""}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Filtro por carácter */}
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-[130px]">
                                <SelectValue placeholder="Carácter" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">
                                    Todos los tipos
                                </SelectItem>
                                <SelectItem value="Obligatoria" className="text-xs">
                                    Obligatoria
                                </SelectItem>
                                <SelectItem value="Optativa" className="text-xs">
                                    Optativa
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Filtro toggle: Solo áreas con asignaturas */}
                        <Button
                            type="button"
                            variant={onlyWithSubjects ? "secondary" : "outline"}
                            size="sm"
                            onClick={() => setOnlyWithSubjects(!onlyWithSubjects)}
                            className="text-xs h-8 px-2.5 gap-1.5"
                            title="Ocultar áreas que no tienen asignaturas"
                        >
                            <Filter className="size-3 text-muted-foreground" />
                            <span>Solo con asignaturas</span>
                        </Button>

                        {isFiltered && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleResetFilters}
                                className="text-xs h-8 px-2 text-muted-foreground hover:text-foreground"
                            >
                                Restablecer
                            </Button>
                        )}
                    </div>
                </div>

                {/* Contenido scrolleable con las áreas y sus asignaturas */}
                <div className="px-5 py-4 overflow-y-auto space-y-4 flex-1 min-h-0 bg-background/50">
                    {filteredAreas.length === 0 ? (
                        <div className="py-16 text-center space-y-2.5 border border-dashed border-border/80 rounded-lg p-6 bg-muted/10">
                            <Layers className="size-7 text-muted-foreground mx-auto" />
                            <p className="text-xs font-semibold text-foreground">
                                No se encontraron áreas o asignaturas con los filtros aplicados
                            </p>
                            <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                                Prueba cambiando el texto de búsqueda o restableciendo los filtros de grado escolar y carácter.
                            </p>
                            <div className="pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleResetFilters}
                                    className="text-xs h-8"
                                >
                                    Restablecer filtros
                                </Button>
                            </div>
                        </div>
                    ) : (
                        filteredAreas.map((area) => (
                            <div
                                key={area.id}
                                className="rounded-lg border border-border bg-card overflow-hidden shadow-xs"
                            >
                                {/* Cabecera del área */}
                                <div className="bg-muted/30 px-4 py-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="size-8 rounded-md bg-background text-foreground font-mono font-semibold text-xs flex items-center justify-center border border-border shrink-0 shadow-xs">
                                            {area.code || "—"}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h4 className="text-sm font-semibold text-foreground">
                                                    {area.name}
                                                </h4>
                                                <Badge
                                                    variant="outline"
                                                    className="text-[10px] font-normal py-0 px-1.5 bg-background"
                                                >
                                                    {area.isRequired !== false ? "Fundamental" : "Optativa"}
                                                </Badge>
                                                {(() => {
                                                    const ruleInfo = getRuleBadge(area.evaluationRule)
                                                    const RuleIcon = ruleInfo.icon
                                                    return (
                                                        <Badge
                                                            variant="secondary"
                                                            className="text-[10px] font-normal py-0 px-1.5 gap-1 bg-muted/60 text-foreground border border-border/50"
                                                        >
                                                            <RuleIcon className="size-2.5 text-muted-foreground" />
                                                            <span>{ruleInfo.label}</span>
                                                        </Badge>
                                                    )
                                                })()}
                                            </div>
                                            {area.description && (
                                                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                                    {area.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
                                        <Badge variant="outline" className="text-[10px] font-normal py-0 px-2 bg-background">
                                            {area.filteredSubjects.length}{" "}
                                            {area.filteredSubjects.length === 1 ? "asignatura" : "asignaturas"}
                                        </Badge>
                                        {area.totalAreaHours > 0 && (
                                            <Badge variant="secondary" className="text-[10px] font-mono font-normal py-0 px-2 gap-1">
                                                <Clock className="size-3 text-muted-foreground" />
                                                <span>{area.totalAreaHours}h/sem</span>
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                {/* Tabla de asignaturas del área */}
                                {area.filteredSubjects.length === 0 ? (
                                    <div className="py-4 px-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-2 bg-muted/5">
                                        <Layers className="size-3.5 text-muted-foreground/50" />
                                        <span>Sin asignaturas registradas en esta área con los filtros activos.</span>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent border-b border-border/70 bg-muted/10">
                                                <TableHead className="text-xs w-20 py-2">Código</TableHead>
                                                <TableHead className="text-xs py-2">Asignatura</TableHead>
                                                <TableHead className="text-xs py-2">Grado escolar</TableHead>
                                                <TableHead className="text-xs py-2 text-center w-24">Intensidad</TableHead>
                                                <TableHead className="text-xs py-2 w-24">Carácter</TableHead>
                                                <TableHead className="text-xs py-2 w-32">Ponderación</TableHead>
                                                <TableHead className="text-xs py-2 text-right w-20">Estado</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {area.filteredSubjects.map((sub) => {
                                                const gradeName = getSubjectGradeName(sub)
                                                const weight = sub.effectiveWeightPercentage ?? sub.weightPercentage
                                                return (
                                                    <TableRow
                                                        key={sub.id}
                                                        className="hover:bg-muted/20 transition-colors"
                                                    >
                                                        <TableCell className="w-20 font-mono text-xs py-2.5 text-muted-foreground">
                                                            {sub.code || "—"}
                                                        </TableCell>
                                                        <TableCell className="text-xs py-2.5">
                                                            <span className="font-medium text-foreground">
                                                                {sub.name}
                                                            </span>
                                                            {sub.description && (
                                                                <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                                                                    {sub.description}
                                                                </p>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-xs py-2.5">
                                                            {gradeName ? (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-[10px] font-normal"
                                                                >
                                                                    {gradeName}
                                                                </Badge>
                                                            ) : (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="text-[10px] font-normal text-muted-foreground bg-muted/20 border-dashed"
                                                                >
                                                                    Todos los grados
                                                                </Badge>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-xs py-2.5 text-center font-mono text-muted-foreground">
                                                            {sub.weeklyHours ? `${sub.weeklyHours}h/sem` : "—"}
                                                        </TableCell>
                                                        <TableCell className="text-xs py-2.5">
                                                            <Badge variant="outline" className="text-[10px] font-normal">
                                                                {sub.type || "Obligatoria"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-xs py-2.5">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                {weight != null ? (
                                                                    <Badge variant="secondary" className="font-mono text-[10px] px-1.5 py-0">
                                                                        {Number.isInteger(weight) ? `${weight}%` : `${weight.toFixed(1)}%`}
                                                                    </Badge>
                                                                ) : (
                                                                    <span className="text-xs text-muted-foreground font-mono">—</span>
                                                                )}
                                                                {sub.isRequiredForAreaApproval && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="text-[10px] px-1.5 py-0 gap-1 border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10"
                                                                        title="Aprobación obligatoria para superar el área"
                                                                    >
                                                                        <ShieldAlert className="size-2.5" />
                                                                        <span>Req. aprobación</span>
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-xs py-2.5 text-right">
                                                            <Badge
                                                                variant="outline"
                                                                className="text-[10px] px-1.5 py-0 bg-muted/20"
                                                            >
                                                                {sub.isActive !== false ? "Activa" : "Inactiva"}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Pie del diálogo */}
                <DialogFooter className="px-5 py-3 border-t border-border bg-muted/15 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                        <Badge variant="outline" className="text-[11px] font-normal py-0 px-2 gap-1.5 bg-background">
                            <Layers className="size-3 text-muted-foreground" />
                            <span>{filteredAreas.length} {filteredAreas.length === 1 ? "área mostrada" : "áreas mostradas"}</span>
                        </Badge>
                        <Badge variant="outline" className="text-[11px] font-normal py-0 px-2 gap-1.5 bg-background">
                            <BookOpen className="size-3 text-muted-foreground" />
                            <span>{totalSubjectsCount} {totalSubjectsCount === 1 ? "asignatura" : "asignaturas"}</span>
                        </Badge>
                        {totalHoursCount > 0 && (
                            <Badge variant="outline" className="text-[11px] font-mono font-normal py-0 px-2 gap-1.5 bg-background">
                                <Clock className="size-3 text-muted-foreground" />
                                <span>{totalHoursCount}h semanales</span>
                            </Badge>
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="text-xs"
                    >
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
