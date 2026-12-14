import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { TextareaNode } from "@/types/builderTemplate/template-node"
import FieldLabel from "./shared/field-label"
import { useFill } from "../fill-context"

interface TextareaRendererProps {
    node: TextareaNode
}
// nodes/textarea-renderer.tsx
export default function TextareaRenderer({ node }: TextareaRendererProps) {
    const { label, obligatorio, placeholder, valorInicial } = node.props
    const fill = useFill()
    const editable = Boolean(fill) && !fill?.readOnly
    const value = fill ? String(fill.values[node.id] ?? valorInicial ?? "") : (valorInicial ?? "")
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const align = node.style.align ?? "left"

    return (
        <div className="flex flex-col w-full h-full justify-start min-h-0 px-2.5 py-1 pb-2.5 gap-1">
            {label && <FieldLabel label={label} obligatorio={obligatorio} fontSize={fontSize} />}
            <textarea
                readOnly={!editable}
                tabIndex={editable ? 0 : -1}
                value={value}
                onChange={editable ? (e) => fill?.setValue(node.id, e.target.value) : undefined}
                placeholder={placeholder}
                style={{
                    fontSize: fontSizeCss(fontSize),
                    textAlign: align,
                }}
                className={`w-full border border-slate-300 rounded-md p-2 bg-slate-50/50 text-slate-700 placeholder:text-slate-400 shadow-2xs resize-none flex-1 min-h-0 ${
                    editable ? "focus:border-primary focus:bg-white focus:outline-none" : "pointer-events-none select-none"
                }`}
            />
        </div>
    )
}
