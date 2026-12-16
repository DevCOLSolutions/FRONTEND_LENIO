import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import type { AiActionResult, AiConversationDetail, AiModel, AiUsage, PagedAiConversations } from "@/types/ai"

/** Modelos habilitados: salen del servidor, no están escritos en el frontend. */
export function useAiModels() {
  return useQuery({ queryKey: ["ai", "models"], queryFn: () => apiClient.get<AiModel[]>("/ai/models"), staleTime: 5 * 60_000 })
}

/** Créditos del mes del espacio. */
export function useAiUsage(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["ai", "usage", workspaceId],
    queryFn: () => apiClient.get<AiUsage>(`/workspaces/${workspaceId}/ai/usage`),
    enabled: Boolean(workspaceId),
  })
}

/** `enabled` permite no pedir la lista mientras el historial está cerrado. */
export function useAiConversations(workspaceId: string | undefined, page = 1, pageSize = 20, enabled = true) {
  return useQuery({
    queryKey: ["ai", "conversations", workspaceId, page, pageSize],
    queryFn: () => apiClient.get<PagedAiConversations>(`/workspaces/${workspaceId}/ai/conversations`, { params: { page, pageSize } }),
    enabled: Boolean(workspaceId) && enabled,
  })
}

export function fetchAiConversation(workspaceId: string, conversationId: string) {
  return apiClient.get<AiConversationDetail>(`/workspaces/${workspaceId}/ai/conversations/${conversationId}`)
}

export function useRenameAiConversation(workspaceId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) => apiClient.patch<void>(`/workspaces/${workspaceId}/ai/conversations/${id}`, { title }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai", "conversations", workspaceId] }),
  })
}

export function useDeleteAiConversation(workspaceId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(`/workspaces/${workspaceId}/ai/conversations/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai", "conversations", workspaceId] }),
  })
}

/** Aprobar o rechazar una acción que propuso el asistente. */
export function useResolveAiAction(workspaceId: string | undefined) {
  return useMutation({
    mutationFn: ({ actionId, decision }: { actionId: string; decision: "confirm" | "reject" }) =>
      apiClient.post<AiActionResult>(`/workspaces/${workspaceId}/ai/actions/${actionId}/${decision}`),
  })
}
