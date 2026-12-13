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
            colorHex: "#6366F1",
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

    return (
        <div className="space-y-4 max-w-4xl mx-auto ">
            {/* Header del Paso */}
            <div className="space-y-1">
                <h2 className="font-heading text-xl font-medium tracking-tight">
                    Configura cómo evaluarás
                </h2>
                <p className="text-sm text-muted-foreground ">
                    Hemos preparado la configuración inicial estándar de Colombia (<a href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=35954" target="_blank" rel="noopener noreferrer" className="underline">Decreto 1290 de 2009</a>). Adaptala según tus necesidades.
                </p>
            </div>

            {/* 2 Selectable Cards: Cuantitativa y Cualitativa */}
            <div className="space-y-2.5">
                <Label className="text-sm font-medium">
                    Tipo de evaluación principal
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {EVALUATION_TYPES.map((type) => {
                        const isSelected = formData.evaluationType === type.id
                        const Icon = type.icon

                        return (
                            <button
                                type="button"
                                key={type.id}
                                onClick={() => handleEvaluationTypeSelect(type.id)}
                                className={cn(
                                    "p-4.5 rounded-lg border text-left transition-all relative flex flex-col justify-between cursor-pointer",
                                    isSelected
                                        ? "bg-gradient-to-b from-white to-slate-50 border-[#19303E] shadow-md dark:ring-white/10"
                                        : "bg-card border-border hover:bg-card hover:border-border"
                                )}
                            >
                                <div className="space-y-3 w-full">
                                    <div className="flex items-center gap-3 justify-between">
                                        <div className="flex gap-3">
                                            <div
                                                className={cn(
                                                    "size-10 rounded-lg flex items-center justify-center transition-colors",
                                                    isSelected
                                                        ? "!bg-primary !text-primary-foreground"
                                                        : "bg-muted/50 text-muted-foreground"
                                                )}
                                            >
                                                <Icon className="size-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-md font-medium text-foreground">
                                                    {type.title}
                                                </h3>
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    {type.subtitle}
                                                </p>
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <span className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-2xs">
                                                <Check className="size-3 stroke-[3]" />
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Si es Cuantitativa: Escala y Niveles con notas numéricas */}
            {formData.evaluationType === "quantitative" ? (
                <>
                    {/* Escala de Valoración & Parámetros */}
                    <div className="p-5 sm:p-6 rounded-lg border border-border bg-card shadow-xs space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
                            <div>
                                <h3 className="text-md font-medium text-foreground flex items-center gap-2">
                                    <Calculator className="size-4 text-muted-foreground" />
                                    Escala de Valoración
                                </h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Rango numérico y punto de corte aprobatorio estándar.
                                </p>
                            </div>

                        </div>

                        {/* Grid de Inputs de Escala y Aproximación */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                            <div className="space-y-1.5 col-span-1">
                                <Label className="text-sm font-medium">
                                    Nota mínima <span className="text-destructive">*</span>
                                </Label>
                                <DecimalNumberInput
                                    decimalPlaces={formData.decimalPlaces ?? 1}
                                    value={formData.minGrade}
                                    onValueChange={handleMinGradeChange}
                                    className="h-8 text-xs font-bold text-center bg-muted/50 rounded-lg"
                                />
                            </div>

                            <div className="space-y-1.5 col-span-1">
                                <Label className="text-sm font-medium">
                                    Nota Máxima <span className="text-destructive">*</span>
                                </Label>
                                <DecimalNumberInput
                                    decimalPlaces={formData.decimalPlaces ?? 1}
                                    value={formData.maxGrade}
                                    onValueChange={handleMaxGradeChange}
                                    className="h-8 text-xs font-bold text-center bg-muted/50 rounded-lg"
                                />
                            </div>

                            <div className="space-y-1.5 col-span-1">
                                <Label className="text-sm font-medium">
                                    Nota aprobatoria <span className="text-destructive">*</span>
                                </Label>
                                <DecimalNumberInput
                                    decimalPlaces={formData.decimalPlaces ?? 1}
                                    value={formData.passingGrade}
                                    onValueChange={handlePassingGradeChange}
                                    className="h-8 text-xs font-bold text-center text-primary bg-primary/10 border-primary/40 rounded-lg"
                                />
                            </div>

                            <div className="space-y-1.5 col-span-1">
                                <Label className="text-sm font-medium">
                                    Decimales <span className="text-destructive">*</span>
                                </Label>
                                <Select
                                    value={String(formData.decimalPlaces === 2 ? 2 : 1)}
                                    onValueChange={(val) => handleDecimalPlacesChange(parseInt(val, 10))}
                                >
                                    <SelectTrigger className="font-bold rounded-lg bg-muted/50 border-border text-center w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1" className="text-xs font-medium">1 decimal</SelectItem>
                                        <SelectItem value="2" className="text-xs font-medium">2 decimales</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5 col-span-2 sm:col-span-2 lg:col-span-2">
                                <div className="flex items-center gap-1">
                                    <Label className="text-sm font-medium">
                                        Aproximación <span className="text-destructive">*</span>
                                    </Label>
                                    <TooltipProvider delayDuration={150}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="button"
                                                    className="text-muted-foreground hover:text-muted-foreground transition-colors cursor-help inline-flex items-center"
                                                    aria-label="Ver ejemplos de reglas de aproximación"
                                                >
                                                    <Info className="size-3" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent
                                                side="top"
                                                align="center"
                                                sideOffset={8}
                                                className="w-[340px] max-w-[calc(100vw-32px)] p-3.5 bg-muted text-slate-100 border border-border shadow-2xl rounded-lg z-50"
                                            >
                                                <div className="w-full flex flex-col gap-2 text-left">
                                                    {/* Header */}
                                                    <div className="flex items-center justify-between border-b border-border pb-2">
                                                        <span className="font-bold text-slate-100 text-xs">
                                                            Aproximación de valoraciones
                                                        </span>
                                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/100/10 text-primary border border-primary/40 font-mono">
                                                            {formData.decimalPlaces === 2 ? "2 decimales" : "1 decimal"}
                                                        </span>
                                                    </div>

                                                    {/* Sección Aproximar */}
                                                    <div className={cn(
                                                        "p-2.5 rounded-lg border transition-colors",
                                                        formData.roundingMethod !== "truncate"
                                                            ? "bg-amber-500/10 border-amber-500/30"
                                                            : "bg-muted border-border"
                                                    )}>
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                                                Aproximar
                                                                {formData.roundingMethod !== "truncate" && (
                                                                    <span className="text-xs px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 font-semibold">
                                                                        Activo
                                                                    </span>
                                                                )}
                                                            </span>
                                                            <span className="text-[9.5px] text-muted-foreground">Redondeo estándar</span>
                                                        </div>
                                                        <div className="text-[10.5px] font-mono text-slate-200">
                                                            {formData.decimalPlaces === 2
                                                                ? "3.746 → 3.75  •  3.755 → 3.76"
                                                                : "3.74 → 3.7  •  3.75 → 3.8  •  4.25 → 4.3"}
                                                        </div>
                                                    </div>

                                                    {/* Sección No aproximar */}
                                                    <div className={cn(
                                                        "p-2.5 rounded-lg border transition-colors",
                                                        formData.roundingMethod === "truncate"
                                                            ? "bg-blue-500/10 border-blue-500/30"
                                                            : "bg-muted border-border"
                                                    )}>
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                                                                No aproximar
                                                                {formData.roundingMethod === "truncate" && (
                                                                    <span className="text-xs px-1.5 py-0.2 rounded bg-blue-400/20 text-blue-300 font-semibold">
                                                                        Activo
                                                                    </span>
                                                                )}
                                                            </span>
                                                            <span className="text-[9.5px] text-muted-foreground">Truncamiento</span>
                                                        </div>
                                                        <div className="text-[10.5px] font-mono text-slate-200">
                                                            {formData.decimalPlaces === 2
                                                                ? "3.746 → 3.74  •  3.759 → 3.75"
                                                                : "3.74 → 3.7  •  3.75 → 3.7  •  4.29 → 4.2"}
                                                        </div>
                                                    </div>

                                                    {/* Regla activa actual */}
                                                    <div className="flex items-center justify-between bg-muted rounded-lg px-2.5 py-1.5 border border-border">
                                                        <span className="text-xs text-slate-300 font-medium">Ejemplo con tu selección:</span>
                                                        <span className="text-xs font-bold font-mono text-primary">
                                                            {formData.decimalPlaces === 2
                                                                ? formData.roundingMethod === "truncate"
                                                                    ? "3.786 = 3.78"
                                                                    : "3.786 = 3.79"
                                                                : formData.roundingMethod === "truncate"
                                                                    ? "3.78 = 3.7"
                                                                    : "3.78 = 3.8"}
                                                        </span>
                                                    </div>

                                                    {/* Nota al pie */}
                                                    <p className="text-xs text-muted-foreground leading-tight border-t border-border pt-1.5">
                                                        * Los cálculos internos conservan precisión completa. La aproximación o truncamiento solo se aplica a la nota final.
                                                    </p>
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                                <Select
                                    value={formData.roundingMethod === "truncate" ? "truncate" : "standard"}
                                    onValueChange={(val) => onChange({ roundingMethod: val as RoundingMethod })}
                                >
                                    <SelectTrigger className="font-bold rounded-lg bg-muted/50 border-border w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="standard" className="text-xs font-medium">
                                            Aproximar
                                        </SelectItem>
                                        <SelectItem value="truncate" className="text-xs font-medium">
                                            No aproximar
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Visual Scale Bar Component */}
                        <ScaleVisualizer
                            minGrade={formData.minGrade}
                            maxGrade={formData.maxGrade}
                            passingGrade={formData.passingGrade}
                            performanceLevels={formData.performanceLevels}
                            decimalPlaces={formData.decimalPlaces ?? 1}
                        />
                    </div>

                    {/* Niveles de Desempeño (Decreto 1290 de Colombia) */}
                    <div className="p-5 sm:p-6 rounded-lg border border-border bg-card shadow-xs space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 ">
                            <div>
                                <h3 className="text-md font-medium text-foreground flex items-center gap-2">
                                    <Award className="size-4 text-muted-foreground" />
                                    Equivalencias con la Escala de Valoración Nacional
                                </h3>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                                {isLevelsMisaligned && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleManualRedistribute}
                                        className="h-8 px-3 text-xs font-semibold rounded-lg border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700/80 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50 cursor-pointer gap-1.5 animate-in fade-in duration-200 shadow-xs"
                                        title="Los rangos no cuadran correctamente con la escala. Haz clic para redistribuir automáticamente."
                                    >
                                        <RotateCcw className="size-3.5 text-amber-700 dark:text-amber-400" />
                                        <span>Redistribuir rangos</span>
                                    </Button>
                                )}

                            </div>
                        </div>

                        {/* Lista de Filas / Cards de Niveles */}
                        <div className="space-y-2.5">
                            {formData.performanceLevels.map((lvl) => {
                                const isEditing = editingLevelId === lvl.id

                                return (
                                    <div
                                        key={lvl.id}
                                        className="p-3.5 rounded-lg border border-border bg-muted/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all hover:border-border"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="size-3.5 rounded-full shrink-0 shadow-xs"
                                                style={{ backgroundColor: lvl.colorHex }}
                                            />
                                            {isEditing ? (
                                                <Input
                                                    value={lvl.name}
                                                    onChange={(e) =>
                                                        handlePerformanceLevelChange(lvl.id, "name", e.target.value)
                                                    }
                                                    className="font-bold max-w-40 bg-card"
                                                />
                                            ) : (
                                                <span className="text-xs font-bold text-foreground">
                                                    {lvl.name}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 self-end sm:self-auto">
                                            <div className="flex items-center gap-1.5 bg-card px-3 py-1 rounded-lg border border-border text-sm font-medium shadow-2xs">
                                                {isEditing ? (
                                                    <>
                                                        <DecimalNumberInput
                                                            decimalPlaces={formData.decimalPlaces ?? 1}
                                                            value={lvl.minGrade}
                                                            onValueChange={(val) =>
                                                                handlePerformanceLevelChange(
                                                                    lvl.id,
                                                                    "minGrade",
                                                                    val
                                                                )
                                                            }
                                                            className="h-6 w-16 text-xs font-bold text-center p-0 border-border"
                                                        />
                                                        <span>—</span>
                                                        <DecimalNumberInput
                                                            decimalPlaces={formData.decimalPlaces ?? 1}
                                                            value={lvl.maxGrade}
                                                            onValueChange={(val) =>
                                                                handlePerformanceLevelChange(
                                                                    lvl.id,
                                                                    "maxGrade",
                                                                    val
                                                                )
                                                            }
                                                            className="h-6 w-16 text-xs font-bold text-center p-0 border-border"
                                                        />
                                                    </>
                                                ) : (
                                                    <span>
                                                        {lvl.minGrade.toFixed(formData.decimalPlaces ?? 1)} — {lvl.maxGrade.toFixed(formData.decimalPlaces ?? 1)}
                                                    </span>
                                                )}
                                            </div>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setEditingLevelId(isEditing ? null : lvl.id)}
                                                className="size-8 rounded-lg text-muted-foreground hover:text-foreground dark:hover:text-primary-foreground cursor-pointer"
                                                title={isEditing ? "Guardar" : "Editar rango"}
                                            >
                                                {isEditing ? <Check className="size-3.5" /> : <Edit3 className="size-3.5" />}
                                            </Button>

                                            {formData.performanceLevels.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleRemovePerformanceLevel(lvl.id)}
                                                    className="size-8 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                                    title="Eliminar nivel"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </>
            ) : (
                /* Si es Cualitativa: Valoraciones conceptuales y descriptivas sin notas numéricas */
                <div className="p-5 sm:p-6 rounded-lg border border-border bg-card shadow-xs space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                        <div>
                            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                                <FileText className="size-4 text-primary" />
                                Escala y Valoraciones Conceptuales
                            </h3>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Valoración formativa mediante juicios descriptivos y niveles conceptuales.
                            </p>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAddPerformanceLevel}
                            className="h-8 text-xs font-semibold rounded-lg border-dashed border-border hover:border-border text-foreground gap-1 cursor-pointer"
                        >
                            <Plus className="size-3.5" />
                            <span>Agregar concepto</span>
                        </Button>
                    </div>

                    <div className="space-y-2.5">
                        {formData.performanceLevels.map((lvl) => {
                            const isEditing = editingLevelId === lvl.id

                            return (
                                <div
                                    key={lvl.id}
                                    className="p-3.5 rounded-lg border border-border bg-muted/50 flex items-center justify-between gap-3 transition-all hover:border-border"
                                >
                                    <div className="flex items-center gap-3 flex-1">
                                        <span
                                            className="size-3.5 rounded-full shrink-0 shadow-xs"
                                            style={{ backgroundColor: lvl.colorHex }}
                                        />
                                        {isEditing ? (
                                            <Input
                                                value={lvl.name}
                                                onChange={(e) =>
                                                    handlePerformanceLevelChange(lvl.id, "name", e.target.value)
                                                }
                                                className="font-bold max-w-xs bg-card"
                                                autoFocus
                                            />
                                        ) : (
                                            <span className="text-xs font-bold text-foreground">
                                                {lvl.name}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setEditingLevelId(isEditing ? null : lvl.id)}
                                            className="size-8 rounded-lg text-muted-foreground hover:text-foreground dark:hover:text-primary-foreground cursor-pointer"
                                            title={isEditing ? "Guardar" : "Editar nombre"}
                                        >
                                            {isEditing ? <Check className="size-3.5" /> : <Edit3 className="size-3.5" />}
                                        </Button>

                                        {formData.performanceLevels.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleRemovePerformanceLevel(lvl.id)}
                                                className="size-8 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                                title="Eliminar concepto"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

        </div>
    )
}
