"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import {
    NextStudentCodeData,
    NextStudentCodeResponse,
    UpdateStudentCodeSettingsRequest,
} from "@/types/student"
import { sileo } from "sileo"

export interface UpdateStudentCodeSettingsParams {
    prefix: string
    workspaceId?: string | null
}

export function useUpdateStudentCodeSettings() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const defaultWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        activeWorkspace?.id ??
        ""

    return useMutation({
        mutationFn: async ({ prefix, workspaceId }: UpdateStudentCodeSettingsParams) => {
            const finalWsId = workspaceId || defaultWorkspaceId
            const payload: UpdateStudentCodeSettingsRequest = {
                prefix: prefix.trim(),
            }

            const res = await apiClient.put<NextStudentCodeResponse | { data: NextStudentCodeData } | NextStudentCodeData>(
                ENDPOINTS.students.codeSettings,
                payload,
                {
                    workspaceId: finalWsId,
                    headers: finalWsId ? { "X-Workspace-Id": finalWsId } : undefined,
                }
            )

            if (res && typeof res === "object" && "data" in res && res.data) {
                return res.data as NextStudentCodeData
            }
            return res as NextStudentCodeData
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            sileo.success({
                title: "Serie configurada",
                description: data?.nextStudentCode
                    ? `Nueva serie configurada. Próximo código: ${data.nextStudentCode}`
                    : "La serie de códigos institucionales fue actualizada correctamente.",
            })
        },
        onError: (error: any) => {
            const msg =
                error?.data?.detail ||
                error?.detail ||
                error?.message ||
                "No fue posible guardar la configuración de serie de códigos."
            sileo.error({
                title: "Error de configuración",
                description: msg,
            })
        },
    })
}
