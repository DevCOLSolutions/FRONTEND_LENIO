"use client"

import type { ElementType, ReactNode } from "react"
import { AlertCircle, CircleHelp } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"

interface FieldLabelProps {
    htmlFor?: string
    children: ReactNode
    required?: boolean
    optional?: boolean
    /** Explicación breve que se muestra al pasar el cursor por el ícono (?). */
    help?: ReactNode
}

/** Etiqueta del campo con su asterisco y, junto a él, un ícono (?) con la explicación. */
export function FieldLabel({ htmlFor, children, required, optional, help }: FieldLabelProps) {
    return (
        <div className="flex items-center gap-1.5">
            <Label htmlFor={htmlFor} className="text-sm font-medium">
                {children}
                {required && <span className="text-destructive"> *</span>}
                {optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
            </Label>
            {help && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label="¿Qué significa esto?" className="text-muted-foreground">
                            <CircleHelp className="size-3.5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-64 text-xs">
                        {help}
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    )
}

export function FieldError({ message }: { message?: string }) {
    if (!message) return null
    return (
        <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="size-3.5" />
            {message}
        </p>
    )
}

interface WizardCardProps {
    title: string
    subtitle?: string
    icon?: ElementType
    children: ReactNode
}

/** Tarjeta compacta que agrupa la información de un paso del asistente. */
export function WizardCard({ title, subtitle, icon: Icon, children }: WizardCardProps) {
    return (
        <section className="space-y-3 rounded-lg border border-border bg-card p-4">
            <div className="space-y-0.5 border-b border-border pb-2.5">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                    {Icon && <Icon className="size-4 text-muted-foreground" />}
                    {title}
                </h3>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
            {children}
        </section>
    )
}
