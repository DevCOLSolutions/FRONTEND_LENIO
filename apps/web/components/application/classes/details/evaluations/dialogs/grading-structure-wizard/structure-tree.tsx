import { round2, parseWeight } from "@/components/application/modals/new-class/periods-utils"
import { ActividadIcon, EjeIcon, InstrumentoIcon } from "../../evaluation-icons"
import type { DraftNode } from "./structure-utils"

/** Los ejes con sus porcentajes y lo que lleva cada uno, solo para leer. */
export function StructureTree({ axes }: { axes: DraftNode[] }) {
    return (
        <ul className="divide-y divide-border">
            {axes.map((axis) => (
                <li key={axis.id} className="space-y-2 py-3">
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <EjeIcon className="size-4 shrink-0" style={{ color: axis.colorHex }} />
                        <span className="min-w-0 flex-1 break-words text-foreground">{axis.name.trim()}</span>
                        <span className="text-foreground tabular-nums">{round2(parseWeight(axis.weight) ?? 0)} %</span>
                    </div>
                    {axis.children.length > 0 && (
                        <div className="pl-6">
                            <ReviewInstruments instruments={axis.children} />
                        </div>
                    )}
                </li>
            ))}
        </ul>
    )
}

/** Instrumentos con sus actividades, para la revisión */
export function ReviewInstruments({ instruments }: { instruments: DraftNode[] }) {
    return (
        <ul className="space-y-2">
            {instruments.map((instrument) => (
                <li key={instrument.id}>
                    <div className="flex items-center gap-2 text-sm">
                        <InstrumentoIcon className="size-4 shrink-0" style={{ color: instrument.colorHex }} />
                        <span className="min-w-0 flex-1 break-words text-foreground">{instrument.name.trim()}</span>
                        <span className="text-muted-foreground tabular-nums">{round2(parseWeight(instrument.weight) ?? 0)} %</span>
                    </div>
                    {instrument.children.length > 0 && (
                        <ul className="mt-1 space-y-0.5 pl-6">
                            {instrument.children.map((activity) => (
                                <li key={activity.id} className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <ActividadIcon className="size-3 shrink-0" />
                                    <span className="min-w-0 flex-1 break-words">{activity.name.trim()}</span>
                                    <span className="tabular-nums">{round2(parseWeight(activity.weight) ?? 0)} %</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ul>
    )
}
