import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { AcademicStructure, AcademicStructurePayload, AcademicStructureResult } from "@/types/academic-structure"

/** Solo se pregunta en los colegios, y a quien puede armar la estructura. */
export function useAcademicStructure() {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    const canManage = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    const query = useQuery({
        queryKey: queryKeys.academicStructure(workspaceId),
        queryFn: () => apiClient.get<AcademicStructure>("/academic-structure", { workspaceId }),
        enabled: Boolean(workspaceId) && isInstitutional && canManage,
        retry: false,
    })
    return { ...query, workspaceId, canManage: isInstitutional && canManage }
}

/** Crea año, grados, asignaturas, cursos y escala: cambia casi todo el colegio, así que se vuelve a pedir todo. */
export function useSetUpAcademicStructure() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (payload: AcademicStructurePayload) =>
            apiClient.post<AcademicStructureResult>("/academic-structure", payload, { workspaceId }),
        onSuccess: () => queryClient.invalidateQueries(),
    })
}
