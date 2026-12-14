import { TemplateNode } from "./template-node"

export type ComponentLibraryScope = "personal" | "organization" | "system"

export type ComponentLibraryCategory =
    | "general"
    | "institutional"
    | "academic"
    | "administrative"
    | "quality"
    | "iso"

export interface ComponentLibraryItem {
    id: string
    nanoId: string
    nombre: string
    descripcion?: string

    scope: ComponentLibraryScope
    category: ComponentLibraryCategory
    organizationId?: string | null // null para scope "system", requerido para "organization" y "personal"
    /** Id de quien la creó, para saber si puede borrarla. */
    creadoPorId?: string

    rootNode: TemplateNode // subárbol reutilizable, se copia por valor al insertarse

    creadoPor: string
    creadoEn: string
    modificadoEn: string
}