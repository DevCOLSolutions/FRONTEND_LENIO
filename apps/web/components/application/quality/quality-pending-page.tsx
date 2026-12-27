"use client"

import { useState } from "react"
import { ClipboardCheck } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { useCanTagInQuality } from "@/hooks/quality/use-quality-documents"
import { usePendingQualityDocuments } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { toRepoNode, VERSION_STATUS } from "@/lib/quality-documents"
import { RepoIcon } from "@/lib/repositorio-icons"
import { displayName } from "@/lib/repository/file-kind"
import { QualityVersionsDialog } from "./quality-versions-dialog"

/** Lo que espera a alguien: aprobar lo que está en revisión y corregir lo que devolvieron. */
export function QualityPendingPage() {
    const pending = usePendingQualityDocuments()
    const canEdit = useCanTagInQuality()
    const [opened, setOpened] = useState<{ nodeId: string; name: string } | null>(null)

    return (
        <ListPageTemplate title="Por aprobar" description="Documentos en revisión y los que devolvieron para corregir. Primero, los que llevan más tiempo.">
            {pending.isError ? (
                <ErrorState description={getApiErrorMessage(pending.error)} onRetry={() => pending.refetch()} />
            ) : pending.isLoading ? (
                <Skeleton className="h-24 w-full rounded-lg" />
            ) : pending.data?.length ? (
                <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                    {pending.data.map(({ document, version }) => {
                        const node = toRepoNode(document)
                        return (
                            <li key={document.nodeId}>
                                <button
                                    type="button"
                                    onClick={() => setOpened({ nodeId: document.nodeId, name: document.name })}
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-muted/40"
                                >
                                    <RepoIcon type={node.type} file={node} size={24} />
                                    <span className="min-w-0 flex-1 space-y-1">
                                        <span className="block text-sm font-medium break-words text-foreground">{displayName(node)}</span>
                                        <span className="block text-xs break-words text-muted-foreground">
                                            {[
                                                document.processes.find((p) => p.isMain)?.name,
                                                `Versión ${version.number}`,
                                                `${version.submittedBy.name}, ${formatDate(version.submittedAtUtc)}`,
                                            ]
                                                .filter(Boolean)
                                                .join(" · ")}
                                        </span>
                                    </span>
                                    <Badge variant={VERSION_STATUS[version.status].tone}>{VERSION_STATUS[version.status].label}</Badge>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            ) : (
                <EmptyState icon={<ClipboardCheck />} title="No hay nada pendiente" description="Aquí aparecerá cada documento cuando alguien pida su aprobación." />
            )}
            {opened && <QualityVersionsDialog {...opened} canEdit={canEdit} onClose={() => setOpened(null)} />}
        </ListPageTemplate>
    )
}
