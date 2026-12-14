import { fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { useFill, resolveVariables } from "../fill-context"
import { useLeafEditing } from "../../flow/leaf-edit-context"
import InlineEditable from "../../flow/inline-editable"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { SubtitleNode } from "@/types/builderTemplate/template-node"
import { TituloNivel } from "@/types/builderTemplate/node/template-node-props"

interface SubtitleRendererProps {
  node: SubtitleNode
}

const TAG_POR_NIVEL = { 1: "h1", 2: "h2", 3: "h3" } as const
const FONT_SIZE_POR_NIVEL: Record<TituloNivel, number> = { 1: 16, 2: 13, 3: 11 }

export default function SubtitleRenderer({ node }: SubtitleRendererProps) {
    const fill = useFill()
    const { editing, stop } = useLeafEditing()
    const actualizarPropsNodo = useTemplateBuilderStore((s) => s.actualizarPropsNodo)
  const level = node.props.level ?? 2
  const Tag = TAG_POR_NIVEL[level]
  const fontSizeDefault = FONT_SIZE_POR_NIVEL[level]

  const verticalAlignMap = {
    top: "flex-start",
    middle: "center",
    bottom: "flex-end",
  } as const

  const vertical = node.style.verticalAlign ?? node.props.verticalAlign ?? "top"
  const align = node.style.align ?? node.props.align ?? "center"

  return (
    <Tag
      style={{
        margin: 0,
        padding: 0,
        fontSize: node.style.fontSize ? fontSizeCss(node.style.fontSize) : fontSizeCss(fontSizeDefault),
        fontWeight: node.style.bold ? 700 : 500,
        fontStyle: node.style.italic ? "italic" : undefined,
        textDecoration: node.style.underline ? "underline" : undefined,
        textAlign: align,
        color: node.style.color || "#64748b",
        lineHeight: 1.2,
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: verticalAlignMap[vertical],
      }}
    >
      {editing ? (
                <InlineEditable value={node.props.value} onChange={(value) => actualizarPropsNodo(node.id, { value })} onDone={stop} />
            ) : (fill ? resolveVariables(node.props.value, fill.variables) : node.props.value) || <span className="text-muted-foreground/40 italic">Subtítulo vacío</span>}
    </Tag>
  )
}