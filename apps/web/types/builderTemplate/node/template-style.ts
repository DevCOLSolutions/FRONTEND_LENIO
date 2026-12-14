export type TextAlign = "left" | "center" | "right" | "justify"
export type VerticalAlign = "top" | "middle" | "bottom"

export interface TemplateNodeStyle {
    fontSize?: number // pt
    fontFamily?: string // e.g. 'Times New Roman'
    bold?: boolean
    italic?: boolean
    underline?: boolean
    align?: TextAlign
    verticalAlign?: VerticalAlign
    /** Alto mínimo del bloque en mm; manda sobre el alto por defecto de su tipo. */
    minHeight?: number
    color?: string // hex
    backgroundColor?: string // hex
    padding?: number // mm
    margin?: number // mm
    borderTop?: TemplateNodeBorder
    borderRight?: TemplateNodeBorder
    borderBottom?: TemplateNodeBorder
    borderLeft?: TemplateNodeBorder

    borderRadius?: number // px
}

export interface TemplateNodeBorder {
    width: number // px
    color: string
    style?: "solid" | "dashed" | "dotted"
}

export const TEMPLATE_STYLE_DEFAULT: TemplateNodeStyle = {
    fontSize: 12,
    bold: false,
    italic: false,
    underline: false,
    align: "left",
}