import type { ReactNode } from "react"

interface StepHeaderProps {
    title: string
    description?: ReactNode
}

/** Encabezado común de cada paso del asistente. */
export function StepHeader({ title, description }: StepHeaderProps) {
    return (
        <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
    )
}
