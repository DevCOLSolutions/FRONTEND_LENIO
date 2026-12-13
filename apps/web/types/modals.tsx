import { RepoNode } from "./RepoNode"

export type ModalType =
    | "delete"
    | "hard-delete"
    | "empty-trash"
    | "rename"
    | "share"
    | "edit-folder"
    | "create-folder"
    | "upload-file"
    | "preview-file"
    | "preview-pdf"
    | "add-student-class"
    | "change-icon"
    | "new-class"
    | null

export interface ModalData {
    resourceId?: string
    resourceName?: string
    resourceType?: "folder" | "document" | "note" | "format"
    deleteMessage?: string
    isPermanent?: boolean
    parentId?: string | null
    paletteId?: string
    /** Carpeta del sistema: el nombre no se puede cambiar. */
    nameLocked?: boolean
    className?: string
    claseId?: string
    classId?: string
    currentIconId?: string
    onSelectIcon?: (iconId: string) => void
    node?: RepoNode | null
    fileUrl?: string
    mimeType?: string
    sizeInBytes?: number
}