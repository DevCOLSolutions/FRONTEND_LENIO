import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { GradingTemplateDto } from "@/types/gradebook"

/** Espacio activo: el de la ruta, o el que está en el almacén. */
function currentWorkspaceId(): string | undefined {
  const active = useWorkspaceStore.getState().active
  const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
  return urlMatch?.[1] ?? active?.publicId ?? active?.nanoId ?? active?.id
}

function options() {
  const workspaceId = currentWorkspaceId()
  return { workspaceId, headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined }
}

type Body = Record<string, unknown>

const unwrap = <T,>(response: unknown): T => ((response as { data?: T })?.data ?? response) as T

/** Crear, editar, duplicar, marcar como predeterminada y eliminar sistemas de valoración del espacio. */
export function useGradingTemplateMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["grading-templates"] })

  const create = useMutation({
    mutationFn: async (body: Body) => unwrap<GradingTemplateDto>(await apiClient.post(ENDPOINTS.gradingTemplates.create, body, options())),
    onSuccess: refresh,
  })

  /** Al editar se devuelven tal cual los periodos, categorías y asistencia que ya tenía, para no perderlos. */
  const update = useMutation({
    mutationFn: async ({ template, body }: { template: GradingTemplateDto; body: Body }) => {
      const keep: Body = {
        periods: template.periods ?? template.academicPeriods,
        categories: template.categories ?? template.evaluationCategories,
        attendanceStatusOptions: template.attendanceStatusOptions,
      }
      const id = template.publicId ?? template.id
      return unwrap<GradingTemplateDto>(await apiClient.put(ENDPOINTS.gradingTemplates.update(id), { ...keep, ...body }, options()))
    },
    onSuccess: refresh,
  })

  const duplicate = useMutation({
    mutationFn: async (template: GradingTemplateDto) => unwrap<GradingTemplateDto>(await apiClient.post(`${ENDPOINTS.gradingTemplates.byId(template.publicId ?? template.id)}/duplicate`, {}, options())),
    onSuccess: refresh,
  })

  const setDefault = useMutation({
    mutationFn: async (template: GradingTemplateDto) => unwrap<unknown>(await apiClient.post(`${ENDPOINTS.gradingTemplates.byId(template.publicId ?? template.id)}/default`, {}, options())),
    onSuccess: refresh,
  })

  const remove = useMutation({
    mutationFn: async (template: GradingTemplateDto) => unwrap<unknown>(await apiClient.delete(ENDPOINTS.gradingTemplates.delete(template.publicId ?? template.id), undefined, options())),
    onSuccess: refresh,
  })

  return { create, update, duplicate, setDefault, remove }
}
