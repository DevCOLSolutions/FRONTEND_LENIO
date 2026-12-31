/** Un cambio de nota: qué había, qué quedó, quién y cuándo. */
export interface GradeChange {
    id: number
    studentName: string
    activityName: string
    scoreBefore: number | null
    excusedBefore: boolean
    scoreAfter: number | null
    excusedAfter: boolean
    changedBy: string
    capacity: string
    changedAtUtc: string
}
