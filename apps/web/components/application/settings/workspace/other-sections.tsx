"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Bell, Download, History, Plug, Archive, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { sileo } from "sileo"
import { useAiConsent, useAiWorkspaceSettings, useSetAiConsent, useSetAiWorkspaceEnabled } from "@/hooks/ai/use-ai-queries"
import { getApiErrorMessage } from "@/lib/api/translator"
import { SettingsBlock, SettingsGroup, SettingsRow } from "./settings-block"

function SoonCard({ title, description, icon: Icon }: { title: string; description: string; icon: React.ElementType }) {
    return (
        <div className="flex items-start gap-3 rounded-lg border border-dashed border-border px-4 py-4">
            <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="space-y-0.5">
                <p className="text-sm font-medium text-foreground">{title}</p>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    )
}

/** Activar IA de Lenio en el espacio. En espacios personales siempre está activa; en los institucionales lo decide un propietario o administrador. */
function AiWorkspaceSwitch({ workspaceId }: { workspaceId: string }) {
    const { data } = useAiWorkspaceSettings(workspaceId)
    const setEnabled = useSetAiWorkspaceEnabled(workspaceId)
    if (!data) return null

    async function toggle(value: boolean) {
        try {
            await setEnabled.mutateAsync(value)
            sileo.success({ title: value ? "IA de Lenio activada en este espacio" : "IA de Lenio desactivada en este espacio", duration: 3000 })
        } catch (err) {
            sileo.error({ title: "No se pudo cambiar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    const personal = data.workspaceType?.toLowerCase() === "personal"
    const unavailable = !personal && (Boolean(data.unavailableReason) || data.workspaceType?.toLowerCase() === "institutional")
    const description = personal
        ? "En tu espacio personal siempre está activa."
        : unavailable
          ? "El plan School todavía no incluye IA de Lenio."
          : data.canManage
          ? "Cada docente también debe aceptar cómo se usan sus datos antes de usarla."
          : "Solo un propietario o administrador puede cambiarlo."
    return (
        <SettingsBlock title="IA de Lenio en este espacio" description="Quién puede usar IA de Lenio aquí." soon={unavailable}>
            <SettingsRow title="Activar IA de Lenio" description={description}>
                <Switch checked={data.isEnabled} disabled={personal || unavailable || !data.canManage || setEnabled.isPending} onCheckedChange={toggle} aria-label="Activar IA de Lenio en este espacio" />
            </SettingsRow>
        </SettingsBlock>
    )
}

export function AiSection() {
    const { nanoId } = useParams<{ nanoId: string }>()
    return (
        <SettingsGroup>
            <AiWorkspaceSwitch workspaceId={nanoId} />
            <SettingsBlock title="Agentes" description="Asistentes de IA creados para este espacio." soon>
                <SoonCard title="Aún no hay agentes" description="Cuando puedas crearlos, los verás aquí con sus permisos." icon={Plug} />
            </SettingsBlock>
            <SettingsBlock title="Contexto" description="Lo que la IA de Lenio sabe de este espacio para responderte mejor: tu nivel, tus asignaturas y tus preferencias." soon>
                <SoonCard title="Contexto del espacio" description="Podrás elegir qué información usa la IA de Lenio." icon={Plug} />
            </SettingsBlock>
            <SettingsBlock title="Skills" description="Capacidades que puedes sumar a la IA de Lenio." soon>
                <SoonCard title="Skills" description="Todavía no se pueden crear ni activar." icon={Plug} />
            </SettingsBlock>
            <div className="pt-6">
                <Button asChild variant="outline" className="h-10 text-sm">
                    <Link href={`/w/${nanoId}`}>Abrir IA de Lenio</Link>
                </Button>
            </div>
        </SettingsGroup>
    )
}

export function SoonSection() {
    return (
        <SettingsGroup>
            <SettingsBlock title="Notificaciones" description="Alertas dentro de Lenio, resúmenes y correos." soon>
                <SoonCard title="Notificaciones" description="Elegirás qué avisos recibes y cómo." icon={Bell} />
            </SettingsBlock>
            <SettingsBlock title="Integraciones externas" description="Calendarios y almacenamiento de otras aplicaciones." soon>
                <SoonCard title="Integraciones" description="Podrás conectar otras aplicaciones a este espacio." icon={Plug} />
            </SettingsBlock>
        </SettingsGroup>
    )
}

/** Tu decisión sobre qué datos usa IA de Lenio. Es personal: vale en todos tus espacios. */
function AiDataUseBlock() {
    const { data: consent } = useAiConsent()
    const setConsent = useSetAiConsent()
    const level = consent?.effectiveLevel
    const active = level === "WorkContext" || level === "Basic"

    async function change(useWork: boolean) {
        if (!consent) return
        try {
            await setConsent.mutateAsync({ level: useWork ? "WorkContext" : "Basic", policyVersion: consent.currentPolicyVersion })
            sileo.success({ title: useWork ? "IA de Lenio usará el contexto de tu trabajo" : "IA de Lenio usará solo lo básico", duration: 3000 })
        } catch (err) {
            sileo.error({ title: "No se pudo guardar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    return (
        <SettingsBlock title="Uso de datos con IA" description="Decide qué puede usar IA de Lenio de tu trabajo. Es una decisión tuya y vale en todos tus espacios.">
            <SettingsRow
                title="Usar el contexto de mi trabajo"
                description={active || !consent ? "Tu perfil, tus espacios y la información de tu trabajo en Lenio. Sin esto, responde solo con lo que escribes." : "Todavía no has autorizado. Se te preguntará la primera vez que uses IA de Lenio."}
            >
                <Switch checked={level === "WorkContext"} disabled={!consent || !active || setConsent.isPending} onCheckedChange={change} aria-label="Usar el contexto de mi trabajo" />
            </SettingsRow>
        </SettingsBlock>
    )
}

export function PrivacySection() {
    return (
        <SettingsGroup>
            <AiDataUseBlock />
            <SettingsBlock title="Datos de estudiantes" description="Protección adicional para la información de tus estudiantes." soon>
                <SettingsRow title="Protección reforzada" description="Oculta datos personales en la IA y en lo que exportas.">
                    <Switch disabled aria-label="Protección reforzada de estudiantes" />
                </SettingsRow>
            </SettingsBlock>
        </SettingsGroup>
    )
}

export function IrreversibleSection() {
    return (
        <SettingsGroup>
            <SettingsBlock title="Exportar" description="Descarga una copia de lo que hay en este espacio. Hazlo antes de archivar o eliminar." soon>
                <SettingsRow title="Exportar el espacio" description="Clases, estudiantes, valoraciones y recursos.">
                    <Button type="button" variant="outline" className="h-10 gap-2 text-sm" disabled>
                        <Download className="size-4" />
                        Exportar
                    </Button>
                </SettingsRow>
            </SettingsBlock>
            <SettingsBlock title="Actividad" description="Quién hizo qué en este espacio y cuándo." soon>
                <SettingsRow title="Historial de actividad" description="Cambios, accesos y descargas.">
                    <Button type="button" variant="outline" className="h-10 gap-2 text-sm" disabled>
                        <History className="size-4" />
                        Ver historial
                    </Button>
                </SettingsRow>
            </SettingsBlock>
            <SettingsBlock title="Archivar o eliminar" description="Archivar oculta el espacio y se puede revertir. Eliminar lo borra para siempre.">
                <SettingsRow title="Archivar el espacio" description="Deja de aparecer en tus espacios, pero conserva todo.">
                    <Button type="button" variant="outline" className="h-10 gap-2 text-sm" disabled>
                        <Archive className="size-4" />
                        Archivar
                    </Button>
                </SettingsRow>
                <div className="mt-3">
                    <SettingsRow title="Eliminar el espacio" description="Se borra todo lo que contiene y no se puede recuperar.">
                        <Button type="button" variant="destructive" className="h-10 gap-2 text-sm" disabled>
                            <Trash2 className="size-4" />
                            Eliminar
                        </Button>
                    </SettingsRow>
                </div>
            </SettingsBlock>
        </SettingsGroup>
    )
}
