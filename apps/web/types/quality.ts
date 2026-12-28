export type QualityStatusValue = "NotActivated" | "Active" | "Paused"
export type QualityProcessKind = "Group" | "Process" | "Subprocess"
export type QualityYearGrouping = "AcademicYear" | "CalendarYear"

export interface QualityStatus {
    isAvailable: boolean
    status: QualityStatusValue
    canActivate: boolean
    canManage: boolean
    /** Tiene algo que ver: lo administra, o hay documentos vigentes que puede abrir. */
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
    scope: string | null
    responsible: QualityPerson | null
    /** Quien aprueba sus documentos. Vacío: el del nivel de arriba o, si nadie lo tiene, quien administra la calidad. */
    approver: QualityPerson | null
    /** Los macroprocesos no tienen. Un subproceso usa el de su proceso. */
    yearGrouping: QualityYearGrouping | null
    sortOrder: number
    isRetired: boolean
}

export interface QualityProcessPayload {
    name: string
    code: string | null
    objective: string | null
    scope: string | null
    responsibleUserId: string | null
    approverUserId: string | null
    yearGrouping: QualityYearGrouping | null
}

/** Un macroproceso con sus procesos, tal como se arma en el asistente. */
export interface QualitySetupGroup {
    name: string
    code: string | null
    processes: { name: string; code: string | null; yearGrouping: QualityYearGrouping | null }[]
}

export interface QualitySetupPayload {
    groups: QualitySetupGroup[]
    administratorUserId: string | null
    /** El año de los registros para todo el colegio. Vacío si se elige en cada proceso. */
    yearGrouping: QualityYearGrouping | null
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
    /** Como la escribe el colegio, por ejemplo 4.5.0. Vacío mientras no rija ninguna. */
    currentVersion: string | null
    currentSinceUtc: string | null
    /** Solo lo recibe quien trabaja en el documento. */
    pendingStatus: "InReview" | "Returned" | null
    isRetired: boolean
    /** La que ya traía al llegar a Quality. Solo lo recibe quien administra la calidad. */
    startVersion: string | null
    /** Primero el principal. Solo los que la persona puede ver. */
    processes: QualityDocumentProcess[]
    /** El del documento o, si no tiene, el de su proceso. */
    responsible: QualityPerson | null
    responsibleIsFromProcess: boolean
    /** AAAA-MM-DD. Solo la recibe quien trabaja en el documento. */
    nextReviewOn: string | null
    /** Administra la calidad, responde por él o lo aprueba: puede abrir su página. */
    takesPart: boolean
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
    /** No cambia nada si el documento ya tiene una versión vigente. */
    startVersion: string | null
}

export type QualityChangeKind = "Major" | "Minor" | "Patch"

export interface QualityChangeRule {
    kind: QualityChangeKind
    meaning: string
    needsApproval: boolean
}

/** Cómo numera el colegio sus documentos. De los tres cambios usa los primeros, según `levels`. */
export interface QualityVersionRule {
    levels: number
    newNeedsApproval: boolean
    changes: QualityChangeRule[]
    /** Calidad revisa antes que el aprobador del proceso. */
    qualityReviewsFirst: boolean
}

/** La versión que sigue según el cambio. En la primera no hay tipo de cambio. */
export interface QualityNextVersion {
    changeKind: QualityChangeKind | null
    meaning: string | null
    number: string
    needsApproval: boolean
}

/** Replaced: obsoleta, otra ocupó su lugar. */
export type QualityVersionStatus = "InReview" | "Returned" | "Current" | "Replaced"

export interface QualityDocumentVersion {
    publicId: string
    number: string
    changeKind: QualityChangeKind | null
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
    /** Se publicó sin aprobación, como permite la regla del colegio. */
    isDirect: boolean
    returnReason: string | null
    replacedAtUtc: string | null
    /** Falta que calidad la revise antes de aprobarla. */
    awaitsQualityReview: boolean
    reviewedBy: QualityPerson | null
    reviewedAtUtc: string | null
    /** El soporte de la aprobación, como el acta de un comité. */
    approvalNote: string | null
}

export interface QualityDocumentVersions {
    document: QualityDocument
    /** La persona que eligió el colegio. Vacío: aprueba quien administra la calidad. */
    approver: QualityPerson | null
    canManage: boolean
    canUpdate: boolean
    canReview: boolean
    canApprove: boolean
    canReturn: boolean
    /** Si puede sacarlo de Quality. */
    canRemove: boolean
    nextOptions: QualityNextVersion[]
    /** De la más nueva a la más antigua. */
    versions: QualityDocumentVersion[]
}

export interface PendingQualityDocument {
    document: QualityDocument
    version: QualityDocumentVersion
    /** El siguiente paso lo puede dar la persona. */
    awaitsMe: boolean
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
    action: "Created" | "Updated" | "Retired" | "Restored" | "Activated" | "Paused" | "Assigned" | "Unassigned" | "Submitted" | "Approved" | "Returned" | "Withdrawn" | "Published" | "Reviewed" | "Voided"
    target: "WorkspaceModule" | "WorkspacePosition" | "QualityProcess" | "QualityDocument" | "QualityVersionRule" | "QualityExternalDocument" | "QualityRecord" | "QualityYearRule"
    targetName: string | null
    actor: QualityPerson
    actorCapacity: "Owner" | "Administrator" | "QualityAdministrator" | "ProcessApprover" | "DocumentResponsible" | "ProcessResponsible" | "RecordContributor"
    occurredAtUtc: string
    changes: QualityFieldChange[]
    reason: string | null
}

export interface QualityHistoryPage {
    items: QualityHistoryEntry[]
    nextBefore: number | null
}
