"use client"

import { useState, useEffect, useMemo } from "react"
import {
    useClassPeriodCycleConfig,
    useUpdateClassPeriodCycleConfig,
    useCreateOrUpdateCycleException,
    useDeleteCycleException,
} from "@/hooks/classes/use-class-cycle"
import { CycleShiftAction, CYCLE_DAYS_MAP, AcademicPeriodOption } from "@/types/schedule-cycles"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    CalendarCog,
    Plus,
    Trash2,
    Calendar,
    Save,
    RotateCw,
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    Clock,
    Tag,
    X,
} from "lucide-react"

interface CycleConfigTabProps {
    classId: string
    periods: AcademicPeriodOption[]
    selectedPeriodId: string
    onSelectPeriodId: (periodId: string) => void
}

export default function CycleConfigTab({
    classId,
    periods,
    selectedPeriodId,
    onSelectPeriodId,
}: CycleConfigTabProps) {
    const { data: cycleConfig, isLoading } = useClassPeriodCycleConfig(classId, selectedPeriodId)
    const updateConfigMutation = useUpdateClassPeriodCycleConfig(classId, selectedPeriodId)
    const createExceptionMutation = useCreateOrUpdateCycleException(classId, selectedPeriodId)
    const deleteExceptionMutation = useDeleteCycleException(classId, selectedPeriodId)

    const currentPeriod = useMemo(() => {
        return periods.find((p) => p.id === selectedPeriodId) || periods[0]
    }, [periods, selectedPeriodId])

    // Formulario de Configuración Inicial
    const [startDate, setStartDate] = useState("")
    const [initialDayNumber, setInitialDayNumber] = useState(1)

    // Formulario INLINE de Nueva Excepción (sin modal anidado)
    const [isExceptionFormOpen, setIsExceptionFormOpen] = useState(false)
    const [exceptionDate, setExceptionDate] = useState("")
    const [exceptionReason, setExceptionReason] = useState("")
    const [exceptionAction, setExceptionAction] = useState<CycleShiftAction>(1)
    const [exceptionNewDayNumber, setExceptionNewDayNumber] = useState<number>(1)

    // Confirmación INLINE de Eliminación
    const [exceptionToDelete, setExceptionToDelete] = useState<string | null>(null)

    // Sincronizar estado con config del servidor o fechas del período
    useEffect(() => {
        if (cycleConfig?.startDate) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- el formulario se hidrata desde la config del servidor al cambiar de periodo
            setStartDate(cycleConfig.startDate ? (cycleConfig.startDate.split("T")[0] ?? "") : "")
            setInitialDayNumber(cycleConfig.initialDayNumber || 1)
        } else if (currentPeriod?.startDate) {
            setStartDate(currentPeriod.startDate)
            setInitialDayNumber(1)
        } else {
            setStartDate(new Date().toISOString().split("T")[0] ?? "")
            setInitialDayNumber(1)
        }
        setIsExceptionFormOpen(false)
        setExceptionToDelete(null)
    }, [cycleConfig, currentPeriod])

    const handleSaveConfig = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (!startDate) return
        updateConfigMutation.mutate({
            startDate,
            initialDayNumber: Number(initialDayNumber),
        })
    }

    const handleOpenAddException = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setExceptionDate(new Date().toISOString().split("T")[0] ?? "")
        setExceptionReason("")
        setExceptionAction(1)
        setExceptionNewDayNumber(1)
        setIsExceptionFormOpen(true)
    }

    const handleSaveException = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (!exceptionDate || !exceptionReason.trim()) return

        createExceptionMutation.mutate(
            {
                date: exceptionDate,
                reason: exceptionReason.trim(),
                action: exceptionAction,
                newDayNumber: exceptionAction === 2 ? Number(exceptionNewDayNumber) : null,
            },
            {
                onSuccess: () => {
                    setIsExceptionFormOpen(false)
                },
            }
        )
    }

    const handleConfirmDelete = (e: React.MouseEvent, date: string) => {
        e.preventDefault()
        e.stopPropagation()
        deleteExceptionMutation.mutate(date, {
            onSuccess: () => {
                setExceptionToDelete(null)
            },
        })
    }

    const exceptions = cycleConfig?.exceptions || []

    return (
        <div className="flex flex-col gap-6">
            {/* Barra superior con selector de período */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <CalendarCog className="size-5 text-primary" />
                        <h3 className="font-semibold text-base text-foreground">Configuración de Ciclo Rotativo</h3>
                    </div>
                    <p className="text-xs text-muted-foreground max-w-2xl">
                        Establece el día de partida del ciclo de 5 días para cada período lectivo y administra días festivos o excepciones de horario.
                    </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-muted-foreground">Período:</span>
                    <Select value={selectedPeriodId} onValueChange={onSelectPeriodId}>
                        <SelectTrigger className="w-[180px] bg-background">
                            <SelectValue placeholder="Seleccionar período" />
                        </SelectTrigger>
                        <SelectContent>
                            {periods.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                    {p.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Configuración del Inicio de Ciclo */}
            <div className="p-5 rounded-2xl border bg-card space-y-4 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b">
                    <div>
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                            <Clock className="size-4 text-primary" />
                            Inicio de Ciclo del Período
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Fecha de inicio y el número de día lectivo (Día 1 al 5) con el que arranca {currentPeriod?.name || "el período"}.
                        </p>
                    </div>

                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSaveConfig}
                        disabled={!startDate || updateConfigMutation.isPending || !selectedPeriodId}
                        className="gap-1.5 text-xs h-9"
                    >
                        {updateConfigMutation.isPending ? (
                            <RotateCw className="size-3.5 animate-spin" />
                        ) : (
                            <Save className="size-3.5" />
                        )}
                        Guardar Inicio
                    </Button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Skeleton className="h-10 rounded-xl" />
                        <Skeleton className="h-10 rounded-xl" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                                <Calendar className="size-3.5 text-muted-foreground" />
                                Fecha de Inicio
                            </label>
                            <Input
                                type="date"
                                value={startDate}
                                min={currentPeriod?.startDate ?? undefined}
                                max={currentPeriod?.endDate ?? undefined}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="font-mono bg-background"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                                <Tag className="size-3.5 text-muted-foreground" />
                                Día Inicial del Ciclo
                            </label>
                            <Select
                                value={String(initialDayNumber)}
                                onValueChange={(val) => setInitialDayNumber(Number(val))}
                            >
                                <SelectTrigger className="bg-background">
                                    <SelectValue placeholder="Seleccionar día inicial" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Día 1 (Lunes típico)</SelectItem>
                                    <SelectItem value="2">Día 2 (Martes típico)</SelectItem>
                                    <SelectItem value="3">Día 3 (Miércoles típico)</SelectItem>
                                    <SelectItem value="4">Día 4 (Jueves típico)</SelectItem>
                                    <SelectItem value="5">Día 5 (Viernes típico)</SelectItem>
                                    <SelectItem value="6">Día 6 (Sábado)</SelectItem>
                                    <SelectItem value="7">Día 7 (Domingo)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {currentPeriod?.startDate && currentPeriod?.endDate && (
                            <div className="sm:col-span-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-xs text-primary">
                                <Calendar className="size-3.5 shrink-0" />
                                <span>
                                    Vigencia del período registrado: <strong>{currentPeriod.startDate}</strong> al <strong>{currentPeriod.endDate}</strong>
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Excepciones y Festivos del Ciclo */}
            <div className="p-5 rounded-2xl border bg-card space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b">
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                <CalendarDays className="size-4 text-primary" />
                                Festivos y Excepciones del Ciclo
                            </h4>
                            <Badge variant="secondary" className="text-xs">
                                {exceptions.length} {exceptions.length === 1 ? "excepción" : "excepciones"}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Añade festivos que posponen el ciclo (Skip & Shift) o jornadas pedagógicas que imponen un día de ciclo específico.
                        </p>
                    </div>

                    {!isExceptionFormOpen && (
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleOpenAddException}
                            disabled={!selectedPeriodId}
                            className="gap-1.5 text-xs h-9 self-start sm:self-auto"
                        >
                            <Plus className="size-3.5" />
                            Nueva Excepción
                        </Button>
                    )}
                </div>

                {/* Formulario INLINE para Agregar Excepción (sin dialog anidado) */}
                {isExceptionFormOpen && (
                    <div className="p-4 rounded-xl border bg-muted/30 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b">
                            <h5 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                                <Plus className="size-3.5 text-primary" />
                                Registrar Excepción o Festivo
                            </h5>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-6 text-muted-foreground hover:bg-muted"
                                onClick={() => setIsExceptionFormOpen(false)}
                            >
                                <X className="size-3.5" />
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-muted-foreground">Fecha</label>
                                <Input
                                    type="date"
                                    value={exceptionDate}
                                    onChange={(e) => setExceptionDate(e.target.value)}
                                    className="font-mono bg-background"
                                />
                            </div>

                            <div className="space-y-1 sm:col-span-2">
                                <label className="text-xs font-medium text-muted-foreground">Motivo</label>
                                <Input
                                    placeholder="Ej. Lunes Festivo, Día de la Familia, Jornada Pedagógica..."
                                    value={exceptionReason}
                                    onChange={(e) => setExceptionReason(e.target.value)}
                                    maxLength={100}
                                    className="bg-background"
                                />
                            </div>

                            <div className="space-y-1 sm:col-span-2">
                                <label className="text-xs font-medium text-muted-foreground">Acción en el Ciclo</label>
                                <Select
                                    value={String(exceptionAction)}
                                    onValueChange={(val) => setExceptionAction(Number(val) as CycleShiftAction)}
                                >
                                    <SelectTrigger className="bg-background">
                                        <SelectValue placeholder="Acción" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">
                                            Día no lectivo / Festivo (Corre ciclo - Skip & Shift)
                                        </SelectItem>
                                        <SelectItem value="2">
                                            Forzar día específico del ciclo (SetDay)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {exceptionAction === 2 && (
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-muted-foreground">Día asignado</label>
                                    <Select
                                        value={String(exceptionNewDayNumber)}
                                        onValueChange={(val) => setExceptionNewDayNumber(Number(val))}
                                    >
                                        <SelectTrigger className="bg-background">
                                            <SelectValue placeholder="Día" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">Día 1</SelectItem>
                                            <SelectItem value="2">Día 2</SelectItem>
                                            <SelectItem value="3">Día 3</SelectItem>
                                            <SelectItem value="4">Día 4</SelectItem>
                                            <SelectItem value="5">Día 5</SelectItem>
                                            <SelectItem value="6">Día 6</SelectItem>
                                            <SelectItem value="7">Día 7</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-xs h-8"
                                onClick={() => setIsExceptionFormOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                className="text-xs h-8 gap-1"
                                onClick={handleSaveException}
                                disabled={!exceptionDate || !exceptionReason.trim() || createExceptionMutation.isPending}
                            >
                                {createExceptionMutation.isPending ? (
                                    <RotateCw className="size-3 animate-spin" />
                                ) : (
                                    <CheckCircle2 className="size-3" />
                                )}
                                Guardar Excepción
                            </Button>
                        </div>
                    </div>
                )}

                {isLoading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-12 rounded-xl" />
                        <Skeleton className="h-12 rounded-xl" />
                    </div>
                ) : exceptions.length === 0 ? (
                    <div className="p-8 border border-dashed rounded-xl text-center space-y-2">
                        <CheckCircle2 className="size-8 text-muted-foreground/40 mx-auto" />
                        <p className="text-sm font-medium text-foreground">No hay excepciones configuradas</p>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            El ciclo se desarrollará de forma secuencial continua de lunes a viernes en este período.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y rounded-xl border overflow-hidden bg-background">
                        {exceptions.map((exc) => {
                            const isConfirmingDelete = exceptionToDelete === exc.date

                            return (
                                <div
                                    key={exc.id || exc.date}
                                    className="flex items-center justify-between p-3.5 hover:bg-muted/40 transition-colors gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                            <Calendar className="size-4 text-primary" />
                                        </div>
                                        <div className="min-w-0 space-y-0.5">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-semibold text-xs text-foreground font-mono">
                                                    {exc.date}
                                                </span>
                                                {exc.action === 1 ? (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[11px] bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 gap-1"
                                                    >
                                                        <AlertCircle className="size-3" />
                                                        Día no lectivo (Corre ciclo)
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[11px] bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 gap-1"
                                                    >
                                                        <Tag className="size-3" />
                                                        Día forzado: {CYCLE_DAYS_MAP[exc.newDayNumber ?? 1] || `Día ${exc.newDayNumber}`}
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground truncate">{exc.reason}</p>
                                        </div>
                                    </div>

                                    {/* Confirmación INLINE de eliminación */}
                                    {isConfirmingDelete ? (
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <span className="text-[11px] text-destructive font-medium hidden sm:inline">
                                                ¿Eliminar?
                                            </span>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                className="h-7 text-xs px-2"
                                                onClick={(e) => handleConfirmDelete(e, exc.date)}
                                                disabled={deleteExceptionMutation.isPending}
                                            >
                                                {deleteExceptionMutation.isPending ? (
                                                    <RotateCw className="size-3 animate-spin" />
                                                ) : (
                                                    "Sí"
                                                )}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-xs px-2"
                                                onClick={() => setExceptionToDelete(null)}
                                            >
                                                No
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg shrink-0"
                                            onClick={() => setExceptionToDelete(exc.date)}
                                            title="Eliminar excepción"
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
