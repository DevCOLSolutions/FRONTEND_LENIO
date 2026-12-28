import type { QualityPerson, QualityYearGrouping } from "./quality"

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
    fileName: string
    mimeType: string | null
    sizeInBytes: number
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
}

export interface QualityRecordFilters {
    processId?: string
    year?: string
    text?: string
    includeVoided?: boolean
}

export interface QualityRecordInput {
    name: string
    type: string
    occurredOn: string
    period: string
    /** Solo si el proceso agrupa por año escolar. */
    academicYearId: string | null
    /** Por qué llega tarde, si el año ya cerró. */
    reason: string
    sharing: QualityRecordSharing
    file?: File
}
