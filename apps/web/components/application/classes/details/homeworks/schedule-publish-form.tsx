"use client"

import { useState } from "react"
import { CalendarClock } from "lucide-react"
import { notify } from "@/store/alert-store"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Label } from "@workspace/ui/components/label"
import { DateTimePicker } from "@/components/ui/date-time-picker"
import { toDateTimeInput } from "@/lib/homeworks"
import { useScheduleTarea } from "@/hooks/homeworks/use-homeworks"
import type { Tarea } from "@/types/homeworks"

/** ¿La fecha local de un datetime-local está en el futuro? */
function isFuture(local: string) {
    return new Date(local).getTime() > Date.now()
}

interface SchedulePublishFormProps {
    claseId: string
    tarea: Tarea
    onDone: () => void
}

/** Programar o cambiar la fecha de publicación de una tarea. */
export function SchedulePublishForm({ claseId, tarea, onDone }: SchedulePublishFormProps) {
    const schedule = useScheduleTarea(claseId)
    const [value, setValue] = useState(() => toDateTimeInput(tarea.scheduledAt))
    const [touched, setTouched] = useState(false)
    const error = !value ? "Elige la fecha y la hora" : !isFuture(value) ? "Debe ser una fecha futura" : null

    const save = () => {
        if (error) return setTouched(true)
        schedule.mutate(
            { id: tarea.id, scheduledAtUtc: new Date(value).toISOString() },
            {
                onSuccess: () => {
                    notify.success("Programamos tu tarea", tarea.titulo, { icon: <CalendarClock className="size-5 text-primary" /> })
                    onDone()
                },
                onError: (err) =>
                    notify.error("No pudimos programarla", (err as { data?: { detail?: string }; message?: string })?.data?.detail ?? (err as { message?: string })?.message ?? "Inténtalo de nuevo."),
            }
        )
    }

    return (
        <Dialog open onOpenChange={(open) => !open && onDone()}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Tareas</span>
                    <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Programar publicación</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">{tarea.titulo}</DialogDescription>
                </DialogHeader>
                <div className="space-y-1.5 px-2">
                    <Label htmlFor={`publish-at-${tarea.id}`}>Se publica el</Label>
                    <DateTimePicker id={`publish-at-${tarea.id}`} value={value} onChange={setValue} defaultTime="07:00" minDate={new Date(new Date().setHours(0, 0, 0, 0))} />
                    {touched && error && <p className="text-xs text-destructive">{error}</p>}
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onDone}>Cancelar</Button>
                    <Button type="button" onClick={save} disabled={schedule.isPending}>Guardar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
