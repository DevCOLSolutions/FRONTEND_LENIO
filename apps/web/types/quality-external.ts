import type { QualityDocumentProcess, QualityPerson, QualityVersionStatus } from "./quality"

/** Una ley, guía o norma que el colegio usa pero no escribe. */
export interface QualityExternalDocument {
    publicId: string
    name: string
    issuer: string
    /** Lenio no guarda su archivo, solo dónde está la copia. */
    isCopyrighted: boolean
    copyLocation: string | null
    /** La edición que el colegio adoptó. */
    current: {
        editionId: string
        reference: string
        issuedOn: string | null
        officialUrl: string | null
        hasFile: boolean
        adoptedAtUtc: string
    } | null
    /** Solo lo recibe quien trabaja en el documento. */
    pendingStatus: "InReview" | "Returned" | null
    isRetired: boolean
    responsible: QualityPerson | null
    responsibleIsFromProcess: boolean
    /** AAAA-MM-DD. Solo la recibe quien trabaja en el documento. */
    nextReviewOn: string | null
    /** La última vez que alguien comprobó que sigue vigente. */
    confirmedAtUtc: string | null
    /** Puede abrir su página. */
    takesPart: boolean
    /** Primero el principal. Solo los que la persona puede ver. */
    processes: QualityDocumentProcess[]
}

export interface QualityExternalEdition {
    publicId: string
    reference: string
    issuedOn: string | null
    officialUrl: string | null
    fileName: string | null
    sizeInBytes: number
    /** La fecha de revisión que tendrá el documento cuando la adopten. */
    nextReviewOn: string | null
    status: QualityVersionStatus
    /** Cuántas veces se propuso. Se devuelve al decidir. */
    attempt: number
    submittedBy: QualityPerson
    submittedAtUtc: string
    decidedBy: QualityPerson | null
    decidedAtUtc: string | null
    isSelfApproved: boolean
    approvalNote: string | null
    returnReason: string | null
    replacedAtUtc: string | null
}

export interface QualityExternalDetail {
    document: QualityExternalDocument
    /** Vacío: decide quien administra la calidad. */
    approver: QualityPerson | null
    confirmedBy: QualityPerson | null
    canManage: boolean
    /** Puede decir si sigue vigente, proponer otra edición o retirarlo. */
    canUpdate: boolean
    canDecide: boolean
    canReturn: boolean
    /** De la más nueva a la más antigua. */
    editions: QualityExternalEdition[]
}

export interface QualityExternalAttention {
    pending: { document: QualityExternalDocument; edition: QualityExternalEdition; awaitsMe: boolean }[]
    toReview: QualityExternalDocument[]
}

export interface QualityExternalSheet {
    name: string
    issuer: string
    mainProcessId: string
    relatedProcessIds: string[]
    isCopyrighted: boolean
    copyLocation: string | null
    responsibleUserId: string | null
}

export interface QualityEditionInput {
    reference: string
    issuedOn: string
    officialUrl: string
    nextReviewOn: string
    file?: File
}
