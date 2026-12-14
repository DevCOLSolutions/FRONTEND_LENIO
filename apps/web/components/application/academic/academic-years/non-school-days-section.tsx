"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Switch } from "@workspace/ui/components/switch"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { CalendarPlus, Download, Pencil, Trash2 } from "lucide-react"
import {
    useNonSchoolDays,
    useCreateNonSchoolDays,
    useUpdateNonSchoolDay,
    useDeleteNonSchoolDay,
} from "@/hooks/workspace/use-non-school-days"
import type { WorkspaceNonSchoolDay } from "@/types/schedule-cycles"
import { formatPeriodDate } from "@/lib/current-period"
import { HolidayImportDialog } from "./holiday-import-dialog"

interface NonSchoolDaysSectionProps {
    academicYearId: string
    /** Rango del año escolar ("YYYY-MM-DD"); las fechas deben caer dentro */
    yearStartDate: string
    yearEndDate: string
    canEdit: boolean
}

export function NonSchoolDaysSection({ academicYearId, yearStartDate, yearEndDate, canEdit }: NonSchoolDaysSectionProps) {
    const { data: days, isLoading } = useNonSchoolDays(academicYearId)
    const deleteMutation = useDeleteNonSchoolDay()

    const [isImportOpen, setIsImportOpen] = useState(false)
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [toEdit, setToEdit] = useState<WorkspaceNonSchoolDay | null>(null)
    const [toDelete, setToDelete] = useState<WorkspaceNonSchoolDay | null>(null)

    const sorted = [...(days ?? [])].sort((a, b) => a.date.localeCompare(b.date))
    const min = yearStartDate.slice(0, 10)
    const max = yearEndDate.slice(0, 10)

    return (
        <div className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">Días sin clase</h3>
                        <Badge variant="secondary">{sorted.length}</Badge>
                    </div>
                    <p className="max-w-xl text-xs text-muted-foreground">
                        Festivos, recesos y jornadas del colegio. Se aplican a todas las clases: en un horario semanal
                        cancelan esa fecha y en uno por días el ciclo se corre. Cada docente puede hacer excepciones en
                        su clase.
                    </p>
                </div>
                {canEdit && (
                    <div className="flex shrink-0 gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setIsImportOpen(true)}>
                            <Download className="size-4" />
                            Importar festivos
                        </Button>
                        <Button type="button" size="sm" onClick={() => setIsAddOpen(true)}>
                            <CalendarPlus className="size-4" />
                            Agregar
                        </Button>
                    </div>
                )}
            </div>

            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                </div>
            ) : sorted.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Aún no hay días sin clase en este año escolar.
                    {canEdit && " Importa los festivos de tu país para empezar."}
                </p>
            ) : (
                <div className="divide-y divide-border rounded-lg border border-border">
                    {sorted.map((d) => (
                        <div key={d.id} className="flex items-center justify-between gap-3 p-3">
                            <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-medium text-foreground">{formatPeriodDate(d.date)}</span>
                                    <Badge variant={d.source === "NationalHoliday" ? "info" : "secondary"}>
                                        {d.source === "NationalHoliday" ? "Festivo nacional" : "Manual"}
                                    </Badge>
                                </div>
                                <p className="truncate text-xs text-muted-foreground">{d.reason}</p>
                            </div>
                            {canEdit && (
                                <div className="flex shrink-0 gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={() => setToEdit(d)}
                                        aria-label="Editar día sin clase"
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={() => setToDelete(d)}
                                        aria-label="Eliminar día sin clase"
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <HolidayImportDialog open={isImportOpen} onOpenChange={setIsImportOpen} academicYearId={academicYearId} />

            <AddNonSchoolDaysDialog
                open={isAddOpen}
                onOpenChange={setIsAddOpen}
                academicYearId={academicYearId}
                min={min}
                max={max}
            />

            <EditNonSchoolDayDialog
                day={toEdit}
                onClose={() => setToEdit(null)}
                academicYearId={academicYearId}
                min={min}
                max={max}
            />

            <ConfirmDialog
                open={Boolean(toDelete)}
                onOpenChange={(open) => !open && setToDelete(null)}
                title="Eliminar día sin clase"
                description={
                    toDelete
                        ? `«${toDelete.reason}» (${formatPeriodDate(toDelete.date)}) dejará de ser un día sin clase y las clases de esa fecha volverán a su calendario normal.`
                        : undefined
                }
                confirmLabel="Eliminar"
                variant="destructive"
                isPending={deleteMutation.isPending}
                onConfirm={() => {
                    if (!toDelete) return
                    deleteMutation.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })
                }}
            />
        </div>
    )
}

function AddNonSchoolDaysDialog({
    open,
    onOpenChange,
    academicYearId,
    min,
    max,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    academicYearId: string
    min: string
    max: string
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                {open && <AddBody academicYearId={academicYearId} min={min} max={max} onClose={() => onOpenChange(false)} />}
            </DialogContent>
        </Dialog>
    )
}

function AddBody({
    academicYearId,
    min,
    max,
    onClose,
}: {
    academicYearId: string
    min: string
    max: string
    onClose: () => void
}) {
    const createMutation = useCreateNonSchoolDays()
    const [reason, setReason] = useState("")
    const [isRange, setIsRange] = useState(false)
    const [date, setDate] = useState("")
    const [endDate, setEndDate] = useState("")

    const rangeInvalid = isRange && (!endDate || endDate < date)
    const canSave = Boolean(reason.trim() && date && !rangeInvalid)

    const handleSave = () => {
        createMutation.mutate(
            isRange
                ? { reason: reason.trim(), startDate: date, endDate, academicYearPublicId: academicYearId }
                : { reason: reason.trim(), date, academicYearPublicId: academicYearId },
            { onSuccess: onClose }
        )
    }

    return (
        <>
            <DialogHeader>
                <DialogTitle>Agregar día sin clase</DialogTitle>
                <DialogDescription>Aplica a todas las clases del colegio.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Motivo</Label>
                    <Input
                        placeholder="Ej. Semana de receso"
                        value={reason}
                        maxLength={100}
                        onChange={(e) => setReason(e.target.value)}
                    />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                    <Label htmlFor="non-school-range">Es un rango de fechas</Label>
                    <Switch id="non-school-range" checked={isRange} onCheckedChange={setIsRange} />
                </div>
                <div className={isRange ? "grid grid-cols-2 gap-4" : undefined}>
                    <div className="space-y-2">
                        <Label>{isRange ? "Desde" : "Fecha"}</Label>
                        <DatePicker value={date} onChange={setDate} minDate={parseLocalDate(min)} maxDate={parseLocalDate(max)} className="h-10 text-sm" />
                    </div>
                    {isRange && (
                        <div className="space-y-2">
                            <Label>Hasta</Label>
                            <DatePicker
                                value={endDate}
                                onChange={setEndDate}
                                minDate={parseLocalDate(date || min)}
                                maxDate={parseLocalDate(max)}
                                className="h-10 text-sm"
                            />
                        </div>
                    )}
                </div>
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancelar
                </Button>
                <Button type="button" disabled={!canSave || createMutation.isPending} onClick={handleSave}>
                    Guardar
                </Button>
            </DialogFooter>
        </>
    )
}

function EditNonSchoolDayDialog({
    day,
    onClose,
    academicYearId,
    min,
    max,
}: {
    day: WorkspaceNonSchoolDay | null
    onClose: () => void
    academicYearId: string
    min: string
    max: string
}) {
    return (
        <Dialog open={Boolean(day)} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md">
                {day && <EditBody key={day.id} day={day} academicYearId={academicYearId} min={min} max={max} onClose={onClose} />}
            </DialogContent>
        </Dialog>
    )
}

function EditBody({
    day,
    academicYearId,
    min,
    max,
    onClose,
}: {
    day: WorkspaceNonSchoolDay
    academicYearId: string
    min: string
    max: string
    onClose: () => void
}) {
    const updateMutation = useUpdateNonSchoolDay()
    const [reason, setReason] = useState(day.reason)
    const [date, setDate] = useState(day.date.slice(0, 10))
    const canSave = Boolean(reason.trim() && date)

    return (
        <>
            <DialogHeader>
                <DialogTitle>Editar día sin clase</DialogTitle>
                <DialogDescription>El cambio se aplica a todas las clases del colegio.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Motivo</Label>
                    <Input value={reason} maxLength={100} onChange={(e) => setReason(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label>Fecha</Label>
                    <DatePicker value={date} onChange={setDate} minDate={parseLocalDate(min)} maxDate={parseLocalDate(max)} className="h-10 text-sm" />
                </div>
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancelar
                </Button>
                <Button
                    type="button"
                    disabled={!canSave || updateMutation.isPending}
                    onClick={() =>
                        updateMutation.mutate(
                            { id: day.id, date, reason: reason.trim(), academicYearPublicId: academicYearId },
                            { onSuccess: onClose }
                        )
                    }
                >
                    Guardar
                </Button>
            </DialogFooter>
        </>
    )
}
