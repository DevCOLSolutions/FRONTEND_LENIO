import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { QualityProfile, QualityProfileItemPayload, QualityProfileSection } from "@/types/quality-profile"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"

/** La ficha de un proceso o subproceso. Los macroprocesos no tienen. */
export function useQualityProfile(processId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.profile(workspaceId, processId),
        queryFn: () => apiClient.get<QualityProfile>(`/quality/processes/${processId}/profile`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Reemplaza completa una parte de la ficha. */
export const useSaveQualitySection = () =>
    useQualityMutation((input: { processId: string; section: QualityProfileSection; items: QualityProfileItemPayload[] }, workspaceId) =>
        apiClient.put(`/quality/processes/${input.processId}/profile/${input.section}`, { items: input.items }, { workspaceId }))
