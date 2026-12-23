import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    EvaluationSchemeDto,
    CreateEvaluationSchemeRequest,
    CloneEvaluationSchemeRequest,
    StudentFinalGradeResponse,
} from "@/types/gradebook"
import { useParams } from "next/navigation"

export function useClassEvaluationSchemes(classId?: string, periodId?: string, isTemplate?: boolean) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["evaluation-schemes", effectiveClassId, periodId, isTemplate],
        queryFn: async (): Promise<EvaluationSchemeDto[]> => {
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

            const endpoint = ENDPOINTS.evaluationSchemes.list(effectiveClassId, periodId, isTemplate)
            const response = await apiClient.get<any>(endpoint, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })

            const data = response?.data || response
            return Array.isArray(data) ? data : []
        },
        enabled: Boolean(effectiveClassId),
    })
}

export function useEvaluationScheme(schemeId?: string) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    return useQuery({
        queryKey: ["evaluation-scheme", schemeId],
        queryFn: async (): Promise<EvaluationSchemeDto | null> => {
            if (!schemeId) return null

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

            const response = await apiClient.get<any>(ENDPOINTS.evaluationSchemes.byId(schemeId), {
                workspaceId: effectiveWorkspaceId,
                headers,
            })

            return response?.data || response || null
        },
        enabled: Boolean(schemeId),
    })
}

export function useCreateEvaluationScheme(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: CreateEvaluationSchemeRequest): Promise<EvaluationSchemeDto> => {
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

            const body = {
                ...payload,
                classId: payload.classId ? String(payload.classId) : (effectiveClassId ? String(effectiveClassId) : null),
                academicPeriodId: payload.academicPeriodId ? String(payload.academicPeriodId) : (payload.periodId ? String(payload.periodId) : null),
            }

            const response = await apiClient.post<any>(ENDPOINTS.evaluationSchemes.create, body, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })

            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup"] })
        },
    })
}

/** Elimina la estructura de un periodo de la clase, con sus notas */
export function useDeleteClassScheme() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (schemeId: string) => apiClient.delete(ENDPOINTS.evaluationSchemes.byId(schemeId)),
        onSuccess: () => {
            for (const key of ["class-gradebook-grid", "class-evaluation-schemes", "evaluation-schemes", "evaluation-scheme", "annual-gradebook"]) {
                void queryClient.invalidateQueries({ queryKey: [key] })
            }
        },
    })
}

export function useCloneEvaluationScheme(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({ schemeId, ...payload }: CloneEvaluationSchemeRequest & { schemeId: string }) => {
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

            const body = {
                newName: payload.newName,
                asTemplate: Boolean(payload.asTemplate),
                targetClassId: payload.targetClassId ? String(payload.targetClassId) : (effectiveClassId ? String(effectiveClassId) : null),
                targetPeriodId: payload.targetPeriodId ? String(payload.targetPeriodId) : (payload.academicPeriodId ? String(payload.academicPeriodId) : null),
            }

            const response = await apiClient.post<any>(
                ENDPOINTS.evaluationSchemes.clone(schemeId),
                body,
                {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                }
            )

            return response?.value || response?.data?.value || response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
        },
    })
}

export function useStudentFinalGrade(schemeId?: string, studentId?: string) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    return useQuery({
        queryKey: ["student-final-grade", schemeId, studentId],
        queryFn: async (): Promise<StudentFinalGradeResponse | null> => {
            if (!schemeId || !studentId) return null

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

            const response = await apiClient.get<any>(
                ENDPOINTS.evaluationSchemes.finalGrade(schemeId, studentId),
                {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                }
            )

            return response?.value || response?.data?.value || response?.data || response || null
        },
        enabled: Boolean(schemeId && studentId),
    })
}
