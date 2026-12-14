"use client"

import React, { useState, useMemo, useEffect } from "react"
import {
    WizardFormState,
    EvaluationType,
    PerformanceLevelItem,
    RoundingMethod,
} from "../types"
import { ScaleVisualizer } from "../scale-visualizer"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { StepHeader } from "../step-header"
import { lenioPalette } from "@/lib/palette"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"
import {
    Calculator,
    Award,
    FileText,
    Plus,
    Trash2,
    Check,
    Edit3,
    RotateCcw,
    Info,
} from "lucide-react"

interface StepEvaluationProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
}

interface DecimalNumberInputProps
    extends Omit<React.ComponentProps<typeof Input>, "onChange" | "value"> {
    value: number
    decimalPlaces: number
    onValueChange: (val: number) => void
}

function DecimalNumberInput({
    value,
    decimalPlaces,
    onValueChange,
    className,
    step,
    ...props
}: DecimalNumberInputProps) {
    const [localStr, setLocalStr] = useState<string>(() =>
        isNaN(value) ? "" : value.toFixed(decimalPlaces)
    )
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
                const normalized = raw.replace(',', '.')
                const parsed = parseFloat(normalized)
                if (!isNaN(parsed)) {
                    onValueChange(parsed)
                }
            }}
            onBlur={() => {
                setIsFocused(false)
                const normalized = localStr.replace(',', '.')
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

const EVALUATION_TYPES: Array<{
    id: EvaluationType
    title: string
    subtitle: string
    description: string
    icon: React.ElementType
}> = [
        {
            id: "quantitative",
            title: "Cuantitativa",
            subtitle: "Calificaciones numéricas",
            description: "Evaluaciones numéricas de 1.0 a 5.0 con promedio y ponderación.",
            icon: Calculator,
        },
        {
            id: "qualitative",
            title: "Cualitativa",
            subtitle: "Valoraciones descriptivas",
            description: "Juicios valorativos y retroalimentaciones formativas por competencias.",
            icon: FileText,
        },
    ]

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
            const currentMax =
                idx === N - 1 ? max : roundVal(passing + idx * interval - stepVal)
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

export function StepEvaluation({ formData, onChange }: StepEvaluationProps) {
    const [editingLevelId, setEditingLevelId] = useState<string | null>(null)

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
    }, [
        formData.evaluationType,
        formData.performanceLevels,
        formData.minGrade,
        formData.maxGrade,
        formData.passingGrade,
        formData.decimalPlaces,
    ])

    function handleEvaluationTypeSelect(type: EvaluationType) {
        onChange({ evaluationType: type })
    }

    function handlePassingGradeChange(newPassing: number) {
        const decimals = formData.decimalPlaces ?? 1
        if (!isNaN(newPassing) && newPassing > formData.minGrade && newPassing < formData.maxGrade) {
            const nextLevels = computeRedistributedLevels(
                formData.performanceLevels,
                formData.minGrade,
                formData.maxGrade,
                newPassing,
                decimals
            )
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
            const newPassing = formData.passingGrade <= newMin
                ? Number((newMin + (formData.maxGrade - newMin) * 0.5).toFixed(decimals))
                : formData.passingGrade
            const nextLevels = computeRedistributedLevels(
                formData.performanceLevels,
                newMin,
                formData.maxGrade,
                newPassing,
                decimals
            )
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
            const newPassing = formData.passingGrade >= newMax
                ? Number((formData.minGrade + (newMax - formData.minGrade) * 0.5).toFixed(decimals))
                : formData.passingGrade
            const nextLevels = computeRedistributedLevels(
                formData.performanceLevels,
                formData.minGrade,
                newMax,
                newPassing,
                decimals
            )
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

    function handlePerformanceLevelChange(
        id: string,
        field: keyof PerformanceLevelItem,
        value: string | number
    ) {
        const decimals = formData.decimalPlaces ?? 1
        const stepVal = decimals === 0 ? 1 : decimals === 2 ? 0.01 : 0.1
        const roundVal = (v: number) => Number(v.toFixed(decimals))

        const idx = formData.performanceLevels.findIndex((lvl) => lvl.id === id)
        if (idx === -1) return

        const updated = [...formData.performanceLevels]
        let numVal = typeof value === "number" ? value : parseFloat(value)

        if (field === "name") {
            updated[idx] = { ...updated[idx]!, name: value as string, label: value as string }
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

    function handleAddPerformanceLevel() {
        const nextIndex = formData.performanceLevels.length + 1
        const newLevel: PerformanceLevelItem = {
            id: `lvl_${Date.now()}`,
            name: `Nivel ${nextIndex}`,
            minGrade: formData.minGrade,
            maxGrade: formData.maxGrade,
            colorKey: "custom",
            colorHex: lenioPalette[formData.performanceLevels.length % lenioPalette.length]?.hex ?? lenioPalette[0]?.hex ?? "",
            label: `Nivel ${nextIndex}`,
        }
        onChange({ performanceLevels: [...formData.performanceLevels, newLevel] })
        setEditingLevelId(newLevel.id)
    }

    function handleRemovePerformanceLevel(id: string) {
        if (formData.performanceLevels.length <= 1) return
        const updated = formData.performanceLevels.filter((lvl) => lvl.id !== id)
        onChange({ performanceLevels: updated })
    }

    const decimals = formData.decimalPlaces ?? 1

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <StepHeader
                title="Configura cómo evaluarás"
                description={
                    <>
                        Hemos preparado la configuración inicial estándar de Colombia (
                        <a
                            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=35954"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                        >
                            Decreto 1290 de 2009
                        </a>
                        ). Adáptala según tus necesidades.
                    </>
                }
            />

            {/* Tipo de evaluación */}
            <div className="space-y-2">
                <Label className="text-sm font-medium">Tipo de evaluación principal</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {EVALUATION_TYPES.map((type) => {
                        const isSelected = formData.evaluationType === type.id
                        const Icon = type.icon

                        return (
                            <Button
                                type="button"
                                key={type.id}
                                variant="outline"
                                aria-pressed={isSelected}
                                onClick={() => handleEvaluationTypeSelect(type.id)}
                                className={cn(
                                    "h-auto justify-between gap-3 p-4 text-left whitespace-normal",
                                    isSelected && "border-primary bg-primary/5"
                                )}
                            >
                                <span className="flex items-center gap-3">
                                    <span
                                        className={cn(
                                            "flex size-10 shrink-0 items-center justify-center rounded-lg",
                                            isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                        )}
                                    >
                                        <Icon className="size-5" />
                                    </span>
                                    <span className="space-y-0.5">
                                        <span className="block text-sm font-medium text-foreground">{type.title}</span>
                                        <span className="block text-xs font-normal text-muted-foreground">{type.subtitle}</span>
                                    </span>
                                </span>
                                {isSelected && <Check className="size-4 shrink-0 text-primary" />}
                            </Button>
                        )
                    })}
                </div>
            </div>

            {formData.evaluationType === "quantitative" ? (
                <>
                    {/* Escala de valoración y parámetros */}
                    <section className="space-y-6 rounded-lg border border-border bg-card p-6">
                        <div className="space-y-1 border-b border-border pb-3">
                            <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <Calculator className="size-4 text-muted-foreground" />
                                Escala de valoración
                            </h3>
                            <p className="text-xs text-muted-foreground">Rango numérico y punto de corte aprobatorio.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel>
                                    Nota mínima <span className="text-destructive">*</span>
                                </FieldLabel>
                                <DecimalNumberInput
                                    decimalPlaces={decimals}
                                    value={formData.minGrade}
                                    onValueChange={handleMinGradeChange}
                                />
                            </Field>

                            <Field>
                                <FieldLabel>
                                    Nota máxima <span className="text-destructive">*</span>
                                </FieldLabel>
                                <DecimalNumberInput
                                    decimalPlaces={decimals}
                                    value={formData.maxGrade}
                                    onValueChange={handleMaxGradeChange}
                                />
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

                            <Field>
                                <div className="flex items-center gap-1">
                                    <FieldLabel>
                                        Aproximación <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <TooltipProvider delayDuration={150}>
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
                                            <TooltipContent side="top" className="max-w-72 space-y-2 text-xs">
                                                <p>
                                                    <span className="font-medium">Aproximar:</span>{" "}
                                                    {decimals === 2
                                                        ? "3.746 → 3.75 · 3.755 → 3.76"
                                                        : "3.74 → 3.7 · 3.75 → 3.8 · 4.25 → 4.3"}
                                                </p>
                                                <p>
                                                    <span className="font-medium">No aproximar:</span>{" "}
                                                    {decimals === 2
                                                        ? "3.746 → 3.74 · 3.759 → 3.75"
                                                        : "3.74 → 3.7 · 3.75 → 3.7 · 4.29 → 4.2"}
                                                </p>
                                                <p className="opacity-80">
                                                    Los cálculos internos conservan precisión completa. La aproximación o
                                                    truncamiento solo se aplica a la nota final.
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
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
                            </Field>
                        </div>

                        <ScaleVisualizer
                            minGrade={formData.minGrade}
                            maxGrade={formData.maxGrade}
                            passingGrade={formData.passingGrade}
                            performanceLevels={formData.performanceLevels}
                            decimalPlaces={decimals}
                        />
                    </section>

                    {/* Niveles de desempeño */}
                    <section className="space-y-4 rounded-lg border border-border bg-card p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <Award className="size-4 text-muted-foreground" />
                                Equivalencias con la escala de valoración nacional
                            </h3>

                            {isLevelsMisaligned && (
                                <div className="flex items-center gap-2">
                                    <Badge variant="warning">Los rangos no cuadran con la escala</Badge>
                                    <Button type="button" variant="outline" size="sm" onClick={handleManualRedistribute}>
                                        <RotateCcw className="size-3.5" />
                                        Redistribuir rangos
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            {formData.performanceLevels.map((lvl) => {
                                const isEditing = editingLevelId === lvl.id

                                return (
                                    <div
                                        key={lvl.id}
                                        className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="size-3 shrink-0 rounded-lg"
                                                style={{ backgroundColor: lvl.colorHex }}
                                                aria-hidden
                                            />
                                            {isEditing ? (
                                                <Input
                                                    value={lvl.name}
                                                    onChange={(e) => handlePerformanceLevelChange(lvl.id, "name", e.target.value)}
                                                    className="max-w-40 bg-card"
                                                    aria-label="Nombre del nivel"
                                                />
                                            ) : (
                                                <span className="text-sm font-medium text-foreground">{lvl.name}</span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 self-end sm:self-auto">
                                            {isEditing ? (
                                                <div className="flex items-center gap-2">
                                                    <DecimalNumberInput
                                                        decimalPlaces={decimals}
                                                        value={lvl.minGrade}
                                                        onValueChange={(val) => handlePerformanceLevelChange(lvl.id, "minGrade", val)}
                                                        className="w-24 bg-card"
                                                        aria-label="Desde"
                                                    />
                                                    <span className="text-sm text-muted-foreground">—</span>
                                                    <DecimalNumberInput
                                                        decimalPlaces={decimals}
                                                        value={lvl.maxGrade}
                                                        onValueChange={(val) => handlePerformanceLevelChange(lvl.id, "maxGrade", val)}
                                                        className="w-24 bg-card"
                                                        aria-label="Hasta"
                                                    />
                                                </div>
                                            ) : (
                                                <span className="text-sm text-foreground">
                                                    {lvl.minGrade.toFixed(decimals)} — {lvl.maxGrade.toFixed(decimals)}
                                                </span>
                                            )}

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setEditingLevelId(isEditing ? null : lvl.id)}
                                                aria-label={isEditing ? "Guardar" : "Editar rango"}
                                                title={isEditing ? "Guardar" : "Editar rango"}
                                            >
                                                {isEditing ? <Check className="size-4" /> : <Edit3 className="size-4" />}
                                            </Button>

                                            {formData.performanceLevels.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleRemovePerformanceLevel(lvl.id)}
                                                    aria-label="Eliminar nivel"
                                                    title="Eliminar nivel"
                                                    className="hover:text-destructive"
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </section>
                </>
            ) : (
                /* Cualitativa: valoraciones conceptuales y descriptivas, sin notas numéricas */
                <section className="space-y-4 rounded-lg border border-border bg-card p-6">
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                        <div className="space-y-1">
                            <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <FileText className="size-4 text-muted-foreground" />
                                Escala y valoraciones conceptuales
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Valoración formativa mediante juicios descriptivos y niveles conceptuales.
                            </p>
                        </div>

                        <Button type="button" variant="outline" onClick={handleAddPerformanceLevel}>
                            <Plus className="size-4" />
                            Agregar concepto
                        </Button>
                    </div>

                    <div className="space-y-2">
                        {formData.performanceLevels.map((lvl) => {
                            const isEditing = editingLevelId === lvl.id

                            return (
                                <div
                                    key={lvl.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3"
                                >
                                    <div className="flex flex-1 items-center gap-3">
                                        <span
                                            className="size-3 shrink-0 rounded-lg"
                                            style={{ backgroundColor: lvl.colorHex }}
                                            aria-hidden
                                        />
                                        {isEditing ? (
                                            <Input
                                                value={lvl.name}
                                                onChange={(e) => handlePerformanceLevelChange(lvl.id, "name", e.target.value)}
                                                className="max-w-xs bg-card"
                                                aria-label="Nombre del concepto"
                                                autoFocus
                                            />
                                        ) : (
                                            <span className="text-sm font-medium text-foreground">{lvl.name}</span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setEditingLevelId(isEditing ? null : lvl.id)}
                                            aria-label={isEditing ? "Guardar" : "Editar nombre"}
                                            title={isEditing ? "Guardar" : "Editar nombre"}
                                        >
                                            {isEditing ? <Check className="size-4" /> : <Edit3 className="size-4" />}
                                        </Button>

                                        {formData.performanceLevels.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleRemovePerformanceLevel(lvl.id)}
                                                aria-label="Eliminar concepto"
                                                title="Eliminar concepto"
                                                className="hover:text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </section>
            )}
        </div>
    )
}
