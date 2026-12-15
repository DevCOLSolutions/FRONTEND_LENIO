export interface RepoNode {
    id: string
    publicId?: string
    parentId: string | null
    parentPublicId?: string | null
    name: string
    type: "folder" | "document" | "note" | "format"
    size: number | null
    sizeInBytes?: number | null
    modifiedAt: string
    lastModifiedAtUtc?: string | null
    createdAtUtc?: string
    /** Quien lo creó. `isApp` marca lo que genera Lenio (no un usuario). */
    owner: { id: string; name: string; isApp?: boolean }
    isShared: boolean        // tiene colaboradores (lo compartiste tú)
    sharedWithMe: boolean    // alguien más te lo compartió a ti
    isFavorite: boolean
    isDeleted: boolean
    paletteId?: string
    color?: string | null
    icon?: string | null
    depth?: number
    childrenCount?: number
    hasChildren?: boolean
    workspaceId?: string
    description?: string | null
    mimeType?: string | null
    extension?: string | null
    /** De dónde viene: un archivo subido o algo creado dentro de Lenio. */
    origin?: "upload" | "lenio"
    materializedPath?: string | null
}

export type Section = "mine" | "shared" | "trash"
export type Visibility = "public" | "private"