"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import {
    CalendarRange,
    Calendar,
    Clock,
    AlertCircle,
    CheckCircle2,
    RotateCcw,
    Loader2,
    CalendarCheck,
    Plus,
    Trash2,
} from "lucide-react"
import { DatePicker } from "@/components/ui/date-picker"
import { cn } from "@workspace/ui/lib/utils"
import type {
    AcademicYear,
    PeriodPreset,
    AcademicPeriodItem,
    AcademicCalendarPeriodTemplateItem,
} from "@/types/academic-year"
import { sileo } from "sileo"

interface CreatePeriodsStructureDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    year: AcademicYear | null
    preset: PeriodPreset | "template"
    templatePeriods?: AcademicCalendarPeriodTemplateItem[]
    onSave: (periods: AcademicPeriodItem[]) => Promise<void>
}

function formatDate(dateStr?: string) {
    if (!dateStr) return "Sin definir"
    try {
        const parts = dateStr.split("-")
        if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
            const y = Number(parts[0])
            const m = parseInt(parts[1], 10) - 1
            const d = parseInt(parts[2], 10)
            const date = new Date(y, m, d)
            return date.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
        }
        return dateStr
    } catch {
        return dateStr
    }
}

function parseYmd(str: string): Date {
    const [y, m, d] = str.split("-").map(Number)
    return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
}

function formatYmd(d: Date): string {
    const year = d.getUTCFullYear()
    const month = String(d.getUTCMonth() + 1).padStart(2, "0")
    const day = String(d.getUTCDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
}

function computeDistributedDates(startStr: string, endStr: string, count: number) {
    const start = parseYmd(startStr)
    const end = parseYmd(endStr)
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end || count <= 0) {
        return Array.from({ length: count }, () => ({
            start: startStr,
            end: endStr,
            deadline: endStr,
        }))
    }

    const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    const daysPerPeriod = Math.max(1, Math.floor(totalDays / count))
    const results: { start: string; end: string; deadline: string }[] = []

    let currentStart = new Date(start.getTime())
    for (let i = 0; i < count; i++) {
        let currentEnd: Date
        if (i === count - 1) {
            currentEnd = new Date(end.getTime())
        } else {
            currentEnd = new Date(currentStart.getTime() + (daysPerPeriod - 2) * 24 * 60 * 60 * 1000)
            if (currentEnd >= end) {
                currentEnd = new Date(end.getTime())
            }
        }

        const deadline = new Date(currentEnd.getTime() + 5 * 24 * 60 * 60 * 1000)

        results.push({
            start: formatYmd(currentStart),
            end: formatYmd(currentEnd),
            deadline: formatYmd(deadline),
        })

        currentStart = new Date(currentEnd.getTime() + 2 * 24 * 60 * 60 * 1000)
    }

    return results
}

export function CreatePeriodsStructureDialog({
    open,
    onOpenChange,
    year,
    preset,
    templatePeriods,
    onSave,
}: CreatePeriodsStructureDialogProps) {
    const [periods, setPeriods] = useState<AcademicPeriodItem[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (!year || !open) return

        let periodCount = 4
        let names = ["Primer Periodo", "Segundo Periodo", "Tercer Periodo", "Cuarto Periodo"]
        let weights = [25, 25, 25, 25]

        if (preset === "template" && templatePeriods && templatePeriods.length > 0) {
            periodCount = templatePeriods.length
            names = templatePeriods.map((p) => p.name)
            weights = templatePeriods.map((p) => Number(p.weightPercentage))
        } else if (preset === "3_trimesters") {
            periodCount = 3
            names = ["Primer Trimestre", "Segundo Trimestre", "Tercer Trimestre"]
            weights = [33, 33, 34]
        } else if (preset === "2_semesters") {
            periodCount = 2
            names = ["Primer Semestre", "Segundo Semestre"]
            weights = [50, 50]
        } else if (preset === "custom") {
            periodCount = 1
            names = ["Primer Periodo"]
            weights = [100]
        }

        const calculatedDates = computeDistributedDates(year.startDate, year.endDate, periodCount)

        const initialList: AcademicPeriodItem[] = calculatedDates.map((d, idx) => ({
            id: `p_new_${Date.now()}_${idx + 1}`,
            name: names[idx] || `Periodo ${idx + 1}`,
            periodNumber: idx + 1,
            weightPercentage: weights[idx] ?? Math.floor(100 / periodCount),
            startDate: d.start,
            endDate: d.end,
            gradingDeadline: d.deadline,
            status: "upcoming",
        }))

        setPeriods(initialList)
    }, [year, open, preset, templatePeriods])

    const totalWeight = useMemo(() => {
        const sum = periods.reduce((acc, p) => acc + (Number(p.weightPercentage) || 0), 0)
        return Math.round(sum * 10) / 10
    }, [periods])

    const isWeightValid = Math.abs(totalWeight - 100) < 0.01

    if (!year) return null

    const handleUpdatePeriod = (index: number, field: keyof AcademicPeriodItem, val: unknown) => {
        setPeriods((prev) => {
            const next = [...prev]
            if (next[index]) {
                next[index] = { ...next[index], [field]: val }
            }
            return next
        })
    }

    const handleRedistributeWeights = () => {
        if (periods.length === 0) return
        const n = periods.length
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        setPeriods((prev) =>
            prev.map((p, idx) => ({
                ...p,
                weightPercentage: idx === n - 1 ? Math.round((baseWeight + remainder) * 10) / 10 : baseWeight,
            }))
        )
    }

    const handleAddPeriod = () => {
        const nextCount = periods.length + 1
        const baseWeight = Math.floor((100 / nextCount) * 10) / 10
        const remainder = Math.round((100 - baseWeight * nextCount) * 10) / 10

        const updated = periods.map((p) => ({
            ...p,
            weightPercentage: baseWeight,
        }))

        let newStart = year.startDate
        let newEnd = year.endDate
        if (periods.length > 0) {
            const last = periods[periods.length - 1]!
            if (last.endDate) {
                const lastEnd = parseYmd(last.endDate)
                const nextStart = new Date(lastEnd.getTime() + 2 * 24 * 60 * 60 * 1000)
                const yearEnd = parseYmd(year.endDate)
                if (nextStart < yearEnd) {
                    newStart = formatYmd(nextStart)
                }
            }
        }

        const newPeriod: AcademicPeriodItem = {
            id: `p_new_${Date.now()}_${nextCount}`,
            name: `Periodo ${nextCount}`,
            periodNumber: nextCount,
            weightPercentage: Math.round((baseWeight + remainder) * 10) / 10,
            startDate: newStart,
            endDate: newEnd,
            gradingDeadline: newEnd,
            status: "upcoming",
        }

        setPeriods([...updated, newPeriod])
    }

    const handleRemovePeriod = (index: number) => {
        if (periods.length <= 1) return
        const filtered = periods.filter((_, idx) => idx !== index)
        const n = filtered.length
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        setPeriods(
            filtered.map((p, idx) => ({
                ...p,
                periodNumber: idx + 1,
                name: p.name.startsWith("Periodo ") ? `Periodo ${idx + 1}` : p.name,
                weightPercentage: idx === n - 1 ? Math.round((baseWeight + remainder) * 10) / 10 : baseWeight,
            }))
        )
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // 1. Validar que no haya fechas vacías
        for (let i = 0; i < periods.length; i++) {
            const p = periods[i]!
            if (!p.startDate || !p.endDate) {
                sileo.error({
                    title: "Fechas incompletas",
                    description: `Debes definir fecha de inicio y fin para ${p.name}.`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
                return
            }

            if (new Date(p.startDate) >= new Date(p.endDate)) {
                sileo.error({
                    title: "Rango de fechas inválido",
                    description: `La fecha de inicio de ${p.name} debe ser anterior a su fecha de fin.`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
                return
            }

            // Validar que esté dentro de la vigencia del año escolar
            if (new Date(p.startDate) < new Date(year.startDate) || new Date(p.endDate) > new Date(year.endDate)) {
                sileo.error({
                    title: "Fechas fuera de la vigencia del año",
                    description: `Las fechas de ${p.name} deben estar dentro del rango oficial del año escolar (${formatDate(year.startDate)} — ${formatDate(year.endDate)}).`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
                return
            }

            // Validar orden secuencial con periodo anterior
            if (i > 0) {
                const prev = periods[i - 1]!
                if (new Date(p.startDate) < new Date(prev.endDate)) {
                    sileo.error({
                        title: "Superposición de periodos",
                        description: `${p.name} no puede iniciar antes de que finalice ${prev.name} (${formatDate(prev.endDate)}).`,
                        fill: "black",
                        styles: {
                            title: "text-white!",
                            description: "text-white/75!",
                        },
                    })
                    return
                }
            }

            if (p.gradingDeadline && new Date(p.gradingDeadline) < new Date(p.startDate)) {
                sileo.error({
                    title: "Límite de notas inválido",
                    description: `La fecha límite de notas de ${p.name} no puede ser anterior a su fecha de inicio.`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
                return
            }
        }

        // 2. Validar ponderaciones al 100%
        if (!isWeightValid) {
            sileo.error({
                title: "Ponderación incompleta",
                description: `La suma de ponderaciones de los periodos debe ser exactamente 100% (actual: ${totalWeight}%).`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        // 3. Garantizar que todos los periodos inician en estado upcoming (ninguno en curso)
        const finalPeriods: AcademicPeriodItem[] = periods.map((p, idx) => ({
            ...p,
            periodNumber: idx + 1,
            status: "upcoming",
        }))

        setIsSubmitting(true)
        try {
            await onSave(finalPeriods)
            sileo.success({
                title: "Estructura de periodos creada",
                description: `Se definieron ${finalPeriods.length} periodos para ${year.name}. Todos los periodos están por iniciar.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al guardar la estructura de periodos"
            sileo.error({
                title: "No se pudo guardar",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="min-w-2xl w-[92vw] max-h-[88vh] ">
                <DialogHeader className="">
                    <DialogTitle className="">
                        <span>Definir Fechas de la Estructura de Periodos</span>
                    </DialogTitle>
                    <DialogDescription className="">
                        Establece las fechas de inicio, cierre y límites de notas de cada periodo para el año {year.name}.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto py-3 space-y-4">
                        {/* Banner de Vigencia Oficial del Año */}
                        <div className="rounded-lg border border-border bg-muted/20 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2">
                                <CalendarCheck className="size-4 text-primary shrink-0" />
                                <div>
                                    <span className="font-semibold text-foreground block">
                                        Vigencia lectiva del año escolar
                                    </span>
                                    <span className="text-[11px] text-muted-foreground">
                                        {formatDate(year.startDate)} — {formatDate(year.endDate)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-center">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRedistributeWeights}
                                    className="h-7 text-xs gap-1.5 cursor-pointer"
                                >
                                    <RotateCcw className="size-3 text-muted-foreground" />
                                    <span>Ponderar al 100%</span>
                                </Button>

                                <Badge
                                    variant="outline"
                                    className={cn(
                                        "text-xs font-mono font-semibold py-0.5 px-2",
                                        isWeightValid
                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                                    )}
                                >
                                    Total: {totalWeight}%
                                </Badge>
                            </div>
                        </div>

                        {/* Listado de Periodos con DatePickers */}
                        <div className="space-y-3">
                            {periods.map((period, index) => (
                                <div
                                    key={period.id}
                                    className="rounded-lg border border-border bg-card p-3.5 space-y-3"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="flex items-center justify-center size-5 rounded-full bg-muted text-muted-foreground font-mono text-[11px] font-semibold border border-border">
                                                {index + 1}
                                            </span>
                                            <Input
                                                value={period.name}
                                                onChange={(e) => handleUpdatePeriod(index, "name", e.target.value)}
                                                className="font-semibold w-44"
                                                placeholder="Nombre del periodo"
                                                required
                                            />
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[11px] text-muted-foreground">Ponderación:</span>
                                                <div className="relative w-20">
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                        step="any"
                                                        value={period.weightPercentage}
                                                        onChange={(e) => handleUpdatePeriod(index, "weightPercentage", parseFloat(e.target.value) || 0)}
                                                        className="pr-5 text-right font-mono"
                                                        required
                                                    />
                                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground pointer-events-none">
                                                        %
                                                    </span>
                                                </div>
                                            </div>

                                            {periods.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleRemovePeriod(index)}
                                                    className="size-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                                                    title="Eliminar periodo"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-[11px] text-muted-foreground">
                                                Fecha de inicio <span className="text-destructive">*</span>
                                            </Label>
                                            <DatePicker
                                                value={period.startDate}
                                                onChange={(d) => handleUpdatePeriod(index, "startDate", d)}
                                                placeholder="Inicio periodo"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <Label className="text-[11px] text-muted-foreground">
                                                Fecha de finalización <span className="text-destructive">*</span>
                                            </Label>
                                            <DatePicker
                                                value={period.endDate}
                                                onChange={(d) => handleUpdatePeriod(index, "endDate", d)}
                                                placeholder="Cierre periodo"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <Label className="text-[11px] text-muted-foreground">
                                                Límite notas docentes
                                            </Label>
                                            <DatePicker
                                                value={period.gradingDeadline || ""}
                                                onChange={(d) => handleUpdatePeriod(index, "gradingDeadline", d || undefined)}
                                                placeholder="Límite notas (opcional)"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddPeriod}
                                className="w-full text-xs h-8 gap-1.5 border border-dashed border-border hover:border-primary hover:text-primary cursor-pointer"
                            >
                                <Plus className="size-3.5" />
                                <span>Agregar otro periodo a la estructura</span>
                            </Button>
                        </div>
                    </div>

                    <DialogFooter className="p-4 border-t border-border bg-muted/20 flex items-center justify-between gap-3">
                        <div className="text-xs text-muted-foreground">
                            {!isWeightValid ? (
                                <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Las ponderaciones deben sumar 100% para guardar.
                                </span>
                            ) : (
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                                    <CheckCircle2 className="size-3.5" />
                                    Ponderaciones balanceadas. Ningún periodo iniciará en curso automáticamente.
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                                className="text-xs cursor-pointer"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={isSubmitting || !isWeightValid}
                                className="text-xs cursor-pointer font-medium"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="size-3.5 animate-spin mr-1.5" />
                                        <span>Guardando estructura...</span>
                                    </>
                                ) : (
                                    <span>Crear estructura de periodos</span>
                                )}
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
