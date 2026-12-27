import { RepoNode } from "./RepoNode"

export type ModalType =
    | "delete"
    | "hard-delete"
    | "empty-trash"
    | "rename"
    | "edit-folder"
    | "upload-file"
    | "preview-file"
    | "preview-pdf"
    | "add-student-class"
    | "change-icon"
    | "new-class"
    | "quality-document"
    | null

export interface ModalData {
    resourceId?: string
    resourceName?: string
    resourceType?: "folder" | "document" | "note" | "format"
    deleteMessage?: string
    /** Cuántos elementos tiene adentro la carpeta que se va a eliminar; sin él (o en 0) no se menciona contenido. */
    childrenCount?: number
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