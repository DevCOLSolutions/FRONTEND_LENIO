import { useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { apiClient } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { queryKeys } from "@/lib/query-keys"
import type { FillValues } from "@/hooks/builderTemplate/use-fill-values"
import type { QualityForm, QualityFormat, QualityFormDraft, QualityFormSheet } from "@/types/quality-forms"
import type { QualityRecordDetails } from "@/types/quality-records"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"

const ROOT = "/quality/forms"
const inProcess = (processId: string) => `/quality/processes/${processId}/forms`

/** Los formatos que la persona no ha terminado en un proceso. */
export function useQualityForms(processId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.forms(workspaceId, processId),
        queryFn: () => apiClient.get<QualityFormDraft[]>(inProcess(processId), { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

export function useQualityForm(formId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.form(workspaceId, formId),
        queryFn: () => apiClient.get<QualityForm>(`${ROOT}/${formId}`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

export function useQualityRecordSheet(recordId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.recordSheet(workspaceId, recordId),
        queryFn: () => apiClient.get<QualityFormSheet>(`/quality/records/${recordId}/form`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

/** Abre una hoja en blanco de un formato y lleva a la persona a llenarla. */
export function useFillQualityFormat() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const workspaceId = useActiveWorkspaceId()
    const start = useMutation({
        mutationFn: (format: QualityFormat) =>
            apiClient.post<{ publicId: string }>(inProcess(format.processId), { documentId: format.nodeId }, { workspaceId }),
        onSuccess: ({ publicId }) => router.push(`/w/${nanoId}/quality/forms/${publicId}`),
        onError: (err) => sileo.error({ title: "No pudimos abrir el formato", description: getApiErrorMessage(err) }),
    })
    return { fill: start.mutate, isOpening: start.isPending }
}

export interface QualityFormChange {
    name?: string
    values?: FillValues
}

/**
 * Guarda lo que se va escribiendo, un guardado tras otro. No refresca todo Quality: pasa muchas veces por minuto. Lo
 * escrito queda también en memoria, para que al volver a la hoja no aparezca lo de antes.
 */
export function useSaveQualityForm(formId: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    const key = queryKeys.quality.form(workspaceId, formId)
    const remember = useCallback(
        (change: (form: QualityForm) => QualityForm) => queryClient.setQueryData<QualityForm>(key, (form) => form && change(form)),
        // La clave depende solo de estos dos
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [queryClient, workspaceId, formId]
    )
    return useMutation({
        scope: { id: `quality-form-${formId}` },
        mutationFn: (change: QualityFormChange) => apiClient.put<{ savedAtUtc: string }>(`${ROOT}/${formId}`, change, { workspaceId }),
        onMutate: async ({ name, values }) => {
            await queryClient.cancelQueries({ queryKey: key })
            remember((form) => ({
                ...form,
                draft: { ...form.draft, name: name ?? form.draft.name },
                sheet: { ...form.sheet, values: values ?? form.sheet.values },
            }))
        },
        onSuccess: ({ savedAtUtc }) => {
            remember((form) => ({ ...form, draft: { ...form.draft, savedAtUtc } }))
            return queryClient.invalidateQueries({ queryKey: queryKeys.quality.allForms(workspaceId) })
        },
    })
}

export const useDiscardQualityForm = () =>
    useQualityMutation((formId: string, workspaceId) => apiClient.delete(`${ROOT}/${formId}`, undefined, { workspaceId }))

/** Lo convierte en un registro, que ya no se cambia. */
export const useFinishQualityForm = () =>
    useQualityMutation(({ formId, details }: { formId: string; details: QualityRecordDetails }, workspaceId) =>
        apiClient.post(`${ROOT}/${formId}/finish`, { ...details, period: details.period || null, reason: details.reason || null }, { workspaceId }))
