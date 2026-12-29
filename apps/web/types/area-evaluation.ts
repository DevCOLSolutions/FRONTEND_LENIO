export interface AreaInstrument {
    name: string
    weight: number
}

/** Un eje de la planilla y, si el área los decide, sus instrumentos. */
export interface AreaCriterion extends AreaInstrument {
    colorHex: string | null
    instruments: AreaInstrument[]
}

export interface AreaEvaluation {
    areaId: string
    areaName: string
    leaderUserId: string | null
    canDecide: boolean
    /** Clases del área en ese año. */
    classes: number
    teachersCanAdjust: boolean
    /** Vacío cuando el área no ha decidido. */
    criteria: AreaCriterion[]
}
