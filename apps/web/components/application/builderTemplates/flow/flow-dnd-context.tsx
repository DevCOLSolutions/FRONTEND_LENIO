"use client"

import { useRef, useState, type ReactNode } from "react"
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragMoveEvent,
    type DragStartEvent,
    type Modifier,
} from "@dnd-kit/core"
import { ImageIcon, LayoutGrid } from "lucide-react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import type { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import type { ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import type { GalleryImage } from "@/types/builderTemplate/image-gallery"
import type { DropTarget } from "@/lib/builderTemplate/flow/flow-tree"
import { encontrarNodo } from "@/lib/builderTemplate/template-tree"
import { FlowDropContext, createDropStore } from "./flow-drop-context"

/** Franja a cada lado de un bloque que sirve para soltar a su izquierda o derecha, como fracción de su ancho. */
const SIDE_ZONE = 0.22

/** Busca el bloque más cercano al puntero y decide por qué borde se insertaría lo que se suelta. */
function resolveTarget(x: number, y: number, draggedId: string | null): DropTarget | null {
    const canvas = document.querySelector("[data-flow-canvas]")
    if (!canvas) return null
    const pages = Array.from(canvas.querySelectorAll<HTMLElement>("[data-flow-page]"))
    const insidePage = pages.some((page) => {
        const r = page.getBoundingClientRect()
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    })
    if (!insidePage) return null

    const leaves = Array.from(canvas.querySelectorAll<HTMLElement>("[data-leaf-id]")).filter((el) => el.dataset.leafId !== draggedId)
    if (leaves.length === 0) return { kind: "end" }

    let best: { el: HTMLElement; rect: DOMRect; distance: number } | null = null
    for (const el of leaves) {
        const rect = el.getBoundingClientRect()
        const dx = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0
        const dy = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0
        const distance = Math.hypot(dx, dy * 1.5)
        if (!best || distance < best.distance) best = { el, rect, distance }
    }
    if (!best) return { kind: "end" }

    const { rect, el } = best
    const leafId = el.dataset.leafId!
    const lastRect = leaves[leaves.length - 1]!.getBoundingClientRect()
    if (y > lastRect.bottom + 12 && best.el === leaves[leaves.length - 1]) return { kind: "end" }

    const ratioX = (x - rect.left) / Math.max(1, rect.width)
    const insideX = x >= rect.left && x <= rect.right
    if (insideX && ratioX < SIDE_ZONE) return { kind: "leaf", leafId, edge: "left" }
    if (insideX && ratioX > 1 - SIDE_ZONE) return { kind: "leaf", leafId, edge: "right" }
    return { kind: "leaf", leafId, edge: y < rect.top + rect.height / 2 ? "above" : "below" }
}

/** Centra la ficha que se arrastra bajo el puntero, sin importar el tamaño del elemento del que salió. */
const centerOnPointer: Modifier = ({ transform, activatorEvent, draggingNodeRect, overlayNodeRect }) => {
    if (!(activatorEvent instanceof PointerEvent) || !draggingNodeRect || !overlayNodeRect) return transform
    return {
        ...transform,
        x: transform.x + activatorEvent.clientX - draggingNodeRect.left - overlayNodeRect.width / 2,
        y: transform.y + activatorEvent.clientY - draggingNodeRect.top - overlayNodeRect.height / 2,
    }
}

interface FlowDndContextProps {
    children: ReactNode
}

export default function FlowDndContext({ children }: FlowDndContextProps) {
    const root = useTemplateBuilderStore((s) => s.root)
    const insertarBloque = useTemplateBuilderStore((s) => s.insertarBloque)
    const insertarImagen = useTemplateBuilderStore((s) => s.insertarImagen)
    const insertarSubarbol = useTemplateBuilderStore((s) => s.insertarSubarbol)
    const moverBloque = useTemplateBuilderStore((s) => s.moverBloque)

    const [dropStore] = useState(createDropStore)
    const [activeId, setActiveId] = useState<string | null>(null)
    const frame = useRef<number | null>(null)
    const [paletteType, setPaletteType] = useState<TemplateNodeType | null>(null)
    const [libraryItem, setLibraryItem] = useState<ComponentLibraryItem | null>(null)
    const [galleryImage, setGalleryImage] = useState<GalleryImage | null>(null)

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

    // Avisa a la barra flotante y al resplandor para que se aparten mientras se arrastra.
    const announceDrag = (dragging: boolean) => {
        document.body.dataset.flowDragging = dragging ? "1" : ""
        window.dispatchEvent(new Event("flow-drag-change"))
    }

    const cancelFrame = () => {
        if (frame.current !== null) cancelAnimationFrame(frame.current)
        frame.current = null
    }

    const reset = () => {
        cancelFrame()
        announceDrag(false)
        dropStore.set(null)
        setActiveId(null)
        setPaletteType(null)
        setLibraryItem(null)
        setGalleryImage(null)
    }

    const handleDragStart = (event: DragStartEvent) => {
        announceDrag(true)
        const data = event.active.data.current
        if (data?.isPaletteItem) setPaletteType(data.tipo as TemplateNodeType)
        else if (data?.isLibraryItem) setLibraryItem(data.libraryItem as ComponentLibraryItem)
        else if (data?.isGalleryImage) setGalleryImage(data.image as GalleryImage)
        else setActiveId(String(event.active.id))
    }

    const handleDragMove = (event: DragMoveEvent) => {
        const origin = event.activatorEvent as PointerEvent
        const x = origin.clientX + event.delta.x
        const y = origin.clientY + event.delta.y
        const draggedId = paletteType || libraryItem || galleryImage ? null : String(event.active.id)
        // Una medición por cuadro como máximo: recorrer los bloques en cada movimiento del puntero hace que el arrastre vaya a tirones.
        cancelFrame()
        frame.current = requestAnimationFrame(() => dropStore.set(resolveTarget(x, y, draggedId)))
    }

    const handleDragEnd = (event: DragEndEvent) => {
        cancelFrame()
        const target = dropStore.get()
        const data = event.active.data.current
        if (target) {
            if (data?.isPaletteItem) insertarBloque(data.tipo as TemplateNodeType, target)
            else if (data?.isGalleryImage) insertarImagen(data.image as GalleryImage, target)
            else if (data?.isLibraryItem) insertarSubarbol((data.libraryItem as ComponentLibraryItem).rootNode, target)
            else moverBloque(String(event.active.id), target)
        }
        reset()
    }

    const definition = paletteType ? TEMPLATE_NODE_DEFINITIONS[paletteType] : null
    const PaletteIcon = definition?.icon
    const movedNode = activeId && root ? encontrarNodo(root, activeId) : null
    const MovedIcon = movedNode ? TEMPLATE_NODE_DEFINITIONS[movedNode.type].icon : null

    return (
        <FlowDropContext.Provider value={dropStore}>
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragMove={handleDragMove} onDragEnd={handleDragEnd} onDragCancel={reset}>
                {children}
                <DragOverlay dropAnimation={null} modifiers={[centerOnPointer]}>
                    {definition && PaletteIcon && <Chip icon={<PaletteIcon className="size-4" />} label={definition.displayName} />}
                    {galleryImage && <Chip icon={<ImageIcon className="size-4" />} label={galleryImage.nombre} />}
                    {libraryItem && <Chip icon={<LayoutGrid className="size-4" />} label={libraryItem.nombre} />}
                    {movedNode && MovedIcon && <Chip icon={<MovedIcon className="size-4" />} label={TEMPLATE_NODE_DEFINITIONS[movedNode.type].displayName} />}
                </DragOverlay>
            </DndContext>
        </FlowDropContext.Provider>
    )
}

function Chip({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <div className="pointer-events-none flex select-none items-center gap-2 rounded-lg border border-primary bg-background px-3 py-2 text-sm font-medium shadow-lg">
            <span className="text-primary">{icon}</span>
            {label}
        </div>
    )
}
