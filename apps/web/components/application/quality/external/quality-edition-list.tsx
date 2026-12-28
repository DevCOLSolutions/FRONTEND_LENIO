import { Badge } from "@workspace/ui/components/badge"
import { formatDate } from "@/lib/dateFormat"
import { editionBadge, editionDecision } from "@/lib/quality-external"
import type { QualityExternalDetail } from "@/types/quality-external"
import { QualityExternalOpen } from "./quality-external-open"

/** Todas las ediciones, de la más nueva a la más antigua. Las obsoletas se conservan y quedan marcadas. */
export function QualityEditionList({ data: { document, editions } }: { data: QualityExternalDetail }) {
    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {editions.map((edition) => {
                const badge = editionBadge(edition.status, document.isRetired)
                return (
                    <li key={edition.publicId} className="flex flex-wrap items-start gap-3 px-4 py-3">
                        <div className="min-w-48 flex-1 space-y-1">
                            <p className="flex flex-wrap items-center gap-2 text-sm font-medium break-words text-foreground">
                                {edition.reference}
                                <Badge variant={badge.tone}>{badge.label}</Badge>
                            </p>
                            {edition.issuedOn && <p className="text-xs text-muted-foreground">Publicada: {formatDate(edition.issuedOn)}</p>}
                            <p className="text-xs break-words text-muted-foreground">
                                Propuso: {edition.submittedBy.name} · {formatDate(edition.submittedAtUtc)}
                            </p>
                            {editionDecision(edition) && <p className="text-xs break-words text-muted-foreground">{editionDecision(edition)}</p>}
                            {edition.replacedAtUtc && <p className="text-xs text-muted-foreground">Dejó de usarse: {formatDate(edition.replacedAtUtc)}</p>}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <QualityExternalOpen documentId={document.publicId} editionId={edition.publicId} officialUrl={edition.officialUrl} hasFile={Boolean(edition.fileName)} />
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}
