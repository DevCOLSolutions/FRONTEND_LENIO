import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { QualityChangeKind, QualityVersionRule } from "@/types/quality"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"

/** Cómo numera el colegio sus documentos y qué cambios pasan por aprobación. */
export function useQualityVersionRule(enabled = true) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.versionRule(workspaceId),
        queryFn: () => apiClient.get<QualityVersionRule>("/quality/version-rule", { workspaceId }),
        enabled: Boolean(workspaceId) && enabled,
    })
}

export const useSaveQualityVersionRule = () =>
    useQualityMutation((rule: QualityVersionRule, workspaceId) => {
        const change = (kind: QualityChangeKind) => {
            const { meaning, needsApproval } = rule.changes.find((c) => c.kind === kind)!
            return { meaning: meaning.trim(), needsApproval }
        }
        return apiClient.put(
            "/quality/version-rule",
            { levels: rule.levels, newNeedsApproval: rule.newNeedsApproval, major: change("Major"), minor: change("Minor"), patch: change("Patch"), qualityReviewsFirst: rule.qualityReviewsFirst },
            { workspaceId }
        )
    })
