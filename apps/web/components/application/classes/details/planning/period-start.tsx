import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

export interface PlanningPeriod {
    id: string
    name: string
    isClosed?: boolean
}

interface PeriodStartProps {
    periods: PlanningPeriod[]
    /** Periodos que ya tienen planeación. */
    startedIds: Set<string>
    pendingId?: string | null
    /** Sin formato elegido no se puede comenzar. */
    canStart: boolean
    onStart: (period: PlanningPeriod) => void
    onOpen: (period: PlanningPeriod) => void
}

/** Periodos que no están en curso: cada uno se comienza (o se abre) cuando el docente quiera. */
export function PeriodStart({ periods, startedIds, pendingId, canStart, onStart, onOpen }: PeriodStartProps) {
    return (
        <ul className="mx-auto w-full max-w-xl divide-y divide-border rounded-lg border border-border bg-card">
            {periods.map((period) => {
                const started = startedIds.has(period.id)
                return (
                    <li key={period.id} className="flex items-center gap-3 px-4 py-3">
                        {/* eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio */}
                        <img src="/iconos-lenio/planeador.png" alt="" aria-hidden="true" className="size-10 shrink-0 object-contain" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{period.name}</span>
                        {started ? (
                            <Button variant="outline" className="h-10 text-sm" onClick={() => onOpen(period)}>
                                Abrir
                            </Button>
                        ) : period.isClosed ? (
                            <span className="text-xs text-muted-foreground">Cerrado sin planeación</span>
                        ) : (
                            <Button className="h-10 text-sm" disabled={!canStart || Boolean(pendingId)} onClick={() => onStart(period)}>
                                {pendingId === period.id && <Loader2 className="size-4 animate-spin" />}
                                Comenzar
                            </Button>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}
