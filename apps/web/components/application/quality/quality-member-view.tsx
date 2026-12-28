"use client"

import { useMemo, useState } from "react"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"
import { buildQualityTree } from "@/lib/quality"
import { useWorkspaceStore } from "@/store/workspace-store"
import { QualityPending } from "./quality-pending-page"
import { QualityProcessDocuments } from "./quality-process-documents"
import { QualityProcessSummary } from "./quality-process-summary"
import { QualityProcessTree } from "./quality-process-tree"
import { QualitySplit } from "./quality-split"

/** Lo que ve un miembro del colegio: lo que le toca hacer, si algo le toca, y los procesos con documentos para él. */
export function QualityMemberView() {
    const school = useWorkspaceStore((s) => s.active?.name)
    const processes = useQualityProcesses(false)
    const [selectedId, setSelectedId] = useState<string>()
    const tree = useMemo(() => buildQualityTree(processes.data ?? []), [processes.data])
    const selected = processes.data?.find((p) => p.publicId === selectedId)

    return (
        <ListPageTemplate title="Documentos de la institución" description={school ? `Lo que ${school} comparte contigo, por proceso y en su versión vigente.` : undefined} maxWidth="7xl">
            <QualityPending />
            {processes.isError ? (
                <ErrorState description={getApiErrorMessage(processes.error)} onRetry={() => processes.refetch()} />
            ) : processes.isLoading ? (
                <Skeleton className="h-96 w-full rounded-lg" />
            ) : (
                <QualitySplit selectedId={selected?.publicId} tree={<QualityProcessTree nodes={tree} selectedId={selected?.publicId} onSelect={setSelectedId} />}>
                    {selected ? (
                        <section className="space-y-6 rounded-lg border border-border bg-card p-6">
                            <QualityProcessSummary process={selected} />
                            {selected.kind !== "Group" && <QualityProcessDocuments processId={selected.publicId} />}
                        </section>
                    ) : (
                        <EmptyState title="Elige un proceso" description="Aquí verás su objetivo, su responsable y sus documentos." />
                    )}
                </QualitySplit>
            )}
        </ListPageTemplate>
    )
}
