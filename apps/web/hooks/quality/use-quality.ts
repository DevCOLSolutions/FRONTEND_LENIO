import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import type {
    QualityAdministrator,
    QualityHistoryPage,
    QualityProcess,
    QualityProcessPayload,
    QualitySetupGroup,
    QualitySetupPayload,
    QualityStatus,
} from "@/types/quality"

export function useActiveWorkspaceId() {
    return useWorkspaceStore((s) => s.active?.nanoId || s.active?.publicId)
}

/** Si Quality está activo en el espacio y qué puede hacer la persona. En los espacios personales no se pregunta. */
export function useQualityStatus() {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    return useQuery({
        queryKey: queryKeys.quality.status(workspaceId),
        queryFn: () => apiClient.get<QualityStatus>("/quality", { workspaceId }),
        enabled: Boolean(workspaceId) && isInstitutional,
        retry: false,
    })
}

/** Estructura que sugiere el asistente. Pedirla no guarda nada. */
export function useQualityTemplate() {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.template(workspaceId),
        queryFn: () => apiClient.get<QualitySetupGroup[]>("/quality/template", { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

export function useQualityProcesses(includeRetired: boolean) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.processes(workspaceId, includeRetired),
        queryFn: () => apiClient.get<QualityProcess[]>("/quality/processes", { workspaceId, params: { includeRetired } }),
        enabled: Boolean(workspaceId),
    })
}

export function useQualityAdministrators() {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.administrators(workspaceId),
        queryFn: () => apiClient.get<QualityAdministrator[]>("/quality/administrators", { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Historial por páginas. Sin `processId` trae el de todo Quality. */
export function useQualityHistory(processId?: string) {
    const workspaceId = useActiveWorkspaceId()
    return useInfiniteQuery({
        queryKey: queryKeys.quality.history(workspaceId, processId),
        queryFn: ({ pageParam }) =>
            apiClient.get<QualityHistoryPage>("/quality/history", { workspaceId, params: { processId, before: pageParam } }),
        initialPageParam: undefined as number | undefined,
        getNextPageParam: (page) => page.nextBefore ?? undefined,
        enabled: Boolean(workspaceId),
    })
}

/**
 * Toda acción cambia también el historial, así que se refresca Quality completo en este espacio. Y como los procesos
 * tienen su carpeta y los documentos son archivos, también el repositorio.
 */
export function useQualityMutation<T>(mutationFn: (input: T, workspaceId: string | undefined) => Promise<unknown>) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (input: T) => mutationFn(input, workspaceId),
        onSuccess: () => {
            invalidateRepositoryViews(queryClient)
            return queryClient.invalidateQueries({ queryKey: queryKeys.quality.all(workspaceId) })
        },
    })
}

export const useSetUpQuality = () =>
    useQualityMutation((setup: QualitySetupPayload, workspaceId) => apiClient.post("/quality/setup", setup, { workspaceId }))

export const useSetQualityActive = () =>
    useQualityMutation((active: boolean, workspaceId) =>
        apiClient.post(active ? "/quality/activate" : "/quality/pause", undefined, { workspaceId }))

export const useAssignQualityAdministrator = () =>
    useQualityMutation((userId: string, workspaceId) =>
        apiClient.post("/quality/administrators", { userId }, { workspaceId }))

export const useRemoveQualityAdministrator = () =>
    useQualityMutation((userId: string, workspaceId) =>
        apiClient.delete(`/quality/administrators/${userId}`, { workspaceId }))

/** Crea si no hay `processId`; si lo hay, guarda los cambios. */
export const useSaveQualityProcess = () =>
    useQualityMutation((input: { processId?: string; parentId?: string; data: QualityProcessPayload }, workspaceId) =>
        input.processId
            ? apiClient.put(`/quality/processes/${input.processId}`, input.data, { workspaceId })
            : apiClient.post("/quality/processes", { parentId: input.parentId ?? null, ...input.data }, { workspaceId }))

export const useRetireQualityProcess = () =>
    useQualityMutation((input: { processId: string; reason: string }, workspaceId) =>
        apiClient.post(`/quality/processes/${input.processId}/retire`, { reason: input.reason }, { workspaceId }))

export const useRestoreQualityProcess = () =>
    useQualityMutation((processId: string, workspaceId) =>
        apiClient.post(`/quality/processes/${processId}/restore`, undefined, { workspaceId }))
