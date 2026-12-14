import { fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { NodePlacement } from "@/types/builderTemplate/node/node-placement"
import { TemplateNodeBorder, TemplateNodeStyle } from "@/types/builderTemplate/node/template-style"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import type { CSSProperties } from "react"

export const GRID_ROW_HEIGHT_MM = 5

export function placementToGridStyle(
    placement: NodePlacement
): CSSProperties {
    return {
        gridColumnStart: placement.column,
        gridRowStart: placement.row,
        gridColumnEnd: `span ${placement.colSpan}`,
        gridRowEnd: `span ${placement.rowSpan}`,
    }
}

export function nodeToGridStyle(node: TemplateNode): CSSProperties {
    if (node.type === "section") {
        const children = node.children || []
        const maxBottom = children.reduce((max: number, child: TemplateNode) => {
            const bottom = (child.placement?.row || 1) + (child.placement?.rowSpan || 1) - 1
            return Math.max(max, bottom)
        }, 0)
        const autoRowSpan = Math.max(children.length > 0 ? 1 : 3, maxBottom)
        return {
            gridColumnStart: node.placement.column,
            gridRowStart: node.placement.row,
            gridColumnEnd: `span ${node.placement.colSpan}`,
            gridRowEnd: `span ${autoRowSpan}`,
        }
    }
    return placementToGridStyle(node.placement)
}


export function hasCustomBorder(style?: TemplateNodeStyle): boolean {
    if (!style) return false
    return Boolean(
        (style.borderTop && style.borderTop.width > 0) ||
        (style.borderRight && style.borderRight.width > 0) ||
        (style.borderBottom && style.borderBottom.width > 0) ||
        (style.borderLeft && style.borderLeft.width > 0)
    )
}

function bordeACss(borde?: TemplateNodeBorder): string | undefined {
    if (!borde) return undefined
    if (borde.width === 0) return "none"
    return `${borde.width}px ${borde.style ?? "solid"} ${borde.color || "#000000"}`
}

export function nodeStyleToCss(style: TemplateNodeStyle): CSSProperties {
    return {
        fontFamily: style.fontFamily ? `'${style.fontFamily}', sans-serif` : undefined,
        fontSize: style.fontSize ? fontSizeCss(style.fontSize) : undefined,
        fontWeight: style.bold ? 700 : undefined,
        fontStyle: style.italic ? "italic" : undefined,
        textDecoration: style.underline ? "underline" : undefined,
        textAlign: style.align,
        color: style.color,
        backgroundColor: style.backgroundColor,
        padding: style.padding !== undefined ? `${style.padding}mm` : undefined,
        margin: style.margin !== undefined ? `${style.margin}mm` : undefined,
        borderTop: bordeACss(style.borderTop),
        borderRight: bordeACss(style.borderRight),
        borderBottom: bordeACss(style.borderBottom),
        borderLeft: bordeACss(style.borderLeft),
        borderRadius: style.borderRadius !== undefined ? `${style.borderRadius}px` : undefined,
    }
}