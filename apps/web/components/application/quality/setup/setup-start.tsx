"use client"

import { ListChecks, PencilLine } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { cn } from "@workspace/ui/lib/utils"
import { getApiErrorMessage } from "@/lib/api/translator"

export type SetupStartValue = "suggested" | "blank"

const OPTIONS = [
    { value: "suggested", icon: ListChecks, title: "Con una estructura sugerida", description: "Procesos comunes en un colegio, para que quites, cambies o agregues." },
    { value: "blank", icon: PencilLine, title: "Desde cero", description: "Escribes tus propios macroprocesos y procesos." },
] as const

interface SetupStartProps {
    value: SetupStartValue
    onChange: (value: SetupStartValue) => void
    error: unknown
    onRetry: () => void
}

export function SetupStart({ value, onChange, error, onRetry }: SetupStartProps) {
    return (
        <div className="space-y-4">
            <div role="radiogroup" aria-label="Cómo empezar" className="grid gap-4 sm:grid-cols-2">
                {OPTIONS.map(({ value: option, icon: Icon, title, description }) => (
                    <Button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={value === option}
                        variant="outline"
                        onClick={() => onChange(option)}
                        className={cn(
                            "h-auto flex-col items-start justify-start gap-2 p-4 text-left whitespace-normal",
                            value === option && "border-primary bg-accent"
                        )}
                    >
                        <Icon className="size-5" />
                        <span className="text-sm font-medium">{title}</span>
                        <span className="text-xs font-normal text-muted-foreground">{description}</span>
                    </Button>
                ))}
            </div>
            {value === "suggested" && Boolean(error) && <ErrorState description={getApiErrorMessage(error)} onRetry={onRetry} />}
        </div>
    )
}
