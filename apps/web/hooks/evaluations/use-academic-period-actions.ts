import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { AcademicPeriodConsolidatedResponse } from "@/types/gradebook"
import { useParams } from "next/navigation"

export function useCloseAcademicPeriod(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({
            periodId,
            studentObservations,
        }: {
            periodId: string
            studentObservations?: Array<{ studentId: string; observation: string }>
        }) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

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

            const endpoint = ENDPOINTS.classes.periods.close(effectiveClassId, periodId)
            const body = studentObservations && studentObservations.length > 0
                ? { studentObservations }
                : {}

            const response = await apiClient.post<any>(endpoint, body, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        // Se espera a que la pantalla se entere antes de dar la acción por terminada, también si falla:
        // así no se puede repetir sobre un periodo que ya cambió
        onSettled: () =>
            Promise.all(
                [["class-gradebook-grid", effectiveClassId], ["annual-gradebook", effectiveClassId], ["class-grading-setup", effectiveClassId], ["period-consolidated", effectiveClassId], ["classes"]].map(
                    (queryKey) => queryClient.invalidateQueries({ queryKey })
                )
            ),
    })
}

export function useReopenAcademicPeriod(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({ periodId }: { periodId: string }) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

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

            const endpoint = ENDPOINTS.classes.periods.reopen(effectiveClassId, periodId)
            const response = await apiClient.post<any>(endpoint, {}, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        // Se espera a que la pantalla se entere antes de dar la acción por terminada, también si falla:
        // así no se puede repetir sobre un periodo que ya cambió
        onSettled: () =>
            Promise.all(
                [["class-gradebook-grid", effectiveClassId], ["annual-gradebook", effectiveClassId], ["class-grading-setup", effectiveClassId], ["period-consolidated", effectiveClassId], ["classes"]].map(
                    (queryKey) => queryClient.invalidateQueries({ queryKey })
                )
            ),
    })
}

export function usePeriodConsolidated(classId?: string, periodId?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["period-consolidated", effectiveClassId, periodId],
        queryFn: async () => {
            if (!effectiveClassId || !periodId) throw new Error("Parámetros incompletos.")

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

            const endpoint = ENDPOINTS.classes.periods.consolidated(effectiveClassId, periodId)
            const response = await apiClient.get<any>(endpoint, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            const result: AcademicPeriodConsolidatedResponse = response?.data || response
            return result
        },
        enabled: Boolean(effectiveClassId && periodId),
    })
}
