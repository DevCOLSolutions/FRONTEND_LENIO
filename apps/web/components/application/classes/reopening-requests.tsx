"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@workspace/ui/components/button"
import { ReasonDialog } from "@/components/application/reason-dialog"
import { useDeclineReopening, useReopeningRequests } from "@/hooks/evaluations/use-period-reopenings"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import { notify } from "@/store/alert-store"
import type { ReopeningRequest } from "@/types/period-history"
import { ReopenPeriodDialog } from "./details/evaluations/dialogs/reopen-period-dialog"

/** Los periodos que los docentes pidieron reabrir, para responderles. Si no hay ninguno, no aparece. */
export function ReopeningRequests() {
    const workspaceId = useActiveWorkspaceId()
    const { data: requests = [] } = useReopeningRequests()
    const decline = useDeclineReopening()
    const [answering, setAnswering] = useState<{ request: ReopeningRequest; accept: boolean } | null>(null)
    if (requests.length === 0) return null

    const close = () => setAnswering(null)
    const handleDecline = async (reason: string) => {
        if (!answering) return
        const { classId, periodId, requestedBy } = answering.request
        try {
            await decline.mutateAsync({ classId, periodId, reason })
            notify.success("Respondimos la solicitud", `${requestedBy} verá el motivo en su planilla.`)
        } catch (err) {
            notify.error("No pudimos responder la solicitud", getApiErrorMessage(err, "Intenta de nuevo."))
        }
        close()
    }

    return (
        <section className="rounded-lg border border-border bg-card">
            <h2 className="border-b border-border px-4 py-3 text-sm font-medium text-foreground">Piden reabrir un periodo</h2>
            <ul className="divide-y divide-border">
                {requests.map((r) => (
                    <li key={r.periodId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-0.5">
                            <Link href={`/w/${workspaceId}/classes/${r.classId}/evaluations`} className="text-sm font-medium text-foreground hover:underline">
                                {r.className} · {r.periodName}
                            </Link>
                            <p className="text-sm break-words text-muted-foreground">«{r.reason}»</p>
                            <p className="text-xs text-muted-foreground">
                                {r.requestedBy} · {formatDateTime(r.requestedAtUtc)}
                            </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <Button variant="outline" onClick={() => setAnswering({ request: r, accept: false })}>
                                No reabrir
                            </Button>
                            <Button onClick={() => setAnswering({ request: r, accept: true })}>Reabrir</Button>
                        </div>
                    </li>
                ))}
            </ul>

            {answering?.accept && (
                <ReopenPeriodDialog
                    classId={answering.request.classId}
                    periodId={answering.request.periodId}
                    periodName={answering.request.periodName}
                    way="reopen-with-reason"
                    onClose={close}
                />
            )}
            {answering && !answering.accept && (
                <ReasonDialog
                    onClose={close}
                    tag="Valoraciones"
                    title={`¿No reabrir ${answering.request.periodName}?`}
                    description={`El periodo sigue cerrado. ${answering.request.requestedBy} verá el motivo.`}
                    confirmLabel="No reabrir"
                    isPending={decline.isPending}
                    onConfirm={handleDecline}
                />
            )}
        </section>
    )
}
