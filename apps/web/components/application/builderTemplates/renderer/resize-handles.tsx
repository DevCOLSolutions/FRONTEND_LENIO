"use client"

import React, { useRef } from "react"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { calculateMinRowSpan, calculateMinColSpan } from "@/lib/builderTemplate/layout-collision"

interface ResizeHandlesProps {
  node: TemplateNode
  targetRef: React.RefObject<HTMLDivElement | null>
  totalColumns?: number
  isSelected?: boolean
}

export default function ResizeHandles({
  node,
  targetRef,
  totalColumns = 12,
  isSelected = false,
}: ResizeHandlesProps) {
  const actualizarPlacementNodo = useTemplateBuilderStore((s) => s.actualizarPlacementNodo)
  const zoom = useTemplateBuilderStore((s) => s.zoom)
  const isResizingRef = useRef(false)

  if (!isSelected) return null
  if (node.type === "section") return null

  const handlePointerDown = (
    e: React.PointerEvent,
    direction: "horizontal" | "vertical" | "both"
  ) => {
    e.stopPropagation()
    e.preventDefault()

    if (!targetRef.current) return
    isResizingRef.current = true

    const startX = e.clientX
    const startY = e.clientY
    const initialColSpan = node.placement.colSpan || 1
    const initialRowSpan = node.placement.rowSpan || 1
    const minRowSpan = calculateMinRowSpan(node)
    const minColSpan = calculateMinColSpan(node)

    const initialWidthPx = targetRef.current.offsetWidth
    const initialHeightPx = targetRef.current.offsetHeight
    const pxPerCol = Math.max(10, initialWidthPx / initialColSpan)
    const pxPerRow = Math.max(8, initialHeightPx / initialRowSpan)

    let lastColSpan = initialColSpan
    let lastRowSpan = initialRowSpan

    const handlePointerMove = (moveEvent: PointerEvent) => {
      if (!isResizingRef.current) return

      const deltaX = (moveEvent.clientX - startX) / (zoom || 1)
      const deltaY = (moveEvent.clientY - startY) / (zoom || 1)

      const deltaCols = Math.round(deltaX / pxPerCol)
      const deltaRows = Math.round(deltaY / pxPerRow)

      let updatedColSpan = initialColSpan
      let updatedRowSpan = initialRowSpan

      if (direction === "horizontal" || direction === "both") {
        const maxColSpan = Math.max(minColSpan, totalColumns - (node.placement.column || 1) + 1)
        updatedColSpan = Math.max(minColSpan, Math.min(maxColSpan, initialColSpan + deltaCols))
      }

      if (direction === "vertical" || direction === "both") {
        updatedRowSpan = Math.max(minRowSpan, initialRowSpan + deltaRows)
      }

      if (updatedColSpan !== lastColSpan || updatedRowSpan !== lastRowSpan) {
        lastColSpan = updatedColSpan
        lastRowSpan = updatedRowSpan
        actualizarPlacementNodo(node.id, {
          colSpan: updatedColSpan,
          rowSpan: updatedRowSpan,
        })
      }
    }

    const handlePointerUp = () => {
      isResizingRef.current = false
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
  }

  return (
    <>
      {/* Manija derecha discreta (ancho / colSpan) */}
      <div
        onPointerDown={(e) => handlePointerDown(e, "horizontal")}
        title="Redimensionar ancho (columnas)"
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-1.5 h-4 bg-white border border-primary/70 hover:border-primary hover:bg-primary/20 rounded-full transition-all cursor-ew-resize z-30 select-none shadow-2xs hover:scale-110"
      />

      {/* Manija inferior discreta (alto / rowSpan) */}
      <div
        onPointerDown={(e) => handlePointerDown(e, "vertical")}
        title="Redimensionar alto (filas)"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 h-1.5 w-4 bg-white border border-primary/70 hover:border-primary hover:bg-primary/20 rounded-full transition-all cursor-ns-resize z-30 select-none shadow-2xs hover:scale-110"
      />

      {/* Manija esquina inferior derecha discreta (ambos) */}
      <div
        onPointerDown={(e) => handlePointerDown(e, "both")}
        title="Redimensionar ancho y alto"
        className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 size-2 bg-white border border-primary rounded-[1.5px] transition-all cursor-nwse-resize z-30 select-none shadow-2xs hover:bg-primary hover:scale-125"
      />
    </>
  )
}
