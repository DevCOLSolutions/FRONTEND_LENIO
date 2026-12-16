export interface PlanLimits {
    maxPersonalWorkspaces: number
    maxStorageBytes: number
    maxInstitutionalTrials: number
    /** Tope de clases activas por usuario. `null` = ilimitadas; ausente = el servidor aún no lo informa. */
    maxClasses?: number | null
    /** Tope de formatos activos por usuario. `null` = ilimitados; ausente = el servidor aún no lo informa. */
    maxFormats?: number | null
    maxStudentsPerClass?: number | null
}

/** Resumen del plan del usuario (en /auth/me, /auth/bootstrap y /billing/subscription). */
export interface PlanSummary {
    tier: string
    status: string
    renewsAtUtc?: string | null
    trialEndsAtUtc?: string | null
    limits: PlanLimits
    /** Uso actual de la persona: se muestra junto al tope cuando el servidor lo informa. */
    activeClasses?: number
    activeFormats?: number
}

export interface BillingPlan {
    tier: string
    name: string
    description: string
    limits: PlanLimits
    isCurrent: boolean
}

export interface BillingInvoice {
    id: string
    issuedAtUtc: string
    amount: number
    currency: string
    status: string
    pdfUrl?: string | null
}
