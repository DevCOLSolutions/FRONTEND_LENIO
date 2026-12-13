"use client"

import React, { useState, useEffect, useRef, useMemo } from "react"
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Switch } from "@workspace/ui/components/switch"
import { Loader2, Sparkles, BookOpen, Clock, Check, Scale } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { AreaItem } from "@/types/curriculum"
import type { EducationalStage } from "@/types/academic-hierarchy"
import {
    searchColombianSubjects,
    ColombianSubjectPreset,
    normalizeCatalogText,
} from "@/lib/data/colombian-subjects"

export interface AvailableGradeOption {
    id: string
    name: string
    shortCode?: string
    order?: number
    stage?: EducationalStage | string
}

export interface SubjectCreateSaveData {
    areaId: string
    name: string
    code?: string
    description?: string
    gradeId?: string
    gradeIds?: string[]
    applyToAllGrades?: boolean
    weeklyHours: number
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
    type: "Obligatoria" | "Optativa"
    isActive: boolean
    academicYear?: number
}

interface SubjectCreateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    areas: AreaItem[]
    availableGrades: AvailableGradeOption[]
    defaultAreaId?: string
    defaultGradeId?: string
    defaultGradeIds?: string[]
    defaultSubjectPreset?: {
        name: string
        code?: string | null
        description?: string | null
        weeklyHours?: number | null
        type?: "Obligatoria" | "Optativa"
        alreadyAssignedGradeIds?: string[]
    } | null
    academicYearLabel?: string
    allowMultiGrade?: boolean
    isSubmitting?: boolean
    onSave: (newSubjectData: SubjectCreateSaveData) => void
}

function normalizeStageGroup(stage?: EducationalStage | string, order?: number): string {
    const s = String(stage || "").toLowerCase()
    if (s.includes("early") || s.includes("preschool") || s.includes("preescolar")) return "Preescolar"
    if (s.includes("primary") || s.includes("primaria")) return "Primaria"
    if (s.includes("secondary") || s.includes("secundaria")) return "Secundaria"
    if (s.includes("highschool") || s.includes("middle") || s.includes("media")) return "Media"
    if (order !== undefined) {
        if (order <= 0) return "Preescolar"
        if (order <= 5) return "Primaria"
        if (order <= 9) return "Secundaria"
        return "Media"
    }
    return "General"
}

export function SubjectCreateDialog({
    open,
    onOpenChange,
    areas,
    availableGrades,
    defaultAreaId,
    defaultGradeId,
    defaultGradeIds,
    defaultSubjectPreset = null,
    academicYearLabel,
    allowMultiGrade = true,
    isSubmitting = false,
    onSave,
}: SubjectCreateDialogProps) {
    const [subFormAreaId, setSubFormAreaId] = useState("")
    const [subFormCode, setSubFormCode] = useState("")
    const [subFormName, setSubFormName] = useState("")
    const [subFormDescription, setSubFormDescription] = useState("")
    const [gradeScopeMode, setGradeScopeMode] = useState<"selected" | "all">("selected")
    const [selectedGradeIds, setSelectedGradeIds] = useState<string[]>([])
    const [subFormGradeId, setSubFormGradeId] = useState("all")
    const [subFormHours, setSubFormHours] = useState(3)
    const [subFormWeightPercentage, setSubFormWeightPercentage] = useState<number | "">("")
    const [subFormIsRequiredForAreaApproval, setSubFormIsRequiredForAreaApproval] = useState(false)
    const [subFormType, setSubFormType] = useState<"Obligatoria" | "Optativa">("Obligatoria")
    const [subFormIsActive, setSubFormIsActive] = useState(true)

    const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState(0)
    const nameInputRef = useRef<HTMLInputElement>(null)
    const descriptionInputRef = useRef<HTMLInputElement>(null)
    const hoursInputRef = useRef<HTMLInputElement>(null)

    const alreadyAssignedSet = useMemo(
        () => new Set(defaultSubjectPreset?.alreadyAssignedGradeIds || []),
        [defaultSubjectPreset?.alreadyAssignedGradeIds]
    )

    useEffect(() => {
        if (open) {
            const initialAreaId = defaultAreaId || (areas.length > 0 ? areas[0]?.id : "") || ""
            const targetArea = areas.find((a) => a.id === initialAreaId)
            const areaCode = targetArea?.code || "ASG"
            const nextIdx = (targetArea?.subjects?.length || 0) + 1

            // eslint-disable-next-line react-hooks/set-state-in-effect -- Reset del formulario al abrir el diálogo
            setSubFormAreaId(initialAreaId)

            if (defaultSubjectPreset) {
                setSubFormName(defaultSubjectPreset.name)
                setSubFormCode(defaultSubjectPreset.code || `${areaCode}-${String(nextIdx).padStart(2, "0")}`)
                setSubFormDescription(defaultSubjectPreset.description || "")
                setSubFormHours(defaultSubjectPreset.weeklyHours || 3)
                setSubFormType(defaultSubjectPreset.type || "Obligatoria")
            } else {
                setSubFormName("")
                setSubFormCode(`${areaCode}-${String(nextIdx).padStart(2, "0")}`)
                setSubFormDescription("")
                setSubFormHours(3)
                setSubFormType("Obligatoria")
            }

            if (defaultGradeIds && defaultGradeIds.length > 0) {
                setGradeScopeMode("selected")
                setSelectedGradeIds(defaultGradeIds)
                setSubFormGradeId(defaultGradeIds[0] || "all")
            } else if (defaultGradeId && defaultGradeId !== "all") {
                setGradeScopeMode("selected")
                setSelectedGradeIds([defaultGradeId])
                setSubFormGradeId(defaultGradeId)
            } else if (availableGrades.length > 0 && allowMultiGrade) {
                const unassigned = availableGrades
                    .filter((g) => !alreadyAssignedSet.has(g.id))
                    .map((g) => g.id)
                setGradeScopeMode("selected")
                setSelectedGradeIds(defaultSubjectPreset ? [] : unassigned)
                setSubFormGradeId("all")
            } else {
                setGradeScopeMode("all")
                setSelectedGradeIds([])
                setSubFormGradeId("all")
            }

            setSubFormWeightPercentage("")
            setSubFormIsRequiredForAreaApproval(false)
            setSubFormIsActive(true)
            setIsSuggestionsOpen(false)
            setHighlightedIndex(0)

            if (!defaultSubjectPreset) {
                setTimeout(() => {
                    nameInputRef.current?.focus()
                }, 100)
            }
        }
    }, [
        open,
        defaultAreaId,
        defaultGradeId,
        defaultGradeIds,
        defaultSubjectPreset,
        areas,
        availableGrades,
        allowMultiGrade,
        alreadyAssignedSet,
    ])

    const suggestions = useMemo(() => {
        if (!subFormName || subFormName.trim().length === 0) return []
        return searchColombianSubjects(subFormName, 8)
    }, [subFormName])

    const stageGroups = useMemo(() => {
        const groups = new Map<string, string[]>()
        for (const g of availableGrades) {
            if (alreadyAssignedSet.has(g.id)) continue
            const stageLabel = normalizeStageGroup(g.stage, g.order)
            const list = groups.get(stageLabel) || []
            list.push(g.id)
            groups.set(stageLabel, list)
        }
        return Array.from(groups.entries())
    }, [availableGrades, alreadyAssignedSet])

    function handleAreaChange(areaId: string) {
        setSubFormAreaId(areaId)
        if (!defaultSubjectPreset) {
            const targetArea = areas.find((a) => a.id === areaId)
            const areaCode = targetArea?.code || "ASG"
            const nextIdx = (targetArea?.subjects?.length || 0) + 1
            setSubFormCode(`${areaCode}-${String(nextIdx).padStart(2, "0")}`)
        }
    }

    function handleSelectPreset(preset: ColombianSubjectPreset) {
        setSubFormName(preset.name)
        setSubFormDescription(preset.description || "")
        setSubFormHours(preset.defaultWeeklyHours)
        if (preset.type) setSubFormType(preset.type)

        const targetArea = areas.find((a) => a.id === subFormAreaId)
        const nextIdx = (targetArea?.subjects?.length || 0) + 1
        setSubFormCode(`${preset.code}-${String(nextIdx).padStart(2, "0")}`)

        if (preset.areaKeywords && preset.areaKeywords.length > 0) {
            const matchedArea = areas.find((a) => {
                const aName = normalizeCatalogText(a.name)
                const aCode = normalizeCatalogText(a.code || "")
                return preset.areaKeywords.some((kw) => aName.includes(kw) || aCode.includes(kw))
            })
            if (matchedArea) {
                setSubFormAreaId(matchedArea.id)
            }
        }

        setIsSuggestionsOpen(false)
        setHighlightedIndex(0)

        setTimeout(() => {
            descriptionInputRef.current?.focus()
        }, 50)
    }

    function handleNameKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (isSuggestionsOpen && suggestions.length > 0) {
            if (e.key === "ArrowDown") {
                e.preventDefault()
                setHighlightedIndex((prev) => (prev + 1) % suggestions.length)
                return
            }
            if (e.key === "ArrowUp") {
                e.preventDefault()
                setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length)
                return
            }
            if (e.key === "Enter") {
                e.preventDefault()
                const chosen = suggestions[highlightedIndex] || suggestions[0]
                if (chosen) {
                    handleSelectPreset(chosen)
                    return
                }
            }
            if (e.key === "Escape") {
                e.preventDefault()
                setIsSuggestionsOpen(false)
                return
            }
            if (e.key === "Tab" && !e.shiftKey) {
                const chosen = suggestions[highlightedIndex] || suggestions[0]
                if (chosen) {
                    e.preventDefault()
                    handleSelectPreset(chosen)
                    return
                }
            }
        }

        if (e.key === "Enter") {
            e.preventDefault()
            descriptionInputRef.current?.focus()
        }
    }

    function handleDescriptionKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === "Enter") {
            e.preventDefault()
            hoursInputRef.current?.focus()
        }
    }

    function toggleGradeSelection(gradeId: string) {
        if (alreadyAssignedSet.has(gradeId)) return
        setGradeScopeMode("selected")
        setSelectedGradeIds((prev) =>
            prev.includes(gradeId) ? prev.filter((id) => id !== gradeId) : [...prev, gradeId]
        )
    }

    function toggleStageGroup(ids: string[]) {
        setGradeScopeMode("selected")
        setSelectedGradeIds((prev) => {
            const allIncluded = ids.every((id) => prev.includes(id))
            if (allIncluded) {
                return prev.filter((id) => !ids.includes(id))
            }
            return Array.from(new Set([...prev, ...ids]))
        })
    }

    const selectableGradeIds = useMemo(
        () => availableGrades.filter((g) => !alreadyAssignedSet.has(g.id)).map((g) => g.id),
        [availableGrades, alreadyAssignedSet]
    )

    const isInvalidGradeSelection =
        allowMultiGrade &&
        availableGrades.length > 0 &&
        gradeScopeMode === "selected" &&
        selectedGradeIds.length === 0

    function handleSaveCreateSubject(e: React.FormEvent) {
        e.preventDefault()
        if (!subFormName.trim() || !subFormAreaId || isInvalidGradeSelection) return

        if (!allowMultiGrade) {
            onSave({
                areaId: subFormAreaId,
                name: subFormName.trim(),
                code: subFormCode.trim().toUpperCase() || undefined,
                description: subFormDescription.trim() || undefined,
                gradeId: subFormGradeId === "all" ? undefined : subFormGradeId,
                gradeIds: subFormGradeId === "all" ? [] : [subFormGradeId],
                applyToAllGrades: subFormGradeId === "all",
                weeklyHours: subFormHours,
                weightPercentage: subFormWeightPercentage !== "" ? Number(subFormWeightPercentage) : null,
                isRequiredForAreaApproval: subFormIsRequiredForAreaApproval,
                type: subFormType,
                isActive: subFormIsActive,
            })
            return
        }

        const effectiveGradeIds = gradeScopeMode === "all" ? [] : selectedGradeIds

        onSave({
            areaId: subFormAreaId,
            name: subFormName.trim(),
            code: subFormCode.trim().toUpperCase() || undefined,
            description: subFormDescription.trim() || undefined,
            gradeId: effectiveGradeIds.length === 1 ? effectiveGradeIds[0] : undefined,
            gradeIds: effectiveGradeIds,
            applyToAllGrades: gradeScopeMode === "all",
            weeklyHours: subFormHours,
            weightPercentage: subFormWeightPercentage !== "" ? Number(subFormWeightPercentage) : null,
            isRequiredForAreaApproval: subFormIsRequiredForAreaApproval,
            type: subFormType,
            isActive: subFormIsActive,
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 gap-0 rounded-lg border border-border overflow-hidden">
                <DialogHeader className="px-6 pt-5 pb-4 border-b border-border">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                        <DialogTitle className="text-base font-semibold text-foreground">
                            {defaultSubjectPreset
                                ? `Asignar "${defaultSubjectPreset.name}" a más grados`
                                : "Nueva asignatura anual"}
                        </DialogTitle>
                        <div className="flex items-center gap-1.5">
                            {academicYearLabel && (
                                <Badge variant="secondary" className="text-xs font-normal">
                                    Año {academicYearLabel}
                                </Badge>
                            )}
                            <Badge variant="outline" className="text-xs font-normal border-border text-muted-foreground">
                                Catálogo MEN
                            </Badge>
                        </div>
                    </div>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Define a qué área curricular pertenece la asignatura y selecciona qué grados escolares la verán en este año lectivo.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSaveCreateSubject} className="flex flex-col flex-1 min-h-0">
                    <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1 min-h-0">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">
                                Área curricular <span className="text-destructive">*</span>
                            </Label>
                            <Select value={subFormAreaId} onValueChange={handleAreaChange}>
                                <SelectTrigger className="">
                                    <SelectValue placeholder="Selecciona un área curricular" />
                                </SelectTrigger>
                                <SelectContent>
                                    {areas.map((a) => (
                                        <SelectItem key={a.id} value={a.id} className="text-xs">
                                            {a.name}
                                            {a.code ? ` (${a.code})` : ""}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">
                                    Código <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    value={subFormCode}
                                    onChange={(e) => setSubFormCode(e.target.value)}
                                    placeholder="Ej. MAT-01"
                                    className="uppercase font-mono"
                                />
                            </div>

                            <div className="col-span-2 space-y-1.5 relative">
                                <Label className="text-xs font-medium flex items-center justify-between">
                                    <span>
                                        Nombre de la asignatura <span className="text-destructive">*</span>
                                    </span>
                                    {suggestions.length > 0 && isSuggestionsOpen && (
                                        <span className="text-xs text-muted-foreground font-normal">
                                            Enter para autocompletar
                                        </span>
                                    )}
                                </Label>
                                <div className="relative">
                                    <Input
                                        ref={nameInputRef}
                                        value={subFormName}
                                        onChange={(e) => {
                                            setSubFormName(e.target.value)
                                            setIsSuggestionsOpen(true)
                                            setHighlightedIndex(0)
                                        }}
                                        onFocus={() => {
                                            if (subFormName.trim().length > 0) {
                                                setIsSuggestionsOpen(true)
                                            }
                                        }}
                                        onKeyDown={handleNameKeyDown}
                                        placeholder="Ej. Biología, Álgebra, Química, Inglés..."
                                        className="pr-8"
                                        required
                                        autoComplete="off"
                                    />
                                    <Sparkles className="size-3.5 absolute right-2.5 top-2.5 text-muted-foreground pointer-events-none opacity-60" />
                                </div>

                                {isSuggestionsOpen && suggestions.length > 0 && (
                                    <div className="absolute left-0 top-full mt-1 w-full z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-sm overflow-hidden py-1 max-h-60 overflow-y-auto">
                                        <div className="px-2.5 py-1 text-xs font-medium text-muted-foreground bg-muted/40 border-b border-border flex items-center justify-between">
                                            <span>Sugerencias oficiales (MEN)</span>
                                            <span>Enter seleccionar</span>
                                        </div>
                                        <div className="divide-y divide-border/50">
                                            {suggestions.map((item, index) => {
                                                const isSelected = index === highlightedIndex
                                                return (
                                                    <button
                                                        key={`${item.code}-${item.name}`}
                                                        type="button"
                                                        onMouseDown={(e) => {
                                                            e.preventDefault()
                                                            handleSelectPreset(item)
                                                        }}
                                                        onMouseEnter={() => setHighlightedIndex(index)}
                                                        className={cn(
                                                            "w-full text-left px-2.5 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer text-xs",
                                                            isSelected
                                                                ? "bg-accent text-accent-foreground"
                                                                : "hover:bg-muted"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <BookOpen className="size-3.5 shrink-0 text-muted-foreground" />
                                                            <div className="min-w-0">
                                                                <div className="font-medium truncate flex items-center gap-1.5">
                                                                    <span>{item.name}</span>
                                                                    <Badge variant="secondary" className="text-xs px-1.5 py-0 font-mono font-normal">
                                                                        {item.code}
                                                                    </Badge>
                                                                </div>
                                                                <div className="text-xs text-muted-foreground truncate">
                                                                    {item.areaCategory}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 shrink-0">
                                                            <Badge variant="outline" className="text-xs px-1.5 py-0 border-border text-muted-foreground font-normal flex items-center gap-1">
                                                                <Clock className="size-3" />
                                                                {item.defaultWeeklyHours}h
                                                            </Badge>
                                                            {isSelected && <Check className="size-3.5 text-foreground shrink-0" />}
                                                        </div>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Descripción (opcional)</Label>
                            <Input
                                ref={descriptionInputRef}
                                value={subFormDescription}
                                onChange={(e) => setSubFormDescription(e.target.value)}
                                onKeyDown={handleDescriptionKeyDown}
                                placeholder="Contenidos u objetivos generales de la asignatura en este año"
                                className=""
                            />
                        </div>

                        {allowMultiGrade && availableGrades.length > 0 ? (
                            <div className="space-y-2 rounded-lg border border-border bg-muted/15 p-3">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <div>
                                        <Label className="text-xs font-medium text-foreground">
                                            Grados que ven esta asignatura <span className="text-destructive">*</span>
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            {gradeScopeMode === "all"
                                                ? "Asignada de forma transversal a todos los grados de la institución."
                                                : `${selectedGradeIds.length} de ${selectableGradeIds.length} grados disponibles seleccionados.`}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1 flex-wrap">
                                        <Button
                                            type="button"
                                            variant={
                                                gradeScopeMode === "selected" &&
                                                selectableGradeIds.length > 0 &&
                                                selectedGradeIds.length === selectableGradeIds.length
                                                    ? "secondary"
                                                    : "outline"
                                            }
                                            size="sm"
                                            className="h-7 px-2 text-xs"
                                            onClick={() => {
                                                setGradeScopeMode("selected")
                                                setSelectedGradeIds(
                                                    selectedGradeIds.length === selectableGradeIds.length
                                                        ? []
                                                        : selectableGradeIds
                                                )
                                            }}
                                        >
                                            {selectedGradeIds.length === selectableGradeIds.length && selectableGradeIds.length > 0
                                                ? "Desmarcar todos"
                                                : "Todos los grados"}
                                        </Button>

                                        {stageGroups.map(([stageLabel, ids]) => {
                                            const allSelected = ids.every((id) => selectedGradeIds.includes(id))
                                            return (
                                                <Button
                                                    key={stageLabel}
                                                    type="button"
                                                    variant={gradeScopeMode === "selected" && allSelected ? "secondary" : "outline"}
                                                    size="sm"
                                                    className="h-7 px-2 text-xs"
                                                    onClick={() => toggleStageGroup(ids)}
                                                >
                                                    {stageLabel}
                                                </Button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1 max-h-40 overflow-y-auto">
                                    {availableGrades.map((g) => {
                                        const isAlreadyAssigned = alreadyAssignedSet.has(g.id)
                                        const isChecked =
                                            isAlreadyAssigned ||
                                            gradeScopeMode === "all" ||
                                            selectedGradeIds.includes(g.id)

                                        return (
                                            <label
                                                key={g.id}
                                                className={cn(
                                                    "flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors select-none",
                                                    isAlreadyAssigned
                                                        ? "border-border bg-muted/50 text-muted-foreground cursor-not-allowed"
                                                        : isChecked
                                                          ? "border-foreground/30 bg-background text-foreground cursor-pointer"
                                                          : "border-border bg-background/60 text-muted-foreground hover:text-foreground hover:bg-muted/40 cursor-pointer"
                                                )}
                                            >
                                                <Checkbox
                                                    checked={isChecked}
                                                    disabled={isAlreadyAssigned}
                                                    onCheckedChange={() => toggleGradeSelection(g.id)}
                                                />
                                                <span className="truncate font-medium">
                                                    {g.name}
                                                </span>
                                                {isAlreadyAssigned && (
                                                    <span className="ml-auto text-xs text-muted-foreground">Ya asignado</span>
                                                )}
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Grado escolar</Label>
                                <Select value={subFormGradeId} onValueChange={setSubFormGradeId}>
                                    <SelectTrigger className="w-full">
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
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">
                                    Intensidad semanal (horas) <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    ref={hoursInputRef}
                                    type="number"
                                    min={1}
                                    max={30}
                                    value={subFormHours}
                                    onChange={(e) => setSubFormHours(Number(e.target.value) || 1)}
                                    className=""
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">
                                    Carácter de la materia <span className="text-destructive">*</span>
                                </Label>
                                <Select
                                    value={subFormType}
                                    onValueChange={(v) => setSubFormType(v as "Obligatoria" | "Optativa")}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Obligatoria" className="text-xs">
                                            Obligatoria
                                        </SelectItem>
                                        <SelectItem value="Optativa" className="text-xs">
                                            Optativa
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="rounded-lg border border-border p-3 space-y-3 bg-muted/10">
                            <div className="flex items-center justify-between gap-3">
                                <div className="space-y-0.5">
                                    <Label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                                        <Scale className="size-3.5 text-muted-foreground" />
                                        <span>Ponderación en el área (opcional)</span>
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Porcentaje en la nota definitiva del área (0% - 100%).
                                    </p>
                                </div>
                                <div className="w-24 flex items-center gap-1 shrink-0">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={0.1}
                                        value={subFormWeightPercentage}
                                        onChange={(e) =>
                                            setSubFormWeightPercentage(
                                                e.target.value === "" ? "" : parseFloat(e.target.value)
                                            )
                                        }
                                        placeholder="Auto"
                                        className="font-mono"
                                    />
                                    <span className="text-xs text-muted-foreground font-mono">%</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-border/60 gap-3">
                                <div className="space-y-0.5 pr-2">
                                    <Label className="text-xs font-medium text-foreground">
                                        Aprobación obligatoria para el área
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Si reprueba esta asignatura, reprobará el área curricular.
                                    </p>
                                </div>
                                <Switch
                                    checked={subFormIsRequiredForAreaApproval}
                                    onCheckedChange={setSubFormIsRequiredForAreaApproval}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="px-6 py-3.5 border-t border-border bg-muted/20">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={
                                isSubmitting ||
                                !subFormName.trim() ||
                                !subFormAreaId ||
                                subFormHours <= 0 ||
                                isInvalidGradeSelection
                            }
                            className="text-xs gap-1.5"
                        >
                            {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                            <span>
                                {allowMultiGrade && gradeScopeMode === "selected" && selectedGradeIds.length > 1
                                    ? `Asignar a ${selectedGradeIds.length} grados`
                                    : "Guardar asignatura"}
                            </span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
