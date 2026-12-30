import { Button } from "@workspace/ui/components/button"
import type { WorkloadClass } from "@/lib/academic/workload"

export interface MissingClass {
    class: WorkloadClass
    hours: number
}

interface TimetableAdjustBarProps {
    missing: MissingClass[]
    /** La clase elegida para mover o ubicar. */
    picked: WorkloadClass | undefined
    /** Solo se quita una hora que ya está en el horario. */
    onRemove?: () => void
    onCancel: () => void
    onPickMissing: (classId: string) => void
}

/** Lo que falta por ubicar en el curso y qué hacer con la clase elegida. */
export function TimetableAdjustBar({ missing, picked, onRemove, onCancel, onPickMissing }: TimetableAdjustBarProps) {
    return (
        <div className="space-y-2">
            {missing.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Faltan por ubicar:</span>
                    {missing.map((m) => (
                        <Button
                            key={m.class.id}
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-pressed={picked?.id === m.class.id && !onRemove}
                            className="aria-pressed:border-primary aria-pressed:bg-primary/10"
                            onClick={() => onPickMissing(m.class.id)}
                        >
                            {m.class.subject} ({m.hours === 1 ? "1 hora" : `${m.hours} horas`})
                        </Button>
                    ))}
                </div>
            )}
            <div className="flex min-h-8 flex-wrap items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
                {picked ? (
                    <>
                        <span>
                            Elige dónde va <span className="font-medium text-foreground">{picked.subject}</span>.
                        </span>
                        {onRemove && (
                            <Button type="button" variant="outline" size="sm" onClick={onRemove}>
                                Quitar esta hora
                            </Button>
                        )}
                        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                            Cancelar
                        </Button>
                    </>
                ) : (
                    "Para mover una clase, elígela y luego elige su nuevo lugar."
                )}
            </div>
        </div>
    )
}
