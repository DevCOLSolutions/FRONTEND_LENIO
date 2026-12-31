import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import type { SchoolPermission, SchoolPosition } from "@/lib/academic/positions"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useWorkspaceStore } from "@/store/workspace-store"

/** Si la persona puede hacer algo por su rol o por su cargo. El servidor valida de verdad; aquí evitamos ofrecer lo que fallaría. */
export function useSchoolPermission(permission: SchoolPermission): boolean {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    const isAdmin = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    const { data } = useQuery({
        queryKey: queryKeys.myPermissions(workspaceId),
        queryFn: () => apiClient.get<SchoolPermission[]>("/positions/my-permissions", { workspaceId }),
        // Propietario y administrador pueden todo: no hace falta preguntar.
        enabled: Boolean(workspaceId) && isInstitutional && !isAdmin,
        retry: false,
    })
    return isAdmin || Boolean(data?.includes(permission))
}

export function useSetMemberPositions() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (body: { userId: string; positions: SchoolPosition[] }) => apiClient.put<void>("/positions", body, { workspaceId }),
        onSuccess: () => {
            // El espacio activo se guarda con su identificador público o con el corto: renovamos ambos.
            void queryClient.invalidateQueries({ queryKey: [queryKeys.workspaces.members(undefined)[0]] })
            void queryClient.invalidateQueries({ queryKey: queryKeys.myPermissions(workspaceId) })
        },
    })
}
