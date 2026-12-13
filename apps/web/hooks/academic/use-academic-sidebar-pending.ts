"use client"

import { useQuery } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import type { AcademicSidebarPendingResponse } from "@/mocks/handlers/academic-sidebar"

export function useAcademicSidebarPending(workspaceId?: string) {
    const query = useQuery<AcademicSidebarPendingResponse>({
        queryKey: ["academic-sidebar-pending", workspaceId],
        queryFn: async () => {
            if (!workspaceId) return { workspaceId: "", pendingItemIds: [] }
            try {
                const res = await apiClient.get<AcademicSidebarPendingResponse>(
                    ENDPOINTS.workspaces.sidebarPending(workspaceId)
                )
                return res
            } catch {
                // Fallback mock predeterminado
                return { workspaceId, pendingItemIds: ["academic_years", "workload"] }
            }
        },
        enabled: Boolean(workspaceId),
        staleTime: 1000 * 60 * 5,
    })

    const pendingMap = (query.data?.pendingItemIds || []).reduce<Record<string, boolean>>(
        (acc: Record<string, boolean>, id: string) => {
            acc[id] = true
            return acc
        },
        {}
    )

    return {
        ...query,
        pendingMap,
        isItemPending: (id: string) => Boolean(pendingMap[id]),
    }
}
