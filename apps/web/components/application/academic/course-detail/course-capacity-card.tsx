"use client"

interface CourseCapacityCardProps {
    enrolled: number
    capacity?: number | null
}

export function CourseCapacityCard({ enrolled, capacity }: CourseCapacityCardProps) {
    const hasCapacity = typeof capacity === "number" && capacity > 0
    const capacityPercent = hasCapacity ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0
    const availableSeats = hasCapacity ? Math.max(0, capacity - enrolled) : null

    return (
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <div className="pb-2 border-b border-border">
                <h4 className="text-sm font-medium text-foreground">Ocupación</h4>
            </div>

            <div className="space-y-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-2xl font-semibold tracking-tight text-foreground leading-none">
                            {enrolled}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                            estudiantes matriculados
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                            {hasCapacity ? capacity : "—"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {hasCapacity ? "cupos totales" : "sin cupo límite"}
                        </p>
                    </div>
                </div>

                {hasCapacity ? (
                    <div className="space-y-1.5">
                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full transition-all rounded-full bg-primary"
                                style={{ width: `${capacityPercent}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground font-mono">
                            <span>{capacityPercent}% ocupado</span>
                            <span>{availableSeats} libres</span>
                        </div>
                    </div>
                ) : (
                    <p className="text-xs text-muted-foreground">
                        Puedes configurar un cupo máximo desde Editar curso si deseas controlar la ocupación del salón.
                    </p>
                )}
            </div>
        </div>
    )
}
