import { useQuery } from "@tanstack/react-query"
import { sendsThroughServer, uploadToStorage } from "@/hooks/repository/use-file-upload"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { PendingQualityDocument, QualityDocument, QualityChangeKind, QualityDocumentVersions, QualityVersionFile } from "@/types/quality"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"

const versionsUrl = (nodeId: string) => `/quality/documents/${nodeId}/versions`

/** Todas las versiones de un documento. Solo para quien administra la calidad, responde por él o lo aprueba. */
export function useQualityVersions(nodeId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.versions(workspaceId, nodeId),
        queryFn: () => apiClient.get<QualityDocumentVersions>(versionsUrl(nodeId), { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Lo que espera aprobación o correcciones. */
export function usePendingQualityDocuments() {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.pending(workspaceId),
        queryFn: () => apiClient.get<PendingQualityDocument[]>("/quality/documents/pending", { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Los documentos que toca volver a revisar: vencidos o de los próximos treinta días. */
export function useQualityDocumentsToReview() {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.toReview(workspaceId),
        queryFn: () => apiClient.get<QualityDocument[]>("/quality/documents/to-review", { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Actualiza el documento, con un archivo nuevo o con el que ya está. Uno pesado se sube antes, directo al almacenamiento. */
export const useSubmitQualityVersion = () =>
    useQualityMutation(async (input: { nodeId: string; changes: string; kind: QualityChangeKind | null; file?: File }, workspaceId) => {
        const form = new FormData()
        form.append("Changes", input.changes)
        if (input.kind) form.append("Kind", input.kind)
        if (input.file && sendsThroughServer(input.file)) {
            form.append("File", input.file)
        } else if (input.file) {
            const { filePublicId, storageKey } = await uploadToStorage({ file: input.file })
            form.append("FilePublicId", filePublicId)
            form.append("StorageKey", storageKey)
            form.append("FileName", input.file.name)
            if (input.file.type) form.append("ContentType", input.file.type)
        }
        return apiClient.upload(versionsUrl(input.nodeId), form, { workspaceId })
    })

export type QualityDecision = "review" | "approve" | "return"

/** Revisa, aprueba o devuelve. `text` es el soporte de la aprobación o qué hay que corregir; `attempt`, el envío que la persona leyó. */
export const useDecideQualityVersion = () =>
    useQualityMutation((input: { nodeId: string; versionId: string; attempt: number; decision: QualityDecision; text?: string }, workspaceId) =>
        apiClient.post(
            `${versionsUrl(input.nodeId)}/${input.versionId}/${input.decision}`,
            { attempt: input.attempt, ...(input.decision === "approve" ? { note: input.text || null } : input.decision === "return" ? { reason: input.text } : {}) },
            { workspaceId }
        ))

export const useRestoreQualityDocument = () =>
    useQualityMutation((nodeId: string, workspaceId) => apiClient.post(`/quality/documents/${nodeId}/restore`, undefined, { workspaceId }))

/** Abre el archivo de una versión en otra pestaña. La pestaña se crea antes de preguntar para que el navegador no la bloquee. */
export function useOpenQualityVersion() {
    const workspaceId = useActiveWorkspaceId()
    return async (nodeId: string, versionId: string) => {
        const tab = window.open("", "_blank")
        try {
            const file = await apiClient.get<QualityVersionFile>(`${versionsUrl(nodeId)}/${versionId}/file`, { workspaceId, params: { inline: true } })
            if (tab) {
                tab.opener = null
                tab.location.href = file.url
            } else {
                window.location.assign(file.url)
            }
        } catch (error) {
            tab?.close()
            throw error
        }
    }
}
