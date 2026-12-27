"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useDecideQualityVersion } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import type { QualityDocument, QualityDocumentVersion } from "@/types/quality"
import { QualityVersionOpen } from "./quality-version-open"

interface ReviewProps {
    document: QualityDocument
    version: QualityDocumentVersion
    /** Falso con Quality en pausa. */
    canEdit: boolean
    canApprove: boolean
}

/** Decide sobre la versión en revisión: la aprueba o la devuelve diciendo qué corregir. */
export function QualityVersionReview({ document, version, canEdit, canApprove }: ReviewProps) {
    const [returning, setReturning] = useState(false)
    const [reason, setReason] = useState("")
    const decide = useDecideQualityVersion()

    const handleDecide = async (returnReason?: string) => {
        try {
            await decide.mutateAsync({ nodeId: document.nodeId, versionId: version.publicId, attempt: version.attempt, returnReason })
            sileo.success(
                returnReason
                    ? { title: `Devolvimos la versión ${version.number}`, description: "Guardamos qué hay que corregir." }
                    : { title: `La versión ${version.number} ya está vigente` }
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
                </p>
            </div>
            {version.changeSummary && <p className="text-sm break-words text-foreground">{version.changeSummary}</p>}
            {!canApprove && (
                <p className="text-sm text-muted-foreground">Pediste esta aprobación, así que la da otra persona que administre la calidad.</p>
            )}
            {returning ? (
                <form
                    className="space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault()
                        void handleDecide(reason.trim())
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
                <div className="flex flex-wrap gap-2">
                    <QualityVersionOpen document={document} version={version} />
                    {canEdit && canApprove && (
                        <Button size="sm" onClick={() => handleDecide()} disabled={decide.isPending}>
                            {decide.isPending && <Loader2 className="size-4 animate-spin" />}
                            Aprobar
                        </Button>
                    )}
                    {canEdit && (
                        <Button variant="outline" size="sm" onClick={() => setReturning(true)} disabled={decide.isPending}>
                            Devolver con cambios
                        </Button>
                    )}
                </div>
            )}
        </div>
    )
}
