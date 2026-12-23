"use client"

import { useMemo, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { DatePicker } from "@/components/ui/date-picker"
import {
    useClassPeriodCycleCalendar,
    useClassPeriodCycleConfig,
    useCreateOrUpdateCycleException,
    useDeleteCycleException,
} from "@/hooks/classes/use-class-cycle"
import { formatDateRange, formatDateWithWeekday } from "@/lib/dateFormat"
import { AcademicPeriodOption, CycleShiftAction, scheduleDayLabel, scheduleDayNumbers } from "@/types/schedule-cycles"

interface CycleConfigModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periods: AcademicPeriodOption[]
    selectedPeriodId: string
    onSelectPeriodId: (periodId: string) => void
}

export default function CycleConfigModal(props: CycleConfigModalProps) {
    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            {/* Alto fijo: pasar de la lista al formulario no mueve el modal */}
            <DialogContent
                className="flex h-[min(38rem,calc(100svh-2rem))] flex-col gap-4 rounded-2xl bg-popover sm:max-w-xl"
                onOpenAutoFocus={(e) => {
                    e.preventDefault()
                    ;(e.currentTarget as HTMLElement | null)?.focus()
                }}
            >
                {props.open && <Body {...props} />}
            </DialogContent>
        </Dialog>
    )
}

function Body({ onOpenChange, classId, periods, selectedPeriodId, onSelectPeriodId }: CycleConfigModalProps) {
    const { data: cycleConfig, isLoading } = useClassPeriodCycleConfig(classId, selectedPeriodId)
    const { data: calendar, isLoading: isLoadingCalendar } = useClassPeriodCycleCalendar(classId, selectedPeriodId)
    const createException = useCreateOrUpdateCycleException(classId, selectedPeriodId)
    const deleteException = useDeleteCycleException(classId, selectedPeriodId)

    const mode = cycleConfig?.scheduleMode
    const isRotating = mode === "Rotating"
    const dayNumbers = useMemo(() => scheduleDayNumbers(mode, cycleConfig?.cycleLength ?? 0), [mode, cycleConfig?.cycleLength])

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

    /** Festivos del colegio (de lunes a viernes) y excepciones de la clase, en una sola lista por fecha */
    const days = useMemo(() => {
        const schoolDays = (calendar?.days ?? []).filter((d) => d.isNonSchoolDay && d.dayOfWeek <= 5)
        const exceptions = cycleConfig?.exceptions ?? []
        const dates = [...new Set([...schoolDays.map((d) => d.date), ...exceptions.map((e) => e.date)])].sort()
        return dates.map((day) => ({
            date: day,
            holiday: schoolDays.find((d) => d.date === day),
            exception: exceptions.find((e) => e.date === day),
        }))
    }, [calendar, cycleConfig])
    const totalDaysOff = days.filter((d) => (d.exception ? d.exception.action === 1 : Boolean(d.holiday))).length
    const currentPeriod = periods.find((p) => p.id === selectedPeriodId)

    const openForm = () => {
        setDate("")
        setReason("")
        setAction(1)
        setNewDayNumber(1)
        setIsFormOpen(true)
    }

    const save = () => {
        if (!date || !reason.trim()) return
        createException.mutate(
            { date, reason: reason.trim(), action, newDayNumber: action === 2 ? newDayNumber : null },
            { onSuccess: () => setIsFormOpen(false) }
        )
    }

    return (
        <>
            <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Asistencia</span>
                <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">
                    {isFormOpen ? "Nueva excepción" : "Días sin clase"}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                    {isFormOpen
                        ? "Solo cambia esta clase, por ejemplo una salida pedagógica del curso."
                        : "Ya están los festivos de tu país. Si esta clase tiene otro día distinto, como una salida pedagógica, agrégalo como excepción."}
                </DialogDescription>
            </DialogHeader>

            {isFormOpen ? (
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-2 py-1">
                    <div className="space-y-2">
                        <Label>Fecha</Label>
                        <DatePicker value={date} onChange={setDate} className="h-10 w-full text-sm" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="exception-reason">Motivo</Label>
                        <Input id="exception-reason" className="h-10 text-sm" placeholder="Ej: Salida pedagógica al museo" value={reason} maxLength={100} onChange={(e) => setReason(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Qué pasa ese día</Label>
                        <Select value={String(action)} onValueChange={(v) => setAction(Number(v) as CycleShiftAction)}>
                            <SelectTrigger className="h-10 w-full text-sm">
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
                                <SelectTrigger className="h-10 w-full text-sm">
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
            ) : (
                <div className="flex min-h-0 flex-1 flex-col gap-3 px-2">
                    {periods.length > 1 && (
                        <SegmentedControl
                            ariaLabel="Periodo"
                            value={selectedPeriodId}
                            onValueChange={onSelectPeriodId}
                            options={periods.map((p) => ({ value: p.id, label: p.name }))}
                            className="w-fit flex-wrap"
                        />
                    )}
                    <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">
                            {totalDaysOff} {totalDaysOff === 1 ? "día" : "días"} sin clase
                        </span>
                        {currentPeriod?.startDate && currentPeriod.endDate && ` · ${formatDateRange(currentPeriod.startDate, currentPeriod.endDate)}`}
                    </p>
                    <div className="min-h-0 flex-1 overflow-y-auto">
                        {isLoading || isLoadingCalendar ? (
                            <div className="space-y-2">
                                <Skeleton className="h-12" />
                                <Skeleton className="h-12" />
                            </div>
                        ) : days.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">En este periodo no hay días sin clase.</p>
                        ) : (
                            <ul className="divide-y divide-border border-y border-border">
                                {days.map(({ date: day, holiday, exception }) => (
                                    <li key={day} className="flex min-h-14 items-center gap-3 py-2">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium text-foreground">{formatDateWithWeekday(day)}</p>
                                            <p className="text-xs break-words text-muted-foreground">
                                                {[exception?.reason ?? holiday?.nonSchoolReason, exception ? "Solo esta clase" : "Del colegio"].filter(Boolean).join(" · ")}
                                            </p>
                                        </div>
                                        <Badge variant={!exception || exception.action === 1 ? "warning" : "info"}>
                                            {!exception || exception.action === 1
                                                ? "Sin clase"
                                                : exception.action === 2 && exception.newDayNumber
                                                  ? `Sigue el ${scheduleDayLabel(mode, exception.newDayNumber)}`
                                                  : "Sí hay clase"}
                                        </Badge>
                                        {/* El hueco se reserva para que las etiquetas queden alineadas */}
                                        <div className="w-8 shrink-0">
                                            {exception && (
                                                <Button type="button" variant="ghost" size="icon-sm" onClick={() => setDateToDelete(day)} aria-label="Eliminar excepción" title="Eliminar">
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {!isLoading && !cycleConfig && (
                        <p className="text-xs text-muted-foreground">Primero define el horario de este periodo para poder agregar excepciones.</p>
                    )}
                </div>
            )}

            {isFormOpen ? (
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={save} disabled={!date || !reason.trim() || createException.isPending}>
                        Guardar excepción
                    </Button>
                </DialogFooter>
            ) : (
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cerrar
                    </Button>
                    <Button type="button" onClick={openForm} disabled={!selectedPeriodId || !cycleConfig}>
                        <Plus className="size-4" />
                        Nueva excepción
                    </Button>
                </DialogFooter>
            )}

            <ConfirmDialog
                open={dateToDelete !== null}
                onOpenChange={(next) => !next && setDateToDelete(null)}
                variant="destructive"
                tag="Asistencia"
                title="¿Eliminar esta excepción?"
                description={dateToDelete ? `El ${formatDateWithWeekday(dateToDelete).toLowerCase()} vuelve a quedar como lo dice el calendario del colegio.` : undefined}
                confirmLabel="Eliminar"
                isPending={deleteException.isPending}
                onConfirm={() => {
                    if (dateToDelete) deleteException.mutate(dateToDelete, { onSuccess: () => setDateToDelete(null) })
                }}
            />
        </>
    )
}
