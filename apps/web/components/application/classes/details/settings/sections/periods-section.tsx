"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useMemo, useState } from "react"
import { Plus, Undo2, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { parseLocalDate } from "@/components/ui/date-picker"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { formatPeriodDate, validatePeriodDates } from "@/lib/current-period"
import {
    addPeriodRow,
    buildPeriodsPayload,
    formatWeight,
    parseWeight,
    periodRowsFrom,
    removePeriodRow,
    restorePeriodRow,
    validatePeriodEdits,
    type PeriodRow,
} from "@/lib/class-periods"
import type { ClassGradingSetup, PeriodDateChangeWarning } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { buildGradingSetupRequest } from "../grading-setup-request"
import { RemovePeriodDialog } from "../dialogs/remove-period-dialog"

/** "2 tareas y 3 registros de asistencia quedan fuera de las fechas nuevas de «Trimestre 2»." */
function dateWarningText(w: PeriodDateChangeWarning): string {
    const parts: string[] = []
    if (w.assignmentsOutsideRangeCount > 0) parts.push(`${w.assignmentsOutsideRangeCount} ${w.assignmentsOutsideRangeCount === 1 ? "tarea" : "tareas"}`)
    if (w.attendanceRecordsOutsideRangeCount > 0) parts.push(`${w.attendanceRecordsOutsideRangeCount} ${w.attendanceRecordsOutsideRangeCount === 1 ? "registro de asistencia" : "registros de asistencia"}`)
    if (w.activitiesOutsideRangeCount > 0) parts.push(`${w.activitiesOutsideRangeCount} ${w.activitiesOutsideRangeCount === 1 ? "actividad" : "actividades"}`)
    const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}` : (parts[0] ?? "")
    return `${list} ${parts.length > 1 || w.assignmentsOutsideRangeCount + w.attendanceRecordsOutsideRangeCount + w.activitiesOutsideRangeCount > 1 ? "quedan" : "queda"} fuera de las fechas nuevas de «${w.periodName}».`
}

function PeriodsForm({ classId, setup }: { classId: string; setup: ClassGradingSetup }) {
    const updateSetup = useUpdateClassGradingSetup(classId)
    const [rows, setRows] = useState<PeriodRow[]>(() => periodRowsFrom(setup.academicPeriods))
    const [showErrors, setShowErrors] = useState(false)
    const [removing, setRemoving] = useState<{ id: string; name: string; key: string } | null>(null)

    const yearStart = setup.academicYearStartDate?.slice(0, 10)
    const yearEnd = setup.academicYearEndDate?.slice(0, 10)

    const kept = useMemo(() => rows.filter((r) => !r.removed), [rows])

    // Para validar, cada fila viaja con su clave como id (los periodos nuevos todavía no tienen id).
    const asPeriods = useMemo(
        () => kept.map((r) => ({ id: r.key, name: r.name.trim(), startDate: r.startDate || null, endDate: r.endDate || null, isClosed: r.isClosed, weightPercentage: parseWeight(r.weight) })),
        [kept]
    )
    const dateErrors = useMemo(() => validatePeriodDates(asPeriods, { startDate: yearStart, endDate: yearEnd }), [asPeriods, yearStart, yearEnd])
    const nameWeight = useMemo(() => validatePeriodEdits(asPeriods.map((p) => ({ id: p.id, name: p.name, weightPercentage: p.weightPercentage }))), [asPeriods])
    const hasErrors = Object.keys(dateErrors).length > 0 || Object.keys(nameWeight.byPeriod).length > 0 || !!nameWeight.totalError || kept.length === 0

    const original = setup.academicPeriods
    const weightsChanged = kept.some((r) => {
        const source = original.find((p) => p.id === r.id)
        return !source || (!r.isClosed && parseWeight(r.weight) !== source.weightPercentage)
    })
    const removedWithData = rows.filter((r) => r.removed && r.confirmDataLoss)
    const hasChanges = rows.some((r) => r.removed || !r.id) || kept.some((r) => {
        const s = original.find((p) => p.id === r.id)
        return s && (r.name !== s.name || parseWeight(r.weight) !== s.weightPercentage || r.startDate !== (s.startDate?.slice(0, 10) ?? "") || r.endDate !== (s.endDate?.slice(0, 10) ?? ""))
    })

    const setRow = (key: string, patch: Partial<PeriodRow>) => setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)))

    const handleSave = async () => {
        if (hasErrors) {
            setShowErrors(true)
            const first = kept.length === 0 ? "La clase necesita al menos un periodo." : (Object.values(nameWeight.byPeriod)[0] ?? nameWeight.totalError ?? Object.values(dateErrors)[0])
            sileo.error({ title: "Revisa los periodos", description: first })
            return
        }
        try {
            const { academicPeriods, confirmDataLossPeriodIds } = buildPeriodsPayload(rows, original)
            const saved = await updateSetup.mutateAsync(
                buildGradingSetupRequest(setup, {
                    academicPeriods: academicPeriods as ClassGradingSetup["academicPeriods"],
                    ...(confirmDataLossPeriodIds.length > 0 ? { confirmDataLossPeriodIds } : {}),
                })
            )
            sileo.success({ title: "Periodos guardados", description: "Se actualizaron los periodos de la clase." })
            const result = saved as ClassGradingSetup | undefined
            if (result?.academicPeriods?.length) setRows(periodRowsFrom(result.academicPeriods))
            setShowErrors(false)
            for (const w of result?.dateChangeWarnings ?? []) {
                sileo.warning({ title: "Revisa las fechas de un periodo", description: dateWarningText(w) })
            }
        } catch (err) {
            sileo.error({ title: "No se pudieron guardar los periodos", description: getApiErrorMessage(err, "Intenta nuevamente.") })
        }
    }

    if (rows.length === 0) {
        return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta clase aún no tiene periodos.</p>
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Con las fechas de tus periodos, Lenio sabe en cuál estás y organiza la asistencia por periodo.
                {yearStart && yearEnd && <> Deben estar dentro del año escolar ({formatPeriodDate(yearStart)} al {formatPeriodDate(yearEnd)}).</>}
            </p>

            {rows.map((row) => {
                if (row.removed) {
                    return (
                        <div key={row.key} className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">{row.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {row.confirmDataLoss ? "Se quitará al guardar, junto con lo que tiene registrado." : "Se quitará al guardar."}
                                </p>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={() => setRows((prev) => restorePeriodRow(prev, row.key))}>
                                <Undo2 className="size-4" />
                                Deshacer
                            </Button>
                        </div>
                    )
                }
                const number = kept.findIndex((r) => r.key === row.key) + 1
                const nameError = showErrors ? nameWeight.byPeriod[row.key] : undefined
                const dateError = showErrors ? dateErrors[row.key] : undefined
                return (
                    <div key={row.key} className="space-y-4 rounded-lg border border-border p-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">Periodo {number}</span>
                            <div className="flex items-center gap-2">
                                {row.isClosed && <Badge variant="secondary">Cerrado</Badge>}
                                {!row.isClosed && kept.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => (row.id ? setRemoving({ id: row.id, name: row.name, key: row.key }) : setRows((prev) => removePeriodRow(prev, row.key)))}
                                    >
                                        <Trash2 className="size-4" />
                                        Quitar
                                    </Button>
                                )}
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
                            <div className="space-y-2">
                                <Label htmlFor={`period-name-${row.key}`}>Nombre</Label>
                                <Input id={`period-name-${row.key}`} value={row.name} disabled={row.isClosed} aria-invalid={!!nameError} onChange={(e) => setRow(row.key, { name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`period-weight-${row.key}`}>Peso (%)</Label>
                                <Input id={`period-weight-${row.key}`} inputMode="decimal" value={row.weight} disabled={row.isClosed} aria-invalid={!!nameError} onChange={(e) => setRow(row.key, { weight: e.target.value })} />
                            </div>
                        </div>
                        {nameError && <p className="text-xs text-destructive">{nameError}</p>}
                        <div className="space-y-2">
                            <Label htmlFor={`period-range-${row.key}`}>Fechas del periodo</Label>
                            <DateRangePicker
                                id={`period-range-${row.key}`}
                                startDate={row.startDate}
                                endDate={row.endDate}
                                minDate={parseLocalDate(yearStart)}
                                maxDate={parseLocalDate(yearEnd)}
                                disabled={row.isClosed}
                                aria-invalid={!!dateError}
                                onChange={(range) => setRow(row.key, range)}
                            />
                            {dateError && <p className="text-xs text-destructive">{dateError}</p>}
                        </div>
                    </div>
                )
            })}

            <Button type="button" variant="outline" onClick={() => setRows((prev) => addPeriodRow(prev))}>
                <Plus className="size-4" />
                Agregar periodo
            </Button>

            <div className="space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Suma de los pesos</span>
                    <span className={nameWeight.totalError ? "font-medium text-destructive" : "font-medium text-foreground"}>{formatWeight(nameWeight.total)} %</span>
                </div>
                {nameWeight.totalError && <p className="text-xs text-destructive">{nameWeight.totalError}</p>}
                {weightsChanged && !nameWeight.totalError && <p className="text-xs text-muted-foreground">Cambiar los pesos o la cantidad de periodos modifica la nota definitiva de la clase.</p>}
                {removedWithData.length > 0 && (
                    <p className="text-xs text-destructive">
                        Al guardar se eliminarán de forma permanente las calificaciones, actividades y asistencia de {removedWithData.map((r) => `«${r.name}»`).join(", ")}.
                    </p>
                )}
            </div>

            <div className="flex justify-end">
                <Button type="button" onClick={handleSave} disabled={updateSetup.isPending || !hasChanges}>
                    {updateSetup.isPending ? "Guardando…" : "Guardar periodos"}
                </Button>
            </div>

            <RemovePeriodDialog
                open={removing !== null}
                onOpenChange={(open) => !open && setRemoving(null)}
                classId={classId}
                period={removing}
                onConfirm={(confirmDataLoss) => {
                    if (removing) setRows((prev) => removePeriodRow(prev, removing.key, confirmDataLoss))
                    setRemoving(null)
                }}
            />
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
