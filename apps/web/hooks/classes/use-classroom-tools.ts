import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import {
    GenerateRandomGroupsRequest,
    PickGroupStudentRequest,
    RandomGroupMemberDto,
    RandomGroupsResponse,
    RouletteRequest,
    RouletteResponse,
} from "@/types/classroom-tools"
import { sileo } from "sileo"

export function useGenerateRandomGroups(claseIdParam?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (request: GenerateRandomGroupsRequest & { claseId?: string }) => {
            const targetClaseId = request.claseId ?? claseIdParam ?? routeParams?.claseId
            if (!targetClaseId) {
                throw new Error("No se especificó la clase.")
            }

            const endpoint = ENDPOINTS.classes.tools.randomGroups(targetClaseId)
            const { claseId, ...payload } = request

            return await apiClient.post<RandomGroupsResponse>(endpoint, payload, { workspaceId })
        },
        onError: (error: any) => {
            const msg = error?.data?.detail || error?.message || "No fue posible generar los grupos aleatorios."
            sileo.error({
                title: "Error al generar grupos",
                description: msg,
            })
        },
    })
}

export function usePickRandomGroupStudent(claseIdParam?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (request: PickGroupStudentRequest & { claseId?: string }) => {
            const targetClaseId = request.claseId ?? claseIdParam ?? routeParams?.claseId
            if (!targetClaseId) {
                throw new Error("No se especificó la clase.")
            }

            const endpoint = ENDPOINTS.classes.tools.pickGroupStudent(targetClaseId)
            const { claseId, ...payload } = request

            return await apiClient.post<RandomGroupMemberDto>(endpoint, payload, { workspaceId })
        },
        onError: (error: any) => {
            const msg = error?.data?.detail || error?.message || "No fue posible seleccionar un estudiante al azar."
            sileo.error({
                title: "Error de selección",
                description: msg,
            })
        },
    })
}

export function useClassRoulette(claseIdParam?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (request: RouletteRequest & { claseId?: string } = {}) => {
            const targetClaseId = request.claseId ?? claseIdParam ?? routeParams?.claseId
            if (!targetClaseId) {
                throw new Error("No se especificó la clase.")
            }

            const endpoint = ENDPOINTS.classes.tools.roulette(targetClaseId)
            const { claseId, ...payload } = request

            return await apiClient.post<RouletteResponse>(endpoint, payload, { workspaceId })
        },
        onError: (error: any) => {
            const msg = error?.data?.detail || error?.message || "No fue posible realizar el giro de la ruleta."
            sileo.error({
                title: "Error en la ruleta",
                description: msg,
            })
        },
    })
}
