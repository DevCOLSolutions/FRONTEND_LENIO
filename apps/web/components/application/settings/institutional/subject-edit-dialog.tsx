"use client"

import React, { useState, useEffect, useRef, useMemo } from "react"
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
import { Switch } from "@workspace/ui/components/switch"
import { Sparkles, BookOpen, Clock, Check, Scale } from "lucide-react"
import { AreaItem, SubjectItem } from "@/types/curriculum"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import {
    searchColombianSubjects,
    ColombianSubjectPreset,
    normalizeCatalogText,
} from "@/lib/data/colombian-subjects"

interface SubjectEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    subject: SubjectItem | null
    areas: AreaItem[]
    availableGrades: { id: string; name: string; shortCode?: string; order?: number }[]
    onSave: (updated: {
        id: string
        areaId: string
        name: string
        code?: string
        description?: string
        gradeId?: string
        weeklyHours: number
        academicYear?: number
        academicYearId?: string
        weightPercentage?: number | null
        isRequiredForAreaApproval?: boolean
        type: "Obligatoria" | "Optativa"
        isActive: boolean
    }) => void
}

export function SubjectEditDialog({
    open,
    onOpenChange,
    subject,
    areas,
    availableGrades,
    onSave,
}: SubjectEditDialogProps) {
    const { selectedYearNumber, selectedYear, years } = useActiveAcademicYear()
    const defaultYear = selectedYearNumber || new Date().getFullYear()

    const [subFormCode, setSubFormCode] = useState("")
    const [subFormName, setSubFormName] = useState("")
    const [subFormDescription, setSubFormDescription] = useState("")
    const [subFormAreaId, setSubFormAreaId] = useState("")
    const [subFormGradeId, setSubFormGradeId] = useState("all")
    const [subFormHours, setSubFormHours] = useState(3)
    const [subFormAcademicYear, setSubFormAcademicYear] = useState<number>(defaultYear)
    const [subFormYearId, setSubFormYearId] = useState("")
    const [subFormWeightPercentage, setSubFormWeightPercentage] = useState<number | "">("")
    const [subFormIsRequiredForAreaApproval, setSubFormIsRequiredForAreaApproval] = useState(false)
    const [subFormType, setSubFormType] = useState<"Obligatoria" | "Optativa">("Obligatoria")
    const [subFormIsActive, setSubFormIsActive] = useState(true)

    // Estado del adivinador predictivo
    const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState(0)
    const nameInputRef = useRef<HTMLInputElement>(null)
    const descriptionInputRef = useRef<HTMLInputElement>(null)
    const hoursInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (subject) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Precargar el formulario con los datos de la asignatura editada
            setSubFormCode(subject.code || "")
            setSubFormName(subject.name)
            setSubFormDescription(subject.description || "")
            setSubFormAreaId(subject.areaId)
            const rawGradeId = subject.gradeId || subject.academicGradeId
            const matched = rawGradeId && rawGradeId !== "all"
                ? availableGrades.find(
                    (g) =>
                        g.id === rawGradeId ||
                        (g as any).publicId === rawGradeId ||
                        (g as any).gradeId === rawGradeId ||
                        g.name.toLowerCase() === rawGradeId.toLowerCase()
                )
                : null
            setSubFormGradeId(matched ? matched.id : (rawGradeId || "all"))
            setSubFormHours(subject.weeklyHours || 3)
            setSubFormAcademicYear(subject.academicYear || defaultYear)
            setSubFormYearId(subject.academicYearPublicId || selectedYear?.id || "")
            setSubFormWeightPercentage(
                subject.weightPercentage !== null && subject.weightPercentage !== undefined
                    ? Number(subject.weightPercentage)
                    : ""
            )
            setSubFormIsRequiredForAreaApproval(Boolean(subject.isRequiredForAreaApproval))
            setSubFormType(subject.type || "Obligatoria")
            setSubFormIsActive(subject.isActive !== false)
            setIsSuggestionsOpen(false)
            setHighlightedIndex(0)
        }
    }, [subject, open, availableGrades])

    const suggestions = useMemo(() => {
        if (!subFormName || subFormName.trim().length === 0) return []
        return searchColombianSubjects(subFormName, 8)
    }, [subFormName])

    function handleSelectPreset(preset: ColombianSubjectPreset) {
        setSubFormName(preset.name)
        if (!subFormDescription) {
            setSubFormDescription(preset.description || "")
        }
        setSubFormHours(preset.defaultWeeklyHours)
        if (preset.type) setSubFormType(preset.type)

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

    function handleSaveEditSubject(e: React.FormEvent) {
        e.preventDefault()
        if (!subject || !subFormName.trim()) return

        onSave({
            id: subject.id,
            areaId: subFormAreaId,
            name: subFormName.trim(),
            code: subFormCode.trim().toUpperCase() || undefined,
            description: subFormDescription.trim() || undefined,
            gradeId: subFormGradeId === "all" ? undefined : subFormGradeId,
            weeklyHours: subFormHours,
            academicYear: years.find((y) => y.id === subFormYearId)?.yearNumber ?? subFormAcademicYear,
            academicYearId: subFormYearId || undefined,
            weightPercentage: subFormWeightPercentage !== "" ? Number(subFormWeightPercentage) : null,
            isRequiredForAreaApproval: subFormIsRequiredForAreaApproval,
            type: subFormType,
            isActive: subFormIsActive,
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-lg border border-border">
                <DialogHeader>
                    <div className="flex items-center justify-between gap-2">
                        <DialogTitle className="text-base font-semibold text-foreground">
                            Editar asignatura
                        </DialogTitle>
                        <Badge variant="outline" className="text-xs font-normal border-border text-muted-foreground">
                            Catálogo MEN
                        </Badge>
                    </div>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Modifica la información de la asignatura, su grado escolar y su carga horaria semanal.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveEditSubject} className="space-y-4 py-2">
                    <div className="space-y-1.5">
                        <Label className="text-xs">Área curricular</Label>
                        <Select value={subFormAreaId} onValueChange={setSubFormAreaId}>
                            <SelectTrigger className="">
                                <SelectValue />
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
                            <Label className="text-xs">Código</Label>
                            <Input
                                value={subFormCode}
                                onChange={(e) => setSubFormCode(e.target.value)}
                                className="uppercase font-mono"
                            />
                        </div>
                        <div className="col-span-2 space-y-1.5 relative">
                            <Label className="text-xs flex items-center justify-between">
                                <span>Nombre de la asignatura</span>
                                {suggestions.length > 0 && isSuggestionsOpen && (
                                    <span className="text-[10px] text-muted-foreground font-normal">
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
                                    className="pr-7"
                                    required
                                    autoComplete="off"
                                />
                                <Sparkles className="size-3.5 absolute right-2.5 top-2.5 text-muted-foreground pointer-events-none opacity-60" />
                            </div>

                            {/* Dropdown de opciones del Adivinador en edición */}
                            {isSuggestionsOpen && suggestions.length > 0 && (
                                <div className="absolute left-0 top-full mt-1 w-full z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-lg overflow-hidden py-1 max-h-56 overflow-y-auto animate-in fade-in-50 zoom-in-95 duration-100">
                                    <div className="px-2.5 py-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider bg-muted/40 border-b border-border/60 flex items-center justify-between">
                                        <span>Catálogo MEN</span>
                                        <span>↑↓ • Enter</span>
                                    </div>
                                    <div className="divide-y divide-border/30">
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
                                                    className={`w-full text-left px-2.5 py-1.5 flex items-center justify-between gap-2 transition-colors cursor-pointer text-xs ${
                                                        isSelected
                                                            ? "bg-accent text-accent-foreground"
                                                            : "hover:bg-accent/60"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <BookOpen className="size-3.5 shrink-0 text-muted-foreground" />
                                                        <div className="min-w-0">
                                                            <div className="font-medium truncate flex items-center gap-1.5">
                                                                <span>{item.name}</span>
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-[9px] px-1 py-0 h-3.5 font-mono font-normal"
                                                                >
                                                                    {item.code}
                                                                </Badge>
                                                            </div>
                                                            <div className="text-[10px] text-muted-foreground truncate">
                                                                {item.areaCategory}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <Badge
                                                            variant="outline"
                                                            className="text-[9px] px-1 py-0 h-3.5 border-border/80 text-muted-foreground font-normal flex items-center gap-0.5"
                                                        >
                                                            <Clock className="size-2.5" />
                                                            {item.defaultWeeklyHours}h
                                                        </Badge>
                                                        {isSelected && (
                                                            <Check className="size-3 text-primary shrink-0" />
                                                        )}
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
                        <Label className="text-xs">Descripción</Label>
                        <Input
                            ref={descriptionInputRef}
                            value={subFormDescription}
                            onChange={(e) => setSubFormDescription(e.target.value)}
                            onKeyDown={handleDescriptionKeyDown}
                            className=""
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Grado escolar</Label>
                            <Select value={subFormGradeId} onValueChange={setSubFormGradeId}>
                                <SelectTrigger className="">
                                    <SelectValue />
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

                        <div className="space-y-1.5">
                            <Label className="text-xs">Horas semanales</Label>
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
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Año lectivo</Label>
                            {years && years.length > 0 ? (
                                <Select
                                    value={subFormYearId}
                                    onValueChange={setSubFormYearId}
                                >
                                    <SelectTrigger className="">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {years.map((y) => (
                                            <SelectItem key={y.id} value={y.id} className="text-xs">
                                                {y.name} {(y.isCurrentActive || y.status === "active") ? "(Vigente)" : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <Input
                                    type="number"
                                    value={subFormAcademicYear}
                                    onChange={(e) => setSubFormAcademicYear(Number(e.target.value) || defaultYear)}
                                    className=""
                                    required
                                />
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs">Carácter</Label>
                            <Select
                                value={subFormType}
                                onValueChange={(v) => setSubFormType(v as "Obligatoria" | "Optativa")}
                            >
                                <SelectTrigger className="">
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

                    <div className="space-y-1.5">
                        <Label className="text-xs">Estado</Label>
                        <Select
                            value={subFormIsActive ? "active" : "inactive"}
                            onValueChange={(v) => setSubFormIsActive(v === "active")}
                        >
                            <SelectTrigger className="">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active" className="text-xs">
                                    Activa
                                </SelectItem>
                                <SelectItem value="inactive" className="text-xs">
                                    Inactiva
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Criterios de evaluación y ponderación del área */}
                    <div className="rounded-lg border border-border p-3 space-y-3 bg-muted/10">
                        <div className="flex items-center justify-between gap-3">
                            <div className="space-y-0.5">
                                <Label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                                    <Scale className="size-3 text-muted-foreground" />
                                    <span>Ponderación en el área (Opcional)</span>
                                </Label>
                                <p className="text-[11px] text-muted-foreground">
                                    Porcentaje de peso en la calificación final del área (0% - 100%).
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
                                    ¿Aprobación obligatoria para el área?
                                </Label>
                                <p className="text-[11px] text-muted-foreground">
                                    Si reprueba esta materia, el estudiante reprobará el área automáticamente.
                                </p>
                            </div>
                            <Switch
                                checked={subFormIsRequiredForAreaApproval}
                                onCheckedChange={setSubFormIsRequiredForAreaApproval}
                            />
                        </div>
                    </div>

                    <DialogFooter className="pt-2">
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
                            disabled={!subFormName.trim() || !subFormAreaId || subFormHours <= 0}
                            className="text-xs"
                        >
                            Guardar cambios
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
