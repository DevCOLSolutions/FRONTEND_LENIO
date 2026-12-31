import { useMemo } from "react"
import { useCourseGroups } from "@/hooks/academic/use-academic-hierarchy"

/** Los cursos activos del año, en orden: 6A, 6B, 10A. Vacío mientras cargan. */
export function useActiveCourses(yearId: string | undefined) {
    const { data } = useCourseGroups(undefined, yearId)
    return useMemo(
        () => data?.filter((c) => c.isActive !== false).sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true })),
        [data]
    )
}
