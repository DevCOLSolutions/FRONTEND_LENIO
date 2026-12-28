"use client"

import { useMemo } from "react"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useQualitySelection } from "@/hooks/quality/use-quality-selection"
import { getApiErrorMessage } from "@/lib/api/translator"
import { buildQualityTree } from "@/lib/quality"
import { useWorkspaceStore } from "@/store/workspace-store"
import { QualityPending } from "./quality-pending-page"
import { QualityProcessPanel } from "./quality-process-panel"
import { QualityProcessTree } from "./quality-process-tree"
import { QualitySplit } from "./quality-split"
import { QualityFinder } from "./search/quality-finder"

/** Lo que ve un miembro del colegio: lo que le toca hacer, si algo le toca, y los procesos con documentos para él. */
export function QualityMemberView() {
    const school = useWorkspaceStore((s) => s.active?.name)
    const processes = useQualityProcesses(false)
    const { processId: selectedId, tab, select, setTab } = useQualitySelection("documents")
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
                <QualityFinder onSelectProcess={select}>
                    <QualitySplit selectedId={selected?.publicId} tree={<QualityProcessTree nodes={tree} selectedId={selected?.publicId} onSelect={select} />}>
                        {selected ? (
                            <QualityProcessPanel key={selected.publicId} process={selected} tab={tab} onTabChange={setTab} onSelect={select} />
                        ) : (
                            <EmptyState title="Elige un proceso" description="Aquí verás sus documentos y su ficha." />
                        )}
                    </QualitySplit>
                </QualityFinder>
            )}
        </ListPageTemplate>
    )
}
