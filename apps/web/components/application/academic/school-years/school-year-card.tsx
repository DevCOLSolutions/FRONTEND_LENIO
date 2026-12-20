"use client"

import Link from "next/link"
import { schoolYearShortLabel } from "@/lib/academic/onboarding-school-year"
import { formatDateRange } from "@/lib/dateFormat"
import type { AcademicYear } from "@/types/academic-year"
import { YearStatusBadge } from "./school-year-status"
import { YearActionsMenu } from "./year-actions-menu"

interface SchoolYearCardProps {
    year: AcademicYear
    href: string
}

/**
 * Tarjeta de un año escolar para la vista en cuadrícula. Mismo diseño que las tarjetas del repositorio:
 * recuadro con borde, el distintivo del año a la izquierda, el nombre y el menú de acciones. Toda la tarjeta abre el año.
 */
export function SchoolYearCard({ year, href }: SchoolYearCardProps) {
    const classes = year.classesCount ?? 0

    return (
        <div className="group relative rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/40">
            <Link href={href} aria-label={`Abrir ${year.name}`} className="absolute inset-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                        className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-foreground px-1.5 text-[11px] whitespace-nowrap leading-none font-bold text-foreground"
                        aria-hidden="true"
                    >
                        {schoolYearShortLabel(year.name, year.yearNumber)}
                    </span>
                    <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground" title={year.name}>
                        {year.name}
                    </h3>
                </div>
                <div className="relative shrink-0">
                    <YearActionsMenu year={year} />
                </div>
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>{year.startDate && year.endDate ? formatDateRange(year.startDate, year.endDate) : "Sin fechas"}</p>
                <p>
                    {year.calendarType ? `Calendario ${year.calendarType}` : "Sin calendario"} · {classes === 1 ? "1 clase" : `${classes} clases`}
                </p>
                {year.currentPeriod?.name ? <p>Periodo actual: {year.currentPeriod.name}</p> : null}
            </div>
            <div className="mt-3">
                <YearStatusBadge year={year} />
            </div>
        </div>
    )
}
