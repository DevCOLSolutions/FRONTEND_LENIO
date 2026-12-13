"use client"

import React, { useState } from "react"
import { Loader2 } from "lucide-react"
import { CalendarYearIcon } from "@/components/application/icons/calendar-year-icon"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { BrandGlow } from "@workspace/ui/components/brand-glow"
import type { CalendarType } from "@/types/academic-year"

const NO_CALENDAR = "none"
type CalendarChoice = CalendarType | typeof NO_CALENDAR

interface CreateYearFormProps {
    onDone: () => void
    onCancel: () => void
}

/** Formulario del año escolar. Se monta solo mientras el menú está abierto, así siempre arranca limpio. */
function CreateYearForm({ onDone, onCancel }: CreateYearFormProps) {
    const { createYear } = useActiveAcademicYear()
    const currentYear = new Date().getFullYear()

    const [isCreating, setIsCreating] = useState(false)
    const [yearNumber, setYearNumber] = useState<number>(currentYear)
    const [name, setName] = useState<string>(String(currentYear))
    const [isNameEdited, setIsNameEdited] = useState(false)
    const [calendar, setCalendar] = useState<CalendarChoice>(NO_CALENDAR)
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!name.trim() || !startDate || !endDate) return

        setIsCreating(true)
        try {
            const created = await createYear({
                name: name.trim(),
                yearNumber: Number(yearNumber) || currentYear,
                calendarType: calendar === NO_CALENDAR ? null : calendar,
                status: "active",
                isCurrentActive: true,
                startDate,
                endDate,
            })
            sileo.success({
                title: "Año escolar creado",
                description: `"${created.name}" ya está listo para crear tus clases.`,
                duration: 4000,
            })
            onDone()
        } catch (err) {
            console.error("Error al crear año escolar:", err)
            sileo.error({
                title: "No se pudo crear el año escolar",
                description: err instanceof Error ? err.message : "Verifica las fechas e intenta nuevamente.",
                duration: 5000,
            })
        } finally {
            setIsCreating(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
                <h3 className="flex items-center gap-2 text-base font-medium">
                    <CalendarYearIcon className="size-6" />
                    Crear año escolar
                </h3>
                <p className="text-sm text-muted-foreground">
                    Es el primer paso para crear clases. Los periodos los agregas después.
                </p>
            </div>

            <div className="space-y-4">
                <div className="space-y-1.5">
                    <Label htmlFor="new-year-name" className="text-sm font-medium">
                        Nombre del año escolar <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="new-year-name"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value)
                            setIsNameEdited(true)
                        }}
                        placeholder={`Ej: ${currentYear}`}
                        className=""
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-number" className="text-sm font-medium">
                            Año base <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="new-year-number"
                            type="number"
                            min={2020}
                            max={2100}
                            value={yearNumber}
                            onChange={(e) => {
                                const yr = Number(e.target.value)
                                setYearNumber(yr)
                                if (!isNameEdited && yr >= 2020 && yr <= 2100) setName(String(yr))
                            }}
                            className=""
                            required
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">
                            Calendario <span className="font-normal text-muted-foreground">(opcional)</span>
                        </Label>
                        <Select value={calendar} onValueChange={(val: CalendarChoice) => setCalendar(val)}>
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NO_CALENDAR}>Sin calendario</SelectItem>
                                <SelectItem value="A">Calendario A</SelectItem>
                                <SelectItem value="B">Calendario B</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-start" className="text-sm font-medium">
                            Fecha de inicio <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="new-year-start"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className=""
                            required
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-end" className="text-sm font-medium">
                            Fecha de finalización <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="new-year-end"
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(e) => setEndDate(e.target.value)}
                            className=""
                            required
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" className="h-10 px-4 text-sm" disabled={isCreating} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button type="submit" className="h-10 px-4 text-sm" disabled={isCreating || !name.trim() || !startDate || !endDate}>
                    {isCreating && <Loader2 className="size-4 animate-spin" />}
                    Crear año escolar
                </Button>
            </div>
        </form>
    )
}

interface CreateAcademicYearPopoverProps {
    /** Elemento que abre el menú (por ejemplo un botón). */
    children: React.ReactNode
    /** Se llama después de crear el año (por ejemplo, para abrir el asistente de nueva clase). */
    onCreated?: () => void
    align?: "start" | "center" | "end"
    side?: "top" | "right" | "bottom" | "left"
}

/** Menú desplegable con el formulario para crear el año escolar del espacio de trabajo. */
export function CreateAcademicYearPopover({
    children,
    onCreated,
    align = "start",
    side = "right",
}: CreateAcademicYearPopoverProps) {
    const [open, setOpen] = useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>{children}</PopoverTrigger>
            <PopoverContent align={align} side={side} className="relative isolate w-[28rem] p-5">
                <BrandGlow />
                <CreateYearForm
                    onCancel={() => setOpen(false)}
                    onDone={() => {
                        setOpen(false)
                        onCreated?.()
                    }}
                />
            </PopoverContent>
        </Popover>
    )
}
