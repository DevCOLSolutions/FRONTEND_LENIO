"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Badge } from "@workspace/ui/components/badge"
import { formatDate } from "@/lib/dateFormat"
import { reviewState, toRepoNode, VERSION_STATUS } from "@/lib/quality-documents"
import { RepoIcon } from "@/lib/repositorio-icons"
import { displayName } from "@/lib/repository/file-kind"
import type { PendingQualityDocument, QualityDocument } from "@/types/quality"

/** Lo que está en revisión o devuelto, con quién lo envió. */
export function QualityPendingList({ items }: { items: PendingQualityDocument[] }) {
    return (
        <DocumentLinks
            items={items.map(({ document, version, awaitsMe }) => ({
                document,
                detail: [`Versión ${version.number}`, `${version.submittedBy.name}, ${formatDate(version.submittedAtUtc)}`],
                badges: [VERSION_STATUS[version.status], ...(awaitsMe ? [{ label: "Te espera", tone: "warning" as const }] : [])],
            }))}
        />
    )
}

/** Los que toca volver a revisar, con su fecha y su responsable. */
export function QualityToReviewList({ documents }: { documents: QualityDocument[] }) {
    return (
        <DocumentLinks
            items={documents.map((document) => ({
                document,
                detail: [document.nextReviewOn && `Revisión: ${formatDate(document.nextReviewOn)}`, document.responsible?.name ?? "Sin responsable"],
                badges: [reviewState(document.nextReviewOn) === "due" ? { label: "Vencida", tone: "warning" as const } : { label: "Próxima", tone: "secondary" as const }],
            }))}
        />
    )
}

interface DocumentLink {
    document: QualityDocument
    detail: (string | null)[]
    badges: { label: string; tone: React.ComponentProps<typeof Badge>["variant"] }[]
}

function DocumentLinks({ items }: { items: DocumentLink[] }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {items.map(({ document, detail, badges }) => {
                const node = toRepoNode(document)
                return (
                    <li key={document.nodeId}>
                        <Link href={`/w/${nanoId}/quality/documents/${document.nodeId}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                            <RepoIcon type={node.type} file={node} size={24} />
                            <span className="min-w-0 flex-1 space-y-1">
                                <span className="block text-sm font-medium break-words text-foreground">{displayName(node)}</span>
                                <span className="block text-xs break-words text-muted-foreground">
                                    {[document.processes.find((p) => p.isMain)?.name, ...detail].filter(Boolean).join(" · ")}
                                </span>
                            </span>
                            <span className="flex flex-wrap justify-end gap-1.5">
                                {badges.map((badge) => (
                                    <Badge key={badge.label} variant={badge.tone}>
                                        {badge.label}
                                    </Badge>
                                ))}
                            </span>
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}
