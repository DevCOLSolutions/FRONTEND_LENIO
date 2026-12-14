import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { TextNode } from "@/types/builderTemplate/template-node"

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const TITLE_SIZE = { 1: 20, 2: 16, 3: 13 } as const
const SUBTITLE_SIZE = { 1: 16, 2: 13, 3: 11 } as const

/**
 * Título y subtítulo son un bloque de texto con otro estilo. Los formatos que aún los tienen se pasan a texto
 * conservando su apariencia (tamaño, negrita, color y alineación).
 */
export function toTextNode(node: TemplateNode): TemplateNode {
    if (node.type === "title") {
        const props = node.props
        return {
            ...node,
            type: "text",
            props: { value: escapeHtml(props.value), align: props.align, verticalAlign: props.verticalAlign },
            style: { ...node.style, fontSize: node.style.fontSize ?? TITLE_SIZE[props.level] },
        } as TextNode
    }
    if (node.type === "subtitle") {
        const props = node.props
        return {
            ...node,
            type: "text",
            props: { value: escapeHtml(props.value), align: props.align ?? "center", verticalAlign: props.verticalAlign },
            style: {
                ...node.style,
                fontSize: node.style.fontSize ?? SUBTITLE_SIZE[props.level ?? 2],
                color: node.style.color ?? "#64748b",
            },
        } as TextNode
    }
    return node
}

/** Estilos rápidos del bloque de texto: lo que antes eran los bloques Título y Subtítulo. */
export const TEXT_PRESETS = [
    { id: "title", label: "Título", style: { fontSize: 20, bold: true, color: undefined, align: "left" } },
    { id: "subtitle", label: "Subtítulo", style: { fontSize: 16, bold: false, color: "#64748b", align: "center" } },
    { id: "paragraph", label: "Párrafo", style: { fontSize: 12, bold: false, color: undefined, align: "left" } },
] as const
