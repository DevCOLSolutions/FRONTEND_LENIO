/** Las partes de la ficha que se escriben como una lista. */
export type QualityProfileSection = "Input" | "Activity" | "Output" | "Resource" | "Requirement"

/** Un proceso o documento externo que se nombra en la ficha. */
export interface QualityProfileLink {
    publicId: string
    name: string
    isRetired: boolean
}

export interface QualityProfileItem {
    text: string
    /** De qué proceso viene la entrada o cuál recibe la salida. */
    process: QualityProfileLink | null
    /** Lo mismo cuando no es un proceso, como «Familias». */
    party: string | null
    externalDocument: QualityProfileLink | null
    /** Lo escribieron en la ficha del otro proceso. Aquí solo se muestra. */
    isFromOther: boolean
}

export interface QualityProfile {
    inputs: QualityProfileItem[]
    activities: QualityProfileItem[]
    outputs: QualityProfileItem[]
    resources: QualityProfileItem[]
    requirements: QualityProfileItem[]
}

export interface QualityProfileItemPayload {
    text: string
    processId: string | null
    party: string | null
    externalDocumentId: string | null
}
