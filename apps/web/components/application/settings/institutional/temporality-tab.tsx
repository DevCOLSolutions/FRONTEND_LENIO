"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    CalendarRange,
    Calendar,
    Clock,
    Lock,
    Unlock,
    Percent,
    Plus,
    Trash2,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    Save,
    RotateCcw,
    Info,
    CalendarCheck,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Switch } from "@workspace/ui/components/switch"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { useWorkspaceStore } from "@/store/workspace-store"
import { sileo } from "sileo"

export type CalendarType = "A" | "B"
export type SchoolYearStatus = "in_progress" | "planning" | "closed"
export type PeriodStatus = "open" | "closed" | "upcoming"
export type PeriodPreset = "4_bimonthly" | "3_trimesters" | "2_semesters" | "custom"

export interface AcademicPeriodItem {
    id: string
    name: string
    periodNumber: number
    weightPercentage: number
    startDate: string
    endDate: string
    gradingDeadline: string
    status: PeriodStatus
}

export interface SchoolYearTemporalityConfig {
    academicYear: number
    calendarType: CalendarType
    status: SchoolYearStatus
    startDate: string
    endDate: string
    weeksCount: number
    allowPostClosureEdits: boolean
    autoCloseOnDeadline: boolean
    notifyBeforeDeadline: boolean
    periods: AcademicPeriodItem[]
}

const DEFAULT_CALENDAR_A_PERIODS: AcademicPeriodItem[] = [
    {
        id: "p1",
        name: "Primer Periodo",
        periodNumber: 1,
        weightPercentage: 25,
        startDate: "2026-01-26",
        endDate: "2026-04-10",
        gradingDeadline: "2026-04-17",
        status: "closed",
    },
    {
        id: "p2",
        name: "Segundo Periodo",
        periodNumber: 2,
        weightPercentage: 25,
        startDate: "2026-04-13",
        endDate: "2026-06-19",
        gradingDeadline: "2026-06-26",
        status: "open",
    },
    {
        id: "p3",
        name: "Tercer Periodo",
        periodNumber: 3,
        weightPercentage: 25,
        startDate: "2026-07-07",
        endDate: "2026-09-18",
        gradingDeadline: "2026-09-25",
        status: "upcoming",
    },
    {
        id: "p4",
        name: "Cuarto Periodo",
        periodNumber: 4,
        weightPercentage: 25,
        startDate: "2026-09-21",
        endDate: "2026-11-27",
        gradingDeadline: "2026-12-04",
        status: "upcoming",
    },
]

const DEFAULT_CONFIG: SchoolYearTemporalityConfig = {
    academicYear: 2026,
    calendarType: "A",
    status: "in_progress",
    startDate: "2026-01-26",
    endDate: "2026-11-27",
    weeksCount: 40,
    allowPostClosureEdits: false,
    autoCloseOnDeadline: true,
    notifyBeforeDeadline: true,
    periods: DEFAULT_CALENDAR_A_PERIODS,
}

function calculateEstimatedWeeks(startStr: string, endStr: string): number {
    if (!startStr || !endStr) return 40
    const start = new Date(startStr)
    const end = new Date(endStr)
    const diffMs = end.getTime() - start.getTime()
    if (isNaN(diffMs) || diffMs <= 0) return 40
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    return Math.max(1, Math.round(diffDays / 7))
}

export function TemporalityTab() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || "default_ws"
    const storageKey = `lenio_academic_temporality_${wsId}`

    const [config, setConfig] = useState<SchoolYearTemporalityConfig>(DEFAULT_CONFIG)
    const [activePreset, setActivePreset] = useState<PeriodPreset>("4_bimonthly")
    const [isSaving, setIsSaving] = useState(false)

    // Carga inicial desde localStorage si existe configuración previa
    useEffect(() => {
        try {
            const saved = localStorage.getItem(storageKey)
            if (saved) {
                const parsed = JSON.parse(saved)
                setConfig(parsed)
                // Determinar preset según número de periodos
                if (parsed.periods?.length === 4) setActivePreset("4_bimonthly")
                else if (parsed.periods?.length === 3) setActivePreset("3_trimesters")
                else if (parsed.periods?.length === 2) setActivePreset("2_semesters")
                else setActivePreset("custom")
            }
        } catch {
            // Silencioso
        }
    }, [storageKey])

    // Suma acumulada de ponderaciones
    const totalWeight = useMemo(() => {
        const sum = config.periods.reduce((acc, p) => acc + (Number(p.weightPercentage) || 0), 0)
        return Math.round(sum * 10) / 10
    }, [config.periods])

    const isExact100 = Math.abs(totalWeight - 100) < 0.01

    // Manejo de cambio de año
    const handleYearChange = (year: number) => {
        setConfig((prev) => {
            const yearDiff = year - prev.academicYear
            const adjustDateYear = (dateStr: string) => {
                if (!dateStr || dateStr.length < 4) return dateStr
                const currentY = parseInt(dateStr.slice(0, 4), 10)
                return `${currentY + yearDiff}${dateStr.slice(4)}`
            }

            return {
                ...prev,
                academicYear: year,
                startDate: adjustDateYear(prev.startDate),
                endDate: adjustDateYear(prev.endDate),
                periods: prev.periods.map((p) => ({
                    ...p,
                    startDate: adjustDateYear(p.startDate),
                    endDate: adjustDateYear(p.endDate),
                    gradingDeadline: adjustDateYear(p.gradingDeadline),
                })),
            }
        })
    }

    // Manejo de cambio de Calendario A / Calendario B
    const handleCalendarTypeChange = (calType: CalendarType) => {
        const year = config.academicYear
        if (calType === "A") {
            const start = `${year}-01-26`
            const end = `${year}-11-27`
            setConfig((prev) => ({
                ...prev,
                calendarType: "A",
                startDate: start,
                endDate: end,
                weeksCount: calculateEstimatedWeeks(start, end),
                periods: [
                    {
                        id: `p1_${Date.now()}`,
                        name: "Primer Periodo",
                        periodNumber: 1,
                        weightPercentage: 25,
                        startDate: `${year}-01-26`,
                        endDate: `${year}-04-10`,
                        gradingDeadline: `${year}-04-17`,
                        status: "open",
                    },
                    {
                        id: `p2_${Date.now()}`,
                        name: "Segundo Periodo",
                        periodNumber: 2,
                        weightPercentage: 25,
                        startDate: `${year}-04-13`,
                        endDate: `${year}-06-19`,
                        gradingDeadline: `${year}-06-26`,
                        status: "upcoming",
                    },
                    {
                        id: `p3_${Date.now()}`,
                        name: "Tercer Periodo",
                        periodNumber: 3,
                        weightPercentage: 25,
                        startDate: `${year}-07-07`,
                        endDate: `${year}-09-18`,
                        gradingDeadline: `${year}-09-25`,
                        status: "upcoming",
                    },
                    {
                        id: `p4_${Date.now()}`,
                        name: "Cuarto Periodo",
                        periodNumber: 4,
                        weightPercentage: 25,
                        startDate: `${year}-09-21`,
                        endDate: `${year}-11-27`,
                        gradingDeadline: `${year}-12-04`,
                        status: "upcoming",
                    },
                ],
            }))
            setActivePreset("4_bimonthly")
        } else {
            // Calendario B (Agosto a Junio siguiente año)
            const start = `${year}-08-17`
            const end = `${year + 1}-06-18`
            setConfig((prev) => ({
                ...prev,
                calendarType: "B",
                startDate: start,
                endDate: end,
                weeksCount: calculateEstimatedWeeks(start, end),
                periods: [
                    {
                        id: `p1_${Date.now()}`,
                        name: "Primer Periodo",
                        periodNumber: 1,
                        weightPercentage: 25,
                        startDate: `${year}-08-17`,
                        endDate: `${year}-10-30`,
                        gradingDeadline: `${year}-11-06`,
                        status: "open",
                    },
                    {
                        id: `p2_${Date.now()}`,
                        name: "Segundo Periodo",
                        periodNumber: 2,
                        weightPercentage: 25,
                        startDate: `${year}-11-03`,
                        endDate: `${year + 1}-01-29`,
                        gradingDeadline: `${year + 1}-02-05`,
                        status: "upcoming",
                    },
                    {
                        id: `p3_${Date.now()}`,
                        name: "Tercer Periodo",
                        periodNumber: 3,
                        weightPercentage: 25,
                        startDate: `${year + 1}-02-01`,
                        endDate: `${year + 1}-04-16`,
                        gradingDeadline: `${year + 1}-04-23`,
                        status: "upcoming",
                    },
                    {
                        id: `p4_${Date.now()}`,
                        name: "Cuarto Periodo",
                        periodNumber: 4,
                        weightPercentage: 25,
                        startDate: `${year + 1}-04-19`,
                        endDate: `${year + 1}-06-18`,
                        gradingDeadline: `${year + 1}-06-25`,
                        status: "upcoming",
                    },
                ],
            }))
            setActivePreset("4_bimonthly")
        }
    }

    // Aplicar preset de periodos
    const handleApplyPreset = (preset: PeriodPreset) => {
        setActivePreset(preset)
        const year = config.academicYear
        const isCalB = config.calendarType === "B"
        const y2 = isCalB ? year + 1 : year

        if (preset === "4_bimonthly") {
            const newPeriods: AcademicPeriodItem[] = [
                {
                    id: `p1_${Date.now()}`,
                    name: "Primer Periodo",
                    periodNumber: 1,
                    weightPercentage: 25,
                    startDate: isCalB ? `${year}-08-17` : `${year}-01-26`,
                    endDate: isCalB ? `${year}-10-30` : `${year}-04-10`,
                    gradingDeadline: isCalB ? `${year}-11-06` : `${year}-04-17`,
                    status: "open",
                },
                {
                    id: `p2_${Date.now()}`,
                    name: "Segundo Periodo",
                    periodNumber: 2,
                    weightPercentage: 25,
                    startDate: isCalB ? `${year}-11-03` : `${year}-04-13`,
                    endDate: isCalB ? `${y2}-01-29` : `${year}-06-19`,
                    gradingDeadline: isCalB ? `${y2}-02-05` : `${year}-06-26`,
                    status: "upcoming",
                },
                {
                    id: `p3_${Date.now()}`,
                    name: "Tercer Periodo",
                    periodNumber: 3,
                    weightPercentage: 25,
                    startDate: isCalB ? `${y2}-02-01` : `${year}-07-07`,
                    endDate: isCalB ? `${y2}-04-16` : `${year}-09-18`,
                    gradingDeadline: isCalB ? `${y2}-04-23` : `${year}-09-25`,
                    status: "upcoming",
                },
                {
                    id: `p4_${Date.now()}`,
                    name: "Cuarto Periodo",
                    periodNumber: 4,
                    weightPercentage: 25,
                    startDate: isCalB ? `${y2}-04-19` : `${year}-09-21`,
                    endDate: isCalB ? `${y2}-06-18` : `${year}-11-27`,
                    gradingDeadline: isCalB ? `${y2}-06-25` : `${year}-12-04`,
                    status: "upcoming",
                },
            ]
            setConfig((prev) => ({ ...prev, periods: newPeriods }))
        } else if (preset === "3_trimesters") {
            const newPeriods: AcademicPeriodItem[] = [
                {
                    id: `p1_${Date.now()}`,
                    name: "Primer Trimestre",
                    periodNumber: 1,
                    weightPercentage: 33.3,
                    startDate: isCalB ? `${year}-08-17` : `${year}-01-26`,
                    endDate: isCalB ? `${year}-11-27` : `${year}-05-08`,
                    gradingDeadline: isCalB ? `${year}-12-04` : `${year}-05-15`,
                    status: "open",
                },
                {
                    id: `p2_${Date.now()}`,
                    name: "Segundo Trimestre",
                    periodNumber: 2,
                    weightPercentage: 33.3,
                    startDate: isCalB ? `${year}-11-30` : `${year}-05-11`,
                    endDate: isCalB ? `${y2}-03-12` : `${year}-08-28`,
                    gradingDeadline: isCalB ? `${y2}-03-19` : `${year}-09-04`,
                    status: "upcoming",
                },
                {
                    id: `p3_${Date.now()}`,
                    name: "Tercer Trimestre",
                    periodNumber: 3,
                    weightPercentage: 33.4,
                    startDate: isCalB ? `${y2}-03-15` : `${year}-08-31`,
                    endDate: isCalB ? `${y2}-06-18` : `${year}-11-27`,
                    gradingDeadline: isCalB ? `${y2}-06-25` : `${year}-12-04`,
                    status: "upcoming",
                },
            ]
            setConfig((prev) => ({ ...prev, periods: newPeriods }))
        } else if (preset === "2_semesters") {
            const newPeriods: AcademicPeriodItem[] = [
                {
                    id: `p1_${Date.now()}`,
                    name: "Primer Semestre",
                    periodNumber: 1,
                    weightPercentage: 50,
                    startDate: isCalB ? `${year}-08-17` : `${year}-01-26`,
                    endDate: isCalB ? `${year}-01-22` : `${year}-06-19`,
                    gradingDeadline: isCalB ? `${year}-01-29` : `${year}-06-26`,
                    status: "open",
                },
                {
                    id: `p2_${Date.now()}`,
                    name: "Segundo Semestre",
                    periodNumber: 2,
                    weightPercentage: 50,
                    startDate: isCalB ? `${year}-01-25` : `${year}-07-07`,
                    endDate: isCalB ? `${year}-06-18` : `${year}-11-27`,
                    gradingDeadline: isCalB ? `${year}-06-25` : `${year}-12-04`,
                    status: "upcoming",
                },
            ]
            setConfig((prev) => ({ ...prev, periods: newPeriods }))
        }
    }

    // Distribuir equitativamente los pesos para sumar 100%
    const handleEqualizeWeights = () => {
        const count = config.periods.length
        if (count === 0) return

        const baseWeight = Math.floor((100 / count) * 10) / 10
        const remainder = Math.round((100 - baseWeight * count) * 10) / 10

        const updated = config.periods.map((p, idx) => {
            let assigned = baseWeight
            if (idx === count - 1) {
                assigned = Math.round((baseWeight + remainder) * 10) / 10
            }
            return {
                ...p,
                weightPercentage: assigned,
            }
        })

        setConfig((prev) => ({ ...prev, periods: updated }))
        sileo.success({
            title: "Ponderaciones equilibradas",
            description: `Se distribuyó el 100% equitativamente entre los ${count} periodos.`,
        })
    }

    // Agregar un periodo adicional
    const handleAddPeriod = () => {
        setActivePreset("custom")
        const nextNum = config.periods.length + 1
        const newPeriod: AcademicPeriodItem = {
            id: `period_${Date.now()}`,
            name: `Periodo ${nextNum}`,
            periodNumber: nextNum,
            weightPercentage: 0,
            startDate: config.startDate,
            endDate: config.endDate,
            gradingDeadline: config.endDate,
            status: "upcoming",
        }

        setConfig((prev) => ({
            ...prev,
            periods: [...prev.periods, newPeriod],
        }))
    }

    // Eliminar periodo
    const handleDeletePeriod = (id: string) => {
        if (config.periods.length <= 1) {
            sileo.error({
                title: "Acción no permitida",
                description: "El año escolar debe contener al menos un periodo académico.",
            })
            return
        }

        setActivePreset("custom")
        setConfig((prev) => ({
            ...prev,
            periods: prev.periods
                .filter((p) => p.id !== id)
                .map((p, index) => ({
                    ...p,
                    periodNumber: index + 1,
                })),
        }))
    }

    // Actualizar campo de un periodo
    const handleUpdatePeriod = (
        id: string,
        field: keyof AcademicPeriodItem,
        value: any
    ) => {
        setActivePreset("custom")
        setConfig((prev) => ({
            ...prev,
            periods: prev.periods.map((p) =>
                p.id === id ? { ...p, [field]: value } : p
            ),
        }))
    }

    // Guardar cambios
    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!isExact100) {
            sileo.error({
                title: "Ponderación incompleta",
                description: `La suma de los periodos debe ser exactamente 100%. Actualmente es de ${totalWeight}%.`,
            })
            return
        }

        setIsSaving(true)
        try {
            // Guardado en localStorage del workspace
            localStorage.setItem(storageKey, JSON.stringify(config))

            // Simulación asíncrona de sincronización con backend institucional
            await new Promise((resolve) => setTimeout(resolve, 350))

            sileo.success({
                title: "Temporalidad escolar guardada",
                description: `El año lectivo ${config.academicYear} y sus ${config.periods.length} periodos se han configurado exitosamente.`,
            })
        } catch {
            sileo.error({
                title: "Error al guardar",
                description: "Ocurrió un error al persistir la configuración.",
            })
        } finally {
            setIsSaving(false)
        }
    }

    // Restablecer valores
    const handleReset = () => {
        setConfig(DEFAULT_CONFIG)
        setActivePreset("4_bimonthly")
        localStorage.removeItem(storageKey)
        sileo.info({
            title: "Valores restablecidos",
            description: "Se restauró la configuración predeterminada de 4 periodos bimestrales.",
        })
    }

    return (
        <form onSubmit={handleSave} className="space-y-6">
            {/* Header Informativo y Resumen del Año */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <CalendarRange className="size-4 text-foreground shrink-0" />
                            <h2 className="text-base font-semibold text-foreground">
                                Año Escolar Lectivo & Vigencia Oficial
                            </h2>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Define el ciclo escolar activo, régimen de calendario, rango de semanas lectivas y la división en periodos de calificación.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge
                            variant="outline"
                            className={cn(
                                "text-xs font-medium border-border",
                                config.status === "in_progress"
                                    ? "bg-foreground/5 text-foreground"
                                    : config.status === "planning"
                                    ? "bg-muted text-muted-foreground"
                                    : "bg-muted text-muted-foreground"
                            )}
                        >
                            {config.status === "in_progress"
                                ? "Año en Curso (Activo)"
                                : config.status === "planning"
                                ? "En Planificación"
                                : "Ciclo Finalizado"}
                        </Badge>
                        <Badge variant="secondary" className="text-xs font-mono font-medium">
                            {config.calendarType === "A" ? "Calendario A" : "Calendario B"}
                        </Badge>
                    </div>
                </div>

                {/* Métricas clave en tarjetas minimalistas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 border-t border-border/70 text-xs">
                    <div className="p-3 rounded-md bg-muted/30 border border-border/60 space-y-0.5">
                        <span className="text-muted-foreground text-[11px] block">Año Activo</span>
                        <strong className="text-base font-semibold text-foreground font-mono">
                            {config.academicYear}
                        </strong>
                    </div>

                    <div className="p-3 rounded-md bg-muted/30 border border-border/60 space-y-0.5">
                        <span className="text-muted-foreground text-[11px] block">Periodos Definidos</span>
                        <strong className="text-base font-semibold text-foreground font-mono">
                            {config.periods.length}{" "}
                            <span className="text-xs font-normal text-muted-foreground">periodos</span>
                        </strong>
                    </div>

                    <div className="p-3 rounded-md bg-muted/30 border border-border/60 space-y-0.5">
                        <span className="text-muted-foreground text-[11px] block">Semanas Lectivas</span>
                        <strong className="text-base font-semibold text-foreground font-mono">
                            {config.weeksCount}{" "}
                            <span className="text-xs font-normal text-muted-foreground">semanas</span>
                        </strong>
                    </div>

                    <div className="p-3 rounded-md bg-muted/30 border border-border/60 space-y-0.5">
                        <span className="text-muted-foreground text-[11px] block">Ponderación Total</span>
                        <strong
                            className={cn(
                                "text-base font-semibold font-mono",
                                isExact100 ? "text-foreground" : "text-destructive"
                            )}
                        >
                            {totalWeight}%{" "}
                            <span className="text-xs font-normal text-muted-foreground">
                                {isExact100 ? "(Válido)" : "(Incompleto)"}
                            </span>
                        </strong>
                    </div>
                </div>
            </div>

            {/* Tarjeta 1: Parámetros Generales del Año Escolar */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-2xs space-y-4">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        1. Configuración General del Año Lectivo
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Establece las fechas de inicio y finalización del año escolar y el régimen de calendario.
                    </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                    {/* Año lectivo */}
                    <div className="space-y-1.5">
                        <Label htmlFor="school-year" className="text-xs font-medium text-foreground">
                            Año Escolar Lectivo <span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={String(config.academicYear)}
                            onValueChange={(val) => handleYearChange(parseInt(val, 10))}
                        >
                            <SelectTrigger id="school-year" className="bg-background/50">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {[2024, 2025, 2026, 2027, 2028, 2029].map((y) => (
                                    <SelectItem key={y} value={String(y)} className="text-xs">
                                        Año {y}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Tipo de Calendario */}
                    <div className="space-y-1.5">
                        <Label htmlFor="calendar-type" className="text-xs font-medium text-foreground">
                            Régimen de Calendario Escolar <span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={config.calendarType}
                            onValueChange={(val: CalendarType) => handleCalendarTypeChange(val)}
                        >
                            <SelectTrigger id="calendar-type" className="bg-background/50">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="A" className="text-xs">
                                    Calendario A (Febrero – Noviembre)
                                </SelectItem>
                                <SelectItem value="B" className="text-xs">
                                    Calendario B (Septiembre – Junio)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Estado del Año */}
                    <div className="space-y-1.5">
                        <Label htmlFor="year-status" className="text-xs font-medium text-foreground">
                            Estado del Año Escolar
                        </Label>
                        <Select
                            value={config.status}
                            onValueChange={(val: SchoolYearStatus) =>
                                setConfig((prev) => ({ ...prev, status: val }))
                            }
                        >
                            <SelectTrigger id="year-status" className="bg-background/50">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="in_progress" className="text-xs">
                                    En curso (Vigente oficial)
                                </SelectItem>
                                <SelectItem value="planning" className="text-xs">
                                    En planificación (Próximo ciclo)
                                </SelectItem>
                                <SelectItem value="closed" className="text-xs">
                                    Finalizado (Histórico cerrado)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 pt-1">
                    {/* Fecha de inicio general */}
                    <div className="space-y-1.5">
                        <Label htmlFor="start-date" className="text-xs font-medium text-foreground">
                            Fecha de Inicio General de Clases
                        </Label>
                        <Input
                            id="start-date"
                            type="date"
                            value={config.startDate}
                            onChange={(e) => {
                                const newStart = e.target.value
                                setConfig((prev) => ({
                                    ...prev,
                                    startDate: newStart,
                                    weeksCount: calculateEstimatedWeeks(newStart, prev.endDate),
                                }))
                            }}
                            className="bg-background/50 font-mono"
                        />
                    </div>

                    {/* Fecha de finalización general */}
                    <div className="space-y-1.5">
                        <Label htmlFor="end-date" className="text-xs font-medium text-foreground">
                            Fecha de Culminación de Clases
                        </Label>
                        <Input
                            id="end-date"
                            type="date"
                            value={config.endDate}
                            onChange={(e) => {
                                const newEnd = e.target.value
                                setConfig((prev) => ({
                                    ...prev,
                                    endDate: newEnd,
                                    weeksCount: calculateEstimatedWeeks(prev.startDate, newEnd),
                                }))
                            }}
                            className="bg-background/50 font-mono"
                        />
                    </div>

                    {/* Semanas lectivas estimadas */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="weeks-count" className="text-xs font-medium text-foreground">
                                Semanas Lectivas Estimadas
                            </Label>
                            <span className="text-[10px] text-muted-foreground">Min. 40 (Ley 115)</span>
                        </div>
                        <Input
                            id="weeks-count"
                            type="number"
                            min={1}
                            max={52}
                            value={config.weeksCount}
                            onChange={(e) =>
                                setConfig((prev) => ({
                                    ...prev,
                                    weeksCount: parseInt(e.target.value, 10) || 40,
                                }))
                            }
                            className="bg-background/50 font-mono"
                        />
                    </div>
                </div>

                {/* Nota informativa marco normativo */}
                <div className="p-3 rounded-md bg-muted/20 border border-border/70 flex items-start gap-2.5 text-xs text-muted-foreground">
                    <Info className="size-4 shrink-0 mt-0.5 text-muted-foreground" />
                    <span>
                        Conforme al <strong className="text-foreground">Decreto 1075 de 2015</strong> y la Ley General de Educación, el calendario escolar debe constar de mínimo 40 semanas de trabajo académico con estudiantes, distribuidas en periodos evaluativos definidos en el SIEE institucional.
                    </span>
                </div>
            </div>

            {/* Tarjeta 2: Estructura y División de Periodos Académicos */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            2. División de Periodos Académicos
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Establece el número de cortes evaluativos, sus ponderaciones porcentuales y los rangos de fechas con fecha límite de digitación.
                        </p>
                    </div>

                    {/* Presets rápidos */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <Button
                            type="button"
                            variant={activePreset === "4_bimonthly" ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleApplyPreset("4_bimonthly")}
                            className="text-xs h-8 px-2.5 gap-1"
                        >
                            <span>4 Periodos (25% c/u)</span>
                        </Button>
                        <Button
                            type="button"
                            variant={activePreset === "3_trimesters" ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleApplyPreset("3_trimesters")}
                            className="text-xs h-8 px-2.5 gap-1"
                        >
                            <span>3 Trimestres</span>
                        </Button>
                        <Button
                            type="button"
                            variant={activePreset === "2_semesters" ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleApplyPreset("2_semesters")}
                            className="text-xs h-8 px-2.5 gap-1"
                        >
                            <span>2 Semestres (50% c/u)</span>
                        </Button>
                    </div>
                </div>

                {/* Barra de validación y suma de ponderaciones */}
                <div className="rounded-lg border border-border p-3.5 bg-muted/20 space-y-2">
                    <div className="flex items-center justify-between text-xs flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground font-medium">
                                Total acumulado de ponderaciones:
                            </span>
                            <strong
                                className={cn(
                                    "font-mono text-sm font-semibold",
                                    isExact100
                                        ? "text-foreground"
                                        : totalWeight > 100
                                        ? "text-destructive"
                                        : "text-amber-600 dark:text-amber-400"
                                )}
                            >
                                {totalWeight}%
                            </strong>
                            <span className="text-muted-foreground">/ 100%</span>
                        </div>

                        <div className="flex items-center gap-2">
                            {isExact100 ? (
                                <Badge
                                    variant="secondary"
                                    className="text-[10px] font-normal gap-1 border-border"
                                >
                                    <CheckCircle2 className="size-3 text-foreground" />
                                    <span>Ponderación exacta (100%)</span>
                                </Badge>
                            ) : totalWeight < 100 ? (
                                <Badge
                                    variant="outline"
                                    className="text-[10px] font-normal gap-1 border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/5"
                                >
                                    <AlertCircle className="size-3" />
                                    <span>Faltan {(100 - totalWeight).toFixed(1)}%</span>
                                </Badge>
                            ) : (
                                <Badge
                                    variant="outline"
                                    className="text-[10px] font-normal gap-1 border-destructive/40 text-destructive bg-destructive/5"
                                >
                                    <AlertTriangle className="size-3" />
                                    <span>Excede por {(totalWeight - 100).toFixed(1)}%</span>
                                </Badge>
                            )}

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleEqualizeWeights}
                                className="h-7 text-xs px-2 gap-1 border-border"
                                title="Reparte el 100% de manera uniforme entre todos los periodos"
                            >
                                <Percent className="size-3 text-muted-foreground" />
                                <span>Distribuir equitativamente</span>
                            </Button>
                        </div>
                    </div>

                    {/* Barra visual de progreso */}
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                            className={cn(
                                "h-full transition-all duration-300 rounded-full",
                                isExact100
                                    ? "bg-primary"
                                    : totalWeight > 100
                                    ? "bg-destructive"
                                    : "bg-amber-500"
                            )}
                            style={{ width: `${Math.min(totalWeight, 100)}%` }}
                        />
                    </div>
                </div>

                {/* Lista de periodos interactiva */}
                <div className="space-y-3">
                    {config.periods.map((period, index) => (
                        <div
                            key={period.id}
                            className="p-4 rounded-lg border border-border bg-card hover:bg-muted/10 transition-colors space-y-3"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                    <span className="size-7 rounded-full border border-border bg-muted/60 text-foreground text-xs font-semibold flex items-center justify-center shrink-0">
                                        {index + 1}
                                    </span>
                                    <Input
                                        value={period.name}
                                        onChange={(e) =>
                                            handleUpdatePeriod(period.id, "name", e.target.value)
                                        }
                                        placeholder={`Periodo ${index + 1}`}
                                        className="font-medium max-w-xs bg-background/60"
                                    />
                                </div>

                                <div className="flex items-center gap-3 flex-wrap">
                                    {/* Estado del periodo */}
                                    <div className="flex items-center gap-1.5">
                                        <Select
                                            value={period.status}
                                            onValueChange={(val: PeriodStatus) =>
                                                handleUpdatePeriod(period.id, "status", val)
                                            }
                                        >
                                            <SelectTrigger className="w-32 bg-background/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="open" className="text-xs">
                                                    <span className="flex items-center gap-1.5">
                                                        <Unlock className="size-3 text-foreground" />
                                                        <span>Abierto</span>
                                                    </span>
                                                </SelectItem>
                                                <SelectItem value="upcoming" className="text-xs">
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock className="size-3 text-muted-foreground" />
                                                        <span>Próximo</span>
                                                    </span>
                                                </SelectItem>
                                                <SelectItem value="closed" className="text-xs">
                                                    <span className="flex items-center gap-1.5">
                                                        <Lock className="size-3 text-muted-foreground" />
                                                        <span>Cerrado</span>
                                                    </span>
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Ponderación % */}
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs text-muted-foreground font-medium">
                                            Peso:
                                        </span>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                min={0}
                                                max={100}
                                                step={0.1}
                                                value={period.weightPercentage}
                                                onChange={(e) =>
                                                    handleUpdatePeriod(
                                                        period.id,
                                                        "weightPercentage",
                                                        parseFloat(e.target.value) || 0
                                                    )
                                                }
                                                className="w-20 text-right pr-6 font-mono font-semibold bg-background/60"
                                            />
                                            <span className="absolute right-2 top-2 text-xs text-muted-foreground">
                                                %
                                            </span>
                                        </div>
                                    </div>

                                    {/* Botón eliminar */}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDeletePeriod(period.id)}
                                        disabled={config.periods.length <= 1}
                                        className="size-8 text-muted-foreground hover:text-destructive transition-colors"
                                        title="Eliminar este periodo"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            </div>

                            {/* Fechas del periodo */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2.5 border-t border-border/60">
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                                        <Calendar className="size-3" />
                                        <span>Fecha Inicio de Clases</span>
                                    </Label>
                                    <Input
                                        type="date"
                                        value={period.startDate}
                                        onChange={(e) =>
                                            handleUpdatePeriod(period.id, "startDate", e.target.value)
                                        }
                                        className="bg-background/50 font-mono px-2"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                                        <Calendar className="size-3" />
                                        <span>Fecha Cierre de Clases</span>
                                    </Label>
                                    <Input
                                        type="date"
                                        value={period.endDate}
                                        onChange={(e) =>
                                            handleUpdatePeriod(period.id, "endDate", e.target.value)
                                        }
                                        className="bg-background/50 font-mono px-2"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                                            <CalendarCheck className="size-3 text-foreground" />
                                            <span>Fecha Límite Notas Docentes</span>
                                        </Label>
                                        <span className="text-[10px] text-muted-foreground">Plazo</span>
                                    </div>
                                    <Input
                                        type="date"
                                        value={period.gradingDeadline}
                                        onChange={(e) =>
                                            handleUpdatePeriod(
                                                period.id,
                                                "gradingDeadline",
                                                e.target.value
                                            )
                                        }
                                        className="bg-background/50 font-mono px-2"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Botón para añadir periodo */}
                <div className="pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddPeriod}
                        disabled={config.periods.length >= 6}
                        className="text-xs h-8 gap-1.5 border-dashed border-border"
                    >
                        <Plus className="size-3.5" />
                        <span>Añadir Periodo Evaluativo</span>
                    </Button>
                </div>
            </div>

            {/* Tarjeta 3: Políticas de Temporalidad y Calificaciones */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-2xs space-y-4 text-xs">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        3. Políticas Institucionales de Temporalidad
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Reglas automáticas de cierre de planillas y permisos de edición para los docentes.
                    </p>
                </div>

                <div className="divide-y divide-border/60">
                    <div className="flex items-center justify-between py-3">
                        <div className="space-y-0.5 pr-4">
                            <p className="font-medium text-foreground">
                                Modificación extemporánea de notas tras el cierre
                            </p>
                            <p className="text-muted-foreground">
                                Permite a los docentes solicitar o registrar ajustes de calificaciones después de vencida la fecha límite del periodo.
                            </p>
                        </div>
                        <Switch
                            checked={config.allowPostClosureEdits}
                            onCheckedChange={(checked) =>
                                setConfig((prev) => ({ ...prev, allowPostClosureEdits: checked }))
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between py-3">
                        <div className="space-y-0.5 pr-4">
                            <p className="font-medium text-foreground">
                                Cierre automático de planillas al cumplirse la fecha límite
                            </p>
                            <p className="text-muted-foreground">
                                Bloquea automáticamente la digitación de calificaciones a las 23:59 del día fijado como plazo límite del periodo.
                            </p>
                        </div>
                        <Switch
                            checked={config.autoCloseOnDeadline}
                            onCheckedChange={(checked) =>
                                setConfig((prev) => ({ ...prev, autoCloseOnDeadline: checked }))
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between py-3">
                        <div className="space-y-0.5 pr-4">
                            <p className="font-medium text-foreground">
                                Notificaciones preventivas a docentes
                            </p>
                            <p className="text-muted-foreground">
                                Envía recordatorios automáticos por correo e interfaz a los docentes 5 días antes del vencimiento del periodo.
                            </p>
                        </div>
                        <Switch
                            checked={config.notifyBeforeDeadline}
                            onCheckedChange={(checked) =>
                                setConfig((prev) => ({ ...prev, notifyBeforeDeadline: checked }))
                            }
                        />
                    </div>
                </div>
            </div>

            {/* Barra de Acciones Inferior */}
            <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                    className="text-xs h-9 gap-1.5"
                >
                    <RotateCcw className="size-3.5" />
                    <span>Restablecer Predeterminados</span>
                </Button>

                <div className="flex items-center gap-2">
                    <Button
                        type="submit"
                        size="sm"
                        disabled={isSaving || !isExact100}
                        className="text-xs h-9 gap-1.5"
                    >
                        <Save className="size-3.5" />
                        <span>{isSaving ? "Guardando..." : "Guardar Configuración de Temporalidad"}</span>
                    </Button>
                </div>
            </div>
        </form>
    )
}
