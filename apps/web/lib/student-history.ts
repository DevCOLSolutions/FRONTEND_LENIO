import type { StudentMovement } from "@/hooks/classes/use-student-movements"
import type { StudentTransfer } from "@/hooks/classes/use-student-transfers"

export type HistoryEntry =
    | { id: string; at: string; transfer: StudentTransfer }
    | { id: string; at: string; movement: StudentMovement }

/**
 * Une lo que pasó con un estudiante, del más reciente al más antiguo. Los traslados salen de su propio historial
 * (trae las definitivas y también los de otras clases), así que de los movimientos solo entran retiros y reingresos.
 */
export function studentHistory(transfers: StudentTransfer[], movements: StudentMovement[]): HistoryEntry[] {
    return [
        ...transfers.map((transfer) => ({ id: transfer.transferId, at: transfer.transferredAtUtc, transfer })),
        ...movements
            .filter((m) => m.type !== "Transferred")
            .map((movement) => ({ id: movement.movementId, at: movement.occurredAtUtc, movement })),
    ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
}
