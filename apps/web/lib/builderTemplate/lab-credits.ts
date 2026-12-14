/**
 * Planes de Lenio y sus créditos de IA al mes, según la página oficial (uselenio.com/plans).
 * Pendiente de backend: el plan activo del espacio y los créditos consumidos aún no se exponen en la API
 * (el workspace solo trae `subscriptionStatus`), por eso la interfaz muestra la asignación del plan, no el saldo.
 */
export interface LabPlan {
    name: string
    monthlyCredits: number
}

export const LENIO_PLANS_URL = "https://uselenio.com/plans"

export const LENIO_PLANS: Record<"lite" | "go" | "pro", LabPlan> = {
    lite: { name: "Lenio Lite", monthlyCredits: 10 },
    go: { name: "Lenio Go", monthlyCredits: 30 },
    pro: { name: "Lenio Pro", monthlyCredits: 100 },
}

/** Plan que se muestra mientras la API no informe el plan activo: el gratuito. */
export const DEFAULT_LAB_PLAN: LabPlan = LENIO_PLANS.lite
