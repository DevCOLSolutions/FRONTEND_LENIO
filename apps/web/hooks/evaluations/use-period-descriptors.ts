import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { PerformanceDescriptorDto } from "@/types/gradebook"
import { useParams } from "next/navigation"

function getWorkspaceHeaders(routeParams?: any, activeWorkspace?: any) {
    const currentActive = useWorkspaceStore.getState().active
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^\/]+)/) : null
    const urlWsId = urlMatch ? urlMatch[1] : undefined

    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        currentActive?.publicId ??
        currentActive?.nanoId ??
        currentActive?.id ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlWsId

    const headers: Record<string, string> = {}
    if (effectiveWorkspaceId) {
        headers["X-Workspace-Id"] = effectiveWorkspaceId
    }

    return { effectiveWorkspaceId, headers }
}

export function usePeriodDescriptors(classId?: string, periodId?: string | null) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["period-descriptors", effectiveClassId, periodId],
        queryFn: async (): Promise<PerformanceDescriptorDto[]> => {
            if (!effectiveClassId || !periodId || periodId === "all") {
                return []
            }

            const { effectiveWorkspaceId, headers } = getWorkspaceHeaders(routeParams, activeWorkspace)
            const endpoint = ENDPOINTS.classes.periods.descriptors(effectiveClassId, periodId)
            const response = await apiClient.get<any>(endpoint, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })

            const raw = response?.data || response
            if (Array.isArray(raw?.value)) return raw.value
            if (Array.isArray(raw)) return raw
            if (Array.isArray(raw?.descriptors)) return raw.descriptors
            return []
        },
        enabled: Boolean(effectiveClassId && periodId && periodId !== "all"),
        staleTime: 1000 * 60 * 5, // 5 minutos
    })
}

export function useSavePeriodDescriptors(classId?: string, periodId?: string | null) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        // `periodId` en las variables permite guardar varios periodos con el mismo hook
        mutationFn: async ({ descriptors, periodId: target = periodId }: { descriptors: PerformanceDescriptorDto[]; periodId?: string | null }) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")
            if (!target || target === "all") throw new Error("Selecciona un periodo específico.")

            const { effectiveWorkspaceId, headers } = getWorkspaceHeaders(routeParams, activeWorkspace)
            const endpoint = ENDPOINTS.classes.periods.descriptors(effectiveClassId, target)

            const response = await apiClient.put<any>(
                endpoint,
                { descriptors },
                {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                }
            )

            return response?.data || response
        },
        onSuccess: (_, { descriptors, periodId: target = periodId }) => {
            queryClient.setQueryData(["period-descriptors", effectiveClassId, target], descriptors)
            queryClient.invalidateQueries({ queryKey: ["period-descriptors", effectiveClassId, target] })
            queryClient.invalidateQueries({ queryKey: ["period-consolidated", effectiveClassId, target] })
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid", effectiveClassId] })
        },
    })
}
