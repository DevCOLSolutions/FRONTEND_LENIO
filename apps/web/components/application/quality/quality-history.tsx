"use client"

import { useMemo } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualityHistory, useQualityProcesses } from "@/hooks/quality/use-quality"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import { CAPACITY_LABEL, historyDetails, historyTitle } from "@/lib/quality"
import type { QualityHistoryEntry } from "@/types/quality"

/** Qué es el texto que acompaña a cada acción. En las demás, el motivo. */
const REASON_LABEL: Partial<Record<QualityHistoryEntry["action"], string>> = { Submitted: "Qué cambió", Approved: "Soporte" }

/** Quién hizo qué, cuándo y por qué, de lo más reciente a lo más antiguo. */
export function QualityHistory({ processId }: { processId?: string }) {
    const history = useQualityHistory(processId)
    const { data: members = [] } = useWorkspaceMembers()
    const names = useMemo(() => new Map(members.map((m) => [m.userId, m.fullName || m.email])), [members])
    const { data: processes = [] } = useQualityProcesses(true)
    const processNames = useMemo(() => new Map(processes.map((p) => [p.publicId, p.name])), [processes])
    const processName = (id: string) => processNames.get(id)
    const nameOf = (userId: string) => names.get(userId)

    if (history.isLoading) return <Skeleton className="h-24 w-full rounded-lg" />
    if (history.isError) return <ErrorState description={getApiErrorMessage(history.error)} onRetry={() => history.refetch()} />

    const entries = history.data?.pages.flatMap((page) => page.items) ?? []
    if (entries.length === 0) return <p className="text-sm text-muted-foreground">Aún no tenemos cambios.</p>

    return (
        <div className="space-y-3">
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                {entries.map((entry) => (
                    <li key={entry.id} className="space-y-1 px-4 py-3">
                        <p className="text-sm font-medium break-words text-foreground">{historyTitle(entry, nameOf)}</p>
                        {historyDetails(entry, nameOf, processName).map((d) => (
                            <p key={d.label} className="text-xs break-words text-muted-foreground">
                                {d.label}: {d.before} → <span className="text-foreground">{d.after}</span>
                            </p>
                        ))}
                        {entry.reason && <p className="text-xs break-words text-foreground">{REASON_LABEL[entry.action] ?? "Motivo"}: {entry.reason}</p>}
                        <p className="text-xs text-muted-foreground">
                            {entry.actor.name} · {CAPACITY_LABEL[entry.actorCapacity]} · {formatDateTime(entry.occurredAtUtc)}
                        </p>
                    </li>
                ))}
            </ul>
            {history.hasNextPage && (
                <Button variant="outline" size="sm" onClick={() => history.fetchNextPage()} disabled={history.isFetchingNextPage}>
                    {history.isFetchingNextPage && <Loader2 className="size-4 animate-spin" />}
                    Ver más
                </Button>
            )}
        </div>
    )
}
