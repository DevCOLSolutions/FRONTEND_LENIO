"use client"

import React, { useMemo, useState } from "react"
import { WizardFormState } from "../types"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { lenioPalette } from "@/lib/palette"
import { lenioIcons } from "@/lib/icons"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Button } from "@workspace/ui/components/button"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { DiaSemana } from "@/types/classes"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { AlertCircle, Check, ChevronDown, CircleHelp, Clock, Loader2, Palette } from "lucide-react"

interface StepBasicInfoProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
    fieldErrors: Record<string, string | undefined>
}

const WEEK_DAYS_OPTIONS: Array<{ id: DiaSemana; label: string; short: string }> = [
    { id: "lunes", label: "Lunes", short: "Lun" },
    { id: "martes", label: "Martes", short: "Mar" },
    { id: "miercoles", label: "Miércoles", short: "Mié" },
    { id: "jueves", label: "Jueves", short: "Jue" },
    { id: "viernes", label: "Viernes", short: "Vie" },
    { id: "sabado", label: "Sábado", short: "Sáb" },
    { id: "domingo", label: "Domingo", short: "Dom" },
]

interface FieldLabelProps {
    htmlFor?: string
    children: React.ReactNode
    required?: boolean
    optional?: boolean
    /** Explicación breve que se muestra al pasar el cursor por el ícono (?). */
    help?: React.ReactNode
}

/** Etiqueta del campo con su asterisco y, junto a él, un ícono (?) con la explicación. */
function FieldLabel({ htmlFor, children, required, optional, help }: FieldLabelProps) {
    return (
        <div className="flex items-center gap-1.5">
            <Label htmlFor={htmlFor} className="text-sm font-medium">
                {children}
                {required && <span className="text-destructive"> *</span>}
                {optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
            </Label>
            {help && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            type="button"
                            aria-label="¿Qué significa esto?"
                            className="cursor-help rounded-full text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <CircleHelp className="size-3.5" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-64 text-xs">
                        {help}
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    )
}

interface OptionalSectionProps {
    icon: React.ReactNode
    title: string
    help: React.ReactNode
    defaultOpen?: boolean
    children: React.ReactNode
}

/** Bloque opcional que empieza cerrado para no abrumar; se abre cuando el usuario quiere. */
function OptionalSection({ icon, title, help, defaultOpen = false, children }: OptionalSectionProps) {
    const [open, setOpen] = useState(defaultOpen)
    return (
        <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border border-border">
            <div className="flex items-center gap-1.5 px-4 py-3">
                <CollapsibleTrigger asChild>
                    <button type="button" className="flex cursor-pointer items-center gap-2 text-left">
                        {icon}
                        <span className="text-sm font-medium">{title}</span>
                        <span className="text-sm text-muted-foreground">(opcional)</span>
                    </button>
                </CollapsibleTrigger>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            type="button"
                            aria-label="¿Qué significa esto?"
                            className="cursor-help rounded-full text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <CircleHelp className="size-3.5" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-64 text-xs">
                        {help}
                    </TooltipContent>
                </Tooltip>
                <CollapsibleTrigger asChild>
                    <button
                        type="button"
                        aria-label={open ? "Cerrar sección" : "Abrir sección"}
                        className="ml-auto flex cursor-pointer items-center rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
                    </button>
                </CollapsibleTrigger>
            </div>
            <CollapsibleContent>
                <div className="space-y-4 px-4 pb-4">{children}</div>
            </CollapsibleContent>
        </Collapsible>
    )
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null
    return (
        <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="size-3" />
            {message}
        </p>
    )
}

export function StepBasicInfo({ formData, onChange, fieldErrors }: StepBasicInfoProps) {
    const { years } = useActiveAcademicYear()
    const { data: curriculum, isLoading: isLoadingCurriculum, isError: isErrorCurriculum, refetch } =
        useCurriculum()

    // Horario semanal: cada día puede tener su propia hora.
    // Al elegir un día nuevo se copia la hora del último día elegido, para ahorrar clics.
    const slots = formData.schedules || []
    const orderedSlots = WEEK_DAYS_OPTIONS.flatMap((d) => slots.filter((s) => s.dia === d.id))

    function handleToggleDay(day: DiaSemana) {
        if (slots.some((s) => s.dia === day)) {
            onChange({ schedules: slots.filter((s) => s.dia !== day) })
        } else {
            const last = slots[slots.length - 1]
            onChange({
                schedules: [...slots, { dia: day, horaInicio: last?.horaInicio ?? "", horaFin: last?.horaFin ?? "" }],
            })
        }
    }

    function handleTimeChange(day: DiaSemana, field: "horaInicio" | "horaFin", value: string) {
        onChange({ schedules: slots.map((s) => (s.dia === day ? { ...s, [field]: value } : s)) })
    }

    // Ordenar grados
    // eslint-disable-next-line react-hooks/preserve-manual-memoization -- el orden de grados depende del currículo sin memoizar
    const sortedGradeLevels = useMemo(() => {
        if (!curriculum?.gradeLevels) return []
        return [...curriculum.gradeLevels]
            .filter((g) => g.isActive !== false)
            .sort((a, b) => a.order - b.order)
    }, [curriculum?.gradeLevels])

    // Ordenar áreas
    // eslint-disable-next-line react-hooks/preserve-manual-memoization -- las áreas dependen del currículo sin memoizar
    const sortedAreas = useMemo(() => {
        if (!curriculum?.areas) return []
        return [...curriculum.areas]
            .sort((a, b) => a.order - b.order)
            .map((area) => ({
                ...area,
                subjects: [...(area.subjects || [])]
                    .filter((s) => s.isActive !== false)
                    .sort((a, b) => a.order - b.order),
            }))
    }, [curriculum?.areas])

    // Área seleccionada
    const selectedArea = useMemo(
        () => sortedAreas.find((a) => a.id === formData.areaId) || sortedAreas[0],
        [sortedAreas, formData.areaId]
    )

    // Materias disponibles para el área seleccionada
    const availableSubjects = useMemo(() => {
        return selectedArea?.subjects || []
    }, [selectedArea])

    // Materia seleccionada
    // eslint-disable-next-line react-hooks/preserve-manual-memoization -- la búsqueda por asignatura debe conservarse tal cual
    const selectedSubject = useMemo(() => {
        if (formData.subjectId) {
            for (const area of sortedAreas) {
                const found = area.subjects.find((s) => s.id === formData.subjectId)
                if (found) return { ...found, areaName: area.name }
            }
        }
        return availableSubjects[0] || null
    }, [sortedAreas, formData.subjectId, availableSubjects])

    // Grado seleccionado
    const selectedGrade = useMemo(() => {
        return sortedGradeLevels.find((g) => g.id === formData.gradeLevelId)
    }, [sortedGradeLevels, formData.gradeLevelId])

    const selectedColor = useMemo(
        () => lenioPalette.find((c) => c.id === formData.paletteId) || lenioPalette[0],
        [formData.paletteId]
    )
    const colorHex = selectedColor?.hex || "#3E8B76"

    // Generador de sugerencia inteligente de nombre
    const suggestedName = useMemo(() => {
        const subj = selectedSubject?.name || "Clase"
        const identifier = formData.courseIdentifier.trim()
        const gradeCode = selectedGrade?.shortCode || selectedGrade?.name

        if (identifier) {
            return `${subj} ${identifier}`
        }
        if (gradeCode) {
            return `${subj} ${gradeCode}`
        }
        return subj
    }, [selectedSubject, formData.courseIdentifier, selectedGrade])

    // Handler de cambio de área
    function handleAreaChange(newAreaId: string) {
        const targetArea = sortedAreas.find((a) => a.id === newAreaId)
        const firstSubjId = targetArea?.subjects[0]?.id || ""

        onChange({
            areaId: newAreaId,
            subjectId: firstSubjId,
            ...(!formData.isNameManuallyEdited && {
                name: targetArea?.subjects[0]?.name
                    ? `${targetArea.subjects[0].name} ${formData.courseIdentifier || selectedGrade?.shortCode || ""}`.trim()
                    : formData.name,
            }),
        })
    }

    // Handler de cambio de materia
    function handleSubjectChange(newSubjId: string) {
        const targetSubj = availableSubjects.find((s) => s.id === newSubjId)
        onChange({
            subjectId: newSubjId,
            ...(!formData.isNameManuallyEdited && targetSubj && {
                name: `${targetSubj.name} ${formData.courseIdentifier || selectedGrade?.shortCode || ""}`.trim(),
            }),
        })
    }

    const selectItemClass = "text-sm"

    return (
        <TooltipProvider delayDuration={150}>
        <div className="mx-auto mb-2 max-w-4xl space-y-6">
            {/* Título del paso */}
            <div className="space-y-1">
                <h2 className="font-heading text-xl font-medium tracking-tight">Información básica</h2>
                <p className="text-sm text-muted-foreground">Empecemos por darle identidad a tu clase.</p>
            </div>

            {isLoadingCurriculum ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-lg border bg-muted/20 p-8">
                    <Loader2 className="size-6 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Estamos preparando las áreas y asignaturas...</p>
                </div>
            ) : isErrorCurriculum ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="size-4 shrink-0" />
                        <span>No pudimos cargar las áreas y asignaturas.</span>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                        Reintentar
                    </Button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-3">
                        {/* ¿Cómo se llamará tu clase? + Año lectivo */}
                        <div className="space-y-1.5 sm:col-span-2">
                            <FieldLabel
                                htmlFor="class-name-input"
                                required
                                help="Es el nombre que verás tú y tus estudiantes. Lo armamos con la asignatura y el grado, pero puedes escribir el que prefieras."
                            >
                                ¿Cómo se llamará tu clase?
                            </FieldLabel>
                            <Input
                                id="class-name-input"
                                value={formData.name}
                                onChange={(e) => onChange({ name: e.target.value, isNameManuallyEdited: true })}
                                placeholder="Ej: Matemáticas 9A"
                                className={cn("", fieldErrors.name && "border-destructive")}
                            />
                            <FieldError message={fieldErrors.name} />
                        </div>

                        <div className="space-y-1.5">
                            <FieldLabel
                                required
                                help="El año escolar al que pertenece tu clase. Los periodos los agregas después, no hace falta ahora."
                            >
                                Año lectivo
                            </FieldLabel>
                            <Select
                                value={formData.academicYearId || ""}
                                onValueChange={(val) => {
                                    const found = years.find((y) => y.id === val)
                                    if (found) {
                                        onChange({ academicYearId: found.id, academicYear: found.yearNumber })
                                    }
                                }}
                            >
                                <SelectTrigger className={cn("w-full", fieldErrors.academicYearId && "border-destructive")}>
                                    <SelectValue placeholder="Elige el año" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel className="text-xs text-muted-foreground">Tus años escolares</SelectLabel>
                                        {years.map((y) => (
                                            <SelectItem key={y.id} value={y.id} className={selectItemClass}>
                                                {y.name || y.yearNumber} {y.isCurrentActive || y.status === "active" ? "(Activo)" : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <FieldError message={fieldErrors.academicYearId} />
                        </div>

                        {/* Área + Asignatura */}
                        <div className="space-y-1.5 sm:col-span-3 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:space-y-0">
                            <div className="space-y-1.5">
                                <FieldLabel
                                    required
                                    help="Es el grupo de asignaturas del plan de estudios oficial. Por ejemplo, Matemáticas o Ciencias Naturales."
                                >
                                    Área
                                </FieldLabel>
                                <Select value={formData.areaId || selectedArea?.id || ""} onValueChange={handleAreaChange}>
                                    <SelectTrigger className="w-full truncate">
                                        <SelectValue placeholder="Elige el área" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56">
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">Áreas del plan de estudios</SelectLabel>
                                            {sortedAreas.map((area) => (
                                                <SelectItem key={area.id} value={area.id} className={selectItemClass}>
                                                    {area.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <FieldLabel required help="La materia que vas a dar. Te mostramos las del área que elegiste.">
                                    Asignatura
                                </FieldLabel>
                                <Select value={formData.subjectId} onValueChange={handleSubjectChange}>
                                    <SelectTrigger className={cn("w-full truncate", fieldErrors.subjectId && "border-destructive")}>
                                        <SelectValue placeholder="Elige la asignatura" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56">
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">
                                                {selectedArea ? `Asignaturas de ${selectedArea.name}` : "Asignaturas"}
                                            </SelectLabel>
                                            {availableSubjects.map((subj) => (
                                                <SelectItem key={subj.id} value={subj.id} className={selectItemClass}>
                                                    {subj.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError message={fieldErrors.subjectId} />
                                {!fieldErrors.subjectId && selectedArea && availableSubjects.length === 0 && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Esta área todavía no tiene asignaturas.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Grado + Grupo o curso */}
                        <div className="space-y-1.5 sm:col-span-3 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:space-y-0">
                            <div className="space-y-1.5">
                                <FieldLabel required help="El grado escolar de tus estudiantes.">
                                    Grado
                                </FieldLabel>
                                <Select
                                    value={formData.gradeLevelId}
                                    onValueChange={(val) => {
                                        const g = sortedGradeLevels.find((item) => item.id === val)
                                        onChange({
                                            gradeLevelId: val,
                                            ...(!formData.isNameManuallyEdited && selectedSubject && {
                                                name: `${selectedSubject.name} ${formData.courseIdentifier || g?.shortCode || ""}`.trim(),
                                            }),
                                        })
                                    }}
                                >
                                    <SelectTrigger className={cn("w-full", fieldErrors.gradeLevelId && "border-destructive")}>
                                        <SelectValue placeholder="Elige el grado" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56 w-full">
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">Grados</SelectLabel>
                                            {sortedGradeLevels.map((grade) => (
                                                <SelectItem key={grade.id} value={grade.id} className={selectItemClass}>
                                                    {grade.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError message={fieldErrors.gradeLevelId} />
                            </div>

                            <div className="space-y-1.5">
                                <FieldLabel
                                    htmlFor="course-id"
                                    optional
                                    help="Si das la misma materia a varios grupos del mismo grado, escribe cuál es este (9A, 6-1) para distinguirlos."
                                >
                                    Grupo o curso
                                </FieldLabel>
                                <Input
                                    id="course-id"
                                    value={formData.courseIdentifier}
                                    onChange={(e) => {
                                        const val = e.target.value
                                        onChange({
                                            courseIdentifier: val,
                                            ...(!formData.isNameManuallyEdited && selectedSubject && {
                                                name: `${selectedSubject.name} ${val.trim() || selectedGrade?.shortCode || ""}`.trim(),
                                            }),
                                        })
                                    }}
                                    placeholder="Ej: 9A, 6-1"
                                    className="uppercase"
                                />
                                <FieldError message={fieldErrors.courseIdentifier} />
                            </div>
                        </div>
                    </div>

                    {/* Dale tu estilo */}
                    <OptionalSection
                        icon={<Palette className="size-4 text-primary" />}
                        title="Dale tu estilo"
                        defaultOpen
                        help="El color y el ícono te ayudan a reconocer tu clase de un vistazo, tanto en tu panel como en el de tus estudiantes."
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-3 rounded-lg border border-border p-3">
                                <Label className="text-sm font-medium">Color</Label>
                                <div className="flex flex-wrap gap-2.5">
                                    {lenioPalette.map((color) => {
                                        const isSelected = formData.paletteId === color.id
                                        return (
                                            <button
                                                type="button"
                                                key={color.id}
                                                onClick={() => onChange({ paletteId: color.id })}
                                                title={color.name}
                                                aria-label={color.name}
                                                aria-pressed={isSelected}
                                                className={cn(
                                                    "flex size-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110",
                                                    isSelected && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                                                )}
                                                style={{ backgroundColor: color.hex }}
                                            >
                                                {isSelected && <Check className="size-4" style={{ color: color.text }} />}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="space-y-3 rounded-lg border border-border p-3">
                                <Label className="text-sm font-medium">Ícono</Label>
                                <div className="flex flex-wrap gap-2">
                                    {lenioIcons.map((ico) => {
                                        const isSelected = formData.iconId === ico.id
                                        return (
                                            <button
                                                type="button"
                                                key={ico.id}
                                                onClick={() => onChange({ iconId: ico.id })}
                                                title={ico.label}
                                                aria-label={ico.label}
                                                aria-pressed={isSelected}
                                                className={cn(
                                                    "flex size-9 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                                                    isSelected
                                                        ? "border-primary bg-primary text-primary-foreground"
                                                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                                                )}
                                            >
                                                <WorkspaceIcon iconId={ico.id} size={18} />
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </OptionalSection>

                    {/* Horario semanal */}
                    <OptionalSection
                        icon={<Clock className="size-4 text-primary" />}
                        title="Horario semanal"
                        help="Con tu horario te recordamos tus clases en la agenda. Puedes dejarlo para después y agregarlo cuando quieras."
                    >
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">¿Qué días la ves?</Label>
                            <div className="flex flex-wrap gap-2">
                                {WEEK_DAYS_OPTIONS.map((day) => {
                                    const isSelected = slots.some((s) => s.dia === day.id)
                                    return (
                                        <button
                                            type="button"
                                            key={day.id}
                                            onClick={() => handleToggleDay(day.id)}
                                            title={day.label}
                                            aria-pressed={isSelected}
                                            className={cn(
                                                "h-9 min-w-12 cursor-pointer rounded-lg border px-3 text-sm transition-colors",
                                                isSelected
                                                    ? "border-primary bg-primary text-primary-foreground"
                                                    : "border-border bg-card text-foreground hover:border-primary/40"
                                            )}
                                        >
                                            {day.short}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {orderedSlots.length > 0 && (
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">¿A qué hora?</Label>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {orderedSlots.map((slot) => {
                                        const day = WEEK_DAYS_OPTIONS.find((d) => d.id === slot.dia)
                                        const incomplete = !slot.horaInicio || !slot.horaFin
                                        return (
                                            <div
                                                key={slot.dia}
                                                className={cn(
                                                    "flex items-center gap-2 rounded-lg border bg-card p-2",
                                                    incomplete ? "border-border" : "border-primary/30"
                                                )}
                                            >
                                                <span className="w-20 shrink-0 pl-1 text-sm font-medium">{day?.label}</span>
                                                <Input
                                                    type="time"
                                                    aria-label={`Hora de inicio del ${day?.label}`}
                                                    value={slot.horaInicio}
                                                    onChange={(e) => handleTimeChange(slot.dia, "horaInicio", e.target.value)}
                                                    className=""
                                                />
                                                <span className="text-sm text-muted-foreground">a</span>
                                                <Input
                                                    type="time"
                                                    aria-label={`Hora de fin del ${day?.label}`}
                                                    value={slot.horaFin}
                                                    onChange={(e) => handleTimeChange(slot.dia, "horaFin", e.target.value)}
                                                    className=""
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                                {orderedSlots.some((s) => !s.horaInicio || !s.horaFin) && (
                                    <p className="text-xs text-muted-foreground">
                                        Los días sin hora de inicio y de fin no se guardan.
                                    </p>
                                )}
                            </div>
                        )}

                            <div className="space-y-1.5 sm:max-w-sm">
                                <FieldLabel optional help="El lugar donde das la clase, por ejemplo Aula 204 o Laboratorio.">
                                    Aula o salón
                                </FieldLabel>
                                <Input
                                    placeholder="Ej: Aula 204"
                                    value={formData.classroom || ""}
                                    onChange={(e) => onChange({ classroom: e.target.value })}
                                    className=""
                                />
                            </div>
                    </OptionalSection>
                </>
            )}
        </div>
        </TooltipProvider>
    )
}
