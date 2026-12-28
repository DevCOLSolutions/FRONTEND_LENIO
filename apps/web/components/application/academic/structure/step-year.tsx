"use client"

import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { startYearOptions } from "@/lib/academic/onboarding-school-year"
import { fromOpenYear, newYear, splitPeriods, type DraftPeriod, type DraftYear } from "@/lib/academic-structure/year"
import type { CalendarType } from "@/types/academic-year"
import type { OpenYear } from "@/types/academic-structure"

const NEW = "new"
const PERIOD_COUNTS = [1, 2, 3, 4, 5, 6]

interface StepYearProps {
    year: DraftYear
    openYears: OpenYear[]
    onChange: (year: DraftYear) => void
}

export function StepYear({ year, openYears, onChange }: StepYearProps) {
    const count = year.periods.length || 4
    const isNew = year.existingId === null
    const { activeYear } = useAcademicYears()
    const isStarted = !isNew && year.existingId === activeYear?.id

    const pickYear = (id: string) => {
        const open = openYears.find((y) => y.id === id)
        onChange(open ? fromOpenYear(open, count) : newYear(new Date().getFullYear(), "A", count))
    }
    const changeDates = (patch: { startDate?: string; endDate?: string }) => {
        const next = { ...year, ...patch }
        onChange({ ...next, periods: splitPeriods(next.startDate, next.endDate, count) })
    }
    const changePeriod = (index: number, patch: Partial<DraftPeriod>) =>
        onChange({ ...year, periods: year.periods.map((p, i) => (i === index ? { ...p, ...patch } : p)) })

    return (
        <div className="space-y-6">
            {openYears.length > 0 && (
                <div className="max-w-sm space-y-1.5">
                    <Label>¿Qué año vas a organizar?</Label>
                    <Select value={year.existingId ?? NEW} onValueChange={pickYear}>
                        <SelectTrigger className="w-full" aria-label="Año lectivo">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {openYears.map((y) => (
                                <SelectItem key={y.id} value={y.id}>
                                    {y.name} (ya creado)
                                </SelectItem>
                            ))}
                            <SelectItem value={NEW}>Crear otro año</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}

            {isNew && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label>Calendario</Label>
                        <Select value={year.calendar} onValueChange={(c) => onChange(newYear(year.startYear, c as CalendarType, count))}>
                            <SelectTrigger className="w-full" aria-label="Calendario">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="A">Calendario A (enero a noviembre)</SelectItem>
                                <SelectItem value="B">Calendario B (agosto a junio)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Año en que empieza</Label>
                        <Select value={String(year.startYear)} onValueChange={(y) => onChange(newYear(Number(y), year.calendar, count))}>
                            <SelectTrigger className="w-full" aria-label="Año en que empieza">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {startYearOptions(new Date().getFullYear()).map((y) => (
                                    <SelectItem key={y} value={String(y)}>
                                        {y}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="year-start">Inicio</Label>
                        <DatePicker id="year-start" value={year.startDate} onChange={(startDate) => changeDates({ startDate })} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="year-end">Cierre</Label>
                        <DatePicker id="year-end" value={year.endDate} onChange={(endDate) => changeDates({ endDate })} />
                    </div>
                </div>
            )}

            <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">
                    Año lectivo {year.name}
                    {isStarted ? "" : ": queda en planeación"}
                </p>
                {!isStarted && <p>Lo inicias tú cuando el colegio esté listo: docentes, clases, horarios y equipos. Mientras tanto puedes organizar todo.</p>}
            </div>

            <section className="space-y-3 rounded-lg border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-medium text-foreground">Periodos</h2>
                    <Select
                        value={String(year.periods.length)}
                        onValueChange={(n) => onChange({ ...year, periods: splitPeriods(year.startDate, year.endDate, Number(n)) })}
                    >
                        <SelectTrigger aria-label="Cantidad de periodos">
                            <SelectValue placeholder="¿Cuántos?" />
                        </SelectTrigger>
                        <SelectContent>
                            {[...new Set([...PERIOD_COUNTS, ...(year.periods.length ? [year.periods.length] : [])])].map((n) => (
                                <SelectItem key={n} value={String(n)}>
                                    {n === 1 ? "1 periodo" : `${n} periodos`}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <ul className="space-y-3">
                    {year.periods.map((p, i) => (
                        <li key={i} className="grid items-center gap-2 sm:grid-cols-[1fr_10rem_10rem_6rem]">
                            <Input
                                value={p.name}
                                maxLength={100}
                                aria-label={`Nombre del periodo ${i + 1}`}
                                onChange={(e) => changePeriod(i, { name: e.target.value })}
                            />
                            <DatePicker value={p.startDate} onChange={(startDate) => changePeriod(i, { startDate })} />
                            <DatePicker value={p.endDate} onChange={(endDate) => changePeriod(i, { endDate })} />
                            <div className="flex items-center gap-1.5">
                                <Input
                                    value={p.weight}
                                    inputMode="decimal"
                                    aria-label={`Peso del periodo ${i + 1} en porcentaje`}
                                    onChange={(e) => changePeriod(i, { weight: e.target.value })}
                                />
                                <span className="text-sm text-muted-foreground">%</span>
                            </div>
                        </li>
                    ))}
                </ul>
                <p className="text-xs text-muted-foreground">El peso es cuánto vale cada periodo en la nota final del año.</p>
            </section>
        </div>
    )
}
