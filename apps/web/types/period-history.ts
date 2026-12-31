/** Algo que pasó con un periodo de la clase. `Submitted`: el docente pidió reabrirlo. */
export interface PeriodEvent {
    id: number
    periodId: string
    periodName: string
    action: "Closed" | "Submitted" | "Reopened" | "Declined"
    reason: string | null
    by: string
    capacity: string
    atUtc: string
}

/** Un periodo que un docente pidió reabrir y sigue sin respuesta. */
export interface ReopeningRequest {
    classId: string
    className: string
    periodId: string
    periodName: string
    requestedBy: string
    reason: string | null
    requestedAtUtc: string
}
