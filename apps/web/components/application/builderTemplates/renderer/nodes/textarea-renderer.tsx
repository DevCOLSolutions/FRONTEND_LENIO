import { TextareaNode } from "@/types/builderTemplate/template-node"
import FieldLabel from "./shared/field-label"

interface TextareaRendererProps {
    node: TextareaNode
}
// nodes/textarea-renderer.tsx
export default function TextareaRenderer({ node }: TextareaRendererProps) {
    const { label, obligatorio, placeholder, valorInicial } = node.props
    const fontSize = node.style.fontSize ?? 12
    const align = node.style.align ?? "left"

    return (
        <div className="flex flex-col w-full h-full justify-start min-h-0 px-2.5 py-1 pb-2.5 gap-1">
            {label && <FieldLabel label={label} obligatorio={obligatorio} />}
            <textarea
                readOnly
                tabIndex={-1}
                value={valorInicial ?? ""}
                placeholder={placeholder}
                style={{
                    fontSize: `${fontSize}pt`,
                    textAlign: align,
                }}
                className="w-full border border-slate-300 rounded-md p-2 bg-slate-50/50 text-slate-700 placeholder:text-slate-400 text-xs shadow-2xs resize-none flex-1 min-h-0 pointer-events-none select-none"
            />
        </div>
    )
}