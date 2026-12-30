import { useQuery } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import type { YearReadiness } from "@/lib/academic/year-readiness"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { AcademicYear } from "@/types/academic-year"

/** Qué le falta por organizar al colegio en un año en planeación o en curso. Solo se pregunta a quien lo administra. */
export function useYearReadiness(year: AcademicYear | null | undefined) {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    const canManage = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    return useQuery({
        queryKey: queryKeys.yearReadiness(workspaceId, year?.id),
        queryFn: () => apiClient.get<YearReadiness>("/academic-structure/readiness", { workspaceId, params: { academicYearId: year!.id } }),
        enabled: Boolean(workspaceId) && (year?.status === "planning" || year?.status === "active") && isInstitutional && canManage,
        // Depende de casi todo Académico: al cambiar de pantalla lo volvemos a consultar.
        staleTime: 0,
        retry: false,
    })
}
