"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { EMOJI_CATEGORIES } from "@/lib/icon-catalog/emoji-catalog"
import { WORKSPACE_ICON_CATEGORIES } from "@/lib/icon-catalog/workspace-icon-catalog"

interface IconPickerProps {
    /** Las clases se identifican con emojis; los espacios, con íconos de línea. */
    kind: "class" | "workspace"
    value?: string | null
    onChange: (iconId: string) => void
    disabled?: boolean
    className?: string
}

interface PickerOption {
    id: string
    label: string
}

const CLASS_OPTIONS: PickerOption[] = EMOJI_CATEGORIES.flatMap((c) => c.items.map((i) => ({ id: i.id, label: `${c.label}` })))
const WORKSPACE_OPTIONS: PickerOption[] = WORKSPACE_ICON_CATEGORIES.flatMap((c) => c.items.map((i) => ({ id: i.id, label: i.label })))

/** Cuántas opciones se ven antes de pedir "Ver más". */
const VISIBLE_COUNT = 12

/** Selector de ícono: una sola fila de opciones, con "Ver más" para el resto. */
export function IconPicker({ kind, value, onChange, disabled, className }: IconPickerProps) {
    const [expanded, setExpanded] = useState(false)
    const options = kind === "class" ? CLASS_OPTIONS : WORKSPACE_OPTIONS
    const hiddenCount = Math.max(0, options.length - VISIBLE_COUNT)

    const visible = expanded ? options : options.slice(0, VISIBLE_COUNT)
    // Si lo elegido (o sugerido) está entre las opciones ocultas, se muestra igual para que no se pierda de vista.
    const selectedHidden = !expanded && value ? options.slice(VISIBLE_COUNT).find((o) => o.id === value) : undefined
    const shown = selectedHidden ? [...visible, selectedHidden] : visible

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex flex-wrap gap-1.5">
                {shown.map((option) => {
                    const isSelected = value === option.id
                    return (
                        <Button
                            key={option.id}
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={disabled}
                            onClick={() => onChange(option.id)}
                            title={option.label}
                            aria-label={option.label}
                            aria-pressed={isSelected}
                            className={cn(isSelected && "border-primary bg-primary/10 ring-1 ring-primary")}
                        >
                            <WorkspaceIcon iconId={option.id} size={18} />
                        </Button>
                    )
                })}
            </div>
            {hiddenCount > 0 && (
                <Button type="button" variant="ghost" size="sm" className="text-primary" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
                    {expanded ? "Ver menos" : "Ver más"}
                </Button>
            )}
        </div>
    )
}
