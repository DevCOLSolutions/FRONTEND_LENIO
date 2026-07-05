export interface RepoNode {
    id: string
    parentId: string | null
    name: string
    type: "folder" | "document" | "note" | "format"
    size: number | null
    modifiedAt: string
    owner: { id: string; name: string }
    isShared: boolean        // tiene colaboradores (lo compartiste tú)
    sharedWithMe: boolean    // alguien más te lo compartió a ti
    isFavorite: boolean
    isDeleted: boolean
    paletteId?: string
}

export type Section = "mine" | "shared" | "favorites" | "recent" | "trash"
export type Visibility = "public" | "private"