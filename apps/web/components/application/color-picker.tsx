"use client"

import { lenioPalette } from "@/lib/palette"
import { cn } from "@workspace/ui/lib/utils"
import { Check } from "lucide-react"

interface ColorPickerProps {
    value: string
    onChange: (paletteId: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
    return (
        <div className="flex flex-wrap gap-2">
            {lenioPalette.map((color) => (
                <button
                    type="button"
                    key={color.id}
                    onClick={() => onChange(color.id)}
                    title={color.name}
                    className={cn(
                        "size-7 rounded-full transition-transform hover:scale-110 flex items-center justify-center",
                        value === color.id && "ring-2 ring-offset-2 ring-foreground"
                    )}
                    style={{ backgroundColor: color.hex }}
                >
                    {value === color.id && (
                        <Check
                            className="size-3.5"
                            style={{ color: color.text }}
                        />
                    )}
                </button>
            ))}
        </div>
    )
}