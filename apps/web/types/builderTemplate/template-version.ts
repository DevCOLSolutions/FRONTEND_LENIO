import { TemplateCanvas } from "./canvas/template-canvas"
import { TemplateNode } from "./template-node"
import { TemplateVariable } from "./template-variable"

export type TemplateVersionStatus =
    | "draft"
    | "review"
    | "approved"
    | "published"
    | "archived"

export interface TemplateVersion {
    id: string
    templateId: string
    versionNumber: number // 1, 2, 3... incremental por Template
    status: TemplateVersionStatus

    root: TemplateNode
    canvas: TemplateCanvas
    variables: TemplateVariable[]

    createdAt: string
    createdBy: string
    publishedAt?: string
    archivedAt?: string
}