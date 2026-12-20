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
 * Tarjeta de un año escolar para la vista en cuadrícula. Compacta, con el diseño de las tarjetas del repositorio:
 * el distintivo del año, el nombre y el menú de acciones, y debajo las fechas, las clases y el estado. Toda la tarjeta abre el año.
 */
export function SchoolYearCard({ year, href }: SchoolYearCardProps) {
    const classes = year.classesCount ?? 0

    return (
        <div className="group relative rounded-lg border border-border bg-card p-3 transition-colors hover:bg-muted/40">
            <Link href={href} aria-label={`Abrir ${year.name}`} className="absolute inset-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                        className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-foreground px-1 text-[10px] leading-none font-bold text-foreground"
                        aria-hidden="true"
                    >
                        {schoolYearShortLabel(year.name, year.yearNumber)}
                    </span>
                    <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground" title={year.name}>
                        {year.name}
                    </h3>
                </div>
                <div className="relative -my-1 -mr-1.5 shrink-0">
                    <YearActionsMenu year={year} />
                </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{year.startDate && year.endDate ? formatDateRange(year.startDate, year.endDate) : "Sin fechas"}</p>
            <div className="mt-2 flex items-center gap-2">
                <YearStatusBadge year={year} />
                <span className="text-xs text-muted-foreground">{classes === 1 ? "1 clase" : `${classes} clases`}</span>
            </div>
        </div>
    )
}
