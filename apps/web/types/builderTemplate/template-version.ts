import { TemplateNode } from "./template-node"
import { TemplatePage } from "./template-page"
import { TemplateVariable } from "./template-variable"

export type TemplateVersionStatus = "borrador" | "publicado" | "archivado"

export interface TemplateVersion {
    id: string
    templateId: string
    version: number // 1, 2, 3... incremental por Template
    status: TemplateVersionStatus

    root: TemplateNode
    page: TemplatePage
    variables: TemplateVariable[]

    creadoEn: string
    creadoPor: string
    publicadoEn?: string
    archivadoEn?: string
}