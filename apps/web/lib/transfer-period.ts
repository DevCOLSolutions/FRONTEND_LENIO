import { isPeriodActiveDate, type BaseAcademicPeriod } from "@/lib/academic-periods"

/** Periodo en el que cayó un traslado, según las fechas de la clase. Sin fechas que lo cubran no se adivina. */
export function transferPeriodName(periods: BaseAcademicPeriod[], transferredAtUtc: string) {
    const date = new Date(transferredAtUtc)
    return periods.find((p) => isPeriodActiveDate(p, date))?.name
}
