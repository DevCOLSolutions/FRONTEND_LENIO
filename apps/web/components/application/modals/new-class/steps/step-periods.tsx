"use client"

import React, { useMemo } from "react"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { CalendarRange, Plus, Scale, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { StepHeader } from "../step-header"
import { PERIOD_TEMPLATES, buildPeriodsFromTemplate, equalWeights, totalWeight, validatePeriods, WEIGHT_TOLERANCE } from "../periods-utils"
import type { PeriodDraft, WizardFormState } from "../types"

interface StepPeriodsProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
    /** Muestra los mensajes de error (después de intentar continuar). */
    showErrors: boolean
}

function newPeriod(): PeriodDraft {
    return { id: crypto.randomUUID(), name: "", weightPercentage: "", startDate: "", endDate: "" }
}

/** Las fechas del API pueden venir con hora; el campo de fecha solo entiende yyyy-MM-dd. */
function toDateInput(value?: string | null): string {
    return value ? value.slice(0, 10) : ""
}

export function StepPeriods({ formData, onChange, showErrors }: StepPeriodsProps) {
    const { years } = useActiveAcademicYear()
    const periods = formData.periods

    // Los periodos que el propio año escolar ya tiene definidos: se ofrecen como punto de partida.
    const yearPeriods = useMemo(() => {
        const year = years.find((y) => y.id === formData.academicYearId)
        return [...(year?.temporality?.periods ?? [])].sort((a, b) => a.periodNumber - b.periodNumber)
    }, [years, formData.academicYearId])

    const validation = useMemo(() => validatePeriods(periods), [periods])
    const total = totalWeight(periods)
    const isTotalValid = periods.length > 0 && Math.abs(total - 100) <= WEIGHT_TOLERANCE

    function updatePeriod(id: string, patch: Partial<PeriodDraft>) {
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
        onChange({ periods: buildPeriodsFromTemplate(template, () => crypto.randomUUID()) })
    }

    function copyYearPeriods() {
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
        <div className="mx-auto max-w-4xl space-y-6">
            <StepHeader
                title="Periodos de la clase"
                description="Define los periodos en los que dividirás el año y cuánto aporta cada uno a la nota final."
            />

            {yearPeriods.length > 0 && (
                <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <CalendarRange className="mt-0.5 size-4 text-muted-foreground" />
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">
                                El año escolar ya tiene {yearPeriods.length}{" "}
                                {yearPeriods.length === 1 ? "periodo definido" : "periodos definidos"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Puedes usarlos como punto de partida y ajustarlos después.
                            </p>
                        </div>
                    </div>
                    <Button type="button" variant="outline" onClick={copyYearPeriods}>
                        Usar los del año escolar
                    </Button>
                </div>
            )}

            <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Empieza con una plantilla</p>
                <div className="flex flex-wrap gap-2">
                    {PERIOD_TEMPLATES.map((template) => (
                        <Button key={template.id} type="button" variant="outline" onClick={() => applyTemplate(template)}>
                            {template.label}
                            <span className="font-normal text-muted-foreground">({template.count})</span>
                        </Button>
                    ))}
                    <Button type="button" variant="ghost" onClick={() => onChange({ periods: [newPeriod()] })}>
                        <Plus className="size-4" />
                        Personalizado
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                    Las plantillas reparten el 100% en partes iguales. Después puedes cambiar nombres, porcentajes y fechas, o agregar y quitar periodos.
                </p>
            </div>

            {periods.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-8 text-center">
                    <CalendarRange className="size-6 text-muted-foreground" />
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">Aún no has agregado periodos</p>
                        <p className="text-xs text-muted-foreground">
                            Elige una plantilla o crea los periodos a tu manera.
                        </p>
                    </div>
                    {showErrors && validation.empty && <FieldError>{validation.empty}</FieldError>}
                </div>
            ) : (
                <div className="space-y-4">
                    {periods.map((period, index) => {
                        const errors = showErrors ? validation.byPeriod[period.id] : undefined
                        return (
                            <div key={period.id} className="space-y-4 rounded-lg border border-border bg-card p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-foreground">Periodo {index + 1}</span>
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

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                                    <Field className="sm:col-span-4" data-invalid={Boolean(errors?.name)}>
                                        <FieldLabel htmlFor={`period-name-${period.id}`}>Nombre</FieldLabel>
                                        <Input
                                            id={`period-name-${period.id}`}
                                            value={period.name}
                                            onChange={(e) => updatePeriod(period.id, { name: e.target.value })}
                                            placeholder="Ej: Primer periodo"
                                            aria-invalid={Boolean(errors?.name)}
                                        />
                                        {errors?.name && <FieldError>{errors.name}</FieldError>}
                                    </Field>

                                    <Field className="sm:col-span-2" data-invalid={Boolean(errors?.weight)}>
                                        <FieldLabel htmlFor={`period-weight-${period.id}`}>Porcentaje (%)</FieldLabel>
                                        <Input
                                            id={`period-weight-${period.id}`}
                                            inputMode="decimal"
                                            value={period.weightPercentage}
                                            onChange={(e) => updatePeriod(period.id, { weightPercentage: e.target.value })}
                                            placeholder="Ej: 25"
                                            aria-invalid={Boolean(errors?.weight)}
                                        />
                                        {errors?.weight && <FieldError>{errors.weight}</FieldError>}
                                    </Field>

                                    <Field className="sm:col-span-6" data-invalid={Boolean(errors?.dates)}>
                                        <FieldLabel htmlFor={`period-range-${period.id}`}>
                                            Fechas <span className="font-normal text-muted-foreground">(opcional)</span>
                                        </FieldLabel>
                                        <DateRangePicker
                                            id={`period-range-${period.id}`}
                                            startDate={period.startDate}
                                            endDate={period.endDate}
                                            onChange={(range) => updatePeriod(period.id, range)}
                                            aria-invalid={Boolean(errors?.dates)}
                                        />
                                        {errors?.dates && <FieldError>{errors.dates}</FieldError>}
                                    </Field>
                                </div>
                            </div>
                        )
                    })}

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                            <Badge variant={isTotalValid ? "success" : "warning"}>
                                {Number(total.toFixed(2))}% de 100%
                            </Badge>
                        </div>
                    </div>

                    {showErrors && validation.total && <FieldError>{validation.total}</FieldError>}
                </div>
            )}
        </div>
    )
}
