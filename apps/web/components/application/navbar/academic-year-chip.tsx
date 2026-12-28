"use client"

import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@workspace/ui/components/tooltip"

interface AcademicYearChipProps {
    isLoading: boolean
    isPeriodsLoading: boolean
    year?: { name: string; status?: string; currentPeriod?: { name: string } | null } | null
}

const chipClass =
    "hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-card text-sm select-none cursor-default"

/** Indicador del año lectivo oficial y su periodo actual, en el navbar. */
export function AcademicYearChip({ isLoading, isPeriodsLoading, year }: AcademicYearChipProps) {
    if (isLoading) {
        return <Skeleton className="hidden sm:block h-9 w-44 rounded-lg" />
    }

    if (!year) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className={chipClass}>
                        <span className="size-2 rounded-full bg-warning shrink-0" />
                        <span className="text-muted-foreground font-medium">Sin año activo</span>
                    </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end" className="max-w-xs space-y-1 p-3 text-xs">
                    <p className="font-semibold text-foreground">Sin año lectivo activo</p>
                    <p className="text-muted-foreground leading-relaxed">
                        No hay un ciclo escolar marcado como oficial activo. Puedes crear o activar uno desde Configuración Académica.
                    </p>
                </TooltipContent>
            </Tooltip>
        )
    }

    if (year.status === "planning")
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className={chipClass}>
                        <span className="size-2 rounded-full bg-warning shrink-0" />
                        <span className="font-semibold text-foreground">{year.name}</span>
                        <span className="text-muted-foreground">En planeación</span>
                    </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end" className="max-w-xs p-3 text-xs">
                    El año lectivo {year.name} todavía no empieza. Organiza el colegio e inícialo cuando esté listo.
                </TooltipContent>
            </Tooltip>
        )

    const period = year.currentPeriod

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className={chipClass}>
                    <span className="relative flex h-2 w-2 shrink-0">
                        {period ? (
                            <>
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                            </>
                        ) : isPeriodsLoading ? (
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-muted-foreground/40" />
                        ) : (
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-warning" />
                        )}
                    </span>
                    <span className="font-semibold text-foreground">{year.name}</span>
                    <span className="text-muted-foreground/50">•</span>
                    {period ? (
                        <span className="text-muted-foreground max-w-[130px] truncate">{period.name}</span>
                    ) : isPeriodsLoading ? (
                        <Skeleton className="h-3.5 w-20 rounded" />
                    ) : (
                        <span className="text-muted-foreground">Sin periodo activo</span>
                    )}
                </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="end" className="max-w-xs space-y-1.5 p-3 text-xs">
                <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-success shrink-0" />
                    <p className="font-semibold text-foreground">Año lectivo oficial: {year.name}</p>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                    {period
                        ? `Ciclo lectivo oficial y vigente de la institución. Periodo actual: ${period.name}.`
                        : "Ciclo lectivo oficial activo de la institución. Actualmente no tiene un periodo académico en curso."}
                </p>
                <p className="text-muted-foreground border-t border-border pt-1.5 mt-1">
                    Para consultar o filtrar información de otros ciclos escolares, utiliza el selector en el menú lateral.
                </p>
            </TooltipContent>
        </Tooltip>
    )
}
