import type { AcademicYear } from "@/types/academic-year"

/** El año que el colegio está organizando: entre los que están en planeación, el que empieza primero. */
export function yearInPlanning(years: AcademicYear[]): AcademicYear | null {
    return years.filter((y) => y.status === "planning").sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null
}
