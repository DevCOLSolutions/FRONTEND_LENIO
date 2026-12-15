export interface PlanLimits {
    maxPersonalWorkspaces: number
    maxStorageBytes: number
    maxInstitutionalTrials: number
}

/** Resumen del plan del usuario (en /auth/me, /auth/bootstrap y /billing/subscription). */
export interface PlanSummary {
    tier: string
    status: string
    renewsAtUtc?: string | null
    trialEndsAtUtc?: string | null
    limits: PlanLimits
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
