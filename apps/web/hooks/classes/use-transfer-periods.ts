import { useQueries } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { studentTransfersQuery } from "@/hooks/classes/use-student-transfers"
import type { BaseAcademicPeriod } from "@/lib/academic-periods"
import { transferPeriodName } from "@/lib/transfer-period"
import { useWorkspaceStore } from "@/store/workspace-store"

/** Para cada trasladado, el periodo en que salió de esta clase (la lista no lo trae, sale de su historial). */
export function useTransferPeriods(claseId: string, studentIds: string[], periods: BaseAcademicPeriod[]) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    const results = useQueries({
        queries: studentIds.map((id) => studentTransfersQuery(id, workspaceId)),
    })

    const names: Record<string, string> = {}
    studentIds.forEach((id, i) => {
        const transfer = results[i]?.data?.find((t) => t.sourceClassId === claseId)
        const name = transfer && transferPeriodName(periods, transfer.transferredAtUtc)
        if (name) names[id] = name
    })
    return names
}
