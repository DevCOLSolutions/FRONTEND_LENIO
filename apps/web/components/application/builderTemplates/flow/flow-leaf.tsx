"use client"

import { useDraggable } from "@dnd-kit/core"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { TextAlign } from "@/types/builderTemplate/node/template-style"
import { GRID_ROW_HEIGHT_MM, hasCustomBorder, nodeStyleToCss } from "@/lib/builderTemplate/template-node-css"
import { MM_TO_PX } from "@/lib/builderTemplate/flow/flow-page"
import { FLOW_COLUMNS, locateLeaf } from "@/lib/builderTemplate/flow/flow-tree"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import TemplateRenderer from "../renderer/template-renderer"
import { useDropEdge } from "./flow-drop-context"
import { LeafEditContext } from "./leaf-edit-context"

/** Tipos que ocupan un alto propio aunque estén vacíos (en el resto manda el contenido). */
/** Bloques cuyo texto se escribe directamente sobre el lienzo con doble clic. */
const INLINE_EDIT_TYPES = new Set<TemplateNode["type"]>(["title", "subtitle", "text"])

const MIN_HEIGHT_TYPES = new Set<TemplateNode["type"]>(["image", "qr", "signature", "textarea"])

export const hasMinHeight = (type: TemplateNode["type"]) => MIN_HEIGHT_TYPES.has(type)

/** Alto mínimo en mm: el que eligió el usuario o, en los tipos con espacio propio, el de su tamaño por defecto. */
export function minHeightMm(node: TemplateNode): number | undefined {
    if (node.style.minHeight) return node.style.minHeight
    return hasMinHeight(node.type) ? (node.placement.rowSpan || 1) * GRID_ROW_HEIGHT_MM : undefined
}

function leafLayout(node: TemplateNode) {
    const props = node.props as Record<string, unknown>
    const vertical = node.style.verticalAlign || props.verticalAlign || "top"
    const align = (node.style.align || props.align || "left") as TextAlign
    const min = minHeightMm(node)
    const bordered = hasCustomBorder(node.style)
    return {
        css: {
            ...nodeStyleToCss(node.style),
            minHeight: min ? `${min}mm` : undefined,
            justifyContent: vertical === "bottom" ? "flex-end" : vertical === "middle" ? "center" : "flex-start",
            textAlign: align,
        },
        bordered,
    }
}

/** El bloque tal como se imprime: sin ninguna interacción del editor. */
export function ViewLeaf({ node }: { node: TemplateNode }) {
    const { css, bordered } = leafLayout(node)
    return (
        <div style={css} className={cn("flex flex-col box-border", bordered ? "p-1.5 [&:not(:first-child)]:-mt-px" : "p-1")}>
            <TemplateRenderer node={node} />
        </div>
    )
}

const EDGE_CLASS = {
    above: "-top-px left-0 right-0 h-0.5",
    below: "-bottom-px left-0 right-0 h-0.5",
    left: "-left-px top-0 bottom-0 w-0.5",
    right: "-right-px top-0 bottom-0 w-0.5",
} as const

/** El bloque en el editor: se selecciona, se arrastra y muestra dónde caería lo que se arrastra encima. */
export function EditLeaf({ node }: { node: TemplateNode }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: node.id })
    const selected = useTemplateBuilderStore((s) => s.selectedNodeId === node.id)
    const seleccionarNodo = useTemplateBuilderStore((s) => s.seleccionarNodo)
    const dropEdge = useDropEdge(node.id)
    const { css, bordered } = leafLayout(node)

    const [editing, setEditing] = useState(false)
    const textual = INLINE_EDIT_TYPES.has(node.type)

    return (
        <div
            ref={setNodeRef}
            data-leaf-id={node.id}
            onClick={(e) => {
                e.stopPropagation()
                seleccionarNodo(node.id)
            }}
            onDoubleClick={(e) => {
                if (!textual) return
                e.stopPropagation()
                setEditing(true)
            }}
            className={cn(
                "group/leaf relative transition-shadow",
                bordered && "[&:not(:first-child)]:-mt-px",
                editing ? "cursor-text" : "cursor-pointer",
                isDragging && "opacity-30",
                selected ? "z-10 shadow-[inset_0_0_0_calc(2px/var(--flow-zoom,1))_var(--color-primary)]" : "hover:ring-1 hover:ring-inset hover:ring-primary/40"
            )}
            {...attributes}
            {...(editing ? {} : listeners)}
        >
            <LeafEditContext.Provider value={{ editing, stop: () => setEditing(false) }}>
                <div style={css} className={cn("flex flex-col box-border", bordered ? "p-1.5" : "p-1")}>
                    <TemplateRenderer node={node} />
                </div>
            </LeafEditContext.Provider>
            {dropEdge && <div className={cn("pointer-events-none absolute z-30 rounded-full bg-primary", EDGE_CLASS[dropEdge])} />}
            {selected && !isDragging && !editing && <ResizeHandle node={node} />}
        </div>
    )
}

/**
 * Manija en la esquina inferior derecha del bloque seleccionado: arrastrarla cambia ancho y alto a la vez.
 * El ancho mueve el borde de su columna (la vecina cede o recibe el espacio) y el alto fija el alto mínimo del bloque;
 * el resto del documento se reacomoda solo.
 */
function ResizeHandle({ node }: { node: TemplateNode }) {
    const cambiarAnchoColumna = useTemplateBuilderStore((s) => s.cambiarAnchoColumna)
    const actualizarStyleNodo = useTemplateBuilderStore((s) => s.actualizarStyleNodo)
    const confirmarCambio = useTemplateBuilderStore((s) => s.confirmarCambio)
    const zoom = useTemplateBuilderStore((s) => s.zoom)

    const start = (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault()
        e.stopPropagation()
        const target = e.currentTarget
        target.setPointerCapture(e.pointerId)
        const state = useTemplateBuilderStore.getState()
        const current = state.root ? locateLeaf(state.root, node.id) : null
        const leafEl = target.closest<HTMLElement>("[data-leaf-id]")
        const rowEl = leafEl?.closest<HTMLElement>("[data-row-id]")
        if (!current || !leafEl || !rowEl) return

        const startX = e.clientX
        const startY = e.clientY
        const startSpan = current.cell.placement.colSpan
        const startHeightMm = leafEl.getBoundingClientRect().height / zoom / MM_TO_PX
        const rowWidth = rowEl.getBoundingClientRect().width
        let lastSpan = startSpan
        let changed = false

        const onMove = (event: PointerEvent) => {
            const span = startSpan + Math.round(((event.clientX - startX) / rowWidth) * FLOW_COLUMNS)
            if (span !== lastSpan) {
                lastSpan = span
                cambiarAnchoColumna(current.cell.id, span)
                changed = true
            }
            // El alto solo se fija si se arrastra en vertical; mover de lado no debe quitarle al bloque su alto automático.
            if (Math.abs(event.clientY - startY) > 3) {
                const mm = Math.max(GRID_ROW_HEIGHT_MM, Math.round(startHeightMm + (event.clientY - startY) / zoom / MM_TO_PX))
                actualizarStyleNodo(node.id, { minHeight: mm }, { historial: false })
                changed = true
            }
        }
        const onUp = () => {
            target.removeEventListener("pointermove", onMove)
            target.removeEventListener("pointerup", onUp)
            if (changed) confirmarCambio()
        }
        target.addEventListener("pointermove", onMove)
        target.addEventListener("pointerup", onUp)
    }

    return (
        <div
            onPointerDown={start}
            title="Arrastrar para cambiar el tamaño"
            className="absolute bottom-px right-px z-30 flex size-4 cursor-nwse-resize touch-none items-end justify-end p-0.5 text-primary"
        >
            {/* Asa de esquina, como la de un cuadro de texto: dos rayas diagonales. */}
            <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M9 3 3 9M9 6.5 6.5 9" />
            </svg>
        </div>
    )
}
