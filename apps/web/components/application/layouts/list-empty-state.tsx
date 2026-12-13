import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"

export interface ListEmptyStateProps {
    /** Ilustración o ícono grande que acompaña el mensaje. */
    illustration: React.ReactNode
    title: React.ReactNode
    description?: React.ReactNode
    /** Botón o acción principal. */
    action?: React.ReactNode
    className?: string
}

/** Estado vacío estándar de las páginas de listas: tarjeta punteada, mensaje cercano y una sola acción. */
export function ListEmptyState({ illustration, title, description, action, className }: ListEmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center",
                className
            )}
        >
            <div className="flex size-16 items-center justify-center text-5xl text-muted-foreground">{illustration}</div>
            <div className="space-y-1">
                <p className="font-heading text-lg font-medium text-foreground">{title}</p>
                {description && <p className="mx-auto max-w-md text-sm text-muted-foreground">{description}</p>}
            </div>
            {action}
        </div>
    )
}
