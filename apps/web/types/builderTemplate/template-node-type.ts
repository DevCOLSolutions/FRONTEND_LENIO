export const TEMPLATE_NODE_TYPES = [
    "section",
    "text",
    "title",
    "subtitle",
    "divider",
    "spacer",
    "image",
    "table",
    "input",
    "textarea",
    "checkbox",
    "date",
    "signature",
    "qr",
    "pageBreak",
    "codigoNumeracion",
    "choice",
    "trueFalse",
    "cloze",
    "lines",
    "callout",
    "notasPeriodo",
] as const

export type TemplateNodeType = typeof TEMPLATE_NODE_TYPES[number]

// Nodos que pueden tener children (contenedores)
export const CONTAINER_NODE_TYPES: TemplateNodeType[] = ["section"]

export function esContenedor(type: TemplateNodeType): boolean {
    return CONTAINER_NODE_TYPES.includes(type)
}