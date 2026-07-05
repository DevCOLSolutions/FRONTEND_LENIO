export type ModalType =
    | "delete"
    | "rename"
    | "share"
    | "edit-folder"
    | "create-folder"
    | "add-student-class"
    | null

export interface ModalData {
    resourceId?: string
    resourceName?: string
    resourceType?: "folder" | "document" | "note" | "format"
    deleteMessage?: string
    isPermanent?: boolean
    parentId?: string | null
    paletteId?: string
    className?: string
}