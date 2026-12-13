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
import { Switch } from "@workspace/ui/components/switch"
import {
    CalendarRange,
    Calendar,
    Clock,
    Layers,
    SlidersHorizontal,
    Plus,
    Trash2,
    CheckCircle2,
    AlertCircle,
    RotateCcw,
    Loader2,
    CalendarCheck,
    Lock,
} from "lucide-react"
import { DatePicker } from "@/components/ui/date-picker"
import { cn } from "@workspace/ui/lib/utils"
import type { AcademicYear, CalendarType, AcademicPeriodItem } from "@/types/academic-year"
import { calculateEstimatedWeeks } from "@/hooks/academic/use-academic-years"
import { sileo } from "sileo"

type EditTabId = "general" | "periods" | "grading"

interface EditAcademicYearDialogProps {
    year: AcademicYear | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onUpdate: (
        id: string,
        payload: {
            name: string
            startDate: string
            endDate: string
            calendarType: CalendarType
            description: string | null
        }
    ) => Promise<void> | void
    periods?: AcademicPeriodItem[]
    onSavePeriods?: (periods: AcademicPeriodItem[]) => Promise<void> | void
}

const TABS: { id: EditTabId; label: string; shortDesc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
        id: "general",
        label: "General y fechas",
        shortDesc: "Vigencia y denominación",
        icon: Calendar,
    },
    {
        id: "periods",
        label: "Estructura de periodos",
        shortDesc: "Fechas, ponderación y periodos",
        icon: Layers,
    },
    {
        id: "grading",
        label: "Límites de calificaciones",
        shortDesc: "Plazos de notas y políticas",
        icon: SlidersHorizontal,
    },
]

export function EditAcademicYearDialog({
    year,
    open,
    onOpenChange,
    onUpdate,
    periods = [],
    onSavePeriods,
}: EditAcademicYearDialogProps) {
    const [tab, setTab] = useState<EditTabId>("general")
    const [name, setName] = useState("")
    const [yearNumber, setYearNumber] = useState(2026)
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [description, setDescription] = useState("")
    const [localPeriods, setLocalPeriods] = useState<AcademicPeriodItem[]>([])
    const [autoCloseOnDeadline, setAutoCloseOnDeadline] = useState(true)
    const [allowPostClosureEdits, setAllowPostClosureEdits] = useState(false)
    const [notifyBeforeDeadline, setNotifyBeforeDeadline] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (year && open) {
            setName(year.name || "")
            setYearNumber(year.yearNumber || new Date().getFullYear())
            setStartDate(year.startDate || "")
            setEndDate(year.endDate || "")
            setDescription(year.description || "")
            setLocalPeriods((periods || []).map((p) => ({ ...p })))
        }
    }, [year, open, periods])

    const estimatedWeeks = calculateEstimatedWeeks(startDate, endDate)

    // Suma acumulada de ponderaciones
    const totalWeight = useMemo(() => {
        const sum = localPeriods.reduce((acc, p) => acc + (Number(p.weightPercentage) || 0), 0)
        return Math.round(sum * 10) / 10
    }, [localPeriods])

    const isWeightValid = Math.abs(totalWeight - 100) < 0.01

    if (!year) return null

    const isYearClosed = year.status === "closed" || year.status === "archived"

    // Redistribuir equitativamente ponderaciones al 100%
    const handleRedistributeWeights = () => {
        if (localPeriods.length === 0) return
        const n = localPeriods.length
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        setLocalPeriods((prev) =>
            prev.map((p, idx) => ({
                ...p,
                weightPercentage: idx === n - 1 ? Math.round((baseWeight + remainder) * 10) / 10 : baseWeight,
            }))
        )
    }

    // Agregar un nuevo periodo escolar
    const handleAddPeriod = () => {
        const nextNum = localPeriods.length + 1
        const ordinalNames = ["Primer", "Segundo", "Tercer", "Cuarto", "Quinto", "Sexto", "Séptimo", "Octavo"]
        const periodName = `${ordinalNames[nextNum - 1] || `${nextNum}°`} Periodo`

        // Distribuir equitativamente
        const n = nextNum
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        const updated = localPeriods.map((p) => ({
            ...p,
            weightPercentage: baseWeight,
        }))

        const newPeriod: AcademicPeriodItem = {
            id: `p_${Date.now()}_${nextNum}`,
            name: periodName,
            periodNumber: nextNum,
            weightPercentage: Math.round((baseWeight + remainder) * 10) / 10,
            startDate: startDate || `${yearNumber}-01-26`,
            endDate: endDate || `${yearNumber}-11-20`,
            gradingDeadline: undefined,
            status: "upcoming",
        }

        setLocalPeriods([...updated, newPeriod])
    }

    // Eliminar un periodo
    const handleRemovePeriod = (id: string) => {
        if (localPeriods.length <= 1) {
            sileo.error({
                title: "Debe existir al menos un periodo escolar.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        const filtered = localPeriods.filter((p) => p.id !== id)
        const n = filtered.length
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        setLocalPeriods(
            filtered.map((p, idx) => ({
                ...p,
                periodNumber: idx + 1,
                weightPercentage: idx === n - 1 ? Math.round((baseWeight + remainder) * 10) / 10 : baseWeight,
            }))
        )
    }

    // Actualizar campo de un periodo
    const handleUpdatePeriod = (id: string, field: keyof AcademicPeriodItem, val: unknown) => {
        setLocalPeriods((prev) =>
            prev.map((p) => (p.id === id ? { ...p, [field]: val } : p))
        )
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (isYearClosed) {
            sileo.error({
                title: "Año escolar cerrado",
                description: "Este ciclo lectivo está cerrado y se encuentra en modo de solo lectura.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (!name.trim()) {
            sileo.error({
                title: "El nombre del año escolar es obligatorio.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (!startDate || !endDate) {
            sileo.error({
                title: "Las fechas de inicio y cierre son obligatorias.",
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

        if (localPeriods.length > 0 && !isWeightValid) {
            sileo.error({
                title: "Ponderaciones incompletas",
                description: `La suma de ponderaciones de los periodos debe dar exactamente 100% (actual: ${totalWeight}%).`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            setTab("periods")
            return
        }

        setIsSubmitting(true)
        try {
            // 1. Actualizar metadatos del año
            await onUpdate(year.id, {
                name: name.trim(),
                startDate,
                endDate,
                calendarType: year.calendarType || "A",
                description: description.trim() || null,
            })

            // 2. Si hay periodos, guardarlos con sus fechas y límites de notas
            if (onSavePeriods && localPeriods.length > 0) {
                await onSavePeriods(localPeriods)
            }

            sileo.success({
                title: "Año escolar actualizado",
                description: `Se guardaron los cambios del ciclo escolar ${name}.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al actualizar el año escolar."
            sileo.error({
                title: "No se pudo actualizar",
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
            <DialogContent className="min-w-7xl w-[94vw] h-[86vh]  rounded-lg flex flex-col min-h-0 overflow-hidden">
                {/* Cabecera del Diálogo */}
                <DialogHeader className="">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="flex items-center gap-2">
                            <span>Ajustes del Año Escolar {name || year.name}</span>
                            {isYearClosed && (
                                <Badge variant="outline" className="text-xs text-muted-foreground border-border gap-1 font-normal">
                                    <Lock className="size-3" />
                                    Solo lectura
                                </Badge>
                            )}
                        </DialogTitle>
                    </div>
                    <DialogDescription className="">
                        {isYearClosed
                            ? "Este ciclo lectivo está concluido y archivado. Toda su configuración se visualiza en modo de solo lectura."
                            : "Modifica la vigencia oficial, la estructura de periodos y los plazos de calificaciones."}
                    </DialogDescription>
                </DialogHeader>

                {/* Formulario Principal con Sidebar Vertical */}
                <form onSubmit={handleSubmit} noValidate className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 flex min-h-0 overflow-hidden">
                        {/* Sidebar lateral vertical */}
                        <aside className="w-60 
                         shrink-0 border-r border-border py-4 pr-4 flex flex-col justify-between overflow-y-auto bg-muted/15">
                            <div className="space-y-1.5">
                                <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-2.5 pb-1">
                                    Configuración
                                </div>
                                {TABS.map((item) => {
                                    const isTabActive = tab === item.id
                                    const Icon = item.icon
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setTab(item.id)}
                                            className={cn(
                                                "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer border",
                                                isTabActive
                                                    ? "bg-background text-foreground border-border shadow-2xs font-medium"
                                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border-transparent"
                                            )}
                                        >
                                            <Icon className={cn("size-4 shrink-0", isTabActive ? "text-primary" : "text-muted-foreground")} />
                                            <div className="min-w-0">
                                                <div className="text-xs truncate leading-none">
                                                    {item.label}
                                                </div>
                                                <div className="text-[10px] text-muted-foreground truncate mt-1">
                                                    {item.shortDesc}
                                                </div>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>

                            {/* Resumen del Ciclo en pie del Sidebar */}
                            <div className="p-3 rounded-lg border border-border bg-card/70 space-y-1.5 text-[11px]">
                                <div className="font-medium">Resumen del año escolar</div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Periodos:</span>
                                    <span className="font-semibold text-foreground">{localPeriods.length}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Ponderación:</span>
                                    <span className={cn("font-semibold font-mono", isWeightValid ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")}>
                                        {totalWeight}%
                                    </span>
                                </div>
                            </div>
                        </aside>

                        {/* Panel de Contenido Activo */}
                        <main className="flex-1 min-w-0 overflow-y-auto p-6 space-y-5">
                            {/* Pestaña 1: General y Fechas */}
                            {tab === "general" && (
                                <div className="space-y-4 max-w-2xl">
                                    <div className="space-y-1">
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Denominación y Vigencia Oficial
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Establece el nombre formal del año lectivo y las fechas de apertura y cierre institucional.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="edit-name" className="text-xs font-medium">
                                                Nombre del año escolar <span className="text-destructive">*</span>
                                            </Label>
                                            <Input
                                                id="edit-name"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Ej: 2026 o 2026-2027"
                                                className=""
                                                required
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="edit-year-num" className="text-xs font-medium">
                                                Año numérico base
                                            </Label>
                                            <Input
                                                id="edit-year-num"
                                                type="number"
                                                value={yearNumber}
                                                onChange={(e) => setYearNumber(parseInt(e.target.value, 10) || yearNumber)}
                                                className="font-mono"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

                                    <div className="rounded-lg border border-border bg-muted/20 p-3 flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Clock className="size-4 text-muted-foreground" />
                                            <span>Duración estimada del ciclo:</span>
                                        </div>
                                        <span className="font-semibold text-foreground font-mono">
                                            {estimatedWeeks > 0 ? `${estimatedWeeks} semanas lectivas` : "Define las fechas de inicio y cierre"}
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="edit-description" className="text-xs font-medium text-foreground">
                                            Resolución o descripción administrativa
                                        </Label>
                                        <Input
                                            id="edit-description"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Ej: Resolución rectoral No. 042 de adopción del calendario..."
                                            className=""
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Pestaña 2: Estructura de Periodos */}
                            {tab === "periods" && (
                                <div className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-border">
                                        <div className="space-y-0.5">
                                            <h3 className="text-sm font-semibold text-foreground">
                                                Estructura y Ponderaciones de Periodos
                                            </h3>
                                            <p className="text-xs text-muted-foreground">
                                                Modifica las fechas de inicio, finalización y los porcentajes de cada periodo escolar.
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleRedistributeWeights}
                                                className="h-8 text-xs gap-1.5 cursor-pointer"
                                            >
                                                <RotateCcw className="size-3 text-muted-foreground" />
                                                <span>Redistribuir al 100%</span>
                                            </Button>

                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={handleAddPeriod}
                                                className="h-8 text-xs gap-1.5 cursor-pointer"
                                            >
                                                <Plus className="size-3.5" />
                                                <span>Agregar periodo</span>
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Indicador de Estado de Ponderación */}
                                    <div className={cn(
                                        "rounded-lg border p-3 flex items-center justify-between text-xs",
                                        isWeightValid
                                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                                            : "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300"
                                    )}>
                                        <div className="flex items-center gap-2">
                                            {isWeightValid ? (
                                                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                            ) : (
                                                <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                            )}
                                            <span>
                                                {isWeightValid
                                                    ? "La ponderación de los periodos está perfectamente balanceada al 100%."
                                                    : `La suma de ponderaciones debe ser exactamente 100% (actual: ${totalWeight}%).`}
                                            </span>
                                        </div>
                                        <span className="font-mono font-bold text-xs">{totalWeight}%</span>
                                    </div>

                                    {/* Lista de Periodos */}
                                    <div className="space-y-3">
                                        {localPeriods.map((period, index) => (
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
                                                            onChange={(e) => handleUpdatePeriod(period.id, "name", e.target.value)}
                                                            className="font-semibold w-44"
                                                            placeholder="Nombre del periodo"
                                                        />
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                                                            {period.status === "open" ? "En curso" : period.status === "closed" ? "Cerrado" : "Por iniciar"}
                                                        </Badge>
                                                        {localPeriods.length > 1 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleRemovePeriod(period.id)}
                                                                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                                                                title="Eliminar este periodo"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                    <div className="space-y-1">
                                                        <Label className="text-[11px] text-muted-foreground">Ponderación (%)</Label>
                                                        <div className="relative">
                                                            <Input
                                                                type="number"
                                                                min={0}
                                                                max={100}
                                                                step="any"
                                                                value={period.weightPercentage}
                                                                onChange={(e) => handleUpdatePeriod(period.id, "weightPercentage", parseFloat(e.target.value) || 0)}
                                                                className="pr-6 font-mono"
                                                            />
                                                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
                                                                %
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <Label className="text-[11px] text-muted-foreground">Fecha de inicio</Label>
                                                        <DatePicker
                                                            value={period.startDate}
                                                            onChange={(d) => handleUpdatePeriod(period.id, "startDate", d)}
                                                            placeholder="Fecha inicio"
                                                        />
                                                    </div>

                                                    <div className="space-y-1">
                                                        <Label className="text-[11px] text-muted-foreground">Fecha de cierre</Label>
                                                        <DatePicker
                                                            value={period.endDate}
                                                            onChange={(d) => handleUpdatePeriod(period.id, "endDate", d)}
                                                            placeholder="Fecha fin"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Pestaña 3: Configuración de Calificaciones */}
                            {tab === "grading" && (
                                <div className="space-y-5">
                                    <div className="space-y-1 pb-1 border-b border-border">
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Límites de Digitación y Políticas de Calificación
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Establece la fecha límite en la cual los docentes podrán ingresar o modificar calificaciones en cada periodo.
                                        </p>
                                    </div>

                                    {/* Plazos de Calificación por Periodo */}
                                    <div className="space-y-3">
                                        <Label className="text-xs font-semibold text-foreground">
                                            Fecha límite de digitación por periodo escolar
                                        </Label>

                                        {localPeriods.map((period, index) => (
                                            <div
                                                key={period.id}
                                                className="rounded-lg border border-border bg-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                            >
                                                <div className="space-y-0.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-semibold text-foreground">
                                                            {index + 1}. {period.name}
                                                        </span>
                                                        <span className="text-[10px] text-muted-foreground font-mono">
                                                            (Cierre: {period.endDate || "Sin fecha"})
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        Fecha tras la cual se bloqueará la planilla para el profesorado.
                                                    </p>
                                                </div>

                                                <div className="w-full sm:w-56">
                                                    <DatePicker
                                                        value={period.gradingDeadline || ""}
                                                        onChange={(d) => handleUpdatePeriod(period.id, "gradingDeadline", d || undefined)}
                                                        placeholder="Límite de notas"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Políticas Institucionales de Notas */}
                                    <div className="space-y-3 pt-2">
                                        <Label className="text-xs font-semibold text-foreground">
                                            Políticas institucionales de cierre
                                        </Label>

                                        <div className="rounded-lg border border-border bg-card divide-y divide-border">
                                            <div className="p-3.5 flex items-center justify-between gap-4">
                                                <div className="space-y-0.5">
                                                    <span className="text-xs font-medium text-foreground block">
                                                        Cierre automático de digitación
                                                    </span>
                                                    <span className="text-[11px] text-muted-foreground block">
                                                        Bloquear automáticamente la edición de notas al vencer la fecha límite del periodo.
                                                    </span>
                                                </div>
                                                <Switch
                                                    checked={autoCloseOnDeadline}
                                                    onCheckedChange={setAutoCloseOnDeadline}
                                                />
                                            </div>

                                            <div className="p-3.5 flex items-center justify-between gap-4">
                                                <div className="space-y-0.5">
                                                    <span className="text-xs font-medium text-foreground block">
                                                        Permitir edición extemporánea
                                                    </span>
                                                    <span className="text-[11px] text-muted-foreground block">
                                                        Autorizar a coordinadores o administradores a reabrir planillas cerradas.
                                                    </span>
                                                </div>
                                                <Switch
                                                    checked={allowPostClosureEdits}
                                                    onCheckedChange={setAllowPostClosureEdits}
                                                />
                                            </div>

                                            <div className="p-3.5 flex items-center justify-between gap-4">
                                                <div className="space-y-0.5">
                                                    <span className="text-xs font-medium text-foreground block">
                                                        Notificaciones previas al cierre
                                                    </span>
                                                    <span className="text-[11px] text-muted-foreground block">
                                                        Enviar avisos automáticos a los docentes 48 horas antes del vencimiento.
                                                    </span>
                                                </div>
                                                <Switch
                                                    checked={notifyBeforeDeadline}
                                                    onCheckedChange={setNotifyBeforeDeadline}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </main>
                    </div>

                    {/* Pie del Diálogo */}
                    <DialogFooter className="p-4 border-t border-border bg-muted/20 flex items-center justify-between gap-3">
                        <div className="text-xs text-muted-foreground hidden sm:block">
                            {isYearClosed ? (
                                <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                                    <Lock className="size-3.5 text-muted-foreground" />
                                    Año escolar cerrado (Modo solo lectura)
                                </span>
                            ) : tab === "periods" && !isWeightValid ? (
                                <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Ajusta las ponderaciones al 100% para guardar.
                                </span>
                            ) : null}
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
                                {isYearClosed ? "Cerrar" : "Cancelar"}
                            </Button>
                            {!isYearClosed && (
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={isSubmitting}
                                    className="text-xs cursor-pointer"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="size-3.5 animate-spin mr-1.5" />
                                            <span>Guardando...</span>
                                        </>
                                    ) : (
                                        <span>Guardar cambios</span>
                                    )}
                                </Button>
                            )}
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
