"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Badge } from "@workspace/ui/components/badge"
import { formatDate } from "@/lib/dateFormat"
import { reviewState, toRepoNode, VERSION_STATUS, type StatusTone } from "@/lib/quality-documents"
import { editionBadge } from "@/lib/quality-external"
import { RepoIcon } from "@/lib/repositorio-icons"
import { displayName } from "@/lib/repository/file-kind"
import type { PendingQualityDocument, QualityDocument } from "@/types/quality"
import type { QualityExternalAttention, QualityExternalDocument } from "@/types/quality-external"
import { QualityExternalIcon } from "./external/quality-external-row"

/** Un documento que espera algo, propio o externo. */
interface QualityLink {
    /** Su página dentro de Quality. */
    path: string
    icon: React.ReactNode
    name: string
    detail: (string | null | undefined)[]
    badges: { label: string; tone: StatusTone }[]
}

const AWAITS_ME = { label: "Te espera", tone: "warning" as const }

function ownLink(document: QualityDocument): Pick<QualityLink, "path" | "icon" | "name"> {
    const node = toRepoNode(document)
    return { path: `documents/${document.nodeId}`, icon: <RepoIcon type={node.type} file={node} size={24} />, name: displayName(node) }
}

const externalLink = (document: QualityExternalDocument): Pick<QualityLink, "path" | "icon" | "name"> =>
    ({ path: `external/${document.publicId}`, icon: <QualityExternalIcon />, name: document.name })

const mainProcess = (document: Pick<QualityDocument, "processes">) => document.processes.find((p) => p.isMain)?.name

/** Lo que está en revisión o devuelto, con quién lo envió. */
export const pendingLinks = (documents: PendingQualityDocument[], external: QualityExternalAttention["pending"]): QualityLink[] => [
    ...documents.map(({ document, version, awaitsMe }) => ({
        ...ownLink(document),
        detail: [mainProcess(document), `Versión ${version.number}`, `${version.submittedBy.name}, ${formatDate(version.submittedAtUtc)}`],
        badges: [VERSION_STATUS[version.status], ...(awaitsMe ? [AWAITS_ME] : [])],
    })),
    ...external.map(({ document, edition, awaitsMe }) => ({
        ...externalLink(document),
        detail: [mainProcess(document), edition.reference, `${edition.submittedBy.name}, ${formatDate(edition.submittedAtUtc)}`],
        badges: [editionBadge(edition.status, false), ...(awaitsMe ? [AWAITS_ME] : [])],
    })),
]

/** Los que toca volver a revisar, con su fecha y su responsable. */
export function toReviewLinks(documents: QualityDocument[], external: QualityExternalDocument[]): QualityLink[] {
    const details = (document: QualityDocument | QualityExternalDocument) => ({
        detail: [mainProcess(document), document.nextReviewOn && `Revisión: ${formatDate(document.nextReviewOn)}`, document.responsible?.name ?? "Sin responsable"],
        badges: [reviewState(document.nextReviewOn) === "due" ? { label: "Vencida", tone: "warning" as const } : { label: "Próxima", tone: "secondary" as const }],
    })
    return [
        ...documents.map((document) => ({ on: document.nextReviewOn, link: { ...ownLink(document), ...details(document) } })),
        ...external.map((document) => ({ on: document.nextReviewOn, link: { ...externalLink(document), ...details(document) } })),
    ]
        .sort((a, b) => (a.on ?? "").localeCompare(b.on ?? ""))
        .map(({ link }) => link)
}

export function QualityLinks({ items }: { items: QualityLink[] }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {items.map(({ path, icon, name, detail, badges }) => (
                <li key={path}>
                    <Link href={`/w/${nanoId}/quality/${path}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                        {icon}
                        <span className="min-w-0 flex-1 space-y-1">
                            <span className="block text-sm font-medium break-words text-foreground">{name}</span>
                            <span className="block text-xs break-words text-muted-foreground">{detail.filter(Boolean).join(" · ")}</span>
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
            ))}
        </ul>
    )
}
