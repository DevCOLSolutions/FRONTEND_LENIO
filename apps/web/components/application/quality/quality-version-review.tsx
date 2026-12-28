"use client"

import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { useDecideQualityVersion, type QualityDecision } from "@/hooks/quality/use-quality-approvals"
import { useMe } from "@/hooks/auth/use-me"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import { waitingFor } from "@/lib/quality-documents"
import type { QualityDocumentVersion, QualityDocumentVersions } from "@/types/quality"
import { QualityDecisionForm } from "./quality-decision-form"
import { QualityVersionOpen } from "./quality-version-open"

interface ReviewProps {
    data: QualityDocumentVersions
    version: QualityDocumentVersion
    /** Falso con Quality en pausa. */
    isActive: boolean
}

/** Decide sobre la versión en revisión: la revisa, la aprueba o la devuelve diciendo qué corregir. */
export function QualityVersionReview({ data, version, isActive }: ReviewProps) {
    const { document, approver } = data
    // Un paso a la vez: mientras falte la revisión de calidad no ofrecemos aprobar
    const canReview = isActive && data.canReview
    const canApprove = isActive && data.canApprove && !canReview
    const canReturn = isActive && data.canReturn
    const decide = useDecideQualityVersion()
    const { data: me } = useMe()
    const isMine = version.submittedBy.userId === me?.id

    const handleDecide = async (decision: QualityDecision, text?: string) => {
        try {
            await decide.mutateAsync({ nodeId: document.nodeId, versionId: version.publicId, attempt: version.attempt, decision, text })
            sileo.success(
                {
                    review: { title: "Quedó revisada", description: approver ? `Le avisamos a ${approver.name} para que la apruebe.` : "Ya se puede aprobar." },
                    approve: { title: `La versión ${version.number} ya está vigente` },
                    return: { title: `Devolvimos la versión ${version.number}`, description: isMine ? undefined : `Le avisamos a ${version.submittedBy.name}.` },
                }[decision]
            )
        } catch (err) {
            sileo.error({ title: "No pudimos guardar la decisión", description: getApiErrorMessage(err) })
        }
    }

    return (
        <div className="space-y-4 rounded-lg border border-border bg-card p-4">
            <div className="space-y-1">
                <h3 className="text-sm font-medium text-foreground">Versión {version.number} en revisión</h3>
                <p className="text-xs text-muted-foreground">
                    La envió {version.submittedBy.name} · {formatDateTime(version.submittedAtUtc)}
                    {version.reviewedBy && ` · La revisó ${version.reviewedBy.name}`}
                </p>
            </div>
            {version.changeSummary && <p className="text-sm break-words text-foreground">{version.changeSummary}</p>}
            {approver?.userId !== me?.id && (!canApprove || approver) && (
                <p className="text-sm text-muted-foreground">
                    {waitingFor({ version, approver, isMine: isMine && !canApprove })}
                    {canApprove && " Tú también puedes, por si no está."}
                </p>
            )}
            <QualityDecisionForm
                acceptLabel="Aprobar"
                noteLabel="Soporte de la aprobación (opcional)"
                notePlaceholder="Comité de calidad, acta 05"
                canAccept={canApprove}
                canReturn={canReturn}
                isPending={decide.isPending}
                onAccept={(note) => handleDecide("approve", note)}
                onReturn={(reason) => handleDecide("return", reason)}
            >
                <QualityVersionOpen document={document} version={version} />
                {canReview && (
                    <Button size="sm" onClick={() => handleDecide("review")} disabled={decide.isPending}>
                        {decide.isPending && <Loader2 className="size-4 animate-spin" />}
                        Marcar como revisada
                    </Button>
                )}
            </QualityDecisionForm>
        </div>
    )
}
