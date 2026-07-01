export type ModalType =
    | "delete"
    | "rename"
    | "share"
    | "edit-folder"
    | "create-folder"
    | null

export interface ModalData {
    resourceId?: string
    resourceName?: string
    resourceType?: "folder" | "document" | "note" | "format"
    deleteMessage?: string
    isPermanent?: boolean
    parentId?: string | null
    paletteId?: string
}