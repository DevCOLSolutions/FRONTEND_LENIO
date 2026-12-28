import { useAcademicYears } from "@/hooks/academic/use-academic-years"

/**
 * El año lectivo con el que trabaja una pantalla del colegio: el elegido, el activo o el más reciente.
 * `label` es su nombre completo (2026-2027). El número solo dice cuándo empieza y dos años pueden compartirlo.
 */
export function useSchoolYear() {
    const { years, selectedYear, activeYear } = useAcademicYears()
    const year = selectedYear ?? activeYear ?? years[0] ?? null

    return { year, id: year?.id, label: year?.name ?? "" }
}
