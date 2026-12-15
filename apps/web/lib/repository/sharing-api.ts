import { apiClient } from "@/lib/api"
import { mapRepositoryNodeDtoToRepoNode, type RepositoryNodeDto } from "@/types/repository"
import type { RepoNode } from "@/types/RepoNode"

/** Compartir archivos y carpetas, "Compartidos conmigo" y "Recientes" del repositorio. */

export interface ShareDto {
    publicId?: string
    /** Activo si ya tiene cuenta; pendiente si recibió un correo y aún no entra. */
    status: "active" | "pending"
}

export interface ShareLinkDto {
    url: string
    token: string
    createdAtUtc: string
}

interface SharedNodeDto extends RepositoryNodeDto {
    sharedBy?: { publicId: string; name: string } | null
    sharedAtUtc?: string
}

interface RecentNodeDto extends RepositoryNodeDto {
    lastOpenedAtUtc?: string
}

interface PagedDto<T> {
    items: T[]
}

export function toSharedNode(dto: SharedNodeDto): RepoNode {
    const node = mapRepositoryNodeDtoToRepoNode(dto)
    return {
        ...node,
        sharedWithMe: true,
        owner: dto.sharedBy ? { id: dto.sharedBy.publicId, name: dto.sharedBy.name } : node.owner,
    }
}

export function toRecentNode(dto: RecentNodeDto): RepoNode {
    return mapRepositoryNodeDtoToRepoNode(dto)
}

export const sharingApi = {
    /** Comparte con un correo (de un miembro o de alguien externo, que recibe una invitación). */
    shareWithEmail(nodeId: string, email: string): Promise<ShareDto> {
        return apiClient.post<ShareDto>(`/repository/nodes/${nodeId}/shares`, { email: email.trim() })
    },

    /** El enlace compartible del nodo; el servidor lo crea la primera vez. */
    shareLink(nodeId: string): Promise<ShareLinkDto> {
        return apiClient.post<ShareLinkDto>(`/repository/nodes/${nodeId}/share-link`)
    },

    /** Canjea un enlace recibido: da acceso de lectura y devuelve el nodo compartido. */
    async acceptLink(token: string): Promise<RepoNode> {
        return mapRepositoryNodeDtoToRepoNode(await apiClient.post<RepositoryNodeDto>(`/repository/share-links/${token}/accept`))
    },

    async sharedWithMe(pageSize = 50): Promise<RepoNode[]> {
        const result = await apiClient.get<PagedDto<SharedNodeDto>>("/repository/shared-with-me", { params: { page: 1, pageSize } })
        return result.items.map(toSharedNode)
    },

    async recent(limit = 10): Promise<RepoNode[]> {
        const result = await apiClient.get<RecentNodeDto[]>("/repository/recent", { params: { limit } })
        return result.map(toRecentNode)
    },

    /** Registra que el usuario abrió un archivo o carpeta, para mostrarlo en Recientes. */
    async markOpened(nodeId: string): Promise<void> {
        await apiClient.post(`/repository/nodes/${nodeId}/opened`)
    },
}
