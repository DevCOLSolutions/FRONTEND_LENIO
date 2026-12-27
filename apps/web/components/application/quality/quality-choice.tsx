import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export interface QualityChoiceOption<T extends string> {
    value: T
    title: string
    description: string
    /** Lo que pasa al elegirla, a la derecha. */
    detail?: string
}

interface ChoiceProps<T extends string> {
    label: string
    value: T | undefined
    options: QualityChoiceOption<T>[]
    onChange: (value: T) => void
}

/** Una pregunta con pocas respuestas, cada una explicada. */
export function QualityChoice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
    return (
        <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">{label}</p>
            <div role="radiogroup" aria-label={label} className="space-y-2">
                {options.map((option) => (
                    <Button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={value === option.value}
                        variant="outline"
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "h-auto w-full justify-between gap-4 px-4 py-3 text-left whitespace-normal",
                            value === option.value && "border-primary bg-accent"
                        )}
                    >
                        <span className="min-w-0 space-y-0.5">
                            <span className="block text-sm font-medium break-words">{option.title}</span>
                            <span className="block text-xs font-normal break-words text-muted-foreground">{option.description}</span>
                        </span>
                        {option.detail && <span className="shrink-0 text-sm font-medium">{option.detail}</span>}
                    </Button>
                ))}
            </div>
        </div>
    )
}
