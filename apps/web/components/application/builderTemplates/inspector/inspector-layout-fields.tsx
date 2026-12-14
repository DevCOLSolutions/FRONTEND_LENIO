"use client"

import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import { FLOW_COLUMNS, cellsOf, locateLeaf } from "@/lib/builderTemplate/flow/flow-tree"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import { minHeightMm } from "../flow/flow-leaf"

interface InspectorLayoutFieldsProps {
    node: TemplateNode
}

/** Dónde queda el bloque: ancho de su columna y su alto mínimo. */
export default function InspectorLayoutFields({ node }: InspectorLayoutFieldsProps) {
    const root = useTemplateBuilderStore((s) => s.root)
    const cambiarAnchoColumna = useTemplateBuilderStore((s) => s.cambiarAnchoColumna)
    const confirmarCambio = useTemplateBuilderStore((s) => s.confirmarCambio)
    const actualizarStyleNodo = useTemplateBuilderStore((s) => s.actualizarStyleNodo)

    const location = root ? locateLeaf(root, node.id) : null
    const columns = location ? cellsOf(location.row).length : 1
    const span = location?.cell.placement.colSpan ?? FLOW_COLUMNS

    return (
        <div className="flex flex-col gap-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Tamaño</p>

            {location && (
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <Label className="text-sm">Ancho de la columna</Label>
                        <span className="text-xs text-muted-foreground">{span} de {FLOW_COLUMNS}</span>
                    </div>
                    <input
                        type="range"
                        min={1}
                        max={columns > 1 ? FLOW_COLUMNS - 1 : FLOW_COLUMNS}
                        value={span}
                        onChange={(e) => cambiarAnchoColumna(location.cell.id, Number(e.target.value))}
                        onPointerUp={confirmarCambio}
                        onKeyUp={confirmarCambio}
                        className="w-full accent-primary"
                    />
                </div>
            )}

            <div className="flex flex-col gap-1">
                    <Label className="text-sm">Alto mínimo (mm)</Label>
                    <Input
                        type="number"
                        min={GRID_ROW_HEIGHT_MM}
                        step={GRID_ROW_HEIGHT_MM}
                        value={minHeightMm(node) ?? ""}
                        placeholder="Automático"
                        onChange={(e) => {
                            const mm = Number(e.target.value)
                            actualizarStyleNodo(node.id, { minHeight: mm > 0 ? Math.max(GRID_ROW_HEIGHT_MM, mm) : undefined })
                        }}
                    />
            </div>
        </div>
    )
}
