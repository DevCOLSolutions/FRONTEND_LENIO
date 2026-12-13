import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { resolveCollisions, calculateMinRowSpan, calculateMinColSpan } from "@/lib/builderTemplate/layout-collision"

export function computeLayout(
    root: TemplateNode,
    canvas: TemplateCanvas,
    priorityNodeId?: string
): TemplateNode {
    const clone = structuredClone(root)
    layoutNode(clone, canvas, priorityNodeId)
    return clone
}

function layoutNode(
    node: TemplateNode,
    canvas: TemplateCanvas,
    priorityNodeId?: string
): void {
    if (node.type !== "section" || !node.children || node.children.length === 0) {
        return
    }

    // 1. Procesar sub-secciones recursivamente PRIMERO (bottom-up),
    // para que tengan su rowSpan real calculado antes de resolver colisiones en este nivel
    for (const child of node.children) {
        if (child.type === "section" && child.children && child.children.length > 0) {
            layoutNode(child, canvas, priorityNodeId)
        }
    }

    // 2. Resolver colisiones en este nivel de sección respetando priorityNodeId
    const resolvedChildren = resolveCollisions(
        node.children,
        priorityNodeId,
        canvas.grid.columns
    )

    let maxChildBottomRow = 1

    for (const child of resolvedChildren) {
        // Asegurar altura y ancho mínimos calculados según tipo y contenido de texto
        const minRow = calculateMinRowSpan(child)
        if (!child.placement.rowSpan || child.placement.rowSpan < minRow) {
            child.placement.rowSpan = minRow
        }
        const minCol = calculateMinColSpan(child)
        if (!child.placement.colSpan || child.placement.colSpan < minCol) {
            child.placement.colSpan = minCol
        }

        const childEnd = (child.placement.row || 1) + (child.placement.rowSpan || 1) - 1
        if (childEnd > maxChildBottomRow) {
            maxChildBottomRow = childEnd
        }
    }

    node.children = resolvedChildren

    // La sección adapta su altura exactamente al contenido de sus hijos (auto-height)
    node.placement = {
        ...node.placement,
        rowSpan: Math.max(resolvedChildren.length > 0 ? 1 : 3, maxChildBottomRow),
    }
}