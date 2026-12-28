"use client"

import { useState } from "react"
import { ChevronRight, Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualityRecords } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { recordAudienceNote, recordCountLabel } from "@/lib/quality-records"
import { RepoIcon } from "@/lib/repositorio-icons"
import type { QualityRecord, QualityRecordFilters } from "@/types/quality-records"
import { QualityRecordBadges } from "./quality-record-badges"
import { QualityRecordDialog } from "./quality-record-dialog"

interface ListProps {
    filters: QualityRecordFilters
    /** El proceso abierto: de los demás decimos el nombre. */
    processId?: string
    emptyText: string
}

/** Registros, del más reciente al más antiguo. Al elegir uno se abre con lo que la persona puede hacer. */
export function QualityRecordList({ filters, processId, emptyText }: ListProps) {
    const records = useQualityRecords(filters)
    const [openId, setOpenId] = useState<string | null>(null)

    if (records.isError) return <ErrorState description={getApiErrorMessage(records.error)} onRetry={() => records.refetch()} />
    if (!records.data) return <Skeleton className="h-16 w-full rounded-lg" />
    const items = records.data.pages.flatMap((page) => page.items)
    const total = records.data.pages[0]?.total ?? 0

    return (
        <div className="space-y-3">
            {total === 0 ? (
                <p className="text-sm text-muted-foreground">{emptyText}</p>
            ) : (
                <>
                    <p className="text-xs text-muted-foreground" aria-live="polite">{recordCountLabel(total)}</p>
                    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                        {items.map((record) => (
                            <li key={record.publicId}>
                                <RecordRow record={record} origin={record.processId === processId ? null : record.processName} onOpen={() => setOpenId(record.publicId)} />
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {records.hasNextPage && (
                <Button variant="outline" size="sm" onClick={() => records.fetchNextPage()} disabled={records.isFetchingNextPage}>
                    {records.isFetchingNextPage && <Loader2 className="size-4 animate-spin" />}
                    Mostrar más
                </Button>
            )}
            {openId && <QualityRecordDialog recordId={openId} onClose={() => setOpenId(null)} />}
        </div>
    )
}

function RecordRow({ record, origin, onOpen }: { record: QualityRecord; origin: string | null; onOpen: () => void }) {
    return (
        <button type="button" onClick={onOpen} className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-muted/40">
            <RepoIcon type="document" file={{ name: record.fileName ?? record.name, mimeType: record.mimeType ?? undefined, origin: record.isFilledForm ? "lenio" : undefined }} size={24} />
            <span className="min-w-0 flex-1 space-y-1">
                <span className="block text-sm font-medium break-words text-foreground">{record.name}</span>
                <QualityRecordBadges record={record} />
                <span className="block text-xs break-words text-muted-foreground">
                    {[record.type, formatDate(record.occurredOn), record.period, origin, record.addedBy.name, recordAudienceNote(record)].filter(Boolean).join(" · ")}
                </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </button>
    )
}
