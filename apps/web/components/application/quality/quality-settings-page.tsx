"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { ListPageTemplate } from "@/components/application/layouts"
import { SettingsBlock, SettingsGroup, SettingsRow } from "@/components/application/settings/workspace/settings-block"
import { useQualityStatus, useSetQualityActive } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"
import { QualityVersionRuleSettings } from "./quality-version-rule"
import { QualityYearRuleSettings } from "./quality-year-rule"

/** La regla de versiones, el año de los registros y el estado de Quality. */
export function QualitySettingsPage() {
    const { data } = useQualityStatus()
    const setActive = useSetQualityActive()
    const [confirming, setConfirming] = useState(false)
    const isActive = data?.status === "Active"

    const change = async (active: boolean) => {
        try {
            await setActive.mutateAsync(active)
            setConfirming(false)
            sileo.success({ title: active ? "Reactivamos Lenio Quality" : "Pausamos Lenio Quality" })
        } catch (err) {
            sileo.error({ title: "No pudimos hacer el cambio", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ListPageTemplate title="Configuración" description="Cómo se actualizan los documentos, cómo se agrupan los registros y el estado de Lenio Quality.">
            <SettingsGroup>
                <SettingsBlock
                    title="Versiones y aprobación"
                    description="Quien actualiza un documento dice qué tan grande es el cambio. Con eso calculamos su versión y si alguien debe aprobarla."
                >
                    <QualityVersionRuleSettings canEdit={Boolean(data?.canActivate && isActive)} />
                </SettingsBlock>
                <SettingsBlock title="Año de los registros" description="Vale para todos los procesos. Puedes cambiarlo cuando quieras: los registros no se modifican, solo cómo se ven.">
                    <QualityYearRuleSettings canEdit={isActive} />
                </SettingsBlock>
                <SettingsBlock title="Estado">
                    <SettingsRow
                        title={isActive ? "Lenio Quality está activo" : "Lenio Quality está en pausa"}
                        description={isActive ? "Puedes pausarlo cuando quieras, sin perder nada." : "Puedes consultar lo guardado, pero no cambiarlo."}
                    >
                        {data?.canActivate &&
                            (isActive ? (
                                <Button variant="outline" onClick={() => setConfirming(true)}>
                                    Pausar
                                </Button>
                            ) : (
                                <Button onClick={() => change(true)} disabled={setActive.isPending}>
                                    Reactivar
                                </Button>
                            ))}
                    </SettingsRow>
                </SettingsBlock>
            </SettingsGroup>
            <ConfirmDialog
                open={confirming}
                onOpenChange={setConfirming}
                title="¿Pausamos Lenio Quality?"
                description="Todo queda guardado y se puede consultar, pero nadie podrá hacer cambios hasta que lo reactives."
                confirmLabel="Pausar"
                isPending={setActive.isPending}
                onConfirm={() => change(false)}
            />
        </ListPageTemplate>
    )
}
