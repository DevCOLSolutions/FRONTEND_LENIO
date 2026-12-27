"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { useOpenQualityVersion } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { VERSION_STATUS } from "@/lib/quality-documents"
import type { QualityDocumentVersion, QualityDocumentVersions } from "@/types/quality"

/** Todas las versiones, de la más nueva a la más antigua. Las obsoletas se conservan y quedan marcadas. */
export function QualityVersionList({ data }: { data: QualityDocumentVersions }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const open = useOpenQualityVersion()
    const { document, versions } = data

    const handleOpen = async (version: QualityDocumentVersion) => {
        try {
            await open(document.nodeId, version.publicId)
        } catch (err) {
            sileo.error({ title: "No pudimos abrir esta versión", description: getApiErrorMessage(err) })
        }
    }

    if (versions.length === 0) {
        return <p className="text-sm text-muted-foreground">Es un borrador: los demás miembros lo verán cuando tenga una versión aprobada.</p>
    }
    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {versions.map((version) => (
                <li key={version.publicId} className="flex items-start gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1 space-y-1">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                            Versión {version.number}
                            <Badge variant={VERSION_STATUS[version.status].tone}>{VERSION_STATUS[version.status].label}</Badge>
                        </p>
                        {version.changeSummary && <p className="text-sm break-words text-foreground">{version.changeSummary}</p>}
                        <p className="text-xs break-words text-muted-foreground">
                            Elaboró: {version.submittedBy.name} · {formatDate(version.submittedAtUtc)}
                        </p>
                        {version.decidedBy && version.decidedAtUtc && (
                            <p className="text-xs break-words text-muted-foreground">
                                {version.status === "Returned" ? "Devolvió" : "Aprobó"}: {version.decidedBy.name} · {formatDate(version.decidedAtUtc)}
                                {version.isSelfApproved && " · La elaboró y aprobó la misma persona"}
                            </p>
                        )}
                        {version.replacedAtUtc && <p className="text-xs text-muted-foreground">Dejó de regir: {formatDate(version.replacedAtUtc)}</p>}
                    </div>
                    {version.hasFile ? (
                        <Button variant="outline" size="sm" onClick={() => handleOpen(version)} aria-label={`Abrir la versión ${version.number}`}>
                            Abrir
                        </Button>
                    ) : (
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/w/${nanoId}/lab/${document.documentTemplateId}`}>Ver en Lab</Link>
                        </Button>
                    )}
                </li>
            ))}
        </ul>
    )
}
