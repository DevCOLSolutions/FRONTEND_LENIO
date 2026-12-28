import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { formatDate } from "@/lib/dateFormat"
import { accessNote, toRepoNode } from "@/lib/quality-documents"
import { RepoIcon } from "@/lib/repositorio-icons"
import { displayName } from "@/lib/repository/file-kind"
import type { QualityDocument } from "@/types/quality"
import type { RepoNode } from "@/types/RepoNode"
import { QualityDocumentStatus } from "./quality-document-status"

interface RowProps {
    document: QualityDocument
    /** De qué proceso viene, si hace falta decirlo. */
    origin: string | null
    href: string
    onPreview: (node: RepoNode) => void
    /** Si es un formato que la persona puede llenar. */
    onFill?: () => void
}

/** Un documento propio en una lista. Quien trabaja en él entra a su página; los demás abren la versión vigente. */
export function QualityDocumentRow({ document, origin, href, onPreview, onFill }: RowProps) {
    const node = toRepoNode(document)
    const content = (
        <>
            <RepoIcon type={node.type} file={node} size={24} />
            <span className="min-w-0 flex-1 space-y-1">
                <span className="block text-sm font-medium break-words text-foreground">{[document.code, displayName(node)].filter(Boolean).join(" · ")}</span>
                {document.takesPart && <QualityDocumentStatus document={document} />}
                <span className="block text-xs break-words text-muted-foreground">
                    {[
                        !document.takesPart && `Versión ${document.currentVersion}`,
                        document.currentSinceUtc ? `Vigente desde ${formatDate(document.currentSinceUtc)}` : formatDate(document.modifiedAtUtc),
                        origin,
                        document.takesPart && accessNote(document),
                    ]
                        .filter(Boolean)
                        .join(" · ")}
                </span>
            </span>
        </>
    )
    const main = document.takesPart ? (
        <Link href={href} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 hover:bg-muted/40">
            {content}
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </Link>
    ) : (
        <button type="button" onClick={() => onPreview(node)} className="flex w-full min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-muted/40">
            {content}
        </button>
    )
    if (!onFill) return main
    return (
        <div className="flex items-center gap-2 pr-3">
            {main}
            <Button variant="outline" size="sm" onClick={onFill} aria-label={`Llenar ${displayName(node)}`}>
                Llenar
            </Button>
        </div>
    )
}
