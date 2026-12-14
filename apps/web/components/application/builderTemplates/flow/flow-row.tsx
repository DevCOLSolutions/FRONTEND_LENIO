"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@workspace/ui/lib/utils"
import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import { hasCustomBorder, nodeStyleToCss } from "@/lib/builderTemplate/template-node-css"
import { FLOW_COLUMNS, cellsOf } from "@/lib/builderTemplate/flow/flow-tree"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { EditLeaf, ViewLeaf } from "./flow-leaf"


interface FlowRowProps {
    row: SectionNode
    mode: "edit" | "view"
    /** Escala actual del lienzo, para convertir píxeles de pantalla en columnas al redimensionar. */
    zoom: number
    /** La fila va justo debajo de otra: sus bordes se funden con los de la anterior. */
    joinPrevious?: boolean
    onMeasure: (id: string, height: number) => void
}

export default function FlowRow({ row, mode, zoom, joinPrevious = false, onMeasure }: FlowRowProps) {
    const ref = useRef<HTMLDivElement>(null)
    const cells = cellsOf(row)

    useEffect(() => {
        const el = ref.current
        if (!el) return
        const report = () => onMeasure(row.id, el.offsetHeight)
        report()
        const observer = new ResizeObserver(report)
        observer.observe(el)
        return () => observer.disconnect()
    }, [row.id, onMeasure])

    const editing = mode === "edit"

    return (
        <div ref={ref} data-row-id={row.id} className="group/row relative" style={joinPrevious && cells.some((c) => c.children[0] && hasCustomBorder(c.children[0].style)) ? { marginTop: "-1px" } : undefined}>
            <div
                className="grid items-start"
                style={{
                    ...nodeStyleToCss(row.style),
                    gridTemplateColumns: `repeat(${FLOW_COLUMNS}, minmax(0, 1fr))`,
                }}
            >
                {cells.map((cell, index) => (
                    <div
                        key={cell.id}
                        className="relative flex min-w-0 flex-col"
                        style={{
                            gridColumn: `span ${cell.placement.colSpan}`,
                            ...nodeStyleToCss(cell.style),
                            // Dos columnas con borde comparten la línea que las separa.
                            marginLeft: index > 0 && cell.children[0] && hasCustomBorder(cell.children[0].style) ? "-1px" : undefined,
                        }}
                    >
                        {cell.children.map((leaf) =>
                            editing ? <EditLeaf key={leaf.id} node={leaf} /> : <ViewLeaf key={leaf.id} node={leaf} />
                        )}
                        {editing && index < cells.length - 1 && <ColumnResizer cellId={cell.id} zoom={zoom} rowRef={ref} />}
                    </div>
                ))}
            </div>
        </div>
    )
}

/** Asa en el borde derecho de una columna: arrastrarla reparte el ancho con la columna vecina. */
function ColumnResizer({ cellId, zoom, rowRef }: { cellId: string; zoom: number; rowRef: React.RefObject<HTMLDivElement | null> }) {
    const cambiarAnchoColumna = useTemplateBuilderStore((s) => s.cambiarAnchoColumna)
    const confirmarCambio = useTemplateBuilderStore((s) => s.confirmarCambio)
    const [dragging, setDragging] = useState(false)

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault()
        e.stopPropagation()
        const rowWidth = (rowRef.current?.clientWidth ?? 0) * zoom
        if (rowWidth <= 0) return
        const target = e.currentTarget
        target.setPointerCapture(e.pointerId)
        setDragging(true)

        const startX = e.clientX
        const state = useTemplateBuilderStore.getState()
        const startSpan = findSpan(state.root, cellId)
        let last = startSpan

        const onMove = (event: PointerEvent) => {
            const next = startSpan + Math.round(((event.clientX - startX) / rowWidth) * FLOW_COLUMNS)
            if (next !== last) {
                last = next
                cambiarAnchoColumna(cellId, next)
            }
        }
        const onUp = () => {
            target.removeEventListener("pointermove", onMove)
            target.removeEventListener("pointerup", onUp)
            setDragging(false)
            if (last !== startSpan) confirmarCambio()
        }
        target.addEventListener("pointermove", onMove)
        target.addEventListener("pointerup", onUp)
    }

    return (
        <div
            onPointerDown={onPointerDown}
            title="Arrastrar para cambiar el ancho"
            className={cn(
                "absolute -right-[1.4mm] top-0 z-20 h-full w-[0.8mm] min-w-1 cursor-col-resize touch-none rounded-full bg-primary/0 hover:bg-primary/60",
                dragging && "bg-primary"
            )}
        />
    )
}

function findSpan(root: TemplateNode | null, cellId: string): number {
    if (!root || root.type !== "section") return 1
    for (const row of root.children) {
        if (row.type !== "section") continue
        const cell = row.children.find((c) => c.id === cellId)
        if (cell) return cell.placement.colSpan
    }
    return 1
}
