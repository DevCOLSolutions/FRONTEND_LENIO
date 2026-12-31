import { RepoNode } from "./RepoNode"
import type { TemplateKind } from "./builderTemplate/template"

export type RepositoryNodeType = "Folder" | "File" | "Document" | "Note" | "Format"

export interface TrashNodeItem {
    publicId: string
    name: string
    type: RepositoryNodeType
    originalParentPublicId: string | null
    originalPath: string | null
    sizeInBytes: number
    color: string | null
    icon: string | null
    deletedAtUtc: string | null
    purgeScheduledAtUtc: string | null
    daysRemaining: number // Días restantes calculados (0 a 30)
    deletedByUserId: string | null
}

export interface RepositoryNodeItem {
    publicId: string
    name: string
    type: RepositoryNodeType
    parentPublicId: string | null
    description: string | null
    color: string | null
    icon: string | null
    depth: number
    sizeInBytes: number
    childrenCount: number
    hasChildren: boolean
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface ApiResponse<T> {
    data: T
    isSuccess: boolean
    message?: string
}

/**
 * DTO devuelto por GET /api/v1/repository/nodes y GET /api/v1/repository/nodes/{nodeId}
 */
export interface RepositoryNodeDto {
    publicId: string
    name: string
    type: string // "Folder" | "File" | "Document" | "Note" | "Format"
    parentPublicId: string | null
    description?: string | null
    color?: string | null
    icon?: string | null
    depth: number
    sizeInBytes: number | null
    childrenCount: number
    hasChildren: boolean
    createdAtUtc: string
    lastModifiedAtUtc?: string | null
    mimeType?: string | null
    extension?: string | null
    materializedPath?: string | null
    /** Solo en documentos de Lenio Lab: id de la plantilla para abrir el lienzo. */
    documentTemplateId?: string | null
    documentKind?: TemplateKind | null
    isArchived?: boolean | null
    /** Carpeta de origen; solo viene en la lista de archivados. */
    parentName?: string | null
    /** Todo el espacio puede verlo, en solo lectura. */
    isVisibleToAll?: boolean | null
    /** Propietario del nodo; `isApp` = lo creó Lenio (carpetas y archivos propios de la app). */
    owner?: { publicId?: string; name: string; isApp?: boolean } | null
}

/**
 * DTO devuelto por GET /api/v1/repository/nodes/{nodeId}/breadcrumbs
 */
export interface RepositoryBreadcrumbDto {
    publicId: string
    name: string
    depth: number
}

/**
 * Payload para crear una nueva carpeta (POST /api/v1/repository/folders)
 */
export interface CreateFolderDto {
    name: string
    parentPublicId?: string | null
    description?: string | null
    color?: string | null
    icon?: string | null
}

/**
 * DTO devuelto por GET /api/v1/repository/storage
 */
export interface RepositoryStorageDto {
    usedBytes: number
    maxBytes: number
    usedPercentage: number
    planTier: string
    maxSeats: number
}

export type StorageUsage = RepositoryStorageDto

export interface FileDownloadInfo {
    nodePublicId: string
    fileName: string
    downloadUrl: string
    mimeType: string
    sizeInBytes: number
    expiresAtUtc: string
}

export interface FilePreviewInfo {
    nodePublicId: string
    fileName: string
    previewUrl: string
    mimeType: string
    sizeInBytes: number
    expiresAtUtc?: string
}

export interface PresignedUploadRequest {
    fileName: string
    contentType: string
    fileLength: number
    parentPublicId?: string | null
    isPublic?: boolean
}

export interface PresignedUploadResponse {
    filePublicId: string
    storageKey: string
    uploadUrl: string
    expiresAtUtc: string
}

export interface CompleteUploadRequest {
    filePublicId: string
    storageKey: string
    fileName: string
    sizeInBytes: number
    contentType: string
    parentPublicId?: string | null
    checksum?: string
}

/**
 * Variante tolerante del DTO de nodo: tolera campos legacy/alternativos
 * presentes en respuestas antiguas del backend.
 */
interface RepositoryNodeDtoLegacy extends RepositoryNodeDto {
    id?: string
    parentId?: string | null
    size?: number | null
    modifiedAt?: string
    isShared?: boolean
    sharedWithMe?: boolean
    isFavorite?: boolean
    isDeleted?: boolean
    paletteId?: string
}

/**
 * Convierte un RepositoryNodeDto del backend en el modelo RepoNode para los componentes de UI.
 */
export function mapRepositoryNodeDtoToRepoNode(dto: RepositoryNodeDto): RepoNode {
    if (!dto) {
        return {
            id: "",
            publicId: "",
            parentId: null,
            parentPublicId: null,
            name: "",
            type: "folder",
            size: null,
            sizeInBytes: null,
            modifiedAt: new Date().toISOString(),
            owner: { id: "", name: "" },
            isShared: false,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
        }
    }

    const rawType = (dto.type || "").toLowerCase()
    let mappedType: "folder" | "document" | "note" | "format" = "folder"

    if (rawType.includes("folder") || rawType === "directorio") {
        mappedType = "folder"
    } else if (rawType.includes("note") || rawType === "nota") {
        mappedType = "note"
    } else if (rawType.includes("format") || rawType === "formato") {
        mappedType = "format"
    } else {
        mappedType = "document"
    }

    const dtoLegacy = dto as RepositoryNodeDtoLegacy

    const id = dtoLegacy.publicId || dtoLegacy.id || ""

    return {
        id,
        publicId: id,
        parentId: dtoLegacy.parentPublicId || dtoLegacy.parentId || null,
        parentPublicId: dtoLegacy.parentPublicId || dtoLegacy.parentId || null,
        name: dtoLegacy.name || "Sin nombre",
        type: mappedType,
        size: dtoLegacy.sizeInBytes ?? dtoLegacy.size ?? null,
        sizeInBytes: dtoLegacy.sizeInBytes ?? dtoLegacy.size ?? null,
        modifiedAt: dtoLegacy.lastModifiedAtUtc || dtoLegacy.createdAtUtc || dtoLegacy.modifiedAt || new Date().toISOString(),
        lastModifiedAtUtc: dtoLegacy.lastModifiedAtUtc,
        createdAtUtc: dtoLegacy.createdAtUtc,
        owner: dtoLegacy.owner
            ? { id: dtoLegacy.owner.publicId ?? "", name: dtoLegacy.owner.isApp ? "Lenio" : dtoLegacy.owner.name, isApp: dtoLegacy.owner.isApp }
            : { id: "", name: "" },
        isShared: dtoLegacy.isShared ?? false,
        sharedWithMe: dtoLegacy.sharedWithMe ?? false,
        isFavorite: dtoLegacy.isFavorite ?? false,
        isDeleted: dtoLegacy.isDeleted ?? false,
        paletteId: dtoLegacy.color || dtoLegacy.paletteId || "default",
        color: dtoLegacy.color,
        icon: dtoLegacy.icon,
        depth: dtoLegacy.depth,
        childrenCount: dtoLegacy.childrenCount,
        hasChildren: dtoLegacy.hasChildren,
        description: dtoLegacy.description,
        mimeType: dtoLegacy.mimeType,
        // El backend la manda como `fileExtension`.
        extension: dtoLegacy.extension ?? (dtoLegacy as { fileExtension?: string | null }).fileExtension,
        origin: mappedType === "folder" ? undefined : rawType === "file" ? "upload" : "lenio",
        materializedPath: dtoLegacy.materializedPath,
        documentTemplateId: dtoLegacy.documentTemplateId ?? null,
        documentKind: dtoLegacy.documentKind ?? null,
        isArchived: dtoLegacy.isArchived ?? null,
        parentName: dtoLegacy.parentName ?? null,
        isVisibleToAll: dtoLegacy.isVisibleToAll ?? false,
    }
}
