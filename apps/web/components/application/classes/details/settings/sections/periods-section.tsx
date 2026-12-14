"use client"

import React, { useMemo, useState } from "react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { parseLocalDate } from "@/components/ui/date-picker"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { formatPeriodDate, validatePeriodDates } from "@/lib/current-period"
import type { ClassGradingSetup } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { buildGradingSetupRequest } from "../grading-setup-request"

type PeriodDates = Record<string, { startDate: string; endDate: string }>

function PeriodsForm({ classId, setup }: { classId: string; setup: ClassGradingSetup }) {
    const updateSetup = useUpdateClassGradingSetup(classId)
    const periods = useMemo(() => setup.academicPeriods.filter((p) => !!p.id), [setup.academicPeriods])

    const [dates, setDates] = useState<PeriodDates>(() =>
        Object.fromEntries(
            periods.map((p) => [p.id as string, { startDate: p.startDate?.slice(0, 10) ?? "", endDate: p.endDate?.slice(0, 10) ?? "" }])
        )
    )
    const [showErrors, setShowErrors] = useState(false)

    const yearStart = setup.academicYearStartDate?.slice(0, 10)
    const yearEnd = setup.academicYearEndDate?.slice(0, 10)

    const draft = useMemo(
        () =>
            setup.academicPeriods.map((p) => {
                const d = p.id ? dates[p.id] : undefined
                return p.isClosed || !p.id || !d ? p : { ...p, startDate: d.startDate || null, endDate: d.endDate || null }
            }),
        [setup.academicPeriods, dates]
    )
    const errors = useMemo(() => validatePeriodDates(draft, { startDate: yearStart, endDate: yearEnd }), [draft, yearStart, yearEnd])

    const handleSave = async () => {
        if (Object.keys(errors).length > 0) {
            setShowErrors(true)
            sileo.error({ title: "Revisa las fechas de los periodos", description: Object.values(errors)[0] })
            return
        }
        try {
            await updateSetup.mutateAsync(buildGradingSetupRequest(setup, { academicPeriods: draft }))
            sileo.success({ title: "Fechas guardadas", description: "Se actualizaron las fechas de los periodos." })
        } catch (err) {
            sileo.error({ title: "No se pudieron guardar las fechas", description: getApiErrorMessage(err, "Intenta nuevamente.") })
        }
    }

    if (periods.length === 0) {
        return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta clase aún no tiene periodos.</p>
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Con las fechas de tus periodos, Lenio sabe en cuál estás y organiza la asistencia por periodo.
                {yearStart && yearEnd && <> Deben estar dentro del año escolar ({formatPeriodDate(yearStart)} al {formatPeriodDate(yearEnd)}).</>}
            </p>

            {periods.map((p) => {
                const id = p.id as string
                const value = dates[id] ?? { startDate: "", endDate: "" }
                const error = showErrors ? errors[id] : undefined
                return (
                    <div key={id} className="space-y-3 rounded-lg border border-border p-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">{p.name}</span>
                            {p.isClosed ? <Badge variant="secondary">Cerrado</Badge> : <Badge variant="outline">{p.weightPercentage}%</Badge>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`period-range-${id}`}>Fechas del periodo</Label>
                            <DateRangePicker
                                id={`period-range-${id}`}
                                startDate={value.startDate}
                                endDate={value.endDate}
                                minDate={parseLocalDate(yearStart)}
                                maxDate={parseLocalDate(yearEnd)}
                                disabled={p.isClosed}
                                aria-invalid={!!error}
                                onChange={(range) => setDates((prev) => ({ ...prev, [id]: { ...value, ...range } }))}
                            />
                            {error && <p className="text-xs text-destructive">{error}</p>}
                        </div>
                    </div>
                )
            })}

            <div className="flex justify-end">
                <Button type="button" onClick={handleSave} disabled={updateSetup.isPending}>
                    {updateSetup.isPending ? "Guardando…" : "Guardar fechas"}
                </Button>
            </div>
        </div>
    )
}

export function PeriodsSection({ classId }: { classId: string }) {
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    if (isLoading || !setup) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-32 rounded-lg" />
                <Skeleton className="h-32 rounded-lg" />
            </div>
        )
    }
    return <PeriodsForm classId={classId} setup={setup} />
}
