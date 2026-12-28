"use client"

import { useState } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Loader2, SearchX } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualitySearch } from "@/hooks/quality/use-quality-search"
import { usePreviewNode } from "@/hooks/repository/use-preview-node"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PROCESS_KIND_LABEL } from "@/lib/quality"
import { countLabel, placeName, SEARCH_MAX, SEARCH_PAGE, showsRecords, withReturn } from "@/lib/quality-search"
import type { QualitySearchFilters, QualitySearchProcess } from "@/types/quality-search"
import { QualityExternalRow } from "../external/quality-external-row"
import { QualityDocumentRow } from "../quality-document-row"
import { QualityRecordList } from "../records/quality-record-list"

interface ResultsProps {
    filters: QualitySearchFilters
    onSelectProcess: (publicId: string) => void
}

export function QualitySearchResults({ filters, onSelectProcess }: ResultsProps) {
    return (
        <div className="space-y-6">
            {filters.type !== "Record" && <FoundDocuments filters={filters} onSelectProcess={onSelectProcess} />}
            {showsRecords(filters) && (
                <section className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Registros</h2>
                    <QualityRecordList filters={{ processId: filters.processId ?? undefined, text: filters.text || undefined }} emptyText="Ningún registro coincide" />
                </section>
            )}
        </div>
    )
}

function FoundDocuments({ filters, onSelectProcess }: ResultsProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const query = useSearchParams().toString()
    // Una búsqueda distinta empieza otra vez por los primeros
    const searchKey = JSON.stringify(filters)
    const [more, setMore] = useState({ searchKey, take: SEARCH_PAGE })
    const take = more.searchKey === searchKey ? more.take : SEARCH_PAGE
    const search = useQualitySearch(filters, take)
    const preview = usePreviewNode()

    if (search.isError) return <ErrorState description={getApiErrorMessage(search.error)} onRetry={() => search.refetch()} />
    if (!search.data) return <Skeleton className="h-64 w-full rounded-lg" />
    const { processes, items, total } = search.data
    if (processes.length + total === 0 && !showsRecords(filters)) {
        return <EmptyState icon={<SearchX />} title="No encontramos nada" description="Buscamos por nombre, código y quién lo publica, no dentro de los archivos. Prueba con otra palabra o quita un filtro." />
    }
    const pageOf = (path: string) => withReturn(`/w/${nanoId}/quality/${path}`, query)

    return (
        <div className="space-y-6" aria-busy={search.isFetching}>
            {processes.length > 0 && <FoundProcesses processes={processes} onSelect={onSelectProcess} />}
            <section className="space-y-3">
                <h2 className="text-sm font-medium text-foreground" aria-live="polite">
                    {countLabel(total)}
                </h2>
                {items.length > 0 && (
                    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                        {items.map(({ document, external }) =>
                            document ? (
                                <li key={document.nodeId}>
                                    <QualityDocumentRow document={document} origin={placeName(document.processes)} href={pageOf(`documents/${document.nodeId}`)} onPreview={preview} />
                                </li>
                            ) : (
                                <li key={external.publicId}>
                                    <QualityExternalRow document={external} origin={placeName(external.processes)} href={pageOf(`external/${external.publicId}`)} />
                                </li>
                            )
                        )}
                    </ul>
                )}
                {items.length < total &&
                    (take < SEARCH_MAX ? (
                        <Button variant="outline" onClick={() => setMore({ searchKey, take: Math.min(take + 2 * SEARCH_PAGE, SEARCH_MAX) })} disabled={search.isFetching}>
                            {search.isFetching && <Loader2 className="size-4 animate-spin" />}
                            Mostrar más
                        </Button>
                    ) : (
                        <p className="text-sm text-muted-foreground">Mostramos los primeros {SEARCH_MAX}. Usa los filtros para encontrar los demás.</p>
                    ))}
            </section>
        </div>
    )
}

function FoundProcesses({ processes, onSelect }: { processes: QualitySearchProcess[]; onSelect: (publicId: string) => void }) {
    return (
        <section className="space-y-3">
            <h2 className="text-sm font-medium text-foreground">Procesos</h2>
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                {processes.map((process) => (
                    <li key={process.publicId}>
                        <button type="button" onClick={() => onSelect(process.publicId)} className="w-full cursor-pointer space-y-1 px-4 py-3 text-left hover:bg-muted/40">
                            <span className="block text-sm font-medium break-words text-foreground">{[process.code, process.name].filter(Boolean).join(" · ")}</span>
                            <span className="block text-xs break-words text-muted-foreground">
                                {[PROCESS_KIND_LABEL[process.kind], process.parentName && `en ${process.parentName}`].filter(Boolean).join(" ")}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    )
}
