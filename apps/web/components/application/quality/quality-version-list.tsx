import { Badge } from "@workspace/ui/components/badge"
import { formatDate } from "@/lib/dateFormat"
import { decisionNote, versionBadge } from "@/lib/quality-documents"
import type { QualityDocumentVersions } from "@/types/quality"
import { QualityVersionOpen } from "./quality-version-open"

/** Todas las versiones, de la más nueva a la más antigua. Las obsoletas se conservan y quedan marcadas. */
export function QualityVersionList({ data: { document, versions } }: { data: QualityDocumentVersions }) {
    if (versions.length === 0) {
        return <p className="text-sm text-muted-foreground">Es un borrador. Aquí quedará cada versión, también las que dejen de regir.</p>
    }
    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {versions.map((version) => (
                <li key={version.publicId} className="flex items-start gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1 space-y-1">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                            {version.number}
                            <Badge variant={versionBadge(version.status, document.isRetired).tone}>{versionBadge(version.status, document.isRetired).label}</Badge>
                        </p>
                        {version.changeSummary && <p className="text-sm break-words text-foreground">{version.changeSummary}</p>}
                        <p className="text-xs break-words text-muted-foreground">
                            Elaboró: {version.submittedBy.name} · {formatDate(version.submittedAtUtc)}
                        </p>
                        {version.reviewedBy && version.reviewedAtUtc && (
                            <p className="text-xs break-words text-muted-foreground">
                                Revisó: {version.reviewedBy.name} · {formatDate(version.reviewedAtUtc)}
                            </p>
                        )}
                        {decisionNote(version) && <p className="text-xs break-words text-muted-foreground">{decisionNote(version)}</p>}
                        {version.replacedAtUtc && <p className="text-xs text-muted-foreground">Dejó de regir: {formatDate(version.replacedAtUtc)}</p>}
                    </div>
                    <QualityVersionOpen document={document} version={version} />
                </li>
            ))}
        </ul>
    )
}
