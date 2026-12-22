import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import {
    RepositoryNodeDto,
    RepositoryBreadcrumbDto,
    RepositoryStorageDto,
    CreateFolderDto,
    mapRepositoryNodeDtoToRepoNode,
} from "@/types/repository"
import { RepoNode } from "@/types/RepoNode"

/**
 * 2.A: Listar archivos y carpetas dentro de un nodo/carpeta del repositorio.
 * GET /api/v1/repository/nodes?parentId={folderNodePublicId}
 */
export function useRepositoryNodes(parentId?: string | null, enabled = true, archived = false) {
    return useQuery({
        enabled,
        queryKey: ["repository-nodes", archived ? "archived" : (parentId ?? "root")],
        queryFn: async () => {
            // Archivados: lista aplanada de todo el repositorio, sin carpeta.
            const params = archived ? { archived: true } : parentId && parentId !== "null" && parentId !== "" ? { parentId } : undefined
            const res = await apiClient.get<RepositoryNodeDto[] | { data: RepositoryNodeDto[] }>("/repository/nodes", {
                params,
            })
            const list: RepositoryNodeDto[] = Array.isArray(res) ? res : res?.data || []
            return list.map(mapRepositoryNodeDtoToRepoNode)
        },
    })
}

/**
 * 2.B: Obtener detalle de una carpeta o archivo específico.
 * GET /api/v1/repository/nodes/{nodeId}
 */
export function useRepositoryNodeDetail(nodeId?: string | null) {
    return useQuery({
        queryKey: ["repository-node-detail", nodeId],
        queryFn: async () => {
            if (!nodeId) return null
            const res = await apiClient.get<RepositoryNodeDto | { data: RepositoryNodeDto }>(
                `/repository/nodes/${nodeId}`
            )
            const dto: RepositoryNodeDto = res && "data" in res && (res as any).data ? (res as any).data : res
            return dto ? mapRepositoryNodeDtoToRepoNode(dto) : null
        },
        enabled: !!nodeId,
    })
}

/**
 * 2.C: Obtener la ruta jerárquica / migas de pan (Breadcrumbs).
 * GET /api/v1/repository/nodes/{nodeId}/breadcrumbs
 */
export function useRepositoryBreadcrumbs(nodeId?: string | null) {
    return useQuery({
        queryKey: ["repository-breadcrumbs", nodeId],
        queryFn: async () => {
            if (!nodeId) return []
            const res = await apiClient.get<RepositoryBreadcrumbDto[] | { data: RepositoryBreadcrumbDto[] }>(
                `/repository/nodes/${nodeId}/breadcrumbs`
            )
            const list: RepositoryBreadcrumbDto[] = Array.isArray(res) ? res : res?.data || []
            return list
        },
        enabled: !!nodeId,
    })
}

/**
 * 2.D: Estado del almacenamiento del Workspace.
 * GET /api/v1/repository/storage
 */
export function useRepositoryStorage() {
    return useQuery({
        queryKey: ["repository-storage"],
        queryFn: async () => {
            const res = await apiClient.get<RepositoryStorageDto | { data: RepositoryStorageDto }>(
                "/repository/storage"
            )
            const data: RepositoryStorageDto = res && "data" in res && (res as any).data ? (res as any).data : res
            return data
        },
    })
}

/**
 * 3: Crear una nueva carpeta en el repositorio.
 * POST /api/v1/repository/folders
 */
export function useCreateFolder() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: CreateFolderDto) => {
            const res = await apiClient.post<RepositoryNodeDto | { data: RepositoryNodeDto }>(
                "/repository/folders",
                payload
            )
            const dto: RepositoryNodeDto = res && "data" in res && (res as any).data ? (res as any).data : res
            return dto ? mapRepositoryNodeDtoToRepoNode(dto) : null
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["class-files"] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })
            queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
        },
    })
}

/** Lo que se guarda al editar una carpeta. El servidor reemplaza todo: por eso también va la descripción y el ícono actuales. */
export interface UpdateFolderDto {
    folderId: string
    name: string
    description?: string | null
    color?: string | null
    icon?: string | null
}

/**
 * Editar una carpeta (nombre y color).
 * PUT /api/v1/repository/folders/{folderId}
 */
export function useUpdateFolder() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ folderId, ...payload }: UpdateFolderDto) => {
            const res = await apiClient.put<RepositoryNodeDto | { data: RepositoryNodeDto }>(`/repository/folders/${folderId}`, payload)
            const dto: RepositoryNodeDto = res && "data" in res && (res as any).data ? (res as any).data : res
            return dto ? mapRepositoryNodeDtoToRepoNode(dto) : null
        },
        onSuccess: (_node, variables) => {
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["class-files"] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
            queryClient.invalidateQueries({ queryKey: ["repository-node-detail", variables.folderId] })
        },
    })
}

/**
 * Renombrar un archivo o un documento (no carpetas).
 * PUT /api/v1/repository/nodes/{nodeId}/rename
 */
export function useRenameNode() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ nodeId, name }: { nodeId: string; name: string }) => {
            const res = await apiClient.put<RepositoryNodeDto | { data: RepositoryNodeDto }>(`/repository/nodes/${nodeId}/rename`, { name })
            const dto: RepositoryNodeDto = res && "data" in res && (res as any).data ? (res as any).data : res
            return dto ? mapRepositoryNodeDtoToRepoNode(dto) : null
        },
        onSuccess: (_node, variables) => {
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["class-files"] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.invalidateQueries({ queryKey: ["repository-node-detail", variables.nodeId] })
        },
    })
}
