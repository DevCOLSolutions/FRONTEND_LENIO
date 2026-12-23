"use client"

import { Check, CircleHelp } from "lucide-react"
import { Input } from "@workspace/ui/components/input"
import { DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"

/** Piezas comunes de los modales de ejes, instrumentos y actividades */
export const nodeDialogClass = "flex flex-col gap-4 overflow-hidden rounded-2xl bg-popover"

export const nodeHelp = {
    eje: "Un eje es el gran criterio desde el que valoras el aprendizaje en el periodo. Cada uno pesa un porcentaje de la nota. Puede ser una dimensión (Saber, Hacer, Ser), una competencia, un desempeño o un solo eje que reúna todo.",
    instrumento: "Un instrumento agrupa actividades del mismo tipo dentro de un eje, como talleres, tareas, evaluaciones, proyectos o autoevaluación. Cada uno pesa un porcentaje del eje.",
}

/** `help` es una explicación larga: se muestra al pasar por el (?) junto al título */
export function NodeDialogHeader({ tag, title, help }: { tag: string; title: string; help?: string }) {
    return (
        <DialogHeader className="space-y-2 px-2 pt-2 text-left">
            <span className="w-fit max-w-full truncate rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{tag}</span>
            <div className="flex items-center gap-2">
                <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">{title}</DialogTitle>
                {help && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button type="button" aria-label="¿Qué es?" className="shrink-0 rounded-full text-muted-foreground">
                                    <CircleHelp className="size-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs text-sm leading-relaxed">{help}</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </div>
            <DialogDescription className="sr-only">{help ?? title}</DialogDescription>
        </DialogHeader>
    )
}

export function ColorSwatches({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
    return (
        <div className="grid grid-cols-6 gap-2">
            {lenioPalette.map((color) => {
                const selected = color.hex.toLowerCase() === value.toLowerCase()
                return (
                    <button
                        key={color.id}
                        type="button"
                        aria-label={color.name}
                        aria-pressed={selected}
                        title={color.name}
                        onClick={() => onChange(color.hex)}
                        className={cn("flex size-8 items-center justify-center rounded-full", selected && "ring-2 ring-ring ring-offset-2 ring-offset-popover")}
                        style={{ backgroundColor: color.hex }}
                    >
                        {selected && <Check className="size-4" style={{ color: color.text }} />}
                    </button>
                )
            })}
        </div>
    )
}

/** Un punto de color que abre la paleta */
export function ColorDot({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <button type="button" aria-label="Cambiar color" title="Color" className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border">
                    <span className="size-4 rounded-full" style={{ backgroundColor: value }} />
                </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-3">
                <ColorSwatches value={value} onChange={onChange} />
            </PopoverContent>
        </Popover>
    )
}

export function PercentInput({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) {
    return (
        <div className="relative w-28 shrink-0">
            <Input type="number" min="1" max="100" step="any" value={value || ""} placeholder="0" onChange={(e) => onChange(Number(e.target.value))} aria-label={label} className="pr-7 text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">%</span>
        </div>
    )
}
