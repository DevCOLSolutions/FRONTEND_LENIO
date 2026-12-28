"use client"

import React, { useState, useMemo, useEffect } from "react"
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
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Checkbox } from "@workspace/ui/components/checkbox"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Loader2, Check } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import {
    AcademicGrade,
    CourseGroup,
    CreateCourseGroupPayload,
    EducationalStage,
} from "@/types/academic-hierarchy"
import { useBulkCreateCourseGroups } from "@/hooks/academic/use-academic-hierarchy"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

interface CourseBulkCreateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    grades: AcademicGrade[]
    existingCourses: CourseGroup[]
    academicYear?: number
}

type NomenclaturePreset = "letters_2" | "letters_3" | "numbers_2" | "padded_2" | "single" | "custom"

function getGradePrefix(grade: AcademicGrade): string {
    if (grade.shortCode && grade.shortCode.trim()) {
        return grade.shortCode.trim()
    }
    if (typeof grade.order === "number" && grade.order > 0) {
        return String(grade.order)
    }
    return grade.name.trim()
}

function matchesStageGroup(stage: EducationalStage | undefined, group: "preschool" | "primary" | "secondary" | "highschool"): boolean {
    if (!stage) return false
    switch (group) {
        case "preschool":
            return stage === "EarlyChildhood" || stage === "Preschool"
        case "primary":
            return stage === "Primary"
        case "secondary":
            return stage === "Secondary"
        case "highschool":
            return stage === "HighSchool" || stage === "Middle"
        default:
            return false
    }
}

export function CourseBulkCreateDialog({
    open,
    onOpenChange,
    grades,
    existingCourses,
    academicYear,
}: CourseBulkCreateDialogProps) {
    const { id: academicYearId, label: yearLabel } = useSchoolYear()
    const bulkCreateMutation = useBulkCreateCourseGroups()

    const sortedGrades = useMemo(
        () => [...grades].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        [grades]
    )

    const [selectedGradeIds, setSelectedGradeIds] = useState<string[]>([])
    const [preset, setPreset] = useState<NomenclaturePreset>("letters_2")
    const [customSuffixes, setCustomSuffixes] = useState<string>("A, B")
    const [separator, setSeparator] = useState<string>("-")
    const [shift, setShift] = useState<string>("Mañana")
    const [capacity, setCapacity] = useState<string>("")

    useEffect(() => {
        if (open) {
            const gradesWithoutCourses = sortedGrades
                .filter((g) => !existingCourses.some((c) => c.academicGradeId === g.id))
                .map((g) => g.id)
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Inicializa grados sin cursos al abrir el modal
            setSelectedGradeIds(
                gradesWithoutCourses.length > 0
                    ? gradesWithoutCourses
                    : sortedGrades.map((g) => g.id)
            )
        }
    }, [open, sortedGrades, existingCourses])

    const suffixes = useMemo(() => {
        switch (preset) {
            case "letters_2":
                return ["A", "B"]
            case "letters_3":
                return ["A", "B", "C"]
            case "numbers_2":
                return ["1", "2"]
            case "padded_2":
                return ["01", "02"]
            case "single":
                return [""]
            case "custom":
                return customSuffixes
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
            default:
                return ["A", "B"]
        }
    }, [preset, customSuffixes])

    const toggleGrade = (gradeId: string) => {
        setSelectedGradeIds((prev) =>
            prev.includes(gradeId) ? prev.filter((id) => id !== gradeId) : [...prev, gradeId]
        )
    }

    const selectByStage = (group: "all" | "none" | "preschool" | "primary" | "secondary" | "highschool") => {
        if (group === "all") {
            setSelectedGradeIds(sortedGrades.map((g) => g.id))
            return
        }
        if (group === "none") {
            setSelectedGradeIds([])
            return
        }
        setSelectedGradeIds(
            sortedGrades
                .filter((g) => matchesStageGroup(g.stage, group))
                .map((g) => g.id)
        )
    }

    const previewItems = useMemo(() => {
        const existingSet = new Set(
            existingCourses.map((c) => `${c.academicGradeId}::${c.name.trim().toLowerCase()}`)
        )

        const parsedCap = capacity.trim() ? Number(capacity) : undefined
        const validCapacity = parsedCap && parsedCap > 0 ? parsedCap : undefined

        const items: Array<{
            grade: AcademicGrade
            payload: CreateCourseGroupPayload
            alreadyExists: boolean
        }> = []

        const selectedSet = new Set(selectedGradeIds)
        for (const grade of sortedGrades) {
            if (!selectedSet.has(grade.id)) continue
            const prefix = getGradePrefix(grade)

            for (const suffix of suffixes) {
                const effectiveSep = separator === "none" ? "" : separator === "space" ? " " : separator
                const courseName = suffix
                    ? `${prefix}${effectiveSep}${suffix}`
                    : grade.name.trim()
                const rawShortCode = suffix
                    ? `${prefix}${suffix}`.replace(/\s+/g, "").toUpperCase().slice(0, 12)
                    : prefix.replace(/\s+/g, "").toUpperCase().slice(0, 12)

                const alreadyExists = existingSet.has(`${grade.id}::${courseName.toLowerCase()}`)

                items.push({
                    grade,
                    alreadyExists,
                    payload: {
                        academicGradePublicId: grade.id,
                        academicYear: academicYear || 0,
                        name: courseName,
                        shortCode: rawShortCode || undefined,
                        shift: shift || undefined,
                        capacity: validCapacity,
                    },
                })
            }
        }

        return items
    }, [selectedGradeIds, sortedGrades, suffixes, separator, shift, capacity, existingCourses, academicYear])

    const creatablePayloads = useMemo(
        () => previewItems.filter((item) => !item.alreadyExists).map((item) => item.payload),
        [previewItems]
    )

    const skippedCount = previewItems.length - creatablePayloads.length

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!academicYear) {
            sileo.error({
                title: "Año lectivo requerido",
                description: "Selecciona o activa un año lectivo antes de generar cursos.",
            })
            return
        }

        if (creatablePayloads.length === 0) {
            sileo.error({
                title: "Sin cursos nuevos por crear",
                description: "Selecciona al menos un grado con grupos que aún no existan en este año lectivo.",
            })
            return
        }

        try {
            await bulkCreateMutation.mutateAsync({
                academicYear,
                academicYearPublicId: academicYearId,
                courses: creatablePayloads,
            })
            onOpenChange(false)
        } catch {
            // Error manejado en hook
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl rounded-lg border border-border bg-card p-6 shadow-sm max-h-[90vh] overflow-y-auto">
                <DialogHeader className="space-y-1 text-left">
                    <DialogTitle className="text-lg font-semibold text-foreground">
                        Generar cursos en lote
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Habilita múltiples grupos escolares por grado para el año lectivo {yearLabel || "actual"} usando una nomenclatura uniforme.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    {/* Selección de grados */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <Label className="text-xs font-medium text-foreground">
                                1. Selecciona los grados escolares ({selectedGradeIds.length} de {sortedGrades.length})
                            </Label>
                            <div className="flex items-center gap-1 flex-wrap">
                                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => selectByStage("all")}>
                                    Todos
                                </Button>
                                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => selectByStage("preschool")}>
                                    Preescolar
                                </Button>
                                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => selectByStage("primary")}>
                                    Primaria
                                </Button>
                                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => selectByStage("secondary")}>
                                    Secundaria
                                </Button>
                                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => selectByStage("highschool")}>
                                    Media
                                </Button>
                                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground" onClick={() => selectByStage("none")}>
                                    Limpiar
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-lg border border-border bg-muted/15 p-3 max-h-44 overflow-y-auto">
                            {sortedGrades.map((grade) => {
                                const checked = selectedGradeIds.includes(grade.id)
                                return (
                                    <label
                                        key={grade.id}
                                        className={cn(
                                            "flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer transition-colors select-none",
                                            checked
                                                ? "border-border bg-background text-foreground font-medium"
                                                : "border-transparent text-muted-foreground hover:bg-muted/40"
                                        )}
                                    >
                                        <Checkbox
                                            checked={checked}
                                            onCheckedChange={() => toggleGrade(grade.id)}
                                        />
                                        <span className="truncate">{grade.name}</span>
                                    </label>
                                )
                            })}
                        </div>
                    </div>

                    {/* Nomenclatura y separador */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">
                                2. Nomenclatura de grupos
                            </Label>
                            <Select value={preset} onValueChange={(v) => setPreset(v as NomenclaturePreset)}>
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="letters_2" className="text-sm">2 grupos en letras (A, B)</SelectItem>
                                    <SelectItem value="letters_3" className="text-sm">3 grupos en letras (A, B, C)</SelectItem>
                                    <SelectItem value="numbers_2" className="text-sm">2 grupos numéricos (1, 2)</SelectItem>
                                    <SelectItem value="padded_2" className="text-sm"> Sub-código numérico (01, 02)</SelectItem>
                                    <SelectItem value="single" className="text-sm">Grupo único por grado</SelectItem>
                                    <SelectItem value="custom" className="text-sm">Personalizado (A, B, C, D...)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {preset !== "single" && (
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-foreground">
                                    Separador
                                </Label>
                                <Select value={separator} onValueChange={setSeparator}>
                                    <SelectTrigger className="">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="-" className="text-sm">Guion (ej. 6-A)</SelectItem>
                                        <SelectItem value="none" className="text-sm">Sin separador (ej. 6A / 601)</SelectItem>
                                        <SelectItem value="space" className="text-sm">Espacio (ej. 6 A)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    {preset === "custom" && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">
                                Sufijos separados por coma
                            </Label>
                            <Input
                                value={customSuffixes}
                                onChange={(e) => setCustomSuffixes(e.target.value)}
                                placeholder="Ej: A, B, C, D"
                                className=""
                            />
                        </div>
                    )}

                    {/* Jornada y cupo */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Jornada escolar</Label>
                            <Select value={shift} onValueChange={setShift}>
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Mañana" className="text-sm">Mañana</SelectItem>
                                    <SelectItem value="Tarde" className="text-sm">Tarde</SelectItem>
                                    <SelectItem value="Única" className="text-sm">Jornada Única</SelectItem>
                                    <SelectItem value="Completa" className="text-sm">Completa</SelectItem>
                                    <SelectItem value="Nocturna" className="text-sm">Nocturna</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Cupo por curso (opcional)</Label>
                            <Input
                                type="number"
                                min={1}
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                                placeholder="Sin límite fijo"
                                className=""
                            />
                        </div>
                    </div>

                    {/* Vista previa */}
                    <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-foreground">
                                Vista previa ({creatablePayloads.length} nuevos cursos)
                            </span>
                            {skippedCount > 0 && (
                                <span className="text-xs text-muted-foreground">
                                    {skippedCount} ya existen y se omitirán
                                </span>
                            )}
                        </div>

                        {previewItems.length === 0 ? (
                            <p className="text-xs text-muted-foreground">
                                Selecciona al menos un grado y un sufijo válido para previsualizar los cursos.
                            </p>
                        ) : (
                            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-0.5">
                                {previewItems.map((item, idx) => (
                                    <Badge
                                        key={`${item.grade.id}-${item.payload.name}-${idx}`}
                                        variant={item.alreadyExists ? "secondary" : "outline"}
                                        className={cn(
                                            "text-xs font-normal gap-1",
                                            item.alreadyExists && "opacity-60 line-through"
                                        )}
                                    >
                                        {!item.alreadyExists && <Check className="size-3 text-muted-foreground" />}
                                        <span>{item.payload.name}</span>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>

                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={bulkCreateMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={bulkCreateMutation.isPending || creatablePayloads.length === 0 || !academicYear}
                            className="gap-1.5"
                        >
                            {bulkCreateMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                            <span>Crear {creatablePayloads.length} {creatablePayloads.length === 1 ? "curso" : "cursos"}</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}