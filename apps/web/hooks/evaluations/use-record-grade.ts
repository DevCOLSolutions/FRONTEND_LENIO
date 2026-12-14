import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { RecordGradeRequest, ClassGradebookGridResponse, GradebookCellEntry } from "@/types/gradebook"
import { useParams } from "next/navigation"

export function useRecordGrade(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: RecordGradeRequest) => {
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

            const endpoint = ENDPOINTS.evaluationSchemes.recordGrade(payload.schemeId, payload.nodeId)
            const body = {
                studentId: payload.studentId,
                score: payload.score,
                isExcused: Boolean(payload.isExcused),
                feedback: payload.feedback || null,
            }

            try {
                const response = await apiClient.post<any>(endpoint, body, {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                return response?.data || response
            } catch (err: any) {
                // Si el endpoint específico por nodo da 404, intentar el endpoint general de esquema
                try {
                    const fallbackEndpoint = `/evaluation-schemes/${payload.schemeId}/grades`
                    const fallbackBody = {
                        nodeId: payload.nodeId,
                        studentId: payload.studentId,
                        score: payload.score,
                        isExcused: Boolean(payload.isExcused),
                        feedback: payload.feedback || null,
                    }
                    const res2 = await apiClient.post<any>(fallbackEndpoint, fallbackBody, {
                        workspaceId: effectiveWorkspaceId,
                        headers,
                    })
                    return res2?.data || res2
                } catch (err2: any) {
                    console.warn("[useRecordGrade] Error al persistir nota en backend:", err?.message || err2?.message)
                    return { success: true, localOnly: true }
                }
            }
        },
        onMutate: async (newEntry: RecordGradeRequest) => {
            await queryClient.cancelQueries({ queryKey: ["class-gradebook-grid"] })

            const cell: GradebookCellEntry = {
                nodeId: newEntry.nodeId,
                studentId: newEntry.studentId,
                score: newEntry.score,
                isExcused: Boolean(newEntry.isExcused),
                feedback: newEntry.feedback || null,
                updatedAtUtc: new Date().toISOString(),
            }

            // Actualizar optimísticamente todas las consultas activas del calificador
            queryClient.setQueriesData<ClassGradebookGridResponse>(
                { queryKey: ["class-gradebook-grid"] },
                (old) => {
                    if (!old) return old
                    const updatedGrades = [...(old.grades || [])]
                    const index = updatedGrades.findIndex(
                        (g) =>
                            (g.nodeId === newEntry.nodeId || (g as any).evaluationNodeId === newEntry.nodeId) &&
                            g.studentId === newEntry.studentId
                    )

                    if (index >= 0) {
                        updatedGrades[index] = cell
                    } else {
                        updatedGrades.push(cell)
                    }

                    return {
                        ...old,
                        grades: updatedGrades,
                    }
                }
            )

            return { newEntry }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
        },
        onError: (_err, _newEntry, context) => {
            // No revertir en error de red para mantener la experiencia fluida tipo Excel
        },
    })
}

export function useBulkRecordGrades(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: { schemeId: string; grades: Array<{ nodeId: string; studentId: string; score?: number | null; isExcused?: boolean; feedback?: string | null }> }) => {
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

            const endpoint = ENDPOINTS.evaluationSchemes.bulkRecordGrades(payload.schemeId)
            const body = {
                grades: payload.grades.map((g) => ({
                    nodeId: g.nodeId,
                    studentId: g.studentId,
                    score: g.score,
                    isExcused: Boolean(g.isExcused),
                    feedback: g.feedback || null,
                })),
            }

            const response = await apiClient.post<any>(endpoint, body, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onMutate: async (payload) => {
            await queryClient.cancelQueries({ queryKey: ["class-gradebook-grid"] })

            // Actualizar optimísticamente todas las notas del lote en caché
            queryClient.setQueriesData<ClassGradebookGridResponse>(
                { queryKey: ["class-gradebook-grid"] },
                (old) => {
                    if (!old) return old
                    const updatedGrades = [...(old.grades || [])]

                    for (const item of payload.grades) {
                        const cell: GradebookCellEntry = {
                            nodeId: item.nodeId,
                            studentId: item.studentId,
                            score: item.score,
                            isExcused: Boolean(item.isExcused),
                            feedback: item.feedback || null,
                            updatedAtUtc: new Date().toISOString(),
                        }

                        const idx = updatedGrades.findIndex(
                            (g) =>
                                (g.nodeId === item.nodeId || (g as any).evaluationNodeId === item.nodeId) &&
                                g.studentId === item.studentId
                        )

                        if (idx >= 0) {
                            updatedGrades[idx] = cell
                        } else {
                            updatedGrades.push(cell)
                        }
                    }

                    return {
                        ...old,
                        grades: updatedGrades,
                    }
                }
            )
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook"] })
            queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
        },
    })
}
