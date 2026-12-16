"use client"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { useBillingInvoices, useBillingPlans, useSubscription } from "@/hooks/billing/use-billing"
import { formatBytes } from "@/lib/bytesFormat"
import type { PlanLimits } from "@/types/billing"
import { Panel, PanelError, PanelLoading, Row, formatDateTime } from "./account-ui"

/** `null` es ilimitado; `undefined` es que el servidor todavía no informa el dato y no se muestra. */
function capText(value: number | null | undefined, singular: string, plural: string, unlimited: string): string | null {
    if (value === undefined) return null
    if (value === null) return unlimited
    return `${value} ${value === 1 ? singular : plural}`
}

function limitsText(limits: PlanLimits): string {
    return [
        `${limits.maxPersonalWorkspaces} ${limits.maxPersonalWorkspaces === 1 ? "espacio personal" : "espacios personales"}`,
        capText(limits.maxClasses, "clase", "clases", "clases ilimitadas"),
        capText(limits.maxFormats, "formato", "formatos", "formatos ilimitados"),
        limits.maxStudentsPerClass ? `${limits.maxStudentsPerClass} estudiantes por clase` : null,
        `${formatBytes(limits.maxStorageBytes)} de almacenamiento`,
        `${limits.maxInstitutionalTrials} ${limits.maxInstitutionalTrials === 1 ? "prueba institucional" : "pruebas institucionales"}`,
    ]
        .filter(Boolean)
        .join(" · ")
}

/** Uso actual frente al tope, por ejemplo "2 de 5"; sin tope conocido solo muestra el uso. */
function usageText(used: number, max: number | null | undefined): string {
    if (max === null) return `${used} (ilimitadas)`
    if (max === undefined) return `${used}`
    return `${used} de ${max}`
}

export function BillingPanel() {
    const subscription = useSubscription()
    const plans = useBillingPlans()
    const invoices = useBillingInvoices()

    if (subscription.isLoading || plans.isLoading) return <PanelLoading />
    if (subscription.isError || !subscription.data) return <PanelError message="No pudimos cargar tu plan." />

    const current = subscription.data
    const currentName = plans.data?.find((p) => p.isCurrent)?.name ?? current.tier

    return (
        <div className="space-y-6">
            <Panel title={`Plan ${currentName}`} description={limitsText(current.limits)}>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="secondary">{current.status}</Badge>
                    {current.renewsAtUtc && <span>Se renueva el {formatDateTime(current.renewsAtUtc)}</span>}
                    {current.trialEndsAtUtc && <span>La prueba termina el {formatDateTime(current.trialEndsAtUtc)}</span>}
                </div>
            </Panel>

            {(current.activeClasses !== undefined || current.activeFormats !== undefined) && (
                <Panel title="Tu uso" description="Solo cuentan las clases y los formatos activos. Archivar una clase libera cupo.">
                    {current.activeClasses !== undefined && (
                        <Row title="Clases activas" description="Suma de todos tus espacios personales.">
                            <span className="text-sm font-medium text-foreground">{usageText(current.activeClasses, current.limits.maxClasses)}</span>
                        </Row>
                    )}
                    {current.activeFormats !== undefined && (
                        <Row title="Formatos activos" description="Suma de todos tus espacios personales.">
                            <span className="text-sm font-medium text-foreground">{usageText(current.activeFormats, current.limits.maxFormats)}</span>
                        </Row>
                    )}
                </Panel>
            )}

            {plans.data && plans.data.length > 0 && (
                <section className="space-y-3">
                    <h3 className="text-sm font-medium text-foreground">Planes</h3>
                    {plans.data.map((plan) => (
                        <Row key={plan.tier} title={plan.name} description={`${plan.description} ${limitsText(plan.limits)}`}>
                            {plan.isCurrent ? (
                                <Badge variant="secondary">Actual</Badge>
                            ) : (
                                <Button variant="outline" size="sm" disabled title="El pago estará disponible pronto">
                                    Próximamente
                                </Button>
                            )}
                        </Row>
                    ))}
                </section>
            )}

            <section className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">Facturas</h3>
                {invoices.isLoading && <PanelLoading />}
                {invoices.data && invoices.data.length === 0 && <p className="text-sm text-muted-foreground">Aún no tienes facturas.</p>}
                {invoices.data?.map((inv) => (
                    <Row
                        key={inv.id}
                        title={new Intl.NumberFormat("es", { style: "currency", currency: inv.currency }).format(inv.amount)}
                        description={`${formatDateTime(inv.issuedAtUtc)} · ${inv.status}`}
                    >
                        {inv.pdfUrl && (
                            <Button variant="outline" size="sm" asChild>
                                <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer">
                                    Descargar
                                </a>
                            </Button>
                        )}
                    </Row>
                ))}
            </section>
        </div>
    )
}
