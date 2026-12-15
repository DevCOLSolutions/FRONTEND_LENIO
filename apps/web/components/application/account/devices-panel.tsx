"use client"

import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { useActiveSessions, useRevokeOtherSessions, useRevokeSession } from "@/hooks/auth/use-account-security"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PanelError, PanelLoading, Row, formatDateTime } from "./account-ui"

export function DevicesPanel() {
    const { data: sessions, isLoading, isError } = useActiveSessions()
    const revoke = useRevokeSession()
    const revokeOthers = useRevokeOtherSessions()

    if (isLoading) return <PanelLoading />
    if (isError || !sessions) return <PanelError message="No pudimos cargar tus dispositivos." />

    const hasOthers = sessions.some((s) => !s.isCurrent)

    async function closeOne(id: string) {
        try {
            await revoke.mutateAsync(id)
            sileo.success({ title: "Sesión cerrada", duration: 3000 })
        } catch (err) {
            sileo.error({ title: "No se pudo cerrar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    async function closeOthers() {
        try {
            await revokeOthers.mutateAsync()
            sileo.success({ title: "Cerramos las demás sesiones", duration: 3000 })
        } catch (err) {
            sileo.error({ title: "No se pudo cerrar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    return (
        <div className="space-y-3">
            {sessions.map((s) => (
                <Row
                    key={s.id}
                    title={s.device || `${s.browser} en ${s.os}`}
                    description={[s.ipApprox, s.city, `Activa ${formatDateTime(s.lastActiveUtc)}`].filter(Boolean).join(" · ")}
                >
                    {s.isCurrent ? (
                        <Badge variant="secondary">Este dispositivo</Badge>
                    ) : (
                        <Button variant="outline" size="sm" disabled={revoke.isPending} onClick={() => closeOne(s.id)}>
                            Cerrar sesión
                        </Button>
                    )}
                </Row>
            ))}
            {hasOthers && (
                <Button variant="outline" onClick={closeOthers} disabled={revokeOthers.isPending}>
                    Cerrar las demás sesiones
                </Button>
            )}
            {sessions.length === 0 && <p className="text-sm text-muted-foreground">No hay sesiones abiertas.</p>}
        </div>
    )
}
