import { apiClient } from "@/lib/api"
import type { TemplateKind } from "@/types/builderTemplate/template"
import type { RepoNode } from "@/types/RepoNode"

/** Lo que se puede marcar como favorito. */
export type FavoriteType = "class" | "repository-node"

export interface Favorite {
    type: FavoriteType
    targetPublicId: string
    name: string
    subtitle: string | null
    /** Carpeta, archivo o documento de Lenio ("document"). */
    kind: string | null
    color: string | null
    icon: string | null
    mimeType: string | null
    fileExtension: string | null
    /** Solo en documentos de Lenio Lab: id de la plantilla para abrir el lienzo. */
    documentTemplateId?: string | null
    documentKind?: TemplateKind | null
    createdAtUtc: string
}

const BASE = "/favorites"

export const favoritesApi = {
    async list(): Promise<Favorite[]> {
        const result = await apiClient.get<Favorite[] | { items: Favorite[] }>(BASE)
        return Array.isArray(result) ? result : (result?.items ?? [])
    },

    /** Marcar dos veces lo mismo no falla ni duplica. */
    add(type: FavoriteType, targetPublicId: string): Promise<Favorite> {
        return apiClient.put<Favorite>(BASE, { type, targetPublicId })
    },

    async remove(type: FavoriteType, targetPublicId: string): Promise<void> {
        await apiClient.delete(`${BASE}/${type}/${targetPublicId}`)
    },
}

/** Clave única de un elemento, para saber rápido si es favorito. */
export function favoriteKey(type: FavoriteType, targetPublicId: string): string {
    return `${type}:${targetPublicId}`
}

/** Un nodo del repositorio como favorito: carpeta o archivo. */
export const isFolderFavorite = (f: Favorite): boolean => f.type === "repository-node" && f.kind === "folder"

/** Un favorito de tipo archivo o carpeta como nodo del repositorio, para abrir su vista previa o pintar su ícono. */
export function favoriteToNode(f: Favorite): RepoNode {
    return {
        id: f.targetPublicId,
        publicId: f.targetPublicId,
        parentId: null,
        name: f.name,
        type: f.kind === "folder" ? "folder" : "document",
        size: null,
        modifiedAt: f.createdAtUtc,
        owner: { id: "", name: "" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: true,
        isDeleted: false,
        color: f.color,
        mimeType: f.mimeType,
        extension: f.fileExtension,
        origin: f.kind === "folder" ? undefined : f.kind === "document" ? "lenio" : "upload",
        documentTemplateId: f.documentTemplateId ?? null,
        documentKind: f.documentKind ?? null,
    }
}
