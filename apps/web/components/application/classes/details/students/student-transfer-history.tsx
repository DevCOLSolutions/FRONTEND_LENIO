import { formatDateTime } from "@/lib/dateFormat"
import type { StudentTransfer } from "@/hooks/classes/use-student-transfers"

/** De dónde viene un estudiante: las definitivas y la asistencia que traía en cada traslado. */
export function StudentTransferHistory({ transfers }: { transfers: StudentTransfer[] }) {
    return (
        <ul className="divide-y divide-border">
            {transfers.map((t) => (
                <li key={t.transferId} className="space-y-2 py-3 text-sm">
                    <div>
                        <p className="font-medium">
                            De {t.sourceClassName} a {t.targetClassName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {[
                                formatDateTime(t.transferredAtUtc),
                                t.transferredByName ? `por ${t.transferredByName}` : null,
                                t.sourceAttendancePercentage != null ? `traía ${Math.round(t.sourceAttendancePercentage)}% de asistencia` : null,
                            ].filter(Boolean).join(" · ")}
                        </p>
                    </div>
                    {t.periodGrades.map((g) => (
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
            ))}
        </ul>
    )
}
