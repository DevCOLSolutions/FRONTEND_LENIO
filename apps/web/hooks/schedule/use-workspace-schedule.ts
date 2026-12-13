import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import ENDPOINTS from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    GenerateScheduleApiRequest,
    WorkspaceTimetableResponse,
    ApplyScheduleApiRequest,
    ApplyWorkspaceScheduleResponse,
} from "@/types/workspace-schedule"
import { sileo } from "sileo"

export function useGenerateWorkspaceSchedule() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: GenerateScheduleApiRequest) => {
            if (!workspaceId) throw new Error("Workspace no seleccionado.")
            const res = await apiClient.post<{ data: WorkspaceTimetableResponse } | WorkspaceTimetableResponse>(
                ENDPOINTS.workspaceSchedule.generate(workspaceId),
                payload,
                {
                    workspaceId,
                    headers: { "X-Workspace-Id": workspaceId },
                }
            )
            return (res as any)?.data ?? res
        },
        onError: (err: any) => {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "No fue posible generar el horario."
            sileo.error({
                title: "Error al generar horario",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export function useApplyWorkspaceSchedule() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: ApplyScheduleApiRequest) => {
            if (!workspaceId) throw new Error("Workspace no seleccionado.")
            const res = await apiClient.post<{ data: ApplyWorkspaceScheduleResponse } | ApplyWorkspaceScheduleResponse>(
                ENDPOINTS.workspaceSchedule.apply(workspaceId),
                payload,
                {
                    workspaceId,
                    headers: { "X-Workspace-Id": workspaceId },
                }
            )
            return (res as any)?.data ?? res
        },
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            queryClient.invalidateQueries({ queryKey: ["schedule"] })
            sileo.success({
                title: "Horario institucional aplicado",
                description: data?.message || "Los horarios han sido guardados y sincronizados con las clases.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "No fue posible aplicar los horarios."
            sileo.error({
                title: "Error al aplicar horario",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}
