import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { sileo } from "sileo"
import type { ScheduleMode, WorkspaceScheduleSettings } from "@/types/schedule-cycles"

/** Tipo de horario y largo de ciclo por defecto del colegio; se copian al configurar un periodo. */
export function useWorkspaceScheduleSettings() {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: ["workspace-schedule-settings", workspaceId],
        queryFn: async () =>
            apiClient.get<WorkspaceScheduleSettings>(ENDPOINTS.workspaces.scheduleSettings(workspaceId as string), {
                workspaceId,
            }),
        enabled: Boolean(workspaceId),
    })
}

export function useUpdateWorkspaceScheduleSettings() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: { defaultScheduleMode: ScheduleMode; defaultCycleLength?: number }) =>
            apiClient.put<WorkspaceScheduleSettings>(ENDPOINTS.workspaces.scheduleSettings(workspaceId as string), payload, {
                workspaceId,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["workspace-schedule-settings"] })
            sileo.success({
                title: "Horario por defecto guardado",
                description: "Se usará al configurar el horario de cada periodo. Lo ya configurado no cambia.",
            })
        },
        onError: (err: Error) => {
            sileo.error({ title: "No se pudo guardar", description: err?.message || "Intenta de nuevo." })
        },
    })
}
