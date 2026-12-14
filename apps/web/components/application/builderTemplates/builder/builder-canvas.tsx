"use client"

import { useEffect, useRef, useState } from "react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { MM_TO_PX, pageGeometry } from "@/lib/builderTemplate/flow/flow-page"
import FlowDocument from "../flow/flow-document"
import BlockQuickBar from "./block-quick-bar"

/** Espacio libre a cada lado de la hoja: deja sitio a las acciones de fila y al asa de arrastre. */
const GUTTER_PX = 72

interface BuilderCanvasProps {
    canvas: TemplateCanvas
}

export default function BuilderCanvas({ canvas }: BuilderCanvasProps) {
    const root = useTemplateBuilderStore((s) => s.root)
    const zoom = useTemplateBuilderStore((s) => s.zoom)
    const zoomMode = useTemplateBuilderStore((s) => s.zoomMode)
    const setFitZoom = useTemplateBuilderStore((s) => s.setFitZoom)
    const seleccionarNodo = useTemplateBuilderStore((s) => s.seleccionarNodo)

    const scrollRef = useRef<HTMLDivElement>(null)
    const documentRef = useRef<HTMLDivElement>(null)
    const [documentHeight, setDocumentHeight] = useState(0)

    const hasRoot = root !== null
    const geometry = pageGeometry(canvas)
    const pageWidthPx = geometry.widthMm * MM_TO_PX

    // En modo «ajustar», la hoja ocupa el ancho disponible aunque cambie el tamaño de la ventana o de los paneles.
    useEffect(() => {
        const el = scrollRef.current
        if (!el || !hasRoot || zoomMode !== "fit") return
        const fit = () => setFitZoom((el.clientWidth - GUTTER_PX * 2) / pageWidthPx)
        fit()
        const observer = new ResizeObserver(fit)
        observer.observe(el)
        return () => observer.disconnect()
    }, [hasRoot, zoomMode, pageWidthPx, setFitZoom])

    useEffect(() => {
        const el = documentRef.current
        if (!el || !hasRoot) return
        const measure = () => setDocumentHeight(el.offsetHeight)
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(el)
        return () => observer.disconnect()
    }, [hasRoot])

    if (!root) return null

    return (
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto bg-muted/40" onClick={() => seleccionarNodo(null)}>
            <div
                className="mx-auto"
                style={{ width: pageWidthPx * zoom + GUTTER_PX * 2, height: documentHeight * zoom + 96, paddingInline: GUTTER_PX, paddingBlock: 32 }}
            >
                <div style={{ width: pageWidthPx * zoom, height: documentHeight * zoom }}>
                    <div ref={documentRef} style={{ width: pageWidthPx, transform: `scale(${zoom})`, transformOrigin: "top left" }}>
                        <FlowDocument root={root} canvas={canvas} mode="edit" zoom={zoom} />
                    </div>
                </div>
            </div>
            <BlockQuickBar scrollRef={scrollRef} />
        </div>
    )
}
