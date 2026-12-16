"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Switch } from "@workspace/ui/components/switch"
import { useAiConsent, useAiContextPreview, useDeleteAllAiConversations, useSetAiConsent, useWithdrawAiConsent } from "@/hooks/ai/use-ai-queries"
import { getApiErrorMessage } from "@/lib/api/translator"
import { externalLinks } from "@/lib/links"
import { Panel, PanelError, PanelLoading, Row, formatDateTime } from "./account-ui"

const LEVEL_LABEL = { None: "Sin autorización", Basic: "Solo lo básico", WorkContext: "Contexto de mi trabajo" } as const

/** Qué datos usa IA de Lenio, desde cuándo y cómo retirarlo. Lo que se muestra lo arma el servidor, no esta pantalla. */
export function AiPrivacyPanel() {
    const { nanoId } = useParams<{ nanoId?: string }>()
    const { data: consent, isLoading, isError } = useAiConsent()
    const setConsent = useSetAiConsent()
    const withdraw = useWithdrawAiConsent()
    const deleteAll = useDeleteAllAiConversations()
    const [confirm, setConfirm] = useState<"withdraw" | "delete" | null>(null)
    const active = consent?.effectiveLevel === "WorkContext" || consent?.effectiveLevel === "Basic"
    const preview = useAiContextPreview(nanoId, consent?.effectiveLevel === "WorkContext")

    if (isLoading) return <PanelLoading />
    if (isError || !consent) return <PanelError message="No pudimos cargar tu configuración de IA de Lenio." />

    const termsUrl = consent.termsUrl || externalLinks.ceti.terms
    const privacyUrl = consent.privacyUrl || externalLinks.ceti.privacy

    async function changeLevel(useWork: boolean) {
        try {
            await setConsent.mutateAsync({ level: useWork ? "WorkContext" : "Basic", policyVersion: consent!.currentPolicyVersion })
            sileo.success({ title: useWork ? "IA de Lenio usará el contexto de tu trabajo" : "IA de Lenio usará solo lo básico", duration: 3000 })
        } catch (err) {
            sileo.error({ title: "No se pudo guardar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    async function doConfirm() {
        try {
            if (confirm === "withdraw") {
                await withdraw.mutateAsync()
                sileo.success({ title: "Retiramos tu autorización", description: "Tus conversaciones guardadas se conservan.", duration: 4000 })
            } else {
                await deleteAll.mutateAsync()
                sileo.success({ title: "Borramos tus conversaciones con IA de Lenio", duration: 3000 })
            }
            setConfirm(null)
        } catch (err) {
            sileo.error({ title: "No se pudo completar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    return (
        <div className="space-y-6">
            <Panel title="Tu autorización" description="IA de Lenio usa Gemini, de Google. Nunca usa datos de tus estudiantes.">
                <div className="flex items-center gap-2">
                    <Badge variant={active ? "secondary" : "outline"}>{LEVEL_LABEL[consent.effectiveLevel]}</Badge>
                    {consent.requiresReconsent && <span className="text-sm text-muted-foreground">Los textos cambiaron: vuelve a aceptarlos.</span>}
                </div>
                {active ? (
                    <Row title="Usar el contexto de mi trabajo" description="Tu perfil, tus espacios y la información de tu trabajo en Lenio. Sin esto, IA de Lenio responde solo con lo que escribes.">
                        <Switch
                            checked={consent.effectiveLevel === "WorkContext"}
                            disabled={setConsent.isPending}
                            onCheckedChange={changeLevel}
                            aria-label="Usar el contexto de mi trabajo"
                        />
                    </Row>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" disabled={setConsent.isPending} onClick={() => changeLevel(false)}>
                            Aceptar solo lo básico
                        </Button>
                        <Button disabled={setConsent.isPending} onClick={() => changeLevel(true)}>
                            {setConsent.isPending && <Loader2 className="size-4 animate-spin" />}
                            Aceptar con el contexto de mi trabajo
                        </Button>
                    </div>
                )}
                <p className="text-sm text-muted-foreground">
                    {consent.acceptedAtUtc ? `Aceptada el ${formatDateTime(consent.acceptedAtUtc)}${consent.policyVersion ? ` (versión ${consent.policyVersion})` : ""}. ` : ""}
                    <a href={termsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                        Términos de servicio
                    </a>
                    {" · "}
                    <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                        Política de privacidad
                    </a>
                </p>
            </Panel>

            {consent.effectiveLevel === "WorkContext" && nanoId && (
                <Panel title="Lo que IA de Lenio sabe de ti ahora" description="Esto es lo que se envía junto a tus mensajes en este espacio.">
                    {preview.isLoading ? (
                        <PanelLoading />
                    ) : preview.isError || !preview.data ? (
                        <p className="text-sm text-muted-foreground">No pudimos cargar el detalle.</p>
                    ) : preview.data.items.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Por ahora no se envía nada adicional.</p>
                    ) : (
                        <dl className="space-y-1.5 text-sm">
                            {preview.data.items.map((line) => (
                                <div key={line.label} className="flex gap-3">
                                    <dt className="w-32 shrink-0 text-muted-foreground">{line.label}</dt>
                                    <dd className="min-w-0 text-foreground">{line.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </Panel>
            )}

            <Panel title="Tus datos" description="Retirar la autorización no borra tus conversaciones; puedes borrarlas aparte.">
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" disabled={!active} onClick={() => setConfirm("withdraw")}>
                        Retirar mi autorización
                    </Button>
                    <Button variant="outline" onClick={() => setConfirm("delete")}>
                        Borrar mis conversaciones con IA de Lenio
                    </Button>
                </div>
            </Panel>

            <ConfirmDialog
                open={confirm !== null}
                onOpenChange={(open) => !open && setConfirm(null)}
                title={confirm === "withdraw" ? "¿Retirar tu autorización?" : "¿Borrar tus conversaciones?"}
                description={
                    confirm === "withdraw"
                        ? "IA de Lenio dejará de responderte hasta que vuelvas a aceptar. Tus conversaciones guardadas se conservan."
                        : "Se borran todas tus conversaciones guardadas con IA de Lenio, en todos tus espacios. No se puede deshacer."
                }
                confirmLabel={confirm === "withdraw" ? "Retirar" : "Borrar"}
                variant={confirm === "delete" ? "destructive" : "default"}
                isPending={withdraw.isPending || deleteAll.isPending}
                onConfirm={doConfirm}
            />
        </div>
    )
}
