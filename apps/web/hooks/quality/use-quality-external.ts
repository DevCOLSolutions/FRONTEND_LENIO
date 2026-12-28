import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { normalizeUrl } from "@/lib/quality-external"
import { queryKeys } from "@/lib/query-keys"
import type { QualityEditionInput, QualityExternalAttention, QualityExternalDetail, QualityExternalDocument, QualityExternalSheet } from "@/types/quality-external"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"
import { appendQualityFile } from "./use-quality-files"

const ROOT = "/quality/external-documents"

/** Todos los del colegio, para enlazarlos. */
export function useAllQualityExternalDocuments(enabled: boolean) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.externalDocuments(workspaceId, undefined),
        queryFn: () => apiClient.get<QualityExternalDocument[]>(ROOT, { workspaceId }),
        enabled: Boolean(workspaceId) && enabled,
    })
}

/** Los externos de un proceso: los suyos, los relacionados y los de los niveles que contiene. */
export function useQualityExternalDocuments(processId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.externalDocuments(workspaceId, processId),
        queryFn: () => apiClient.get<QualityExternalDocument[]>(`/quality/processes/${processId}/external-documents`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Un documento externo con sus ediciones. Solo para quien trabaja en él. */
export function useQualityExternalDocument(documentId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.externalDocument(workspaceId, documentId),
        queryFn: () => apiClient.get<QualityExternalDetail>(`${ROOT}/${documentId}`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Los que esperan que alguien los adopte, corrija o vuelva a revisar. */
export function useQualityExternalAttention() {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.externalAttention(workspaceId),
        queryFn: () => apiClient.get<QualityExternalAttention>(`${ROOT}/attention`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

async function editionForm(edition: QualityEditionInput): Promise<FormData> {
    const form = new FormData()
    form.append("Reference", edition.reference.trim())
    if (edition.issuedOn) form.append("IssuedOn", edition.issuedOn)
    if (edition.officialUrl.trim()) form.append("OfficialUrl", normalizeUrl(edition.officialUrl))
    if (edition.nextReviewOn) form.append("NextReviewOn", edition.nextReviewOn)
    if (edition.file) await appendQualityFile(form, edition.file)
    return form
}

export const useCreateQualityExternal = () =>
    useQualityMutation(async ({ sheet, edition }: { sheet: QualityExternalSheet; edition: QualityEditionInput }, workspaceId) => {
        const form = await editionForm(edition)
        form.append("Name", sheet.name)
        form.append("Issuer", sheet.issuer)
        form.append("MainProcessId", sheet.mainProcessId)
        sheet.relatedProcessIds.forEach((id) => form.append("RelatedProcessIds", id))
        form.append("IsCopyrighted", String(sheet.isCopyrighted))
        if (sheet.copyLocation) form.append("CopyLocation", sheet.copyLocation)
        if (sheet.responsibleUserId) form.append("ResponsibleUserId", sheet.responsibleUserId)
        return apiClient.upload<{ publicId: string }>(ROOT, form, { workspaceId })
    })

export const useUpdateQualityExternal = () =>
    useQualityMutation((input: { documentId: string; sheet: QualityExternalSheet; nextReviewOn: string | null }, workspaceId) =>
        apiClient.put(`${ROOT}/${input.documentId}`, { ...input.sheet, nextReviewOn: input.nextReviewOn }, { workspaceId }))

/** Propone otra edición o corrige la que devolvieron. */
export const useProposeQualityEdition = () =>
    useQualityMutation(async (input: { documentId: string; edition: QualityEditionInput }, workspaceId) =>
        apiClient.upload(`${ROOT}/${input.documentId}/editions`, await editionForm(input.edition), { workspaceId }))

/** Adopta la edición o la devuelve. `text` es el soporte o qué hay que corregir; `attempt`, el envío que la persona leyó. */
export const useDecideQualityEdition = () =>
    useQualityMutation((input: { documentId: string; editionId: string; attempt: number; adopt: boolean; text: string }, workspaceId) =>
        apiClient.post(
            `${ROOT}/${input.documentId}/editions/${input.editionId}/${input.adopt ? "approve" : "return"}`,
            { attempt: input.attempt, ...(input.adopt ? { note: input.text || null } : { reason: input.text }) },
            { workspaceId }
        ))

/** Sigue vigente: queda anotado con la fecha para volver a mirar. */
export const useConfirmQualityExternal = () =>
    useQualityMutation((input: { documentId: string; nextReviewOn: string }, workspaceId) =>
        apiClient.post(`${ROOT}/${input.documentId}/confirm`, { nextReviewOn: input.nextReviewOn }, { workspaceId }))

export const useRetireQualityExternal = () =>
    useQualityMutation((input: { documentId: string; reason: string }, workspaceId) =>
        apiClient.post(`${ROOT}/${input.documentId}/retire`, { reason: input.reason }, { workspaceId }))

export const useRestoreQualityExternal = () =>
    useQualityMutation((documentId: string, workspaceId) => apiClient.post(`${ROOT}/${documentId}/restore`, undefined, { workspaceId }))

export const editionFilePath = (documentId: string, editionId: string) => `${ROOT}/${documentId}/editions/${editionId}/file`
