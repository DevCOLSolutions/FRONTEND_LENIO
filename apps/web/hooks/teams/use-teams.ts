import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { ApiError } from "@/lib/api/errors"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    Team,
    TeamMember,
    CreateTeamPayload,
    UpdateTeamPayload,
    AddTeamMembersPayload,
} from "@/types/team"
import { WorkspaceDetailsResponse, WorkspaceMember, WorkspaceInvitation } from "@/types/workspace"
import { sileo } from "sileo"

type UnknownRecord = Record<string, unknown>

function extractData<T>(res: unknown): T {
    if (!res) return res as unknown as T
    if (Array.isArray(res)) return res as unknown as T
    if (typeof res === "object") {
        const payload = res as { data?: unknown; members?: unknown; users?: unknown }
        if ("data" in payload && payload.data !== undefined) {
            return payload.data as unknown as T
        }
        if ("members" in payload && Array.isArray(payload.members)) {
            return payload.members as unknown as T
        }
        if ("users" in payload && Array.isArray(payload.users)) {
            return payload.users as unknown as T
        }
    }
    return res as unknown as T
}

export function parseTeamError(err: unknown): { title: string; message: string } {
    if (err instanceof ApiError || (err && typeof err === "object" && "status" in err)) {
        const apiErr = err as ApiError
        const code = (apiErr.code || apiErr.data?.code || apiErr.data?.type || "").toString()
        const detail = apiErr.detail || apiErr.data?.detail || apiErr.data?.message || ""

        if (apiErr.status === 409) {
            return {
                title: "Nombre ya registrado",
                message: "Ya existe un equipo con este nombre en este espacio de trabajo.",
            }
        }

        if (apiErr.status === 400) {
            if (code.includes("UserNotWorkspaceMember") || detail.includes("UserNotWorkspaceMember")) {
                return {
                    title: "Usuario no pertenece al espacio",
                    message: "Solo se pueden agregar al equipo usuarios que ya sean miembros del espacio de trabajo.",
                }
            }
            return {
                title: "Solicitud inválida",
                message: detail || "Por favor verifica los datos ingresados.",
            }
        }

        if (apiErr.status === 403) {
            return {
                title: "Permiso denegado",
                message: "No tienes permisos suficientes para realizar esta acción en el equipo.",
            }
        }

        return {
            title: "Error en el equipo",
            message: detail || apiErr.message || "Ocurrió un error inesperado al procesar la acción.",
        }
    }

    return {
        title: "Error",
        message: err instanceof Error ? err.message : "Error de comunicación con el servidor.",
    }
}

/**
 * Listar equipos del workspace activo
 */
export function useTeams(workspaceIdOverride?: string) {
    const params = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = workspaceIdOverride || activeWorkspace?.nanoId || activeWorkspace?.publicId || params?.nanoId

    return useQuery<Team[]>({
        queryKey: queryKeys.teams.all(wsId),
        queryFn: async () => {
            const res = await apiClient.get<UnknownRecord>("/teams", {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            return extractData<Team[]>(res) || []
        },
        enabled: !!wsId,
    })
}

/**
 * Obtener detalle de un equipo (con sus miembros)
 */
export function useTeam(teamId?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId

    return useQuery<Team>({
        queryKey: queryKeys.teams.detail(wsId, teamId),
        queryFn: async () => {
            const res = await apiClient.get<UnknownRecord>(`/teams/${teamId}`)
            return extractData<Team>(res)
        },
        enabled: !!wsId && !!teamId,
    })
}

/**
 * Obtener miembros del workspace actual vía GET /api/v1/workspaces/{publicId}/members
 * (o /api/v1/workspaces/{publicId}/users)
 */
export function useWorkspaceMembers() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<WorkspaceMember[]>({
        queryKey: queryKeys.workspaces.members(wsId),
        queryFn: async () => {
            if (!wsId) return []

            // 1. Intento principal: /workspaces/{publicId}/members
            try {
                const res = await apiClient.get<UnknownRecord>(`/workspaces/${wsId}/members`, {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const list = extractData<WorkspaceMember[]>(res)
                if (Array.isArray(list) && list.length > 0) return list
            } catch {
                // Silencioso, procede al fallback
            }

            // 2. Ruta alternativa: /workspaces/{publicId}/users
            try {
                const resUsers = await apiClient.get<UnknownRecord>(`/workspaces/${wsId}/users`, {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const listUsers = extractData<WorkspaceMember[]>(resUsers)
                if (Array.isArray(listUsers) && listUsers.length > 0) return listUsers
            } catch {
                // Silencioso, procede al fallback
            }

            // 3. Fallback: /workspaces/{publicId}
            try {
                const resWs = await apiClient.get<WorkspaceDetailsResponse | { data?: WorkspaceDetailsResponse }>(`/workspaces/${wsId}`)
                if (resWs && "members" in resWs && Array.isArray(resWs.members)) {
                    return resWs.members
                }
                if (resWs && "data" in resWs && resWs.data && "members" in resWs.data && Array.isArray(resWs.data.members)) {
                    return resWs.data.members
                }
            } catch {
                // Silencioso
            }

            return []
        },
        enabled: !!wsId,
    })
}

/**
 * Obtener miembros de un equipo específico vía GET /api/v1/teams/{teamId}/members
 * (o /api/v1/teams/{teamId}/users)
 */
export function useTeamMembers(teamId?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<TeamMember[]>({
        queryKey: queryKeys.teams.members(wsId, teamId),
        queryFn: async () => {
            if (!wsId || !teamId) return []

            // 1. Intento principal: /teams/{teamId}/members
            try {
                const res = await apiClient.get<UnknownRecord>(`/teams/${teamId}/members`, {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const list = extractData<TeamMember[]>(res)
                if (Array.isArray(list)) return list
            } catch {
                // Silencioso, procede al fallback
            }

            // 2. Ruta alternativa: /teams/{teamId}/users
            try {
                const resUsers = await apiClient.get<UnknownRecord>(`/teams/${teamId}/users`, {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const listUsers = extractData<TeamMember[]>(resUsers)
                if (Array.isArray(listUsers)) return listUsers
            } catch {
                // Silencioso
            }

            return []
        },
        enabled: !!wsId && !!teamId,
    })
}

/**
 * Crear un equipo
 */
export function useCreateTeam() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId

    return useMutation({
        mutationFn: async (payload: CreateTeamPayload) => {
            const res = await apiClient.post<UnknownRecord>("/teams", payload)
            return extractData<Team>(res)
        },
        onSuccess: (newTeam) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.all(wsId) })
            sileo.success({
                title: "Equipo creado",
                description: `El equipo "${newTeam.name}" ha sido creado con éxito.`,
            })
        },
        onError: (err) => {
            const { title, message } = parseTeamError(err)
            sileo.error({ title, description: message })
        },
    })
}

/**
 * Actualizar un equipo
 */
export function useUpdateTeam() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId

    return useMutation({
        mutationFn: async ({ teamId, payload }: { teamId: string; payload: UpdateTeamPayload }) => {
            const res = await apiClient.put<UnknownRecord>(`/teams/${teamId}`, payload)
            return extractData<Team>(res)
        },
        onSuccess: (updated) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.all(wsId) })
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.detail(wsId, updated.publicId) })
            sileo.success({
                title: "Equipo actualizado",
                description: `Los datos del equipo "${updated.name}" fueron guardados.`,
            })
        },
        onError: (err) => {
            const { title, message } = parseTeamError(err)
            sileo.error({ title, description: message })
        },
    })
}

/**
 * Eliminar un equipo
 */
export function useDeleteTeam() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId

    return useMutation({
        mutationFn: async (teamId: string) => {
            await apiClient.delete(`/teams/${teamId}`)
            return teamId
        },
        onSuccess: (teamId) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.all(wsId) })
            queryClient.removeQueries({ queryKey: queryKeys.teams.detail(wsId, teamId) })
            sileo.success({
                title: "Equipo eliminado",
                description: "El equipo ha sido eliminado del espacio de trabajo.",
            })
        },
        onError: (err) => {
            const { title, message } = parseTeamError(err)
            sileo.error({ title, description: message })
        },
    })
}

/**
 * Agregar miembros a un equipo
 */
export function useAddTeamMembers() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId

    return useMutation({
        mutationFn: async ({ teamId, payload }: { teamId: string; payload: AddTeamMembersPayload }) => {
            const res = await apiClient.post<UnknownRecord>(`/teams/${teamId}/members`, payload)
            return { teamId, data: extractData<Team>(res) }
        },
        onSuccess: ({ teamId }) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.all(wsId) })
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.detail(wsId, teamId) })
            sileo.success({
                title: "Miembros agregados",
                description: "Los colaboradores fueron asignados al equipo.",
            })
        },
        onError: (err) => {
            const { title, message } = parseTeamError(err)
            sileo.error({ title, description: message })
        },
    })
}

/**
 * Remover miembro de un equipo
 */
export function useRemoveTeamMember() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId

    return useMutation({
        mutationFn: async ({ teamId, userId }: { teamId: string; userId: string }) => {
            await apiClient.delete(`/teams/${teamId}/members/${userId}`)
            return { teamId, userId }
        },
        onSuccess: ({ teamId }) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.all(wsId) })
            queryClient.invalidateQueries({ queryKey: queryKeys.teams.detail(wsId, teamId) })
            sileo.success({
                title: "Miembro removido",
                description: "El usuario fue desvinculado del equipo.",
            })
        },
        onError: (err) => {
            const { title, message } = parseTeamError(err)
            sileo.error({ title, description: message })
        },
    })
}

/**
 * Obtener invitaciones activas del workspace actual
 */
export function useWorkspaceInvitations() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<WorkspaceInvitation[]>({
        queryKey: queryKeys.workspaces.invitations(wsId),
        queryFn: async () => {
            if (!wsId) return []
            try {
                const res = await apiClient.get<UnknownRecord>("/workspaces/invitations", {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const list = extractData<(WorkspaceInvitation & { id: string })[]>(res)
                if (Array.isArray(list)) return list.map((i) => ({ ...i, publicId: i.id }))
            } catch {
                // Silencioso
            }
            return []
        },
        enabled: !!wsId,
    })
}

/**
 * Invitar a un nuevo miembro al workspace
 */
export function useInviteWorkspaceMember() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ email, role }: { email: string; role: "Admin" | "Member" }) => {
            const res = await apiClient.post<UnknownRecord>(
                "/workspaces/invitations",
                { email, role },
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<WorkspaceInvitation>(res)
        },
        onSuccess: (invitation) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.invitations(wsId) })
            queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.members(wsId) })
            sileo.success({
                title: "Invitación enviada",
                description: `Se envió una invitación a ${invitation?.email || "el destinatario"}.`,
            })
        },
        onError: (err: any) => {
            const { title, message } = parseTeamError(err)
            sileo.error({ title: title || "Error al invitar", description: message })
        },
    })
}

/**
 * Revocar una invitación pendiente
 */
export function useRevokeWorkspaceInvitation() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (invitationId: string) => {
            await apiClient.delete(`/workspaces/invitations/${invitationId}`, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            return invitationId
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.invitations(wsId) })
            // Lo que le habían asignado queda libre.
            queryClient.invalidateQueries({ queryKey: queryKeys.classes.all() })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            sileo.success({ title: "Invitación cancelada", description: "El enlace que recibió ya no sirve." })
        },
        onError: (err: any) => {
            sileo.error({ title: "No pudimos cancelar la invitación", description: parseTeamError(err).message })
        },
    })
}
