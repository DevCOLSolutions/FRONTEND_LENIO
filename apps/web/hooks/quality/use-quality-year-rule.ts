import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { QualityYearGrouping } from "@/types/quality"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"

/** El año para todo el colegio, o vacío si se elige en cada proceso. */
interface QualityYearRule {
    yearGrouping: QualityYearGrouping | null
}

export function useQualityYearRule(enabled = true) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.yearRule(workspaceId),
        queryFn: () => apiClient.get<QualityYearRule>("/quality/year-rule", { workspaceId }),
        enabled: Boolean(workspaceId) && enabled,
    })
}

export const useSaveQualityYearRule = () =>
    useQualityMutation((yearGrouping: QualityYearGrouping | null, workspaceId) =>
        apiClient.put("/quality/year-rule", { yearGrouping }, { workspaceId }))
