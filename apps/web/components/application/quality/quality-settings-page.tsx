"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { ListPageTemplate } from "@/components/application/layouts"
import { SettingsRow } from "@/components/application/settings/workspace/settings-block"
import { useQualityStatus, useSetQualityActive } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"

/** Pausar o reactivar Quality. Solo el propietario y los administradores del espacio. */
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
        <ListPageTemplate title="Configuración" description="El estado de Lenio Quality en este espacio.">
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
