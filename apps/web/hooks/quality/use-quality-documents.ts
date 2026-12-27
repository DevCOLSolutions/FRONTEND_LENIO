import { useQuery, useQueryClient } from "@tanstack/react-query"
import { uploadOneFile, refreshAfterUpload } from "@/hooks/repository/use-file-upload"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import type { QualityDocument, QualityDocumentPayload, QualityDocumentState } from "@/types/quality"
import { useActiveWorkspaceId, useQualityMutation, useQualityStatus } from "./use-quality"

/** Documentos de un proceso: los suyos y los relacionados. */
export function useQualityDocuments(processId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.documents(workspaceId, processId),
        queryFn: () => apiClient.get<QualityDocument[]>(`/quality/processes/${processId}/documents`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** En qué procesos está un archivo del repositorio. No pregunta si la persona no tiene nada que ver en Quality. */
export function useQualityDocument(nodeId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    const { data: status } = useQualityStatus()
    return useQuery({
        queryKey: queryKeys.quality.document(workspaceId, nodeId),
        queryFn: () => apiClient.get<QualityDocumentState>(`/quality/documents/${nodeId}`, { workspaceId }),
        enabled: Boolean(workspaceId && nodeId && status?.canOpen && status.status !== "NotActivated"),
        retry: false,
    })
}

/** Si la persona puede poner archivos en procesos ahora mismo. */
export function useCanTagInQuality(): boolean {
    const { data: status } = useQualityStatus()
    return Boolean(status?.canManage && status.status === "Active")
}

/** Los cambios también mueven lo que se ve en el repositorio: etiquetas y quién lo ve. */
function useRefreshRepository() {
    const queryClient = useQueryClient()
    return () => invalidateRepositoryViews(queryClient)
}

export function useSaveQualityDocument() {
    const refresh = useRefreshRepository()
    return useQualityMutation(async (input: { nodeId: string; data: QualityDocumentPayload }, workspaceId) => {
        await apiClient.put(`/quality/documents/${input.nodeId}`, input.data, { workspaceId })
        refresh()
    })
}

export function useRemoveQualityDocument() {
    const refresh = useRefreshRepository()
    return useQualityMutation(async (input: { nodeId: string; reason: string }, workspaceId) => {
        await apiClient.post(`/quality/documents/${input.nodeId}/remove`, { reason: input.reason }, { workspaceId })
        refresh()
    })
}

/**
 * Sube archivos a la carpeta «Calidad» y los pone en sus procesos. `uploaded` recuerda los que ya subieron:
 * si algo falla a mitad de camino, al reintentar no quedan repetidos.
 */
export function useUploadQualityDocuments() {
    const queryClient = useQueryClient()
    return useQualityMutation(async (input: { files: File[]; uploaded: Map<File, string>; data: QualityDocumentPayload }, workspaceId) => {
        const folder = await apiClient.post<{ nodeId: string }>("/quality/documents/folder", undefined, { workspaceId })
        try {
            for (const file of input.files) {
                let nodeId = input.uploaded.get(file)
                if (!nodeId) {
                    nodeId = (await uploadOneFile({ file, parentId: folder.nodeId })).id
                    input.uploaded.set(file, nodeId)
                }
                await apiClient.put(`/quality/documents/${nodeId}`, input.data, { workspaceId })
            }
        } finally {
            refreshAfterUpload(queryClient)
        }
    })
}
