"use client"

import * as React from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { formatToISODate, parseLocalDate } from "@/components/ui/date-picker"

type DateRange = { from: Date | undefined; to?: Date | undefined }

export interface DateRangePickerProps {
    startDate?: string // YYYY-MM-DD
    endDate?: string // YYYY-MM-DD
    onChange?: (range: { startDate: string; endDate: string }) => void
    placeholder?: string
    disabled?: boolean
    className?: string
    id?: string
    minDate?: Date
    maxDate?: Date
    "aria-invalid"?: boolean
}

/** Selector de rango de fechas (dos meses) con la misma apariencia que el DatePicker. */
export function DateRangePicker({
    startDate,
    endDate,
    onChange,
    placeholder = "Seleccionar rango de fechas",
    disabled = false,
    className,
    id,
    minDate,
    maxDate,
    "aria-invalid": ariaInvalid,
}: DateRangePickerProps) {
    const [open, setOpen] = React.useState(false)

    const from = React.useMemo(() => parseLocalDate(startDate), [startDate])
    const to = React.useMemo(() => parseLocalDate(endDate), [endDate])
    const selected: DateRange | undefined = from ? { from, to } : undefined

    const label = React.useMemo(() => {
        if (!from) return null
        const short = (d: Date) => format(d, "d 'de' MMM", { locale: es })
        const full = (d: Date) => format(d, "d 'de' MMM 'de' yyyy", { locale: es })
        return to ? `${short(from)} – ${full(to)}` : `${full(from)} – …`
    }, [from, to])

    const handleSelect = (range: DateRange | undefined) => {
        onChange?.({
            startDate: range?.from ? formatToISODate(range.from) : "",
            endDate: range?.to ? formatToISODate(range.to) : "",
        })
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-invalid={ariaInvalid}
                    className={cn(
                        "h-10 w-full justify-start gap-2 border-input px-3 text-left text-sm font-normal shadow-none transition-colors hover:bg-accent/40",
                        !label && "text-muted-foreground",
                        ariaInvalid && "border-destructive",
                        className
                    )}
                >
                    <CalendarIcon className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{label ?? placeholder}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="z-[100] w-auto p-0" align="start">
                <Calendar
                    mode="range"
                    numberOfMonths={2}
                    selected={selected}
                    onSelect={handleSelect}
                    defaultMonth={from ?? minDate}
                    locale={es}
                    disabled={[
                        ...(minDate ? [{ before: minDate }] : []),
                        ...(maxDate ? [{ after: maxDate }] : []),
                    ]}
                    autoFocus
                />
                <div className="flex justify-end border-t border-border bg-muted/20 px-3 py-2">
                    <Button type="button" size="sm" disabled={!from || !to} onClick={() => setOpen(false)}>
                        Listo
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}
