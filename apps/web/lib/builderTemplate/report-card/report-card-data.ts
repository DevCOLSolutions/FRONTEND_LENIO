/** Lo que un boletín muestra de un estudiante en un periodo. Lo usan el bloque «Notas del periodo» y el estudiante de ejemplo. */
export interface ReportCardSubject {
    name: string
    teacher?: string | null
    score: number | null
    level?: string | null
    /** `false` cuando perdió el periodo. */
    passing?: boolean | null
    /** La nota ya incluye una recuperación. */
    recovered?: boolean
    descriptors: string[]
    observation?: string | null
    absences: number
    /** Notas de los periodos anteriores, en el orden de `previousPeriods`. */
    previous: (number | null)[]
}

export interface ReportCardArea {
    name: string
    score: number | null
    level?: string | null
    passing?: boolean | null
    previous: (number | null)[]
    subjects: ReportCardSubject[]
}

export interface ReportCardData {
    period: string
    previousPeriods: string[]
    decimals: number
    areas: ReportCardArea[]
    average: number | null
    rank?: { position: number; total: number } | null
    scale: { name: string; min: number; max: number }[]
}

/** Desempeño que corresponde a una nota según la escala del colegio. */
export const levelNameOf = (score: number | null, scale: ReportCardData["scale"]) =>
    score === null ? undefined : [...scale].sort((a, b) => b.min - a.min).find((level) => score >= level.min)?.name
