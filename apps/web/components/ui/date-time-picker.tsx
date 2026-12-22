"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { DatePicker } from "@/components/ui/date-picker"

interface DateTimePickerProps {
    /** Hora local, como la de un datetime-local: YYYY-MM-DDTHH:mm. Vacío si no hay. */
    value: string
    onChange: (value: string) => void
    /** Hora con la que entra un día recién elegido; la persona la puede cambiar */
    defaultTime: string
    id?: string
    clearable?: boolean
    minDate?: Date
}

/** Cada media hora, más el último minuto del día, que es el plazo más habitual */
const TIMES = [...Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`), "23:59"]

function timeLabel(time: string) {
    const [hours, minutes] = time.split(":").map(Number)
    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })
}

/** Día y hora con los controles de Lenio. */
export function DateTimePicker({ value, onChange, defaultTime, id, clearable, minDate }: DateTimePickerProps) {
    const [date = "", time = ""] = value.split("T")
    // Una hora guardada que no esté en la lista se conserva
    const times = time && !TIMES.includes(time) ? [...TIMES, time].sort() : TIMES

    return (
        <div className="flex gap-2">
            <div className="min-w-0 flex-1">
                <DatePicker
                    id={id}
                    value={date}
                    onChange={(next) => onChange(next ? `${next}T${time || defaultTime}` : "")}
                    className="h-10 text-sm"
                    displayFormat="d 'de' MMMM, yyyy"
                    clearable={clearable}
                    minDate={minDate}
                />
            </div>
            <Select value={time} onValueChange={(next) => onChange(`${date}T${next}`)} disabled={!date}>
                <SelectTrigger className="h-10 w-32 shrink-0 text-sm" aria-label="Hora">
                    <SelectValue placeholder="Hora" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                    {times.map((t) => (
                        <SelectItem key={t} value={t}>{timeLabel(t)}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
