/** Con qué nota queda quien recupera un periodo. Lo elige el colegio. */
export type RecoveryRule = "UpToPassing" | "RecoveryScore"

/** Lo que acompaña a una definitiva recuperada. La original no se borra. */
export interface PeriodRecovery {
    /** Con lo que perdió el periodo. */
    originalGrade: number
    /** Lo que sacó en la recuperación. */
    score: number
    date: string
    rule: RecoveryRule
}
