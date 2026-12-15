import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import {
  CompleteOnboardingPayload,
  CreateWorkspacePayload,
  ProvisionCurricularPoliciesPayload,
  CreateFirstClassPayload,
  AreaOption,
  CurricularCatalogItem,
} from "@/types/onboarding"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { sileo } from "sileo"

/**
 * Paso 1: Completar perfil de usuario
 */
export function useCompleteOnboarding() {
  const setUser = useAuthStore((s) => s.setUser)
  const user = useAuthStore((s) => s.user)

  return useMutation({
    mutationFn: async (payload: CompleteOnboardingPayload) => {
      const res = await apiClient.post<any>("/auth/complete-onboarding", payload)
      const data = res && "data" in res ? res.data : res
      return data
    },
    onSuccess: (data, variables) => {
      // El backend responde { message, defaultWorkspace }: de ahí sale el espacio recién creado.
      const primaryWs = data?.defaultWorkspace?.publicId || data?.primaryWorkspaceId || data?.workspaceId || user?.primaryWorkspaceId
      setUser({
        ...(user || {}),
        publicId: data?.publicId || user?.publicId || "",
        email: data?.email || user?.email || "",
        firstName: variables.firstName || data?.firstName,
        lastName: variables.lastName || data?.lastName,
        name: `${variables.firstName} ${variables.lastName}`.trim(),
        isOnboarded: true,
        primaryWorkspaceId: primaryWs,
      })
      sileo.success({
        title: "Perfil guardado",
        description: "Tus datos personales han sido actualizados.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al actualizar perfil",
        description:
          err?.response?.data?.message || err?.message || "No se pudo guardar tu perfil.",
      })
    },
  })
}

/**
 * Paso 2: Crear espacio de trabajo (Workspace)
 */
export function useCreateWorkspaceOnboarding() {
  const setActive = useWorkspaceStore((s) => s.setActive)
  const setAll = useWorkspaceStore((s) => s.setAll)
  const all = useWorkspaceStore((s) => s.all)

  return useMutation({
    mutationFn: async (payload: CreateWorkspacePayload) => {
      const res = await apiClient.post<any>("/workspaces", payload)
      const data = res && "data" in res ? res.data : res
      return data
    },
    onSuccess: (ws) => {
      if (ws) {
        setActive(ws)
        setAll([...all.filter((w) => w.id !== ws.id), ws])
      }
      sileo.success({
        title: "Espacio de trabajo creado",
        description: `Tu espacio "${ws?.name || "Principal"}" ha sido configurado.`,
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al crear espacio",
        description:
          err?.response?.data?.message || err?.message || "No se pudo crear el espacio de trabajo.",
      })
    },
  })
}

/**
 * Paso 2A: Áreas curriculares disponibles por país
 * GET /api/v1/curriculum/available-areas?country=CO
 */
export function useAvailableAreas(country: string = "CO", workspaceId?: string) {
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)
  const effectiveWsId =
    workspaceId ||
    activeWorkspace?.publicId ||
    activeWorkspace?.nanoId ||
    user?.primaryWorkspaceId

  return useQuery({
    queryKey: ["curriculum-available-areas", country, effectiveWsId],
    queryFn: async () => {
      const headers: Record<string, string> = {}
      if (effectiveWsId) {
        headers["X-Workspace-Id"] = effectiveWsId
      }
      const res = await apiClient.get<AreaOption[] | { data: AreaOption[] }>(
        "/curriculum/available-areas",
        { params: { country }, headers }
      )
      const list: AreaOption[] = Array.isArray(res) ? res : (res as any)?.data || []
      return list
    },
    staleTime: 1000 * 60 * 10, // 10 min
  })
}

/**
 * Catálogo de Políticas Curriculares por país (compatibilidad)
 */
export function useCurricularPolicyCatalog(country: string = "CO", workspaceId?: string) {
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)
  const effectiveWsId =
    workspaceId ||
    activeWorkspace?.publicId ||
    activeWorkspace?.nanoId ||
    user?.primaryWorkspaceId

  return useQuery({
    queryKey: ["curriculum-policy-catalog", country, effectiveWsId],
    queryFn: async () => {
      const headers: Record<string, string> = {}
      if (effectiveWsId) {
        headers["X-Workspace-Id"] = effectiveWsId
      }
      const res = await apiClient.get<CurricularCatalogItem[] | { data: CurricularCatalogItem[] }>(
        "/curriculum/policy-catalog",
        { params: { country }, headers }
      )
      const list: CurricularCatalogItem[] = Array.isArray(res) ? res : (res as any)?.data || []
      return list
    },
    staleTime: 1000 * 60 * 10, // 10 min
  })
}

/**
 * Paso 2B: Aprovisionar políticas curriculares
 * POST /api/v1/curriculum/provision-policies
 */
export function useProvisionCurricularPolicies() {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)

  return useMutation({
    mutationFn: async ({
      workspacePublicId,
      payload,
    }: {
      workspacePublicId?: string
      payload: ProvisionCurricularPoliciesPayload
    }) => {
      const effectiveWsId =
        workspacePublicId ||
        activeWorkspace?.publicId ||
        activeWorkspace?.nanoId ||
        user?.primaryWorkspaceId

      if (!effectiveWsId) throw new Error("No encontramos tu espacio de trabajo. Vuelve al paso anterior e inténtalo de nuevo.")
      const headers: Record<string, string> = {
        "X-Workspace-Id": effectiveWsId,
      }

      const res = await apiClient.post<any>("/curriculum/provision-policies", payload, {
        headers,
      })
      return res
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
      sileo.success({
        title: "Currículo aprovisionado",
        description: "Las áreas y políticas curriculares oficiales han sido integradas a tu repositorio.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Aviso curricular",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Se continuará sin aprovisionamiento automático.",
      })
    },
  })
}

/**
 * Paso 3: Crear primera clase (Opcional)
 */
export function useCreateFirstClassOnboarding() {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)

  return useMutation({
    mutationFn: async ({
      workspacePublicId,
      payload,
    }: {
      workspacePublicId?: string
      payload: CreateFirstClassPayload
    }) => {
      const effectiveWsId =
        workspacePublicId ||
        activeWorkspace?.publicId ||
        activeWorkspace?.nanoId ||
        user?.primaryWorkspaceId

      if (!effectiveWsId) throw new Error("No encontramos tu espacio de trabajo.")
      const headers: Record<string, string> = {
        "X-Workspace-Id": effectiveWsId,
      }

      const res = await apiClient.post<any>("/classes", payload, { headers })
      const data = res && "data" in res ? res.data : res
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classes"] })
      queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
      sileo.success({
        title: "Clase creada",
        description: `"${data?.name || "Clase"}" está lista con su repositorio y calendario.`,
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al crear clase",
        description:
          err?.response?.data?.message || err?.message || "No se pudo registrar la clase.",
      })
    },
  })
}
