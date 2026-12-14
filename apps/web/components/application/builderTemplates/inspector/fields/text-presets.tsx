"use client"

import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { TEXT_PRESETS } from "@/lib/builderTemplate/flow/flow-text"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import type { TextNode } from "@/types/builderTemplate/template-node"

/** Estilos rápidos para un bloque de texto: lo que antes eran los bloques Título y Subtítulo. */
export default function TextPresets({ node }: { node: TextNode }) {
    const actualizarStyleNodo = useTemplateBuilderStore((s) => s.actualizarStyleNodo)

    return (
        <div className="flex flex-col gap-1.5">
            <Label className="text-sm">Estilo del texto</Label>
            <div className="grid grid-cols-3 gap-1.5">
                {TEXT_PRESETS.map((preset) => {
                    const active = (node.style.fontSize ?? 12) === preset.style.fontSize && Boolean(node.style.bold) === preset.style.bold
                    return (
                        <button
                            key={preset.id}
                            type="button"
                            onClick={() => actualizarStyleNodo(node.id, { ...preset.style })}
                            className={cn(
                                "h-8 rounded-md border text-xs font-medium transition-colors",
                                active ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"
                            )}
                        >
                            {preset.label}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
