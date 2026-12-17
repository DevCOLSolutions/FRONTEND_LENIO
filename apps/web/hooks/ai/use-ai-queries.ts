import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import type { AiActionResult, AiConsent, AiConsentLevel, AiContextPreview, AiActionOverrides, AiConversationDetail, AiModel, AiUsage, AiUserContext, AiUserContextFields, AiWorkspaceSettings, PagedAiConversations } from "@/types/ai"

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
    mutationFn: ({ actionId, decision, overrides }: { actionId: string; decision: "confirm" | "reject"; overrides?: AiActionOverrides }) =>
      apiClient.post<AiActionResult>(`/workspaces/${workspaceId}/ai/actions/${actionId}/${decision}`, decision === "confirm" && overrides ? { overrides } : undefined),
  })
}

/** Autorización de la persona para que IA de Lenio use sus datos. Es personal: vale en todos sus espacios. */
export function useAiConsent() {
  return useQuery({ queryKey: ["ai", "consent"], queryFn: () => apiClient.get<AiConsent>("/ai/consent"), staleTime: 60_000, retry: false })
}

export function useSetAiConsent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ level, policyVersion }: { level: Exclude<AiConsentLevel, "None">; policyVersion: string }) => apiClient.put<void>("/ai/consent", { level, policyVersion }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai", "consent"] }),
  })
}

/** Retira la autorización. Las conversaciones guardadas se conservan. */
export function useWithdrawAiConsent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.delete<void>("/ai/consent"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai", "consent"] }),
  })
}

/** Borra todas las conversaciones guardadas de la persona. */
export function useDeleteAllAiConversations() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.delete<unknown>("/ai/conversations"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai", "conversations"] }),
  })
}

/** Lo que IA de Lenio sabría de la persona hoy en este espacio, armado por el servidor. */
export function useAiContextPreview(workspaceId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["ai", "context-preview", workspaceId],
    queryFn: () => apiClient.get<AiContextPreview>(`/workspaces/${workspaceId}/ai/context-preview`),
    enabled: Boolean(workspaceId) && enabled,
    retry: false,
  })
}

/** Si IA de Lenio está activada en el espacio. En espacios institucionales la activa un propietario o administrador. */
export function useAiWorkspaceSettings(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["ai", "settings", workspaceId],
    queryFn: () => apiClient.get<AiWorkspaceSettings>(`/workspaces/${workspaceId}/ai/settings`),
    enabled: Boolean(workspaceId),
    staleTime: 60_000,
    retry: false,
  })
}

export function useSetAiWorkspaceEnabled(workspaceId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (isEnabled: boolean) => apiClient.put<void>(`/workspaces/${workspaceId}/ai/settings`, { isEnabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai", "settings", workspaceId] }),
  })
}

/** Contexto que la persona escribe para IA de Lenio en este espacio. */
export function useAiUserContext(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["ai", "user-context", workspaceId],
    queryFn: () => apiClient.get<AiUserContext>(`/workspaces/${workspaceId}/ai/user-context`),
    enabled: Boolean(workspaceId),
    retry: false,
  })
}

function invalidateUserContext(queryClient: ReturnType<typeof useQueryClient>, workspaceId: string | undefined) {
  void queryClient.invalidateQueries({ queryKey: ["ai", "user-context", workspaceId] })
  void queryClient.invalidateQueries({ queryKey: ["ai", "context-preview", workspaceId] })
}

export function useSaveAiUserContext(workspaceId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (fields: AiUserContextFields) => apiClient.put<AiUserContext>(`/workspaces/${workspaceId}/ai/user-context`, fields),
    onSuccess: () => invalidateUserContext(queryClient, workspaceId),
  })
}

export function useDeleteAiUserContext(workspaceId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.delete<void>(`/workspaces/${workspaceId}/ai/user-context`),
    onSuccess: () => invalidateUserContext(queryClient, workspaceId),
  })
}

/** Copia tu contexto desde otro de tus espacios; reemplaza lo que hubiera en este. */
export function useCopyAiUserContext(workspaceId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (sourceWorkspaceId: string) => apiClient.post<AiUserContext>(`/workspaces/${workspaceId}/ai/user-context/copy-from/${sourceWorkspaceId}`),
    onSuccess: () => invalidateUserContext(queryClient, workspaceId),
  })
}
