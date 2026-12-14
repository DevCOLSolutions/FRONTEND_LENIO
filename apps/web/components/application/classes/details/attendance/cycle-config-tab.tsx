"use client"

import { useState, useMemo } from "react"
import {
    useClassPeriodCycleConfig,
    useClassPeriodCycleCalendar,
    useCreateOrUpdateCycleException,
    useDeleteCycleException,
} from "@/hooks/classes/use-class-cycle"
import {
    CycleShiftAction,
    AcademicPeriodOption,
    scheduleDayLabel,
    scheduleDayNumbers,
} from "@/types/schedule-cycles"
import { formatPeriodDate } from "@/lib/current-period"
import { formatDateWithWeekday, formatDateRange } from "@/lib/dateFormat"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Plus, Trash2 } from "lucide-react"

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
    const { data: calendar, isLoading: isLoadingCalendar } = useClassPeriodCycleCalendar(classId, selectedPeriodId)
    const createExceptionMutation = useCreateOrUpdateCycleException(classId, selectedPeriodId)
    const deleteExceptionMutation = useDeleteCycleException(classId, selectedPeriodId)

    const mode = cycleConfig?.scheduleMode
    const isRotating = mode === "Rotating"
    const dayNumbers = useMemo(
        () => scheduleDayNumbers(mode, cycleConfig?.cycleLength ?? 0),
        [mode, cycleConfig?.cycleLength]
    )

    const [isFormOpen, setIsFormOpen] = useState(false)
    const [date, setDate] = useState("")
    const [reason, setReason] = useState("")
    const [action, setAction] = useState<CycleShiftAction>(1)
    const [newDayNumber, setNewDayNumber] = useState(1)
    const [dateToDelete, setDateToDelete] = useState<string | null>(null)

    const actionLabels: Record<CycleShiftAction, string> = {
        1: isRotating ? "Sin clase (el ciclo se corre)" : "Sin clase ese día",
        2: isRotating ? "Forzar un día del ciclo" : "Seguir el horario de otro día de la semana",
        3: "Sí hay clase, aunque el colegio marque el día como sin clase",
    }

    const exceptions = cycleConfig?.exceptions ?? []

    // Festivos y días sin clase del colegio dentro del periodo (de lunes a viernes)
    const schoolDaysOff = useMemo(
        () => (calendar?.days ?? []).filter((d) => d.isNonSchoolDay && d.dayOfWeek <= 5),
        [calendar]
    )
    const overriddenDates = useMemo(() => new Set(exceptions.filter((e) => e.action === 3).map((e) => e.date)), [exceptions])
    // Días en que de verdad no hay clase: festivos que esta clase no se salta, más sus propias excepciones "sin clase"
    const totalDaysOff = useMemo(() => {
        const dates = new Set(schoolDaysOff.filter((d) => !overriddenDates.has(d.date)).map((d) => d.date))
        for (const e of exceptions) if (e.action === 1) dates.add(e.date)
        return dates.size
    }, [schoolDaysOff, overriddenDates, exceptions])
    const currentPeriod = periods.find((p) => p.id === selectedPeriodId)

    const handleOpenForm = () => {
        setDate("")
        setReason("")
        setAction(1)
        setNewDayNumber(1)
        setIsFormOpen(true)
    }

    const handleSave = () => {
        if (!date || !reason.trim()) return
        createExceptionMutation.mutate(
            { date, reason: reason.trim(), action, newDayNumber: action === 2 ? newDayNumber : null },
            { onSuccess: () => setIsFormOpen(false) }
        )
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-medium text-foreground">
                            Días sin clase{currentPeriod ? ` · ${currentPeriod.name}` : ""}
                        </h3>
                        <Badge variant="secondary">
                            {totalDaysOff} {totalDaysOff === 1 ? "día" : "días"} sin clase
                        </Badge>
                    </div>
                    {currentPeriod?.startDate && currentPeriod.endDate && (
                        <p className="text-xs text-muted-foreground">
                            {formatDateRange(currentPeriod.startDate, currentPeriod.endDate)}
                        </p>
                    )}
                </div>
                <div className="space-y-2 sm:w-48">
                    <Label>Periodo</Label>
                    <Select value={selectedPeriodId} onValueChange={onSelectPeriodId}>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccionar periodo" />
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

            {/* Festivos y días sin clase del colegio */}
            <div className="space-y-3 rounded-lg border border-border p-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium text-foreground">Festivos y días sin clase del colegio</h4>
                        <Badge variant="secondary">{schoolDaysOff.length}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Los define el colegio y se aplican solos a todas tus clases. En Ajustes › Calendario de clases puedes cambiarlos.
                    </p>
                </div>
                {isLoadingCalendar ? (
                    <Skeleton className="h-12" />
                ) : schoolDaysOff.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No hay festivos ni días sin clase del colegio en este periodo.</p>
                ) : (
                    <div className="divide-y divide-border rounded-lg border border-border">
                        {schoolDaysOff.map((day) => (
                            <div key={day.date} className="flex items-center justify-between gap-3 p-3">
                                <div className="min-w-0 space-y-0.5">
                                    <p className="text-sm font-medium text-foreground">{formatDateWithWeekday(day.date)}</p>
                                    {day.nonSchoolReason && (
                                        <p className="truncate text-xs text-muted-foreground">{day.nonSchoolReason}</p>
                                    )}
                                </div>
                                {overriddenDates.has(day.date) ? (
                                    <Badge variant="info">Sí hay clase en esta clase</Badge>
                                ) : (
                                    <Badge variant="warning">Sin clase</Badge>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Excepciones de esta clase */}
            <div className="space-y-4 rounded-lg border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium text-foreground">Excepciones de esta clase</h4>
                        <Badge variant="secondary">{exceptions.length}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Lo que solo afecta a esta clase, como una salida pedagógica del curso, o una clase que sí se da en un día sin clase.
                    </p>
                    </div>
                    {!isFormOpen && (
                        <Button type="button" size="sm" onClick={handleOpenForm} disabled={!selectedPeriodId || !cycleConfig}>
                            <Plus className="size-4" />
                            Nueva excepción
                        </Button>
                    )}
                </div>

                {isFormOpen && (
                    <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Fecha</Label>
                                <DatePicker value={date} onChange={setDate} className="h-10 text-sm" />
                            </div>
                            <div className="space-y-2 sm:col-span-2">
                                <Label>Motivo</Label>
                                <Input
                                    placeholder="Ej. Salida pedagógica al museo"
                                    value={reason}
                                    maxLength={100}
                                    onChange={(e) => setReason(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2 sm:col-span-2">
                                <Label>Qué pasa ese día</Label>
                                <Select value={String(action)} onValueChange={(v) => setAction(Number(v) as CycleShiftAction)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {([1, 2, 3] as const).map((a) => (
                                            <SelectItem key={a} value={String(a)}>
                                                {actionLabels[a]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {action === 2 && (
                                <div className="space-y-2">
                                    <Label>Día que sigue</Label>
                                    <Select value={String(newDayNumber)} onValueChange={(v) => setNewDayNumber(Number(v))}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {dayNumbers.map((n) => (
                                                <SelectItem key={n} value={String(n)}>
                                                    {scheduleDayLabel(mode, n)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="ghost" size="sm" onClick={() => setIsFormOpen(false)}>
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={handleSave}
                                disabled={!date || !reason.trim() || createExceptionMutation.isPending}
                            >
                                Guardar excepción
                            </Button>
                        </div>
                    </div>
                )}

                {isLoading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-12" />
                        <Skeleton className="h-12" />
                    </div>
                ) : !cycleConfig ? (
                    <p className="text-sm text-muted-foreground">
                        Primero define el horario de este periodo para poder registrar excepciones.
                    </p>
                ) : exceptions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Esta clase no tiene excepciones en este periodo.</p>
                ) : (
                    <div className="divide-y divide-border rounded-lg border border-border">
                        {exceptions.map((exc) => (
                            <div key={exc.id || exc.date} className="flex items-center justify-between gap-3 p-3">
                                <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-medium text-foreground">{formatPeriodDate(exc.date)}</span>
                                        <Badge variant={exc.action === 1 ? "warning" : exc.action === 2 ? "info" : "secondary"}>
                                            {exc.action === 2 && exc.newDayNumber
                                                ? `Sigue el ${scheduleDayLabel(mode, exc.newDayNumber)}`
                                                : exc.action === 1
                                                ? "Sin clase"
                                                : "Sí hay clase"}
                                        </Badge>
                                    </div>
                                    <p className="truncate text-xs text-muted-foreground">{exc.reason}</p>
                                </div>

                                {dateToDelete === exc.date ? (
                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="hidden text-xs text-muted-foreground sm:inline">¿Eliminar?</span>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            disabled={deleteExceptionMutation.isPending}
                                            onClick={() =>
                                                deleteExceptionMutation.mutate(exc.date, { onSuccess: () => setDateToDelete(null) })
                                            }
                                        >
                                            Sí
                                        </Button>
                                        <Button type="button" variant="outline" size="sm" onClick={() => setDateToDelete(null)}>
                                            No
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={() => setDateToDelete(exc.date)}
                                        aria-label="Eliminar excepción"
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
