"use client"

import * as React from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon, X } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"

export interface DatePickerProps {
    value?: string // Formato: YYYY-MM-DD
    onChange?: (value: string) => void
    placeholder?: string
    disabled?: boolean
    className?: string
    clearable?: boolean
    id?: string
    size?: "sm" | "default"
    displayFormat?: string
    minDate?: Date
    maxDate?: Date
}

export function parseLocalDate(dateStr?: string): Date | undefined {
    if (!dateStr || typeof dateStr !== "string") return undefined
    const parts = dateStr.trim().split("-").map(Number)
    if (parts.length !== 3) return undefined
    const [year, month, day] = parts
    if (!year || !month || !day) return undefined
    if (isNaN(year) || isNaN(month) || isNaN(day)) return undefined
    if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return undefined
    const d = new Date(year, month - 1, day)
    if (isNaN(d.getTime())) return undefined
    return d
}

export function formatToISODate(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
}

export function DatePicker({
    value,
    onChange,
    placeholder = "Seleccionar fecha",
    disabled = false,
    className,
    clearable = false,
    id,
    size = "default",
    displayFormat = "d MMM, yyyy",
    minDate,
    maxDate,
}: DatePickerProps) {
    const [open, setOpen] = React.useState(false)

    const date = React.useMemo(() => parseLocalDate(value), [value])
    const isValidDate = Boolean(date && !isNaN(date.getTime()))

    const formattedDate = React.useMemo(() => {
        if (!date || isNaN(date.getTime())) return null
        try {
            return format(date, displayFormat, { locale: es })
        } catch {
            return null
        }
    }, [date, displayFormat])

    const handleSelect = (selectedDate: Date | undefined) => {
        if (selectedDate && !isNaN(selectedDate.getTime())) {
            onChange?.(formatToISODate(selectedDate))
            setOpen(false)
        } else if (clearable) {
            onChange?.("")
            setOpen(false)
        }
    }

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation()
        onChange?.("")
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    className={cn(
                        "w-full justify-between font-normal text-left shadow-none transition-colors border-input hover:bg-accent/40",
                        size === "sm" ? "h-8 text-xs px-2.5" : "h-9 text-xs px-3",
                        !value && "text-muted-foreground",
                        className
                    )}
                >
                    <div className="flex items-center gap-2 truncate min-w-0">
                        <CalendarIcon className="size-3.5 shrink-0 opacity-70" />
                        <span className="truncate">
                            {formattedDate ?? placeholder}
                        </span>
                    </div>
                    {clearable && Boolean(value) && !disabled && (
                        <span
                            role="button"
                            tabIndex={0}
                            onClick={handleClear}
                            title="Limpiar fecha"
                            className="p-0.5 rounded-sm hover:bg-muted text-muted-foreground hover:text-foreground shrink-0 transition-colors ml-1"
                        >
                            <X className="size-3" />
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-[100]" align="start">
                <Calendar
                    mode="single"
                    selected={isValidDate ? date : undefined}
                    onSelect={handleSelect}
                    defaultMonth={isValidDate ? date : undefined}
                    locale={es}
                    disabled={[
                        ...(minDate ? [{ before: minDate }] : []),
                        ...(maxDate ? [{ after: maxDate }] : []),
                    ]}
                    autoFocus
                />
                <div className="flex items-center justify-between border-t border-border px-3 py-2 bg-muted/20">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground"
                        onClick={() => {
                            onChange?.(formatToISODate(new Date()))
                            setOpen(false)
                        }}
                    >
                        Hoy
                    </Button>
                    {clearable && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                                onChange?.("")
                                setOpen(false)
                            }}
                        >
                            Limpiar
                        </Button>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
