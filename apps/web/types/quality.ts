export type QualityStatusValue = "NotActivated" | "Active" | "Paused"
export type QualityProcessKind = "Group" | "Process" | "Subprocess"
export type QualityYearGrouping = "AcademicYear" | "CalendarYear"

export interface QualityStatus {
    isAvailable: boolean
    status: QualityStatusValue
    canActivate: boolean
    canManage: boolean
    /** Tiene algo que ver: lo administra, o hay procesos visibles para los miembros. */
    canOpen: boolean
    activatedAtUtc: string | null
}

export interface QualityPerson {
    userId: string
    name: string
    /** Falso si la persona ya no está en el espacio. */
    isMember: boolean
}

export interface QualityAdministrator {
    person: QualityPerson
    startedAtUtc: string
}

export interface QualityProcess {
    publicId: string
    parentPublicId: string | null
    kind: QualityProcessKind
    name: string
    code: string | null
    objective: string | null
    responsible: QualityPerson | null
    /** Los grupos no tienen. Un subproceso usa el de su proceso. */
    yearGrouping: QualityYearGrouping | null
    /** Se elige en los procesos: su grupo y sus subprocesos los siguen. */
    isVisibleToMembers: boolean
    sortOrder: number
    isRetired: boolean
}

export interface QualityProcessPayload {
    name: string
    code: string | null
    objective: string | null
    responsibleUserId: string | null
    yearGrouping: QualityYearGrouping | null
    visibleToMembers: boolean | null
}

/** Un grupo con sus procesos, tal como se arma en el asistente. */
export interface QualitySetupGroup {
    name: string
    code: string | null
    processes: { name: string; code: string | null; yearGrouping: QualityYearGrouping | null }[]
}

export interface QualitySetupPayload {
    groups: QualitySetupGroup[]
    administratorUserId: string | null
    visibleToMembers: boolean
}

export interface QualityDocumentProcess {
    publicId: string
    name: string
    code: string | null
    isMain: boolean
}

/** Un archivo del repositorio puesto en procesos. No es una copia: `nodeId` es el del repositorio. */
export interface QualityDocument {
    nodeId: string
    name: string
    /** Document: hecho en Lenio Lab. */
    type: "File" | "Document"
    mimeType: string | null
    fileExtension: string | null
    sizeInBytes: number
    documentTemplateId: string | null
    modifiedAtUtc: string
    /** Si lo ven todos mientras esté vigente. */
    isVisibleToMembers: boolean
    code: string | null
    /** Vacío mientras no se apruebe ninguna. */
    currentVersion: number | null
    currentSinceUtc: string | null
    /** Solo lo recibe quien administra la calidad. */
    pendingStatus: "InReview" | "Returned" | null
    isRetired: boolean
    /** Primero el principal. Solo los que la persona puede ver. */
    processes: QualityDocumentProcess[]
}

export interface QualityDocumentState {
    document: QualityDocument | null
    canEdit: boolean
}

export interface QualityDocumentPayload {
    mainProcessId: string
    relatedProcessIds: string[]
    visibleToMembers: boolean
    code: string | null
}

/** Replaced: obsoleta, otra ocupó su lugar. */
export type QualityVersionStatus = "InReview" | "Returned" | "Current" | "Replaced"

export interface QualityDocumentVersion {
    publicId: string
    number: number
    status: QualityVersionStatus
    /** Cuántas veces se envió a revisión. Se devuelve al decidir. */
    attempt: number
    changeSummary: string | null
    fileName: string
    sizeInBytes: number
    /** Falso en un documento de Lenio Lab. */
    hasFile: boolean
    submittedBy: QualityPerson
    submittedAtUtc: string
    decidedBy: QualityPerson | null
    decidedAtUtc: string | null
    isSelfApproved: boolean
    returnReason: string | null
    replacedAtUtc: string | null
}

export interface QualityDocumentVersions {
    document: QualityDocument
    /** Falso si la persona pidió la aprobación y hay alguien más que pueda darla. */
    canApprove: boolean
    /** De la más nueva a la más antigua. */
    versions: QualityDocumentVersion[]
}

export interface PendingQualityDocument {
    document: QualityDocument
    version: QualityDocumentVersion
}

export interface QualityVersionFile {
    fileName: string
    url: string
    expiresAtUtc: string
}

export interface QualityFieldChange {
    field: string
    before?: string | null
    after?: string | null
}

export interface QualityHistoryEntry {
    id: number
    action: "Created" | "Updated" | "Retired" | "Restored" | "Activated" | "Paused" | "Assigned" | "Unassigned" | "Submitted" | "Approved" | "Returned" | "Withdrawn"
    target: "WorkspaceModule" | "WorkspacePosition" | "QualityProcess" | "QualityDocument"
    targetName: string | null
    actor: QualityPerson
    actorCapacity: "Owner" | "Administrator" | "QualityAdministrator"
    occurredAtUtc: string
    changes: QualityFieldChange[]
    reason: string | null
}

export interface QualityHistoryPage {
    items: QualityHistoryEntry[]
    nextBefore: number | null
}
