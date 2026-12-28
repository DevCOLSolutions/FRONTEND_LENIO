import { Badge } from "@workspace/ui/components/badge"
import type { QualityRecord } from "@/types/quality-records"

/** Lo que hay que saber de un registro antes de abrirlo. */
export function QualityRecordBadges({ record }: { record: QualityRecord }) {
    if (!record.voided && !record.isReserved && !record.containsStudentData) return null
    return (
        <span className="flex flex-wrap gap-2">
            {record.voided && <Badge variant="secondary">Anulado</Badge>}
            {record.isReserved && <Badge variant="outline">Reservado</Badge>}
            {record.containsStudentData && <Badge variant="outline">Datos de estudiantes</Badge>}
        </span>
    )
}
