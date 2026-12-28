"use client"

import React, { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import { NEW_SCHOOL_YEAR_START, schoolYearNameReason } from "@/lib/academic/new-school-year"
import { formatDateRange } from "@/lib/dateFormat"
import { suggestedSchoolYearDates } from "@/lib/academic/suggested-school-year-dates"
import { isValidSchoolYearRange, schoolYearName, startYearOptions } from "@/lib/academic/onboarding-school-year"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { CalendarType } from "@/types/academic-year"

interface CreateYearFormProps {
    onDone: () => void
    onCancel: () => void
}

/**
 * Formulario del año escolar, igual al paso «Año escolar» del onboarding: año en que empieza, calendario (A o B) y fechas.
 * El nombre sale de esos datos (`2026` en calendario A, `2026-2027` en B). Se monta solo mientras el menú está abierto, así siempre arranca limpio.
 */
function CreateYearForm({ onDone, onCancel }: CreateYearFormProps) {
    const { createYear, activeYear } = useActiveAcademicYear()
    const isInstitutional = useIsInstitutionalWorkspace()

    // El año actual se lee una sola vez, al abrir el formulario.
    const [currentYear] = useState(() => new Date().getFullYear())
    const [isCreating, setIsCreating] = useState(false)
    const [startYear, setStartYear] = useState(String(currentYear))
    const [calendar, setCalendar] = useState<CalendarType | "">("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    // Mientras la persona no toque las fechas, se acompañan con la sugerencia del calendario y del año elegidos.
    const [datesEdited, setDatesEdited] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    function suggestDates(year: string, nextCalendar: CalendarType | "") {
        if (datesEdited || !nextCalendar) return
        const suggested = suggestedSchoolYearDates(Number(year), nextCalendar)
        setStartDate(suggested.startDate)
        setEndDate(suggested.endDate)
    }

    function handleStartYearChange(value: string) {
        setStartYear(value)
        suggestDates(value, calendar)
    }

    function handleCalendarChange(value: CalendarType) {
        setCalendar(value)
        suggestDates(startYear, value)
    }

    const name = calendar ? schoolYearName(Number(startYear), calendar) : ""
    const canSubmit = Boolean(calendar) && isValidSchoolYearRange(startDate, endDate) && !isCreating

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!canSubmit || !calendar) return
        setErrorMessage(null)

        setIsCreating(true)
        try {
            const created = await createYear({
                name,
                yearNumber: Number(startYear),
                calendarType: calendar,
                ...NEW_SCHOOL_YEAR_START,
                startDate,
                endDate,
            })
            sileo.success({
                title: "Año escolar creado",
                description: activeYear
                    ? `"${created.name}" quedó en planeación. El año activo sigue siendo ${activeYear.name}.`
                    : `"${created.name}" quedó en planeación${isInstitutional ? ". Inícialo cuando el colegio esté listo." : " y se activará con tu primera clase."}`,
                duration: 4000,
            })
            onDone()
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, "No pudimos crear el año escolar. Revisa las fechas e inténtalo de nuevo."))
        } finally {
            setIsCreating(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
                <h3 className="text-base font-medium">Crear año escolar</h3>
                <p className="text-sm text-muted-foreground">Cuéntanos con qué año escolar vas a empezar. Depende del calendario de tu colegio.</p>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-start-year">
                            Año en que empieza <span className="text-destructive">*</span>
                        </Label>
                        <Select value={startYear} onValueChange={handleStartYearChange}>
                            <SelectTrigger id="new-year-start-year" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {startYearOptions(currentYear).map((year) => (
                                    <SelectItem key={year} value={String(year)}>
                                        {year}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-calendar">
                            Calendario <span className="text-destructive">*</span>
                        </Label>
                        <Select value={calendar} onValueChange={handleCalendarChange}>
                            <SelectTrigger id="new-year-calendar" className="w-full">
                                <SelectValue placeholder="Elige uno" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="A">Calendario A</SelectItem>
                                <SelectItem value="B">Calendario B</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-start">
                            Fecha de inicio <span className="text-destructive">*</span>
                        </Label>
                        <DatePicker id="new-year-start" value={startDate} onChange={(value) => { setStartDate(value); setDatesEdited(true) }} placeholder="Elegir fecha" displayFormat="d 'de' MMM 'de' yyyy" className="w-full" />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="new-year-end">
                            Fecha de finalización <span className="text-destructive">*</span>
                        </Label>
                        <DatePicker id="new-year-end" value={endDate} onChange={(value) => { setEndDate(value); setDatesEdited(true) }} minDate={parseLocalDate(startDate)} placeholder="Elegir fecha" displayFormat="d 'de' MMM 'de' yyyy" className="w-full" />
                    </div>
                </div>

                <div className="space-y-1 rounded-lg border border-border p-3 text-xs text-muted-foreground">
                    {startDate && endDate ? (
                        <p>
                            Del <span className="font-medium text-foreground">{formatDateRange(startDate, endDate)}</span>.
                        </p>
                    ) : null}
                    <p>{schoolYearNameReason(Number(startYear), calendar)}</p>
                    {calendar && !datesEdited ? <p>Te sugerimos las fechas en que suelen abrirse los años de este calendario; puedes cambiarlas.</p> : null}
                </div>

                <p className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                    {activeYear ? (
                        <>
                            Ya tienes un año activo (<span className="font-medium text-foreground">{activeYear.name}</span>). Este quedará en planeación; lo inicias cuando cierres o regreses a planeación el actual.
                        </>
                    ) : isInstitutional ? (
                        "El año lectivo quedará en planeación. Lo inicias tú cuando el colegio esté listo."
                    ) : (
                        "Tu año escolar quedará en planeación y se activa solo cuando agregues tu primera clase."
                    )}
                </p>

                {errorMessage && (
                    <p role="alert" className="text-sm text-destructive">
                        {errorMessage}
                    </p>
                )}
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" disabled={isCreating} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={!canSubmit}>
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
            <PopoverContent align={align} side={side} className="w-[30rem] p-5">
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
