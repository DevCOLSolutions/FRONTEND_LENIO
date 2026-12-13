"use client"

import React, { useState, useEffect } from "react"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { CalendarRange, Sparkles, SlidersHorizontal, CalendarCheck, Clock } from "lucide-react"
import { DatePicker } from "@/components/ui/date-picker"
import { cn } from "@workspace/ui/lib/utils"
import { Badge } from "@workspace/ui/components/badge"
import { ConfigureWorkspaceCalendarTemplateDialog } from "./configure-workspace-calendar-template-dialog"
import type {
    CalendarType,
    AcademicYearStatus,
    PeriodPreset,
    CreateAcademicYearPayload,
    AcademicPeriodItem,
} from "@/types/academic-year"
import {
    calculateEstimatedWeeks,
    useWorkspaceCalendarTemplate,
} from "@/hooks/academic/use-academic-years"
import { sileo } from "sileo"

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

interface CreateAcademicYearDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onCreate: (payload: CreateAcademicYearPayload) => Promise<void> | void
}

export function CreateAcademicYearDialog({
    open,
    onOpenChange,
    onCreate,
}: CreateAcademicYearDialogProps) {
    const nextYear = new Date().getFullYear() + 1

    const [name, setName] = useState(String(nextYear))
    const [yearNumber, setYearNumber] = useState(nextYear)
    const [calendarType, setCalendarType] = useState<CalendarType>("A")
    const [status, setStatus] = useState<AcademicYearStatus>("planning")
    const [isCurrentActive, setIsCurrentActive] = useState(false)
    const [startDate, setStartDate] = useState(`${nextYear}-01-25`)
    const [endDate, setEndDate] = useState(`${nextYear}-11-26`)
    const [preset, setPreset] = useState<PeriodPreset>("4_bimonthly")
    const [periodSetupType, setPeriodSetupType] = useState<"institutional_template" | "custom">("custom")
    const [isConfigTemplateOpen, setIsConfigTemplateOpen] = useState(false)
    const [templatePeriods, setTemplatePeriods] = useState<AcademicPeriodItem[]>([])

    const { template: wsTemplate } = useWorkspaceCalendarTemplate()

    // Sincronizar fechas de periodos según la plantilla institucional y las fechas oficiales del año
    useEffect(() => {
        if (!startDate || !endDate || new Date(startDate) >= new Date(endDate)) return

        const templateItems = wsTemplate?.periods && wsTemplate.periods.length > 0
            ? wsTemplate.periods
            : [
                { name: "Primer Periodo", periodNumber: 1, weightPercentage: 25 },
                { name: "Segundo Periodo", periodNumber: 2, weightPercentage: 25 },
                { name: "Tercer Periodo", periodNumber: 3, weightPercentage: 25 },
                { name: "Cuarto Periodo", periodNumber: 4, weightPercentage: 25 },
            ]

        const distributed = computeDistributedDates(startDate, endDate, templateItems.length)

        setTemplatePeriods(
            templateItems.map((item, idx) => ({
                id: `p_tpl_${idx + 1}`,
                name: item.name,
                periodNumber: idx + 1,
                weightPercentage: Number(item.weightPercentage) || 25,
                startDate: distributed[idx]?.start || startDate,
                endDate: distributed[idx]?.end || endDate,
                gradingDeadline: distributed[idx]?.deadline || endDate,
                status: "upcoming",
            }))
        )
    }, [startDate, endDate, wsTemplate])

    const handleUpdateTemplatePeriod = (
        index: number,
        field: keyof AcademicPeriodItem,
        val: unknown
    ) => {
        setTemplatePeriods((prev) => {
            const next = [...prev]
            if (next[index]) {
                next[index] = { ...next[index], [field]: val }
            }
            return next
        })
    }

    const totalTemplateWeight = templatePeriods.reduce(
        (sum, p) => sum + (Number(p.weightPercentage) || 0),
        0
    )

    // Ajustar fechas por defecto al cambiar tipo de calendario o año
    const handleCalendarTypeChange = (cal: CalendarType) => {
        setCalendarType(cal)
        if (cal === "A") {
            setStartDate(`${yearNumber}-01-25`)
            setEndDate(`${yearNumber}-11-26`)
        } else {
            setStartDate(`${yearNumber}-08-16`)
            setEndDate(`${yearNumber + 1}-06-18`)
            if (name === String(yearNumber)) {
                setName(`${yearNumber}-${yearNumber + 1}`)
            }
        }
    }

    const handleYearNumberChange = (num: number) => {
        setYearNumber(num)
        if (isNaN(num) || num < 1900 || num > 2200) return
        const oldPrefix = String(yearNumber)
        if (name === oldPrefix) {
            setName(calendarType === "B" ? `${num}-${num + 1}` : String(num))
        }
        if (calendarType === "A") {
            setStartDate(`${num}-01-25`)
            setEndDate(`${num}-11-26`)
        } else {
            setStartDate(`${num}-08-16`)
            setEndDate(`${num + 1}-06-18`)
        }
    }

    const estimatedWeeks = calculateEstimatedWeeks(startDate, endDate)

    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!name.trim()) {
            sileo.error({
                title: "El nombre o denominación del año es obligatorio.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (new Date(startDate) >= new Date(endDate)) {
            sileo.error({
                title: "La fecha de inicio debe ser anterior a la de finalización.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (periodSetupType === "institutional_template") {
            for (let i = 0; i < templatePeriods.length; i++) {
                const p = templatePeriods[i]!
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

                if (new Date(p.startDate) < new Date(startDate) || new Date(p.endDate) > new Date(endDate)) {
                    sileo.error({
                        title: "Fechas fuera de la vigencia del año",
                        description: `Las fechas de ${p.name} deben estar dentro del rango oficial del año escolar (${startDate} — ${endDate}).`,
                        fill: "black",
                        styles: {
                            title: "text-white!",
                            description: "text-white/75!",
                        },
                    })
                    return
                }

                if (i > 0) {
                    const prev = templatePeriods[i - 1]!
                    if (new Date(p.startDate) < new Date(prev.endDate)) {
                        sileo.error({
                            title: "Superposición de periodos",
                            description: `${p.name} no puede iniciar antes de que finalice ${prev.name} (${prev.endDate}).`,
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
        }

        setIsSubmitting(true)
        try {
            await onCreate({
                name: name.trim(),
                yearNumber,
                calendarType,
                status,
                isCurrentActive,
                startDate,
                endDate,
                preset,
                periodSetupType,
                periods: periodSetupType === "institutional_template" ? templatePeriods : undefined,
            })

            sileo.success({
                title: `Año lectivo ${name.trim()} creado`,
                description: "Haz clic en el año escolar para ver los detalles o configurar sus periodos.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })

            onOpenChange(false)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al registrar el año lectivo."
            sileo.error({
                title: "No se pudo crear el año",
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
            <DialogContent className="min-w-lg w-[92vw] max-h-[88vh]">
                <DialogHeader className="">
                    <DialogTitle className="">
                        Crea un nuevo año escolar
                    </DialogTitle>
                    <DialogDescription className="">
                        Ingresa los datos básicos y define la estructura de periodos de tu nuevo año escolar.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto py-3 space-y-4">
                        {/* Fila 1: Denominación y Año numérico */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="">
                                    Nombre del año escolar <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Ej. 2027 o 2026-2027"
                                    className=""
                                    required
                                />
                                <p className="text-[11px] text-muted-foreground">
                                    Visible en certificados y listas
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="">
                                    Año base <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    type="number"
                                    min={2015}
                                    max={2500}
                                    value={yearNumber}
                                    onChange={(e) => handleYearNumberChange(parseInt(e.target.value, 10) || nextYear)}
                                    className=""
                                    required
                                />
                                <p className="text-[11px] text-muted-foreground">
                                    Índice temporal del ciclo
                                </p>
                            </div>
                        </div>

                        {/* Fila 2: Fechas de Vigencia */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-foreground">
                                    Fecha de inicio oficial <span className="text-destructive">*</span>
                                </Label>
                                <DatePicker
                                    value={startDate}
                                    onChange={setStartDate}
                                    placeholder="Seleccionar fecha"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-foreground">
                                    Fecha de cierre oficial <span className="text-destructive">*</span>
                                </Label>
                                <DatePicker
                                    value={endDate}
                                    onChange={setEndDate}
                                    placeholder="Seleccionar fecha"
                                />
                            </div>
                        </div>

                        {/* Fila 3: Estado y Duración estimada */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-foreground">
                                    Estado inicial <span className="text-destructive">*</span>
                                </Label>
                                <Select
                                    value={status}
                                    onValueChange={(v) => setStatus(v as AcademicYearStatus)}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="planning">
                                            En planeación <span className="text-muted-foreground text-xs">(Preparación)</span>
                                        </SelectItem>
                                        <SelectItem value="active">
                                            En curso <span className="text-muted-foreground text-xs">(Activo ahora)</span>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">
                                    Duración estimada
                                </Label>
                                <div className="h-9 px-3 rounded-md border border-border bg-muted/30 flex items-center text-xs text-foreground font-medium">
                                    {estimatedWeeks > 0 ? `${estimatedWeeks} semanas lectivas` : "Define las fechas de inicio y fin"}
                                </div>
                            </div>
                        </div>

                        {/* Fila 4: Elección de configuración de Periodos */}
                        <div className="space-y-2 pt-2 border-t border-border">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-medium text-foreground">
                                    Definición de periodos escolares
                                </Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsConfigTemplateOpen(true)}
                                    className="h-6 text-[11px] gap-1 px-2 text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                    <SlidersHorizontal className="size-3" />
                                    <span>Modificar plantilla oficial</span>
                                </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setPeriodSetupType("custom")}
                                    className={cn(
                                        "rounded-lg border p-3 text-left transition-all cursor-pointer space-y-1 relative",
                                        periodSetupType === "custom"
                                            ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                                            : "border-border bg-card text-muted-foreground hover:bg-muted/40"
                                    )}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-foreground">Personalizada</span>
                                        {periodSetupType === "custom" && (
                                            <span className="size-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                    <p className="text-[11px] text-muted-foreground leading-snug">
                                        Crear sin periodos predefinidos para elegirlos o definirlos dentro del año.
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPeriodSetupType("institutional_template")}
                                    className={cn(
                                        "rounded-lg border p-3 text-left transition-all cursor-pointer space-y-1 relative",
                                        periodSetupType === "institutional_template"
                                            ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                                            : "border-border bg-card text-muted-foreground hover:bg-muted/40"
                                    )}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-foreground">Plantilla institucional</span>
                                        <div className="flex items-center gap-1.5">
                                            <Sparkles className="size-3 text-primary" />
                                            {periodSetupType === "institutional_template" && (
                                                <span className="size-2 rounded-full bg-primary" />
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground leading-snug">
                                        Aplica la plantilla oficial del colegio ajustada a las fechas del año.
                                    </p>
                                    <div className="pt-1">
                                        <span
                                            role="button"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                setIsConfigTemplateOpen(true)
                                            }}
                                            className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline font-medium"
                                        >
                                            <SlidersHorizontal className="size-2.5" />
                                            Modificar plantilla oficial
                                        </span>
                                    </div>
                                </button>
                            </div>

                            {/* Periodos de la Plantilla Institucional con Selectores de Fechas */}
                            {periodSetupType === "institutional_template" && (
                                <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-3 mt-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="size-3.5 text-primary" />
                                            <span className="text-xs font-semibold text-foreground">
                                                Fechas de los periodos según la plantilla oficial
                                            </span>
                                        </div>
                                        <Badge variant="outline" className="text-[11px] font-mono">
                                            {templatePeriods.length} periodos • {totalTemplateWeight}%
                                        </Badge>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        Ajusta las fechas de inicio, finalización y límites de notas de cada periodo institucional para el año escolar {name || yearNumber}.
                                    </p>

                                    <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                                        {templatePeriods.map((period, index) => (
                                            <div
                                                key={period.id}
                                                className="rounded-lg border border-border bg-card p-3 space-y-2.5"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <span className="size-5 rounded-full bg-muted text-muted-foreground font-mono text-[11px] font-semibold flex items-center justify-center border border-border">
                                                            {index + 1}
                                                        </span>
                                                        <span className="text-xs font-semibold text-foreground">
                                                            {period.name}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                                                        {period.weightPercentage}%
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] text-muted-foreground">
                                                            Inicio <span className="text-destructive">*</span>
                                                        </Label>
                                                        <DatePicker
                                                            value={period.startDate}
                                                            onChange={(d) => handleUpdateTemplatePeriod(index, "startDate", d)}
                                                            placeholder="Inicio"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] text-muted-foreground">
                                                            Cierre <span className="text-destructive">*</span>
                                                        </Label>
                                                        <DatePicker
                                                            value={period.endDate}
                                                            onChange={(d) => handleUpdateTemplatePeriod(index, "endDate", d)}
                                                            placeholder="Cierre"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] text-muted-foreground">
                                                            Límite notas
                                                        </Label>
                                                        <DatePicker
                                                            value={period.gradingDeadline || ""}
                                                            onChange={(d) => handleUpdateTemplatePeriod(index, "gradingDeadline", d || undefined)}
                                                            placeholder="Límite notas"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="p-4 border-t border-border bg-muted/20 flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-xs cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isSubmitting}
                            className="text-xs cursor-pointer font-medium"
                        >
                            {isSubmitting ? "Creando..." : "Crear año escolar"}
                        </Button>
                    </DialogFooter>
                </form>

                <ConfigureWorkspaceCalendarTemplateDialog
                    open={isConfigTemplateOpen}
                    onOpenChange={setIsConfigTemplateOpen}
                />
            </DialogContent>
        </Dialog>
    )
}
