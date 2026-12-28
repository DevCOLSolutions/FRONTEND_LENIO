import type { QualityDocument, QualityProcessKind } from "./quality"
import type { QualityExternalDocument } from "./quality-external"

export type QualitySearchType = "Own" | "External" | "Record"
export type QualitySearchStatus = "Current" | "Draft" | "InReview" | "Returned" | "ReviewDue" | "Retired"

export interface QualitySearchFilters {
    text: string
    /** Ese proceso y los niveles que contiene. */
    processId: string | null
    type: QualitySearchType | null
    status: QualitySearchStatus | null
}

export interface QualitySearchProcess {
    publicId: string
    name: string
    code: string | null
    kind: QualityProcessKind
    /** El nivel que lo contiene. */
    parentName: string | null
}

/** Trae uno de los dos. */
export type QualitySearchItem = { document: QualityDocument; external: null } | { document: null; external: QualityExternalDocument }

export interface QualitySearchResult {
    processes: QualitySearchProcess[]
    items: QualitySearchItem[]
    /** Cuántos documentos coinciden, aunque no vengan todos. */
    total: number
}
