"use client"

import Link from "next/link"
import { CalendarRange, BookOpen } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { schoolYearShortLabel } from "@/lib/academic/onboarding-school-year"
import { formatDateRange } from "@/lib/dateFormat"
import type { AcademicYear } from "@/types/academic-year"
import { YearActionsMenu } from "./year-actions-menu"

interface SchoolYearCardProps {
    year: AcademicYear
    href: string
    status: { label: string; variant: "success" | "secondary" | "outline" }
}

/** Tarjeta de un año escolar para la vista en cuadrícula. Toda la tarjeta abre el año; el menú de acciones queda por encima. */
export function SchoolYearCard({ year, href, status }: SchoolYearCardProps) {
    const classes = year.classesCount ?? 0

    return (
        <Card className="relative rounded-lg ring-0 border border-border transition-colors hover:border-primary/40 hover:bg-accent/30">
            <Link href={href} aria-label={`Abrir ${year.name}`} className="absolute inset-0 z-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />
            <CardHeader>
                <div className="flex items-center gap-3">
                    <span
                        className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-foreground px-1 text-[10px] leading-none font-bold text-foreground"
                        aria-hidden="true"
                    >
                        {schoolYearShortLabel(year.name, year.yearNumber)}
                    </span>
                    <CardTitle className="truncate text-base">{year.name}</CardTitle>
                </div>
                <CardDescription>{year.calendarType ? `Calendario ${year.calendarType}` : "Sin calendario"}</CardDescription>
                <CardAction className="relative z-10">
                    <YearActionsMenu year={year} />
                </CardAction>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                    <CalendarRange className="size-4 shrink-0" aria-hidden="true" />
                    {year.startDate && year.endDate ? formatDateRange(year.startDate, year.endDate) : "Sin fechas"}
                </p>
                <p className="flex items-center gap-2">
                    <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                    {classes === 1 ? "1 clase" : `${classes} clases`}
                </p>
                {year.currentPeriod?.name ? <p className="text-xs">Periodo actual: {year.currentPeriod.name}</p> : null}
                <div className="pt-1">
                    <Badge variant={status.variant}>{status.label}</Badge>
                </div>
            </CardContent>
        </Card>
    )
}
