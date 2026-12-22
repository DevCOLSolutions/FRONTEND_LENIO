import { formatDateTime } from "@/lib/dateFormat"
import type { HistoryEntry } from "@/lib/student-history"

const movementTitle = { Withdrawn: "Retirado de la clase", Reactivated: "Volvió a la clase", Transferred: "Trasladado" }

/** Qué pasó, cuándo, quién lo hizo y por qué. En los traslados, además, lo que traía. */
export function StudentHistory({ entries }: { entries: HistoryEntry[] }) {
    return (
        <ul className="divide-y divide-border">
            {entries.map((entry) => {
                const transfer = "transfer" in entry ? entry.transfer : null
                const movement = "movement" in entry ? entry.movement : null
                const by = transfer ? transfer.transferredByName : movement?.performedByName
                const reason = transfer ? transfer.reason : movement?.reason
                return (
                    <li key={entry.id} className="space-y-2 py-3 text-sm">
                        <div>
                            <p className="font-medium">
                                {transfer ? `De ${transfer.sourceClassName} a ${transfer.targetClassName}` : movementTitle[movement!.type]}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {[formatDateTime(entry.at), by ? `por ${by}` : null].filter(Boolean).join(" · ")}
                            </p>
                        </div>
                        {reason && <p className="break-words text-muted-foreground">{reason}</p>}
                        {transfer?.sourceAttendancePercentage != null && (
                            <p className="text-xs text-muted-foreground">Traía {Math.round(transfer.sourceAttendancePercentage)}% de asistencia</p>
                        )}
                        {transfer?.periodGrades.map((g) => (
                            <div key={g.periodNumber} className="flex items-center justify-between gap-4">
                                <span className="truncate text-muted-foreground">{g.sourcePeriodName}</span>
                                <span className="flex shrink-0 items-center gap-2">
                                    <span className="tabular-nums">
                                        {g.finalScore != null ? g.finalScore.toFixed(g.sourceDecimalPlaces) : "—"}
                                        <span className="text-xs text-muted-foreground"> (de {g.sourceMinGrade} a {g.sourceMaxGrade})</span>
                                    </span>
                                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                        {g.countsTowardAnnual ? "Cuenta" : "Referencia"}
                                    </span>
                                </span>
                            </div>
                        ))}
                    </li>
                )
            })}
        </ul>
    )
}
