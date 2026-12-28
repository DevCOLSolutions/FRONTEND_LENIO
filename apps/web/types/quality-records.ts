import type { QualityPerson, QualityYearGrouping } from "./quality"
import type { QualityFormat } from "./quality-forms"

/** Quién ve un registro, además de quienes lo ven por su cargo. */
export interface QualityRecordSharing {
    containsStudentData: boolean
    /** Ni siquiera lo ve quien administra la calidad. */
    isReserved: boolean
    visibleToAll: boolean
    viewerUserIds: string[]
}

export interface QualityRecord {
    publicId: string
    name: string
    type: string
    processId: string
    processName: string
    /** Cuándo ocurrió, no cuándo se subió. */
    occurredOn: string
    year: string
    period: string | null
    containsStudentData: boolean
    isReserved: boolean
    visibleToAll: boolean
    /** Cuántas personas elegidas lo ven. Vacío para quien no puede cambiarlo. */
    viewerCount: number | null
    /** Se llenó en Lenio: tiene una hoja en lugar de un archivo. */
    isFilledForm: boolean
    fileName: string | null
    mimeType: string | null
    sizeInBytes: number
    /** El documento del colegio con el que se hizo. `nodeId` solo llega a quien puede abrir su página. */
    source: { nodeId: string | null; name: string; code: string | null; version: string | null } | null
    addedBy: QualityPerson
    addedAtUtc: string
    voided: { by: QualityPerson; atUtc: string; reason: string } | null
}

export interface QualityRecordDetail {
    record: QualityRecord
    viewers: QualityPerson[]
    canChangeAccess: boolean
    /** Puede abrirlo a todo el colegio y quitarle la marca de datos de estudiantes. */
    canOpenToAll: boolean
    canVoid: boolean
}

export interface QualityRecordPage {
    items: QualityRecord[]
    total: number
}

export interface QualityRecordYear {
    /** Se envía para pedir los registros de ese año. */
    key: string
    name: string
    startsOn: string | null
    endsOn: string | null
    isClosed: boolean
    count: number
}

export interface QualityRecordSummary {
    yearGrouping: QualityYearGrouping
    years: QualityRecordYear[]
    currentYear: string | null
    today: string
    /** Los tipos que ya se usaron, para escribirlos igual. */
    types: string[]
    canAdd: boolean
    canAddToClosedYears: boolean
    canLead: boolean
    contributors: QualityPerson[]
    /** Los formatos vigentes que la persona puede llenar aquí. */
    formats: QualityFormat[]
}

export interface QualityRecordFilters {
    processId?: string
    /** Solo los que se hicieron con ese documento. */
    documentId?: string
    year?: string
    text?: string
    includeVoided?: boolean
}

/** Lo que se dice de un registro, lo suba la persona o lo haya llenado en Lenio. */
export interface QualityRecordDetails {
    name: string
    type: string
    occurredOn: string
    period: string
    /** Solo si el proceso agrupa por año escolar. */
    academicYearId: string | null
    /** Por qué llega tarde, si el año ya cerró. */
    reason: string
    sharing: QualityRecordSharing
}

export interface QualityRecordInput extends QualityRecordDetails {
    file?: File
    documentId: string | null
}
