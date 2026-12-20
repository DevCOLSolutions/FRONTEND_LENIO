"use client"

import React, { useMemo, useState } from "react"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { CalendarRange, Info, Plus, Scale, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { formatDateRange } from "@/lib/dateFormat"
import { StepHeader } from "../step-header"
import { WizardCard } from "../wizard-fields"
import { PERIOD_TEMPLATES, buildPeriodsFromTemplate, equalWeights, totalWeight, validatePeriods, WEIGHT_TOLERANCE } from "../periods-utils"
import type { PeriodDraft, WizardFormState } from "../types"

interface StepPeriodsProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
    /** Muestra los mensajes de error (después de intentar continuar). */
    showErrors: boolean
}

type PresetId = (typeof PERIOD_TEMPLATES)[number]["id"] | "custom"

function newPeriod(): PeriodDraft {
    return { id: crypto.randomUUID(), name: "", weightPercentage: "", startDate: "", endDate: "" }
}

/** Las fechas del API pueden venir con hora; el campo de fecha solo entiende yyyy-MM-dd. */
function toDateInput(value?: string | null): string {
    return value ? value.slice(0, 10) : ""
}

/** Paso 3: los periodos. Se elige cómo dividir el año y Lenio calcula fechas aproximadas con las del año escolar. */
export function StepPeriods({ formData, onChange, showErrors }: StepPeriodsProps) {
    const { years } = useActiveAcademicYear()
    const periods = formData.periods
    const [preset, setPreset] = useState<PresetId | null>(null)
    // Las fechas calculadas son aproximadas hasta que el docente las toque.
    const [datesApproximate, setDatesApproximate] = useState(false)

    const year = useMemo(() => years.find((y) => y.id === formData.academicYearId), [years, formData.academicYearId])
    const yearStart = toDateInput(year?.startDate)
    const yearEnd = toDateInput(year?.endDate)

    // Los periodos que el propio año escolar ya tiene definidos: se ofrecen como punto de partida.
    const yearPeriods = useMemo(() => [...(year?.temporality?.periods ?? [])].sort((a, b) => a.periodNumber - b.periodNumber), [year])

    const validation = useMemo(() => validatePeriods(periods), [periods])
    const total = totalWeight(periods)
    const isTotalValid = periods.length > 0 && Math.abs(total - 100) <= WEIGHT_TOLERANCE

    function updatePeriod(id: string, patch: Partial<PeriodDraft>) {
        if ("startDate" in patch || "endDate" in patch) setDatesApproximate(false)
        onChange({ periods: periods.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
    }

    function removePeriod(id: string) {
        onChange({ periods: periods.filter((p) => p.id !== id) })
    }

    function distributeEqually() {
        const weights = equalWeights(periods.length)
        onChange({ periods: periods.map((p, i) => ({ ...p, weightPercentage: String(weights[i] ?? "") })) })
    }

    function applyTemplate(template: (typeof PERIOD_TEMPLATES)[number]) {
        const built = buildPeriodsFromTemplate(template, () => crypto.randomUUID(), { startDate: yearStart, endDate: yearEnd })
        setPreset(template.id)
        setDatesApproximate(built.some((p) => p.startDate))
        onChange({ periods: built })
    }

    function startCustom() {
        setPreset("custom")
        setDatesApproximate(false)
        onChange({ periods: [newPeriod()] })
    }

    function copyYearPeriods() {
        setPreset(null)
        setDatesApproximate(false)
        onChange({
            periods: yearPeriods.map((p) => ({
                id: crypto.randomUUID(),
                name: p.name,
                weightPercentage: String(p.weightPercentage),
                startDate: toDateInput(p.startDate),
                endDate: toDateInput(p.endDate),
            })),
        })
    }

    return (
        <div className="mx-auto max-w-4xl space-y-4">
            <StepHeader title="Periodos de la clase" description="Elige cómo se divide el año. Cada periodo aporta un porcentaje a la nota final." />

            <WizardCard title="Divide el año en" icon={CalendarRange}>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                        Opciones <span className="text-destructive">*</span>
                    </span>
                    {PERIOD_TEMPLATES.map((template) => (
                        <Button
                            key={template.id}
                            type="button"
                            variant="outline"
                            onClick={() => applyTemplate(template)}
                            aria-pressed={preset === template.id}
                            className={cn(preset === template.id && "border-primary bg-primary/5")}
                        >
                            {template.label}
                            <span className="font-normal text-muted-foreground">({template.count})</span>
                        </Button>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={startCustom}
                        aria-pressed={preset === "custom"}
                        className={cn(preset === "custom" && "border-primary bg-primary/5")}
                    >
                        Personalizado
                    </Button>
                    {yearPeriods.length > 0 && (
                        <Button type="button" variant="ghost" onClick={copyYearPeriods}>
                            Usar los del año escolar ({yearPeriods.length})
                        </Button>
                    )}
                </div>

                {periods.length === 0 ? (
                    <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-border p-6 text-center">
                        <p className="text-sm font-medium text-foreground">Aún no has elegido los periodos</p>
                        <p className="text-xs text-muted-foreground">Elige una opción o crea los periodos a tu manera.</p>
                        {showErrors && validation.empty && <p className="text-xs text-destructive">{validation.empty}</p>}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {periods.map((period, index) => {
                            const errors = showErrors ? validation.byPeriod[period.id] : undefined
                            return (
                                <div key={period.id} className="space-y-1">
                                    <div className="grid items-center gap-2" style={{ gridTemplateColumns: "minmax(0,1fr) 6rem minmax(0,16rem) 2.5rem" }}>
                                        <Input
                                            aria-label={`Nombre del periodo ${index + 1}`}
                                            value={period.name}
                                            onChange={(e) => updatePeriod(period.id, { name: e.target.value })}
                                            placeholder="Ej: Primer periodo"
                                            aria-invalid={Boolean(errors?.name)}
                                        />
                                        <div className="relative">
                                            <Input
                                                aria-label={`Porcentaje del periodo ${index + 1}`}
                                                inputMode="decimal"
                                                value={period.weightPercentage}
                                                onChange={(e) => updatePeriod(period.id, { weightPercentage: e.target.value })}
                                                placeholder="25"
                                                className="pr-7"
                                                aria-invalid={Boolean(errors?.weight)}
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                                        </div>
                                        <DateRangePicker
                                            id={`period-range-${period.id}`}
                                            startDate={period.startDate}
                                            endDate={period.endDate}
                                            onChange={(range) => updatePeriod(period.id, range)}
                                            aria-invalid={Boolean(errors?.dates)}
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Quitar el periodo ${index + 1}`}
                                            onClick={() => removePeriod(period.id)}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                    {(errors?.name || errors?.weight || errors?.dates) && (
                                        <p className="text-xs text-destructive">{errors.name ?? errors.weight ?? errors.dates}</p>
                                    )}
                                </div>
                            )
                        })}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Button type="button" variant="outline" onClick={() => onChange({ periods: [...periods, newPeriod()] })}>
                                    <Plus className="size-4" />
                                    Agregar periodo
                                </Button>
                                {periods.length > 1 && (
                                    <Button type="button" variant="ghost" onClick={distributeEqually}>
                                        <Scale className="size-4" />
                                        Repartir en partes iguales
                                    </Button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Total</span>
                                <Badge variant={isTotalValid ? "success" : "warning"}>{Number(total.toFixed(2))}% de 100%</Badge>
                            </div>
                        </div>
                        {showErrors && validation.total && <p className="text-xs text-destructive">{validation.total}</p>}
                    </div>
                )}

                {datesApproximate && yearStart && yearEnd && (
                    <p className="flex items-start gap-1.5 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                        <Info className="mt-0.5 size-3.5 shrink-0" />
                        Las fechas son aproximadas: Lenio repartió tu año escolar ({formatDateRange(yearStart, yearEnd)}) en partes iguales. Ajústalas a las de tu colegio.
                    </p>
                )}
            </WizardCard>
        </div>
    )
}
