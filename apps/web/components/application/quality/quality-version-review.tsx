"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { useDecideQualityVersion, type QualityDecision } from "@/hooks/quality/use-quality-approvals"
import { useMe } from "@/hooks/auth/use-me"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import { waitingFor } from "@/lib/quality-documents"
import type { QualityDocumentVersion, QualityDocumentVersions } from "@/types/quality"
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
    const [returning, setReturning] = useState(false)
    const [reason, setReason] = useState("")
    const [note, setNote] = useState("")
    const decide = useDecideQualityVersion()
    const { data: me } = useMe()

    const handleDecide = async (decision: QualityDecision, text?: string) => {
        try {
            await decide.mutateAsync({ nodeId: document.nodeId, versionId: version.publicId, attempt: version.attempt, decision, text })
            sileo.success(
                {
                    review: { title: "Quedó revisada", description: approver ? `Le avisamos a ${approver.name} para que la apruebe.` : "Ya se puede aprobar." },
                    approve: { title: `La versión ${version.number} ya está vigente` },
                    return: { title: `Devolvimos la versión ${version.number}`, description: `Le avisamos a ${version.submittedBy.name}.` },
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
                    {waitingFor({ version, approver, isMine: version.submittedBy.userId === me?.id && !canApprove })}
                    {canApprove && " Tú también puedes, por si no está."}
                </p>
            )}
            {returning ? (
                <form
                    className="space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault()
                        void handleDecide("return", reason.trim())
                    }}
                >
                    <Field>
                        <FieldLabel htmlFor="quality-return-reason">Qué hay que corregir</FieldLabel>
                        <Textarea id="quality-return-reason" autoFocus value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
                    </Field>
                    <div className="flex gap-2">
                        <Button type="submit" size="sm" disabled={decide.isPending || !reason.trim()}>
                            {decide.isPending && <Loader2 className="size-4 animate-spin" />}
                            Devolver
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => setReturning(false)} disabled={decide.isPending}>
                            Cancelar
                        </Button>
                    </div>
                </form>
            ) : (
                <>
                    {canApprove && (
                        <Field className="max-w-md">
                            <FieldLabel htmlFor="quality-approval-note">Soporte de la aprobación (opcional)</FieldLabel>
                            <Input id="quality-approval-note" value={note} maxLength={200} placeholder="Comité de calidad, acta 05" onChange={(e) => setNote(e.target.value)} />
                        </Field>
                    )}
                    <div className="flex flex-wrap gap-2">
                        <QualityVersionOpen document={document} version={version} />
                        {canReview && (
                            <Button size="sm" onClick={() => handleDecide("review")} disabled={decide.isPending}>
                                {decide.isPending && <Loader2 className="size-4 animate-spin" />}
                                Marcar como revisada
                            </Button>
                        )}
                        {canApprove && (
                            <Button size="sm" onClick={() => handleDecide("approve", note.trim())} disabled={decide.isPending}>
                                {decide.isPending && <Loader2 className="size-4 animate-spin" />}
                                Aprobar
                            </Button>
                        )}
                        {canReturn && (
                            <Button variant="outline" size="sm" onClick={() => setReturning(true)} disabled={decide.isPending}>
                                Devolver con cambios
                            </Button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
