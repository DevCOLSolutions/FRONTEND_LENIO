import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import type { EvaluationStructureTemplate } from "@/lib/evaluation-structure"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { EvaluationSchemeDto } from "@/types/gradebook"

function currentWorkspaceId(): string | undefined {
  const active = useWorkspaceStore.getState().active
  const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
  return urlMatch?.[1] ?? active?.publicId ?? active?.nanoId ?? active?.id
}

function options() {
  const workspaceId = currentWorkspaceId()
  return { workspaceId, headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined }
}

const unwrap = <T,>(response: unknown): T => {
  const r = response as { value?: T; data?: { value?: T } | T }
  return (r?.value ?? (r?.data as { value?: T })?.value ?? r?.data ?? response) as T
}

/** Plantillas de estructura de evaluación del espacio (no de una clase en particular). */
export function useEvaluationTemplates() {
  return useQuery({
    queryKey: ["evaluation-templates"],
    queryFn: async (): Promise<EvaluationStructureTemplate[]> => {
      const data = unwrap<unknown>(await apiClient.get(ENDPOINTS.evaluationSchemes.list(undefined, undefined, true), options()))
      return Array.isArray(data) ? (data as EvaluationStructureTemplate[]) : []
    },
  })
}

/** Editar nombre y descripción, duplicar, eliminar y guardar la estructura de una clase como plantilla. */
export function useEvaluationTemplateMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] })

  const update = useMutation({
    mutationFn: async ({ id, name, description }: { id: string; name: string; description: string | null }) =>
      unwrap<EvaluationSchemeDto>(await apiClient.put(ENDPOINTS.evaluationSchemes.byId(id), { name, description }, options())),
    onSuccess: () => {
      void refresh()
      void queryClient.invalidateQueries({ queryKey: ["evaluation-scheme"] })
    },
  })

  const remove = useMutation({
    mutationFn: async (id: string) => unwrap<unknown>(await apiClient.delete(ENDPOINTS.evaluationSchemes.byId(id), undefined, options())),
    onSuccess: refresh,
  })

  /** Clona un esquema como plantilla, sin asignarlo a ninguna clase ni periodo. Sirve para duplicar una plantilla o guardar la estructura de una clase. */
  const saveAsTemplate = useMutation({
    mutationFn: async ({ schemeId, newName }: { schemeId: string; newName: string }) =>
      unwrap<EvaluationSchemeDto>(await apiClient.post(ENDPOINTS.evaluationSchemes.clone(schemeId), { newName, asTemplate: true, targetClassId: null, targetPeriodId: null }, options())),
    onSuccess: refresh,
  })

  return { update, remove, saveAsTemplate }
}
