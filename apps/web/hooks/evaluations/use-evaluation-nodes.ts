import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { capitalizeFirst } from "@/lib/normalizeText"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    CreateEvaluationNodeRequest,
    UpdateEvaluationNodeRequest,
    BulkCreateEvaluationNodesRequest,
    BulkEvaluationNodeItem,
    UpdateNodeWeightRequest,
    ClassGradebookGridResponse,
    GradebookColumn,
} from "@/types/gradebook"
import { useParams } from "next/navigation"

function formatBulkNode(node: BulkEvaluationNodeItem): any {
    const isLeaf = node.nodeType === 2 || node.nodeType === "Leaf"
    const isGroup = node.nodeType === 1 || node.nodeType === "Group"
    const nodeTypeEnum = typeof node.nodeType === "number" ? node.nodeType : (isLeaf ? 2 : (isGroup ? 1 : 1))

    return {
        name: capitalizeFirst(node.name),
        weightBps: node.weightBps,
        nodeType: nodeTypeEnum,
        orderIndex: node.orderIndex ?? 0,
        dueDate: node.dueDate || null,
        description: node.description ? node.description.trim() : null,
        color: node.color || node.colorHex || null,
        colorHex: node.colorHex || node.color || null,
        children:
            Array.isArray(node.children) && node.children.length > 0
                ? node.children.map(formatBulkNode)
                : undefined,
    }
}

export function useBulkCreateEvaluationNodes(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({
            schemeId,
            payload,
        }: {
            schemeId: string
            payload: BulkCreateEvaluationNodesRequest
        }) => {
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

            const backendBody = {
                parentNodeId: payload.parentNodeId ?? null,
                replaceExisting: Boolean(payload.replaceExisting),
                nodes: (payload.nodes || []).map(formatBulkNode),
                siblingWeightAdjustments:
                    payload.siblingWeightAdjustments && payload.siblingWeightAdjustments.length > 0
                        ? payload.siblingWeightAdjustments.map((s) => ({
                              nodeId: String(s.nodeId),
                              weightBps: s.weightBps ?? s.newWeightBps ?? 0,
                          }))
                        : null,
            }

            const endpoint = ENDPOINTS.evaluationSchemes.nodesBulk(schemeId)
            const response = await apiClient.post<any>(endpoint, backendBody, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
        },
    })
}

export function useCreateEvaluationNode(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: CreateEvaluationNodeRequest) => {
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

            const rawPercentage =
                payload.localWeightPercentage ??
                payload.weightPercentage ??
                payload.weight ??
                (payload.weightBps ? payload.weightBps / 100 : 20)

            // 1% = 100 BPS, 100% = 10000 BPS. El backend valida WeightBps entre 1 y 10000
            const calculatedWeightBps =
                payload.weightBps ?? Math.min(10000, Math.max(1, Math.round(rawPercentage * 100)))

            const isGroup =
                payload.type === "Group" ||
                payload.type === 1 ||
                payload.nodeType === 1 ||
                payload.nodeType === "Group" ||
                (!payload.type && payload.nodeType !== 2 && payload.nodeType !== "Leaf" && !payload.parentId)

            const sanitizedAdjustments = payload.siblingWeightAdjustments
                ?.filter((s) => Boolean(s.nodeId))
                ?.map((s) => ({
                    nodeId: String(s.nodeId),
                    weightBps: s.weightBps ?? s.newWeightBps ?? 0,
                }))

            const parentId = payload.parentNodeId ?? payload.parentId ?? undefined

            // Determinar nodeType según enum backend (EvaluationNodeType: Group = 1, Leaf = 2)
            let nodeTypeVal: number
            if (payload.nodeType !== undefined && typeof payload.nodeType === "number") {
                nodeTypeVal = payload.nodeType
            } else if (payload.type === "Leaf" || String(payload.nodeType) === "Leaf" || String(payload.nodeType) === "2") {
                nodeTypeVal = 2
            } else if (payload.type === "Group" || String(payload.nodeType) === "Group" || String(payload.nodeType) === "1") {
                nodeTypeVal = 1
            } else {
                nodeTypeVal = isGroup ? 1 : 2
            }

            const hexVal = payload.colorHex || payload.color || null
            const backendBody: any = {
                name: capitalizeFirst(payload.name),
                description: payload.description ? payload.description.trim() : null,
                weightBps: calculatedWeightBps,
                nodeType: nodeTypeVal,
                orderIndex: payload.orderIndex ?? 0,
                color: hexVal,
                colorHex: hexVal,
            }

            if (parentId) {
                backendBody.parentNodeId = parentId
            }

            if (sanitizedAdjustments && sanitizedAdjustments.length > 0) {
                backendBody.siblingWeightAdjustments = sanitizedAdjustments
            }

            console.log("[CreateEvaluationNode Payload]", backendBody)

            const endpoint = ENDPOINTS.evaluationSchemes.nodes(payload.schemeId)
            const response = await apiClient.post<any>(endpoint, backendBody, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
        },
    })
}

export function useUpdateNodeWeight(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({
            schemeId,
            nodeId,
            payload,
        }: {
            schemeId: string
            nodeId: string
            payload: UpdateNodeWeightRequest
        }) => {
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

            const backendPayload = {
                newWeightBps: payload.newWeightBps,
                siblingWeightAdjustments: payload.siblingWeightAdjustments?.map((s) => ({
                    nodeId: s.nodeId,
                    weightBps: s.weightBps ?? s.newWeightBps ?? 0,
                })) || undefined,
            }

            const endpoint = ENDPOINTS.evaluationSchemes.updateWeight(schemeId, nodeId)
            const response = await apiClient.patch<any>(endpoint, backendPayload, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
        },
    })
}

export function useDeleteEvaluationNode(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({
            schemeId,
            nodeId,
        }: {
            schemeId: string
            nodeId: string
        }) => {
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

            console.log(`[useDeleteEvaluationNode] DELETE /evaluation-schemes/${schemeId}/nodes/${nodeId}`)

            const endpoint = ENDPOINTS.evaluationSchemes.node(schemeId, nodeId)
            const response = await apiClient.delete<any>(endpoint, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })

            return { nodeId, response }
        },
        onSuccess: ({ nodeId }) => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })

            const previousGrid = queryClient.getQueryData<ClassGradebookGridResponse>([
                "class-gradebook-grid",
                effectiveClassId,
            ])

            if (previousGrid) {
                queryClient.setQueryData<ClassGradebookGridResponse>(
                    ["class-gradebook-grid", effectiveClassId],
                    {
                        ...previousGrid,
                        columns: (previousGrid.columns || []).filter((c) => c.id !== nodeId && c.parentId !== nodeId),
                        grades: (previousGrid.grades || []).filter((g) => g.nodeId !== nodeId),
                    }
                )
            }
        },
    })
}

export function useUpdateEvaluationNode(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async ({
            schemeId,
            nodeId,
            payload,
        }: {
            schemeId: string
            nodeId: string
            payload: UpdateEvaluationNodeRequest
        }) => {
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

            const backendBody: any = {}
            if (payload.name !== undefined) backendBody.name = capitalizeFirst(payload.name)
            if (payload.description !== undefined) backendBody.description = payload.description ? payload.description.trim() : null
            if (payload.color !== undefined || payload.colorHex !== undefined) {
                const hexVal = payload.colorHex || payload.color || null
                backendBody.colorHex = hexVal
                backendBody.color = hexVal
            }
            if (payload.dueDate !== undefined) backendBody.dueDate = payload.dueDate
            if (payload.weightBps !== undefined) backendBody.weightBps = payload.weightBps
            if (payload.siblingWeightAdjustments !== undefined) {
                backendBody.siblingWeightAdjustments = payload.siblingWeightAdjustments
            }

            const endpoint = ENDPOINTS.evaluationSchemes.node(schemeId, nodeId)
            try {
                const response = await apiClient.put<any>(endpoint, backendBody, {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                return response?.data || response
            } catch (err: any) {
                if (err?.status === 405) {
                    const response = await apiClient.patch<any>(endpoint, backendBody, {
                        workspaceId: effectiveWorkspaceId,
                        headers,
                    })
                    return response?.data || response
                }
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-schemes"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
        },
    })
}

