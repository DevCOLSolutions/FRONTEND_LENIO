"use client"

import * as React from "react"
import { Clock } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"

export interface TimePickerProps {
    value?: string // Formato: HH:mm
    onChange?: (value: string) => void
    placeholder?: string
    disabled?: boolean
    className?: string
    id?: string
    /** Intervalo en minutos entre las opciones de minutos. */
    minuteStep?: number
}

const pad = (n: number) => String(n).padStart(2, "0")

/** Selector de hora (HH:mm) con la misma apariencia que el DatePicker. */
export function TimePicker({
    value,
    onChange,
    placeholder = "Hora",
    disabled = false,
    className,
    id,
    minuteStep = 5,
}: TimePickerProps) {
    const [open, setOpen] = React.useState(false)
    const [hour, minute] = value && /^\d{2}:\d{2}/.test(value) ? [value.slice(0, 2), value.slice(3, 5)] : ["", ""]

    const hours = React.useMemo(() => Array.from({ length: 24 }, (_, i) => pad(i)), [])
    const minutes = React.useMemo(() => {
        const list = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => pad(i * minuteStep))
        // Conserva un valor existente que no cae en el intervalo
        if (minute && !list.includes(minute)) list.push(minute)
        return list.sort()
    }, [minuteStep, minute])

    const select = (h: string, m: string) => onChange?.(`${h || "00"}:${m || "00"}`)

    const column = (items: string[], current: string, onPick: (v: string) => void, label: string) => (
        <div className="h-52 w-16 overflow-y-auto p-1" role="listbox" aria-label={label}>
            {items.map((item) => (
                <Button
                    key={item}
                    type="button"
                    role="option"
                    aria-selected={item === current}
                    variant={item === current ? "default" : "ghost"}
                    size="sm"
                    className="w-full justify-center text-sm font-normal"
                    onClick={() => onPick(item)}
                >
                    {item}
                </Button>
            ))}
        </div>
    )

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    className={cn(
                        "h-10 w-full justify-start gap-2 border-input px-3 text-left text-sm font-normal shadow-none transition-colors hover:bg-accent/40",
                        !value && "text-muted-foreground",
                        className
                    )}
                >
                    <Clock className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{value ? `${hour}:${minute}` : placeholder}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="z-[100] w-auto p-0" align="start" onWheel={(e) => e.stopPropagation()}>
                <div className="flex divide-x divide-border">
                    {column(hours, hour, (h) => select(h, minute), "Hora")}
                    {column(minutes, minute, (m) => {
                        select(hour, m)
                        setOpen(false)
                    }, "Minutos")}
                </div>
            </PopoverContent>
        </Popover>
    )
}
