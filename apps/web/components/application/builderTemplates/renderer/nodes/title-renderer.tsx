import { fontSizeCss } from "@/lib/builderTemplate/block-defaults"

import { TitleNode } from "@/types/builderTemplate/template-node"
import { useFill, resolveVariables } from "../fill-context"
import { useLeafEditing } from "../../flow/leaf-edit-context"
import InlineEditable from "../../flow/inline-editable"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TituloNivel } from "@/types/builderTemplate/node/template-node-props"

interface TitleRendererProps {
    node: TitleNode
}

const TAG_POR_NIVEL = { 1: "h1", 2: "h2", 3: "h3" } as const

const FONT_SIZE_POR_NIVEL: Record<TituloNivel, number> = { 1: 20, 2: 16, 3: 13 }

export default function TitleRenderer({ node }: TitleRendererProps) {
    const fill = useFill()
    const { editing, stop } = useLeafEditing()
    const actualizarPropsNodo = useTemplateBuilderStore((s) => s.actualizarPropsNodo)
    const Tag = TAG_POR_NIVEL[node.props.level]
    const fontSizeDefault = FONT_SIZE_POR_NIVEL[node.props.level]
    const fontSize = node.style.fontSize ?? fontSizeDefault

    const verticalAlignMap = {
        top: "flex-start",
        middle: "center",
        bottom: "flex-end",
    } as const

    const vertical = node.style.verticalAlign ?? node.props.verticalAlign ?? "top"
    const align = node.style.align ?? node.props.align ?? "left"

    return (
        <Tag
            style={{
                margin: 0,
                padding: 0,
                fontSize: fontSizeCss(fontSize),
                fontWeight: node.style.bold ? 700 : undefined,
                fontStyle: node.style.italic ? "italic" : undefined,
                textDecoration: node.style.underline ? "underline" : undefined,
                textAlign: align,
                color: node.style.color,
                height: "100%",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: verticalAlignMap[vertical],
            }}
        >
            {editing ? (
                <InlineEditable value={node.props.value} onChange={(value) => actualizarPropsNodo(node.id, { value })} onDone={stop} />
            ) : (fill ? resolveVariables(node.props.value, fill.variables) : node.props.value) || <span className="text-muted-foreground/40 italic">Título vacío</span>}
        </Tag>
    )
}