"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { useScheduleTarea } from "@/hooks/homeworks/use-homeworks"
import type { Tarea } from "@/types/homeworks"

/** ¿La fecha local de un datetime-local está en el futuro? */
function isFuture(local: string) {
    return new Date(local).getTime() > Date.now()
}

/** ISO (UTC) → valor local para un input datetime-local */
function toLocalInput(iso?: string) {
    if (!iso) return ""
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

interface SchedulePublishFormProps {
    claseId: string
    tarea: Tarea
    onDone: () => void
}

/** Formulario pequeño para programar o cambiar la fecha de publicación; vive dentro del menú de la tarjeta. */
export function SchedulePublishForm({ claseId, tarea, onDone }: SchedulePublishFormProps) {
    const schedule = useScheduleTarea(claseId)
    const [value, setValue] = useState(() => toLocalInput(tarea.scheduledAt))
    const [touched, setTouched] = useState(false)
    const error = !value ? "Elige la fecha y la hora" : !isFuture(value) ? "Debe ser una fecha futura" : null

    const save = () => {
        if (error) return setTouched(true)
        schedule.mutate(
            { id: tarea.id, scheduledAtUtc: new Date(value).toISOString() },
            {
                onSuccess: () => {
                    sileo.success({ title: "Publicación programada", description: tarea.titulo })
                    onDone()
                },
                onError: (err) =>
                    sileo.error({
                        title: "No se pudo programar",
                        description: (err as { data?: { detail?: string }; message?: string })?.data?.detail ?? (err as { message?: string })?.message ?? "Inténtalo de nuevo.",
                    }),
            }
        )
    }

    return (
        // Dentro de un menú, las teclas se usan para navegar: se frenan para poder escribir en el campo
        <div className="w-64 space-y-3 p-2" onKeyDown={(e) => e.stopPropagation()}>
            <div className="space-y-1.5">
                <Label htmlFor={`publish-at-${tarea.id}`}>Se publica el</Label>
                <Input id={`publish-at-${tarea.id}`} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={touched && !!error} />
                {touched && error && <p className="text-xs text-destructive">{error}</p>}
            </div>
            <Button type="button" className="w-full" onClick={save} disabled={schedule.isPending}>
                Guardar
            </Button>
        </div>
    )
}
