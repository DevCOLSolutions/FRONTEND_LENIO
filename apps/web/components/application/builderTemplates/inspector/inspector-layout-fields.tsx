"use client"

import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { NodePlacement } from "@/types/builderTemplate/node/node-placement"

interface InspectorPlacementFieldsProps {
    placement: Pick<NodePlacement, "colSpan" | "rowSpan">
    onChange: (placement: Partial<NodePlacement>) => void
}

export default function InspectorPlacementFields({ placement, onChange }: InspectorPlacementFieldsProps) {
    return (
        <div className="flex flex-col gap-3">
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                Tamaño
            </p>

            <div className="flex gap-2">
                <div className="flex flex-col gap-1 flex-1">
                    <Label className="text-xs">Ancho (cols)</Label>
                    <Input
                        type="number"
                        min={1}
                        max={12}
                        value={placement.colSpan}
                        onChange={(e) => {
                            const value = Math.min(12, Math.max(1, Number(e.target.value) || 1))
                            onChange({ colSpan: value })
                        }}
                        className=""
                    />
                </div>

                <div className="flex flex-col gap-1 flex-1">
                    <Label className="text-xs">Alto (filas)</Label>
                    <Input
                        type="number"
                        min={1}
                        value={placement.rowSpan ?? 1}
                        onChange={(e) => {
                            const value = Math.max(1, Number(e.target.value) || 1)
                            onChange({ rowSpan: value })
                        }}
                        className=""
                    />
                </div>
            </div>
        </div>
    )
}
