"use client"

import React, { useState, useMemo, useEffect, useRef } from "react"
import { WizardFormState, PerformanceLevelItem, RoundingMethod, DEFAULT_PERFORMANCE_LEVELS } from "../types"
import { ScaleVisualizer } from "../scale-visualizer"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { StepHeader } from "../step-header"
import { WizardCard } from "../wizard-fields"
import { hasFixedRange } from "@/lib/grading-template"
import { useCreateGradingTemplate, useGradingTemplates } from "@/hooks/evaluations/use-grading-templates"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"
import { Label } from "@workspace/ui/components/label"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { SaveScaleDialog } from "@/components/application/classes/details/settings/dialogs/save-scale-dialog"
import { getApiErrorMessage } from "@/lib/api/translator"
import { Calculator, Award, Bookmark, Check, ChevronDown, Info, RotateCcw, SlidersHorizontal, Trash2 } from "lucide-react"

type ScaleFields = Pick<
    WizardFormState,
    "evaluationType" | "minGrade" | "maxGrade" | "passingGrade" | "decimalPlaces" | "roundingMethod" | "performanceLevels"
>

interface StepEvaluationProps {
    formData: ScaleFields
    onChange: (updates: Partial<ScaleFields>) => void
    /** `school`: la escala de todo el colegio. La guarda su asistente, y la aproximación la define cada clase. */
    audience?: "class" | "school"
}

/** La plantilla de la que salieron los niveles, para volver a marcarla al regresar a este paso. */
const templateIdOf = (levels: PerformanceLevelItem[]) => /^lvl-(.+)-\d+$/.exec(levels[0]?.id ?? "")?.[1]

interface DecimalNumberInputProps extends Omit<React.ComponentProps<typeof Input>, "onChange" | "value"> {
    value: number
    decimalPlaces: number
    onValueChange: (val: number) => void
}

function DecimalNumberInput({ value, decimalPlaces, onValueChange, className, step, ...props }: DecimalNumberInputProps) {
    const [localStr, setLocalStr] = useState<string>(() => (isNaN(value) ? "" : value.toFixed(decimalPlaces)))
    const [isFocused, setIsFocused] = useState(false)

    useEffect(() => {
        if (!isFocused) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- refleja el valor formateado cuando no se está editando
            setLocalStr(isNaN(value) ? "" : value.toFixed(decimalPlaces))
        }
    }, [value, decimalPlaces, isFocused])

    return (
        <Input
            type="number"
            step={step ?? (decimalPlaces === 0 ? "1" : decimalPlaces === 2 ? "0.01" : "0.1")}
            value={isFocused ? localStr : isNaN(value) ? "" : value.toFixed(decimalPlaces)}
            onFocus={() => {
                setIsFocused(true)
                setLocalStr(isNaN(value) ? "" : value.toFixed(decimalPlaces))
            }}
            onChange={(e) => {
                const raw = e.target.value
                setLocalStr(raw)
                const normalized = raw.replace(",", ".")
                const parsed = parseFloat(normalized)
                if (!isNaN(parsed)) {
                    onValueChange(parsed)
                }
            }}
            onBlur={() => {
                setIsFocused(false)
                const normalized = localStr.replace(",", ".")
                const parsed = parseFloat(normalized)
                if (!isNaN(parsed)) {
                    onValueChange(parsed)
                    setLocalStr(parsed.toFixed(decimalPlaces))
                } else {
                    setLocalStr(isNaN(value) ? "" : value.toFixed(decimalPlaces))
                }
            }}
            className={className}
            {...props}
        />
    )
}

const NATIONAL_TEMPLATE_ID = "national"

/** Huella de una escala (rango, decimales y niveles) para saber si ya está guardada tal cual. */
function scaleSignature(min: number, max: number, passing: number, places: number, levels: PerformanceLevelItem[]): string {
    return JSON.stringify([min, max, passing, places, levels.map((l) => [l.name, l.minGrade, l.maxGrade])])
}

interface LevelsTemplateOption {
    id: string
    name: string
    source: string
    usedBy?: number
    /** Rango guardado con la plantilla; los desempeños nacionales no traen (lo define cada clase). */
    range?: { minGrade: number; maxGrade: number; passingGrade: number; decimalPlaces: number }
    levels: Array<Pick<PerformanceLevelItem, "name" | "shortCode" | "colorHex" | "isPassing" | "description"> & { from?: number | null; to?: number | null }>
}

/** Los desempeños nacionales que Lenio ya trae: solo los nombres y el orden de los niveles; el rango de notas lo define cada clase. */
const NATIONAL_TEMPLATE: LevelsTemplateOption = {
    id: NATIONAL_TEMPLATE_ID,
    name: "Desempeños nacionales (Decreto 1290 de 2009)",
    source: "Ministerio de Educación Nacional",
    levels: DEFAULT_PERFORMANCE_LEVELS.map(({ name, shortCode, colorHex, isPassing, description }) => ({
        name,
        shortCode,
        colorHex,
        isPassing,
        description,
    })),
}

/** Ajusta un nivel: su nombre, hasta dónde llega y una descripción. Quitar el nivel también se hace aquí. */
function LevelAdjustPopover({
    level,
    decimals,
    canRemove,
    onField,
    onRemove,
}: {
    level: PerformanceLevelItem
    decimals: number
    canRemove: boolean
    onField: (field: keyof PerformanceLevelItem, value: string | number) => void
    onRemove: () => void
}) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Ajustar el nivel ${level.name}`}
                    className="absolute top-1 right-1 size-7 text-muted-foreground"
                >
                    <SlidersHorizontal className="size-3.5" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[26rem] p-5">
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <h3 className="text-base font-medium">Ajustar nivel</h3>
                        <p className="text-sm text-muted-foreground">Cambia el nombre del nivel y hasta dónde llega.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor={`level-name-${level.id}`}>Nombre</Label>
                            <Input id={`level-name-${level.id}`} value={level.name} onChange={(e) => onField("name", e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor={`level-from-${level.id}`}>Desde</Label>
                                <DecimalNumberInput
                                    id={`level-from-${level.id}`}
                                    decimalPlaces={decimals}
                                    value={level.minGrade}
                                    onValueChange={(v) => onField("minGrade", v)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor={`level-to-${level.id}`}>Hasta</Label>
                                <DecimalNumberInput
                                    id={`level-to-${level.id}`}
                                    decimalPlaces={decimals}
                                    value={level.maxGrade}
                                    onValueChange={(v) => onField("maxGrade", v)}
                                />
                            </div>
                        </div>
                    </div>
                    {canRemove && (
                        <div className="flex justify-end">
                            <Button type="button" variant="outline" onClick={onRemove} className="text-destructive hover:text-destructive">
                                <Trash2 className="size-4" />
                                Quitar nivel
                            </Button>
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}

function computeRedistributedLevels(
    levels: PerformanceLevelItem[],
    min: number,
    max: number,
    passing: number,
    decimals: number = 1
): PerformanceLevelItem[] {
    const N = levels.length
    const firstLevel = levels[0]
    if (N === 0 || !firstLevel) return levels
    if (N === 1) {
        return [{ ...firstLevel, minGrade: min, maxGrade: max }]
    }

    const stepVal = decimals === 0 ? 1 : decimals === 2 ? 0.01 : 0.1
    const roundVal = (v: number) => Number(v.toFixed(decimals))

    // Estructura clásica de 4 niveles (Decreto 1290)
    if (N === 4 && passing > min && passing < max) {
        const passRange = max - passing
        let cutBasic = roundVal(passing + passRange * 0.5)
        let cutHigh = roundVal(passing + passRange * 0.8)

        if (cutBasic <= passing) cutBasic = roundVal(passing + stepVal)
        if (cutHigh <= cutBasic) cutHigh = roundVal(cutBasic + stepVal)
        if (cutHigh >= max) cutHigh = roundVal(max - stepVal)
        if (cutBasic >= cutHigh) cutBasic = roundVal(cutHigh - stepVal)

        return levels.map((lvl, idx) => {
            if (idx === 0) {
                return { ...lvl, minGrade: min, maxGrade: roundVal(passing - stepVal) }
            }
            if (idx === 1) {
                return { ...lvl, minGrade: passing, maxGrade: roundVal(cutBasic - stepVal) }
            }
            if (idx === 2) {
                return { ...lvl, minGrade: cutBasic, maxGrade: roundVal(cutHigh - stepVal) }
            }
            return { ...lvl, minGrade: cutHigh, maxGrade: max }
        })
    }

    // N niveles genéricos con nota aprobatoria válida
    if (passing > min && passing < max) {
        const passRange = max - passing
        const passingLevelsCount = N - 1
        const interval = passRange / passingLevelsCount

        return levels.map((lvl, idx) => {
            if (idx === 0) {
                return { ...lvl, minGrade: min, maxGrade: roundVal(passing - stepVal) }
            }
            const currentMin = idx === 1 ? passing : roundVal(passing + (idx - 1) * interval)
            const currentMax = idx === N - 1 ? max : roundVal(passing + idx * interval - stepVal)
            return {
                ...lvl,
                minGrade: currentMin,
                maxGrade: Math.max(currentMin, currentMax),
            }
        })
    }

    // Partición equitativa directa
    const totalRange = max - min
    const interval = totalRange / N
    return levels.map((lvl, idx) => {
        const currentMin = idx === 0 ? min : roundVal(min + idx * interval)
        const currentMax = idx === N - 1 ? max : roundVal(min + (idx + 1) * interval - stepVal)
        return {
            ...lvl,
            minGrade: currentMin,
            maxGrade: Math.max(currentMin, currentMax),
        }
    })
}

export function StepEvaluation({ formData, onChange, audience = "class" }: StepEvaluationProps) {
    const isSchool = audience === "school"
    const { data: gradingTemplates = [] } = useGradingTemplates()
    const [levelsTemplateId, setLevelsTemplateId] = useState<string>(() => (isSchool && templateIdOf(formData.performanceLevels)) || NATIONAL_TEMPLATE_ID)
    const [saveOpen, setSaveOpen] = useState(false)
    // La configuración a mano se abre sola cuando no hay una plantilla con rango que la reemplace.
    const [manualOpen, setManualOpen] = useState(true)
    const autoApplied = useRef(false)
    // La escala guardada que coincide con lo que hay en pantalla: mientras no cambie, no se ofrece guardarla otra vez.
    const [savedSignature, setSavedSignature] = useState<string | null>(null)
    const createTemplate = useCreateGradingTemplate()
    // Identificar si los niveles no cuadran correctamente con la escala o entre sí
    const isLevelsMisaligned = useMemo(() => {
        if (formData.evaluationType !== "quantitative") return false
        const levels = formData.performanceLevels
        if (!levels || levels.length === 0) return false

        const min = formData.minGrade
        const max = formData.maxGrade
        const passing = formData.passingGrade
        if (isNaN(min) || isNaN(max) || isNaN(passing) || min >= max) return true

        const d = formData.decimalPlaces ?? 1
        const stepVal = d === 0 ? 1 : d === 2 ? 0.01 : 0.1
        const maxAllowedGap = stepVal * 1.05

        const sorted = [...levels].sort((a, b) => a.minGrade - b.minGrade)
        const first = sorted[0]
        const last = sorted[sorted.length - 1]

        if (!first || !last) return true

        // 1. El primer nivel no empieza en la nota mínima o el último no termina en la nota máxima
        if (Math.abs(first.minGrade - min) > 0.001) return true
        if (Math.abs(last.maxGrade - max) > 0.001) return true

        // 2. El corte de aprobación entre el nivel reprobatorio y aprobatorio no coincide con passingGrade
        if (sorted.length >= 2 && passing > min && passing < max) {
            const failingLevel = sorted[0]
            const passingLevel = sorted[1]
            if (failingLevel && passingLevel) {
                if (Math.abs(passingLevel.minGrade - passing) > 0.001) return true
                if (Math.abs(failingLevel.maxGrade - (passing - stepVal)) > 0.001) return true
            }
        }

        // 3. Algún nivel tiene minGrade >= maxGrade o está fuera del rango general
        for (const lvl of sorted) {
            if (lvl.minGrade >= lvl.maxGrade) return true
            if (lvl.minGrade < min - 0.001 || lvl.maxGrade > max + 0.001) return true
        }

        // 4. Huecos o solapamientos entre niveles adyacentes
        for (let i = 0; i < sorted.length - 1; i++) {
            const curr = sorted[i]
            const next = sorted[i + 1]
            if (!curr || !next) continue

            // Solapamiento
            if (curr.maxGrade > next.minGrade + 0.001) return true

            // Hueco mayor al paso permitido
            const gap = next.minGrade - curr.maxGrade
            if (gap > maxAllowedGap) return true
        }

        return false
    }, [formData.evaluationType, formData.performanceLevels, formData.minGrade, formData.maxGrade, formData.passingGrade, formData.decimalPlaces])

    function handlePassingGradeChange(newPassing: number) {
        const decimals = formData.decimalPlaces ?? 1
        if (!isNaN(newPassing) && newPassing > formData.minGrade && newPassing < formData.maxGrade) {
            const nextLevels = computeRedistributedLevels(formData.performanceLevels, formData.minGrade, formData.maxGrade, newPassing, decimals)
            onChange({
                passingGrade: newPassing,
                performanceLevels: nextLevels,
            })
        } else {
            onChange({ passingGrade: newPassing })
        }
    }

    function handleMinGradeChange(newMin: number) {
        const decimals = formData.decimalPlaces ?? 1
        if (!isNaN(newMin) && newMin < formData.maxGrade) {
            const newPassing =
                formData.passingGrade <= newMin ? Number((newMin + (formData.maxGrade - newMin) * 0.5).toFixed(decimals)) : formData.passingGrade
            const nextLevels = computeRedistributedLevels(formData.performanceLevels, newMin, formData.maxGrade, newPassing, decimals)
            onChange({
                minGrade: newMin,
                passingGrade: newPassing,
                performanceLevels: nextLevels,
            })
        } else {
            onChange({ minGrade: newMin })
        }
    }

    function handleMaxGradeChange(newMax: number) {
        const decimals = formData.decimalPlaces ?? 1
        if (!isNaN(newMax) && newMax > formData.minGrade) {
            const newPassing =
                formData.passingGrade >= newMax
                    ? Number((formData.minGrade + (newMax - formData.minGrade) * 0.5).toFixed(decimals))
                    : formData.passingGrade
            const nextLevels = computeRedistributedLevels(formData.performanceLevels, formData.minGrade, newMax, newPassing, decimals)
            onChange({
                maxGrade: newMax,
                passingGrade: newPassing,
                performanceLevels: nextLevels,
            })
        } else {
            onChange({ maxGrade: newMax })
        }
    }

    function handleDecimalPlacesChange(newDecimals: number) {
        const nextLevels = computeRedistributedLevels(
            formData.performanceLevels,
            formData.minGrade,
            formData.maxGrade,
            formData.passingGrade,
            newDecimals
        )
        onChange({
            decimalPlaces: newDecimals,
            performanceLevels: nextLevels,
        })
    }

    function handleManualRedistribute() {
        if (formData.minGrade >= formData.maxGrade) {
            sileo.error({
                title: "Escala inválida",
                description: "La nota mínima debe ser menor a la nota máxima.",
                duration: 3500,
            })
            return
        }
        const decimals = formData.decimalPlaces ?? 1
        const nextLevels = computeRedistributedLevels(
            formData.performanceLevels,
            formData.minGrade,
            formData.maxGrade,
            formData.passingGrade,
            decimals
        )
        onChange({ performanceLevels: nextLevels })
        sileo.success({
            title: "Rangos redistribuidos",
            description: `Se ajustaron los niveles según la escala ${formData.minGrade.toFixed(decimals)} a ${formData.maxGrade.toFixed(decimals)}.`,
            duration: 3500,
        })
    }

    function handlePerformanceLevelChange(id: string, field: keyof PerformanceLevelItem, value: string | number) {
        const decimals = formData.decimalPlaces ?? 1
        const stepVal = decimals === 0 ? 1 : decimals === 2 ? 0.01 : 0.1
        const roundVal = (v: number) => Number(v.toFixed(decimals))

        const idx = formData.performanceLevels.findIndex((lvl) => lvl.id === id)
        if (idx === -1) return

        const updated = [...formData.performanceLevels]
        let numVal = typeof value === "number" ? value : parseFloat(value)

        if (field === "name") {
            updated[idx] = { ...updated[idx]!, [field]: value as string, ...(field === "name" && { label: value as string }) }
            onChange({ performanceLevels: updated })
            return
        }

        if (isNaN(numVal)) {
            updated[idx] = { ...updated[idx]!, [field]: value } as PerformanceLevelItem
            onChange({ performanceLevels: updated })
            return
        }

        numVal = roundVal(numVal)
        updated[idx] = { ...updated[idx]!, [field]: numVal } as PerformanceLevelItem

        // Mantener consecutivos los límites entre niveles adyacentes
        if (field === "maxGrade" && idx < updated.length - 1) {
            const nextMin = roundVal(numVal + stepVal)
            const nextLvl = updated[idx + 1]!
            updated[idx + 1] = {
                ...nextLvl,
                minGrade: nextMin,
                maxGrade: Math.max(nextMin, nextLvl.maxGrade),
            }
        }

        if (field === "minGrade" && idx > 0) {
            const prevMax = roundVal(numVal - stepVal)
            const prevLvl = updated[idx - 1]!
            updated[idx - 1] = {
                ...prevLvl,
                maxGrade: prevMax,
                minGrade: Math.min(prevMax, prevLvl.minGrade),
            }
        }

        // Si se modifica el límite de aprobación (Bajo maxGrade o Básico minGrade), sincronizar nota aprobatoria
        let newPassingGrade = formData.passingGrade
        if (idx === 0 && field === "maxGrade") {
            newPassingGrade = roundVal(numVal + stepVal)
        } else if (idx === 1 && field === "minGrade") {
            newPassingGrade = numVal
        }

        onChange({
            performanceLevels: updated,
            ...(newPassingGrade !== formData.passingGrade && { passingGrade: newPassingGrade }),
        })
    }

    function handleRemovePerformanceLevel(id: string) {
        if (formData.performanceLevels.length <= 1) return
        const updated = formData.performanceLevels.filter((lvl) => lvl.id !== id)
        onChange({ performanceLevels: updated })
    }

    const decimals = formData.decimalPlaces ?? 1

    // Opciones de niveles: los desempeños nacionales y las plantillas del espacio (de ellas solo se toman los niveles, no su rango).
    const templateOptions = useMemo<LevelsTemplateOption[]>(() => {
        const fromWorkspace = gradingTemplates
            .filter((t) => !/1290|nacional/i.test(t.name) && (t.performanceLevels?.length ?? 0) > 1)
            .map<LevelsTemplateOption>((t) => ({
                id: t.publicId ?? t.id,
                name: t.name,
                source: t.description?.trim() || "Plantilla del espacio de trabajo",
                usedBy: t.usedByClassesCount,
                range: hasFixedRange(t) ? { minGrade: t.minGrade!, maxGrade: t.maxGrade!, passingGrade: t.passingGrade ?? t.minGrade!, decimalPlaces: t.decimalPlaces ?? 1 } : undefined,
                levels: [...(t.performanceLevels ?? [])]
                    .sort((a, b) => (a.minScore ?? a.order ?? 0) - (b.minScore ?? b.order ?? 0))
                    .map((l) => ({
                        name: l.name,
                        shortCode: l.shortCode ?? null,
                        colorHex: l.colorHex,
                        isPassing: l.isPassing,
                        description: l.description ?? null,
                        from: l.minScore ?? null,
                        to: l.maxScore ?? null,
                    })),
            }))
        return [NATIONAL_TEMPLATE, ...fromWorkspace]
    }, [gradingTemplates])

    function applyLevelsTemplate(option: LevelsTemplateOption) {
        const range = option.range && option.range.minGrade < option.range.maxGrade ? option.range : null
        const min = range?.minGrade ?? formData.minGrade
        const max = range?.maxGrade ?? formData.maxGrade
        const passing = range?.passingGrade ?? formData.passingGrade
        const places = range ? (range.decimalPlaces === 2 ? 2 : 1) : decimals
        const items: PerformanceLevelItem[] = option.levels.map((l, i) => ({
            id: `lvl-${option.id}-${i}`,
            name: l.name,
            shortCode: l.shortCode ?? null,
            minGrade: min,
            maxGrade: max,
            colorKey: "custom",
            colorHex: l.colorHex,
            label: l.name,
            isPassing: l.isPassing,
            description: l.description ?? null,
        }))
        const ownRanges = range && option.levels.every((l) => typeof l.from === "number" && typeof l.to === "number")
        const nextLevels = ownRanges
            ? items.map((item, i) => ({ ...item, minGrade: option.levels[i]!.from as number, maxGrade: option.levels[i]!.to as number }))
            : computeRedistributedLevels(items, min, max, passing, places)
        setLevelsTemplateId(option.id)
        setManualOpen(!range)
        setSavedSignature(ownRanges ? scaleSignature(min, max, passing, places, nextLevels) : null)
        onChange({
            minGrade: min,
            maxGrade: max,
            passingGrade: passing,
            decimalPlaces: places,
            performanceLevels: nextLevels,
        })
    }

    const currentSignature = scaleSignature(formData.minGrade, formData.maxGrade, formData.passingGrade, decimals, formData.performanceLevels)
    const alreadySaved = savedSignature === currentSignature

    async function handleSaveTemplate(values: { name: string; description: string | null }): Promise<string | void> {
        try {
            await createTemplate.mutateAsync({
                name: values.name,
                description: values.description,
                minGrade: formData.minGrade,
                maxGrade: formData.maxGrade,
                passingGrade: formData.passingGrade,
                decimalPlaces: formData.decimalPlaces,
                performanceLevels: formData.performanceLevels.map((l) => ({
                    name: l.name,
                    shortCode: l.shortCode ?? undefined,
                    minScore: l.minGrade,
                    maxScore: l.maxGrade,
                    isPassing: l.isPassing ?? l.minGrade >= formData.passingGrade,
                    colorHex: l.colorHex,
                    description: l.description?.trim() || undefined,
                })),
            })
            setSavedSignature(currentSignature)
            setSaveOpen(false)
            sileo.success({ title: "Escala guardada", description: "Ya la puedes elegir en tus otras clases.", duration: 3500 })
        } catch (err) {
            return getApiErrorMessage(err, "No se pudo guardar la escala.")
        }
    }

    // Si el espacio ya tiene escalas guardadas, la clase parte de la predeterminada (o la primera).
    useEffect(() => {
        if (autoApplied.current) return
        // En el colegio se puede volver a este paso: no pisamos lo que ya ajustó.
        if (isSchool && formData.performanceLevels !== DEFAULT_PERFORMANCE_LEVELS) return
        const saved = templateOptions.filter((o) => o.range && o.range.minGrade < o.range.maxGrade)
        if (saved.length === 0) return
        autoApplied.current = true
        const preferred = gradingTemplates.find((t) => t.isDefault && saved.some((o) => o.id === (t.publicId ?? t.id)))
        // eslint-disable-next-line react-hooks/set-state-in-effect -- aplica una sola vez la escala guardada al cargar
        applyLevelsTemplate(saved.find((o) => o.id === (preferred?.publicId ?? preferred?.id)) ?? saved[0]!)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [templateOptions])

    return (
        <TooltipProvider delayDuration={150}>
            <div className="mx-auto max-w-4xl space-y-4">
                {!isSchool && <StepHeader title="Escala de valoración" description="Elige cómo se llaman tus niveles y define el rango de notas." />}

                <WizardCard title="Niveles de desempeño" subtitle={isSchool ? "Elige los nombres con los que valora tu colegio." : "Elige los nombres con los que vas a valorar esta clase."} icon={Award}>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {templateOptions.map((option) => {
                            const isSelected = option.id === levelsTemplateId
                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => applyLevelsTemplate(option)}
                                    className={cn(
                                        "flex items-start justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                                        isSelected ? "border-primary bg-primary/5" : "border-border"
                                    )}
                                >
                                    <span className="min-w-0 space-y-1">
                                        <span className="block text-sm font-medium text-foreground">{option.name}</span>
                                        <span className="block text-xs text-muted-foreground">{option.source}</span>
                                        {option.range && option.range.minGrade < option.range.maxGrade ? (
                                            <span className="block text-xs text-muted-foreground">
                                                {option.range.minGrade.toFixed(option.range.decimalPlaces === 2 ? 2 : 1)} a{" "}
                                                {option.range.maxGrade.toFixed(option.range.decimalPlaces === 2 ? 2 : 1)} · aprueba con{" "}
                                                {option.range.passingGrade.toFixed(option.range.decimalPlaces === 2 ? 2 : 1)}
                                            </span>
                                        ) : null}
                                        <span className="block truncate text-xs text-muted-foreground">
                                            {option.levels.map((l) => l.name).join(" · ")}
                                        </span>
                                        {option.usedBy ? (
                                            <span className="block text-xs text-muted-foreground">
                                                Usada en {option.usedBy} {option.usedBy === 1 ? "clase" : "clases"}
                                            </span>
                                        ) : null}
                                    </span>
                                    {isSelected && <Check className="size-4 shrink-0 text-primary" />}
                                </button>
                            )
                        })}
                    </div>
                </WizardCard>

                <WizardCard
                    title="Rango de valoración"
                    subtitle="El rango lo defines tú. Lenio reparte los niveles dentro de él y puedes ajustar cada uno."
                    icon={Calculator}
                >
                    <Collapsible open={manualOpen} onOpenChange={setManualOpen} className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <p className="min-w-0 text-sm text-foreground">
                                {formData.minGrade.toFixed(decimals)} a {formData.maxGrade.toFixed(decimals)} · aprueba con{" "}
                                {formData.passingGrade.toFixed(decimals)}
                                <span className="block truncate text-xs text-muted-foreground">
                                    {formData.performanceLevels.map((l) => l.name).join(" · ")}
                                </span>
                            </p>
                            <CollapsibleTrigger asChild>
                                <Button type="button" variant="outline" size="sm" className="shrink-0">
                                    {manualOpen ? "Ocultar" : "Configurar a mano"}
                                    <ChevronDown className={cn("size-4 transition-transform", manualOpen && "rotate-180")} />
                                </Button>
                            </CollapsibleTrigger>
                        </div>
                        <CollapsibleContent className="space-y-3">
                            {isLevelsMisaligned && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="warning">Los rangos no cuadran con la escala</Badge>
                                    <Button type="button" variant="outline" size="sm" onClick={handleManualRedistribute}>
                                        <RotateCcw className="size-3.5" />
                                        Redistribuir rangos
                                    </Button>
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                <Field>
                                    <FieldLabel>
                                        Nota mínima <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <DecimalNumberInput decimalPlaces={decimals} value={formData.minGrade} onValueChange={handleMinGradeChange} />
                                </Field>
                                <Field>
                                    <FieldLabel>
                                        Nota máxima <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <DecimalNumberInput decimalPlaces={decimals} value={formData.maxGrade} onValueChange={handleMaxGradeChange} />
                                </Field>
                                <Field>
                                    <FieldLabel>
                                        Nota aprobatoria <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <DecimalNumberInput
                                        decimalPlaces={decimals}
                                        value={formData.passingGrade}
                                        onValueChange={handlePassingGradeChange}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel>
                                        Decimales <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <Select
                                        value={String(formData.decimalPlaces === 2 ? 2 : 1)}
                                        onValueChange={(val) => handleDecimalPlacesChange(parseInt(val, 10))}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">1 decimal</SelectItem>
                                            <SelectItem value="2">2 decimales</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                                {!isSchool && <Field>
                                    <div className="flex items-center gap-1">
                                        <FieldLabel>
                                            Aproximación <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    className="text-muted-foreground"
                                                    aria-label="Ver ejemplos de reglas de aproximación"
                                                >
                                                    <Info className="size-3.5" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent side="top" className="w-80 max-w-[90vw] text-xs">
                                                <div className="space-y-2">
                                                    <p className="space-y-0.5">
                                                        <span className="block font-medium">Aproximar</span>
                                                        <span className="block">
                                                            {decimals === 2 ? "3.746 → 3.75 · 3.755 → 3.76" : "3.74 → 3.7 · 3.75 → 3.8 · 4.25 → 4.3"}
                                                        </span>
                                                    </p>
                                                    <p className="space-y-0.5">
                                                        <span className="block font-medium">No aproximar</span>
                                                        <span className="block">
                                                            {decimals === 2 ? "3.746 → 3.74 · 3.759 → 3.75" : "3.74 → 3.7 · 3.75 → 3.7 · 4.29 → 4.2"}
                                                        </span>
                                                    </p>
                                                    <p className="opacity-80">
                                                        Los cálculos internos conservan precisión completa. La aproximación o el truncamiento solo se
                                                        aplica a la nota final.
                                                    </p>
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <Select
                                        value={formData.roundingMethod === "truncate" ? "truncate" : "standard"}
                                        onValueChange={(val) => onChange({ roundingMethod: val as RoundingMethod })}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="standard">Aproximar</SelectItem>
                                            <SelectItem value="truncate">No aproximar</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>}
                            </div>
                            <ScaleVisualizer
                                minGrade={formData.minGrade}
                                maxGrade={formData.maxGrade}
                                passingGrade={formData.passingGrade}
                                performanceLevels={formData.performanceLevels}
                                decimalPlaces={decimals}
                                bare
                                renderLevelAction={(lvl) => (
                                    <LevelAdjustPopover
                                        level={lvl}
                                        decimals={decimals}
                                        canRemove={formData.performanceLevels.length > 1}
                                        onField={(field, value) => handlePerformanceLevelChange(lvl.id, field, value)}
                                        onRemove={() => handleRemovePerformanceLevel(lvl.id)}
                                    />
                                )}
                            />
                            {!isSchool && <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                                {alreadySaved ? (
                                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Check className="size-4 text-primary" />
                                        Esta escala ya está guardada en tu espacio.
                                    </p>
                                ) : (
                                    <>
                                        <p className="text-sm text-muted-foreground">
                                            Guarda el rango, la nota aprobatoria y los niveles para usarlos en otras clases.
                                        </p>
                                        <Button type="button" variant="outline" onClick={() => setSaveOpen(true)} className="shrink-0">
                                            <Bookmark className="size-4" />
                                            Guardar como plantilla
                                        </Button>
                                    </>
                                )}
                            </div>}
                        </CollapsibleContent>
                    </Collapsible>
                </WizardCard>
            </div>
            <SaveScaleDialog
                summary={{
                    minGrade: formData.minGrade,
                    maxGrade: formData.maxGrade,
                    passingGrade: formData.passingGrade,
                    decimals,
                    levels: formData.performanceLevels.map((l) => ({ name: l.name, from: l.minGrade, to: l.maxGrade, colorHex: l.colorHex })),
                }}
                open={saveOpen}
                onOpenChange={setSaveOpen}
                pending={createTemplate.isPending}
                onSubmit={handleSaveTemplate}
            />
        </TooltipProvider>
    )
}
