import type { TemplateCanvas } from "./builderTemplate/canvas/template-canvas"
import type { TemplateFieldValueData } from "./builderTemplate/template-instance"
import type { TemplateNode } from "./builderTemplate/template-node"
import type { TemplateVariable } from "./builderTemplate/template-variable"

/** Un formato vigente que la persona puede llenar. */
export interface QualityFormat {
    nodeId: string
    name: string
    code: string | null
    version: string
    /** El proceso donde quedará el registro. */
    processId: string
}

/** Un formato sin terminar. Solo lo ve quien lo empezó. */
export interface QualityFormDraft {
    publicId: string
    name: string
    documentName: string
    version: string
    processId: string
    processName: string
    savedAtUtc: string
}

/** La hoja: el formato, lo escrito y con qué se reemplazan sus datos automáticos. */
export interface QualityFormSheet {
    content: TemplateNode
    canvas: TemplateCanvas
    variables: TemplateVariable[]
    values: Record<string, TemplateFieldValueData>
    filledByName: string
    institutionName: string
    /** Vacío mientras se llena: la hoja muestra el día de hoy. */
    occurredOn: string | null
    period: string | null
}

export interface QualityForm {
    draft: QualityFormDraft
    /** La versión que rige hoy, si ya no es la de esta hoja. */
    currentVersion: string | null
    canFinish: boolean
    sheet: QualityFormSheet
}
