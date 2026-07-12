import { TemplateGenerationStrategy } from "./template"

export type TemplateInstanceStatus = "pendiente" | "en_progreso" | "finalizada"

export interface SignatureValue {
    firmadoPor: string
    fecha: string
    tipo: "dibujo" | "imagen" | "texto"
    data: string
}

export type TemplateFieldValueData =
    | string
    | number
    | boolean
    | null
    | string[]
    | SignatureValue

export interface TemplateFieldValue {
    nodeId: string
    value: TemplateFieldValueData
    updatedAt: string
}

export interface TemplatePeriod {
    value: string
}

export interface TemplateInstance {
    id: string
    nanoId: string
    organizationId: string

    templateId: string
    templateVersionId: string

    generationStrategy: TemplateGenerationStrategy
    periodo?: TemplatePeriod

    status: TemplateInstanceStatus
    values: TemplateFieldValue[]

    context: Record<string, string> // ej: { courseId: "...", groupId: "...", academicPeriodId: "..." }

    ownerId: string
    assignedTo?: string

    creadoEn: string
    startedAt?: string
    completadoEn?: string
    modificadoEn: string
}