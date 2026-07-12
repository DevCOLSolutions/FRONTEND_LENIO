import { TemplateNodeLayout } from "@/types/builderTemplate/template-layout"
import { TemplateNodeStyle } from "@/types/builderTemplate/template-style"
import type { CSSProperties } from "react"

export function layoutToGridStyle(layout: TemplateNodeLayout): CSSProperties {
    const style: CSSProperties = {
        gridColumn: layout.colStart
            ? `${layout.colStart} / span ${layout.colSpan}`
            : `span ${layout.colSpan}`,
    }
    if (layout.rowSpan) {
        style.gridRow = `span ${layout.rowSpan}`
    }
    return style
}

export function nodeStyleToCss(style: TemplateNodeStyle): CSSProperties {
    return {
        fontSize: style.fontSize ? `${style.fontSize}pt` : undefined,
        fontWeight: style.bold ? 700 : undefined,
        fontStyle: style.italic ? "italic" : undefined,
        textDecoration: style.underline ? "underline" : undefined,
        textAlign: style.align,
        color: style.color,
        backgroundColor: style.backgroundColor,
        padding: style.padding ? `${style.padding}mm` : undefined,
        margin: style.margin ? `${style.margin}mm` : undefined,
        borderWidth: style.borderWidth ? `${style.borderWidth}px` : undefined,
        borderColor: style.borderColor,
        borderStyle: style.borderWidth ? "solid" : undefined,
        borderRadius: style.borderRadius ? `${style.borderRadius}px` : undefined,
    }
}