import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { StudentObservationDto } from "@/types/gradebook"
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

export function usePeriodObservations(classId?: string, periodId?: string | null) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["period-observations", effectiveClassId, periodId],
        queryFn: async (): Promise<StudentObservationDto[]> => {
            if (!effectiveClassId || !periodId || periodId === "all") {
                return []
            }

            const { effectiveWorkspaceId, headers } = getWorkspaceHeaders(routeParams, activeWorkspace)
            const endpoint = ENDPOINTS.classes.periods.observations(effectiveClassId, periodId)

            try {
                const response = await apiClient.get<any>(endpoint, {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                const raw = response?.data || response
                if (Array.isArray(raw?.value)) return raw.value
                if (Array.isArray(raw?.observations)) return raw.observations
                if (Array.isArray(raw)) return raw
                return []
            } catch (err) {
                // Si el backend no implementa GET para observaciones directamente, retornamos array vacío
                return []
            }
        },
        enabled: Boolean(effectiveClassId && periodId && periodId !== "all"),
        staleTime: 1000 * 60 * 2,
    })
}

export function useSavePeriodObservations(classId?: string, periodId?: string | null) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({ observations }: { observations: StudentObservationDto[] }) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")
            if (!periodId || periodId === "all") throw new Error("Selecciona un periodo específico.")

            const { effectiveWorkspaceId, headers } = getWorkspaceHeaders(routeParams, activeWorkspace)
            const endpoint = ENDPOINTS.classes.periods.observations(effectiveClassId, periodId)

            const response = await apiClient.put<any>(
                endpoint,
                { observations },
                {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                }
            )

            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["period-observations", effectiveClassId, periodId] })
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["period-consolidated", effectiveClassId, periodId] })
        },
    })
}
