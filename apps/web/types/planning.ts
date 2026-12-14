import type { TemplateFieldValueData, TemplateInstanceStatus } from "@/types/builderTemplate/template-instance"

/** Una planeación de la clase: el formato de planeación de la clase diligenciado. */
export interface ClassPlan {
    id: string
    classId: string
    templateId: string
    templateName?: string
    /** Versión del formato con la que se creó; así la planeación no cambia si luego se edita el formato. */
    versionId: string
    title: string
    periodId: string | null
    /** El backend no lo devuelve: se completa con los periodos de la clase. */
    periodName?: string | null
    status: TemplateInstanceStatus
    values: Record<string, TemplateFieldValueData>
    createdAt: string
    updatedAt: string
    finishedAt?: string
}
