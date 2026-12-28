import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { QualityRecordDetail, QualityRecordFilters, QualityRecordInput, QualityRecordPage, QualityRecordSharing, QualityRecordSummary } from "@/types/quality-records"
import { useActiveWorkspaceId, useQualityMutation } from "./use-quality"
import { appendQualityFile } from "./use-quality-files"

const ROOT = "/quality/records"
const PAGE_SIZE = 50
const inProcess = (processId: string) => `/quality/processes/${processId}/records`

/** Los años con registros de un proceso y qué puede hacer la persona ahí. */
export function useQualityRecordSummary(processId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.recordSummary(workspaceId, processId ?? ""),
        queryFn: () => apiClient.get<QualityRecordSummary>(`${inProcess(processId!)}/summary`, { workspaceId }),
        enabled: Boolean(workspaceId && processId),
    })
}

/** Los registros que la persona puede ver, por páginas. */
export function useQualityRecords(filters: QualityRecordFilters, enabled = true) {
    const workspaceId = useActiveWorkspaceId()
    return useInfiniteQuery({
        queryKey: queryKeys.quality.records(workspaceId, filters),
        queryFn: ({ pageParam }) =>
            apiClient.get<QualityRecordPage>(ROOT, { workspaceId, params: { ...filters, page: pageParam, pageSize: PAGE_SIZE } }),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (pages.length * PAGE_SIZE < last.total ? pages.length + 1 : undefined),
        enabled: Boolean(workspaceId) && enabled,
    })
}

export function useQualityRecord(recordId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.record(workspaceId, recordId),
        queryFn: () => apiClient.get<QualityRecordDetail>(`${ROOT}/${recordId}`, { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

export const useAddQualityRecord = () =>
    useQualityMutation(async ({ processId, record }: { processId: string; record: QualityRecordInput }, workspaceId) => {
        const form = new FormData()
        form.append("Name", record.name.trim())
        form.append("Type", record.type.trim())
        form.append("OccurredOn", record.occurredOn)
        if (record.period.trim()) form.append("Period", record.period.trim())
        if (record.academicYearId) form.append("AcademicYearId", record.academicYearId)
        if (record.reason.trim()) form.append("Reason", record.reason.trim())
        form.append("ContainsStudentData", String(record.sharing.containsStudentData))
        form.append("IsReserved", String(record.sharing.isReserved))
        form.append("VisibleToAll", String(record.sharing.visibleToAll))
        record.sharing.viewerUserIds.forEach((id) => form.append("ViewerUserIds", id))
        if (record.documentId) form.append("DocumentId", record.documentId)
        if (record.file) await appendQualityFile(form, record.file)
        return apiClient.upload(inProcess(processId), form, { workspaceId })
    })

export const useChangeQualityRecordAccess = () =>
    useQualityMutation((input: { recordId: string; sharing: QualityRecordSharing }, workspaceId) =>
        apiClient.put(`${ROOT}/${input.recordId}/access`, input.sharing, { workspaceId }))

export const useVoidQualityRecord = () =>
    useQualityMutation((input: { recordId: string; reason: string }, workspaceId) =>
        apiClient.post(`${ROOT}/${input.recordId}/void`, { reason: input.reason }, { workspaceId }))

/** Quiénes pueden subir registros, además del responsable del proceso. */
export const useSetQualityRecordContributors = () =>
    useQualityMutation((input: { processId: string; userIds: string[] }, workspaceId) =>
        apiClient.put(`${inProcess(input.processId)}/contributors`, { userIds: input.userIds }, { workspaceId }))

export const recordFilePath = (recordId: string) => `${ROOT}/${recordId}/file`
