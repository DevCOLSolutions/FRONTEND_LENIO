import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { capitalizeFirst } from "@/lib/normalizeText"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { GradingTemplateDto, CreateGradingTemplateRequest, SaveTemplateFromClassRequest, ApplyTemplateRequest } from "@/types/gradebook"
import { useParams } from "next/navigation"

export function useGradingTemplates() {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    return useQuery({
        queryKey: ["grading-templates"],
        queryFn: async () => {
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

            const response = await apiClient.get<any>(ENDPOINTS.gradingTemplates.list, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            const list: GradingTemplateDto[] = response?.data || response || []
            return list
        },
    })
}

export function useApplyGradingTemplate(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: ApplyTemplateRequest) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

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

            const endpoint = ENDPOINTS.classes.applyTemplate(effectiveClassId, payload.templateId)
            const response = await apiClient.post<any>(endpoint, {}, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes", effectiveClassId] })
        },
    })
}

export function useSaveTemplateFromClass(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: { name: string; description?: string }) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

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
                templateName: capitalizeFirst(payload.name),
                description: payload.description || null,
                isDefault: false,
            }

            const endpoint = ENDPOINTS.gradingTemplates.fromClass(effectiveClassId)
            const response = await apiClient.post<any>(endpoint, body, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["grading-templates"] })
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup", effectiveClassId] })
        },
    })
}

/** Crea una escala del espacio sin partir de una clase (la del asistente de nueva clase). */
export function useCreateGradingTemplate() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (payload: CreateGradingTemplateRequest) => {
            const active = useWorkspaceStore.getState().active
            const workspaceId = active?.publicId ?? active?.nanoId ?? active?.id
            const response = await apiClient.post<any>(ENDPOINTS.gradingTemplates.create, { ...payload, name: capitalizeFirst(payload.name) }, {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : {},
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["grading-templates"] })
        },
    })
}
