"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useMemo, useState } from "react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { parseLocalDate } from "@/components/ui/date-picker"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { formatPeriodDate, validatePeriodDates } from "@/lib/current-period"
import { formatWeight, parseWeight, validatePeriodEdits } from "@/lib/class-periods"
import type { ClassGradingSetup } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { buildGradingSetupRequest } from "../grading-setup-request"

type PeriodEditState = Record<string, { name: string; weight: string; startDate: string; endDate: string }>

function PeriodsForm({ classId, setup }: { classId: string; setup: ClassGradingSetup }) {
    const updateSetup = useUpdateClassGradingSetup(classId)
    const periods = useMemo(() => setup.academicPeriods.filter((p) => !!p.id), [setup.academicPeriods])

    const [edits, setEdits] = useState<PeriodEditState>(() =>
        Object.fromEntries(
            periods.map((p) => [
                p.id as string,
                { name: p.name, weight: String(p.weightPercentage ?? ""), startDate: p.startDate?.slice(0, 10) ?? "", endDate: p.endDate?.slice(0, 10) ?? "" },
            ])
        )
    )
    const [showErrors, setShowErrors] = useState(false)

    const yearStart = setup.academicYearStartDate?.slice(0, 10)
    const yearEnd = setup.academicYearEndDate?.slice(0, 10)

    // Los periodos cerrados no se tocan: se envían como llegaron.
    const draft = useMemo(
        () =>
            setup.academicPeriods.map((p) => {
                const e = p.id ? edits[p.id] : undefined
                if (p.isClosed || !p.id || !e) return p
                return { ...p, name: e.name.trim(), weightPercentage: parseWeight(e.weight), startDate: e.startDate || null, endDate: e.endDate || null }
            }),
        [setup.academicPeriods, edits]
    )
    const dateErrors = useMemo(() => validatePeriodDates(draft, { startDate: yearStart, endDate: yearEnd }), [draft, yearStart, yearEnd])
    const nameWeight = useMemo(
        () => validatePeriodEdits(draft.filter((p) => !!p.id).map((p) => ({ id: p.id as string, name: p.name, weightPercentage: p.weightPercentage }))),
        [draft]
    )
    const hasErrors = Object.keys(dateErrors).length > 0 || Object.keys(nameWeight.byPeriod).length > 0 || !!nameWeight.totalError
    const weightsChanged = periods.some((p) => !p.isClosed && edits[p.id as string] && parseWeight(edits[p.id as string]!.weight) !== p.weightPercentage)

    const handleSave = async () => {
        if (hasErrors) {
            setShowErrors(true)
            const first = Object.values(nameWeight.byPeriod)[0] ?? nameWeight.totalError ?? Object.values(dateErrors)[0]
            sileo.error({ title: "Revisa los periodos", description: first })
            return
        }
        try {
            await updateSetup.mutateAsync(buildGradingSetupRequest(setup, { academicPeriods: draft }))
            sileo.success({ title: "Periodos guardados", description: "Se actualizaron los periodos de la clase." })
        } catch (err) {
            sileo.error({ title: "No se pudieron guardar los periodos", description: getApiErrorMessage(err, "Intenta nuevamente.") })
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
                const value = edits[id] ?? { name: p.name, weight: "", startDate: "", endDate: "" }
                const nameError = showErrors ? nameWeight.byPeriod[id] : undefined
                const dateError = showErrors ? dateErrors[id] : undefined
                const set = (patch: Partial<PeriodEditState[string]>) => setEdits((prev) => ({ ...prev, [id]: { ...value, ...patch } }))
                return (
                    <div key={id} className="space-y-4 rounded-lg border border-border p-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">Periodo {p.periodNumber ?? ""}</span>
                            {p.isClosed && <Badge variant="secondary">Cerrado</Badge>}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
                            <div className="space-y-2">
                                <Label htmlFor={`period-name-${id}`}>Nombre</Label>
                                <Input id={`period-name-${id}`} value={value.name} disabled={p.isClosed} aria-invalid={!!nameError} onChange={(e) => set({ name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`period-weight-${id}`}>Peso (%)</Label>
                                <Input id={`period-weight-${id}`} inputMode="decimal" value={value.weight} disabled={p.isClosed} aria-invalid={!!nameError} onChange={(e) => set({ weight: e.target.value })} />
                            </div>
                        </div>
                        {nameError && <p className="text-xs text-destructive">{nameError}</p>}
                        <div className="space-y-2">
                            <Label htmlFor={`period-range-${id}`}>Fechas del periodo</Label>
                            <DateRangePicker
                                id={`period-range-${id}`}
                                startDate={value.startDate}
                                endDate={value.endDate}
                                minDate={parseLocalDate(yearStart)}
                                maxDate={parseLocalDate(yearEnd)}
                                disabled={p.isClosed}
                                aria-invalid={!!dateError}
                                onChange={(range) => set(range)}
                            />
                            {dateError && <p className="text-xs text-destructive">{dateError}</p>}
                        </div>
                    </div>
                )
            })}

            <div className="space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Suma de los pesos</span>
                    <span className={nameWeight.totalError ? "font-medium text-destructive" : "font-medium text-foreground"}>{formatWeight(nameWeight.total)} %</span>
                </div>
                {nameWeight.totalError && <p className="text-xs text-destructive">{nameWeight.totalError}</p>}
                {weightsChanged && !nameWeight.totalError && <p className="text-xs text-muted-foreground">Cambiar el peso de un periodo modifica la nota definitiva de la clase.</p>}
            </div>

            <div className="flex justify-end">
                <Button type="button" onClick={handleSave} disabled={updateSetup.isPending}>
                    {updateSetup.isPending ? "Guardando…" : "Guardar periodos"}
                </Button>
            </div>
        </div>
    )
}

export function PeriodsSection({ classId }: { classId: string }) {
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    if (isLoading || !setup) {
        return <LenioLoader inline label="Cargando los periodos…" minHeight="12rem" />
    }
    return <PeriodsForm classId={classId} setup={setup} />
}
