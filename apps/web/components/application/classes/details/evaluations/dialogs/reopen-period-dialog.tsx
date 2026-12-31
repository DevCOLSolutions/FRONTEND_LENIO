"use client"

import { Send, Unlock } from "lucide-react"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { ReasonDialog } from "@/components/application/reason-dialog"
import { useReopenAcademicPeriod } from "@/hooks/evaluations/use-academic-period-actions"
import { useRequestReopening, type ReopeningWay } from "@/hooks/evaluations/use-period-reopenings"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"

interface ReopenPeriodDialogProps {
    classId: string
    periodId: string
    periodName: string
    way: ReopeningWay
    onClose: () => void
    onReopened?: () => void
}

/** Reabre un periodo cerrado o, si la persona no puede, lo pide a rectoría o coordinación. */
export function ReopenPeriodDialog({ classId, periodId, periodName, way, onClose, onReopened }: ReopenPeriodDialogProps) {
    const reopen = useReopenAcademicPeriod(classId)
    const request = useRequestReopening()

    const handleReopen = async (reason?: string) => {
        try {
            await reopen.mutateAsync({ periodId, reason })
            notify.success("Reabrimos el periodo", `Las notas de ${periodName} vuelven a poder editarse.`, { icon: <Unlock className="size-5 text-primary" /> })
            onReopened?.()
        } catch (err) {
            notify.error("No pudimos reabrir el periodo", getApiErrorMessage(err, "Intenta de nuevo."))
        }
        onClose()
    }

    const handleRequest = async (reason: string) => {
        try {
            await request.mutateAsync({ classId, periodId, reason })
            notify.success("Enviamos tu solicitud", "Rectoría o coordinación la responde. Verás la respuesta en esta planilla.", { icon: <Send className="size-5 text-primary" /> })
        } catch (err) {
            notify.error("No pudimos enviar la solicitud", getApiErrorMessage(err, "Intenta de nuevo."))
        }
        onClose()
    }

    if (way === "request") {
        return (
            <ReasonDialog
                onClose={onClose}
                tag="Valoraciones"
                title={`¿Pedir que reabran ${periodName}?`}
                description="Rectoría o coordinación decide. Cuéntales qué necesitas corregir."
                confirmLabel="Enviar solicitud"
                isPending={request.isPending}
                onConfirm={handleRequest}
            />
        )
    }

    const dialog = {
        tag: "Valoraciones",
        title: `¿Reabrir ${periodName}?`,
        confirmLabel: "Reabrir periodo",
        isPending: reopen.isPending,
    }
    const description = "Las notas vuelven a poder editarse. Las definitivas se fijan de nuevo cuando se cierre."
    return way === "reopen" ? (
        <ConfirmDialog {...dialog} open onOpenChange={(open) => !open && onClose()} description={description} onConfirm={() => handleReopen()} />
    ) : (
        <ReasonDialog {...dialog} onClose={onClose} description={`${description} El motivo queda en el historial.`} onConfirm={handleReopen} />
    )
}
