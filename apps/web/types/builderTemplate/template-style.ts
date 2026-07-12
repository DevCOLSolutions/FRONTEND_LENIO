export type TextAlign = "left" | "center" | "right" | "justify"

export interface TemplateNodeStyle {
    fontSize?: number // pt
    bold?: boolean
    italic?: boolean
    underline?: boolean
    align?: TextAlign
    color?: string // hex
    backgroundColor?: string // hex
    padding?: number // mm
    margin?: number // mm
    borderWidth?: number // px
    borderColor?: string // hex
    borderRadius?: number // px
}

export const TEMPLATE_STYLE_DEFAULT: TemplateNodeStyle = {
    fontSize: 12,
    bold: false,
    italic: false,
    underline: false,
    align: "left",
}