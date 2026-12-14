import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { InputNode } from "@/types/builderTemplate/template-node"
import FieldLabel from "./shared/field-label"
import { useFill } from "../fill-context"

interface InputRendererProps {
    node: InputNode
}

export default function InputRenderer({ node }: InputRendererProps) {
    const { label, obligatorio, placeholder, valorInicial, soloLectura } = node.props
    const fill = useFill()
    const editable = Boolean(fill) && !soloLectura && !fill?.readOnly
    const value = fill ? String(fill.values[node.id] ?? valorInicial ?? "") : (valorInicial ?? "")
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const align = node.style.align ?? "left"
    const rowSpan = node.placement?.rowSpan ?? 2
    const isCompact = rowSpan <= 2

    return (
        <div
            className={`flex flex-col w-full h-full justify-center min-h-0 ${
                isCompact ? "px-2 py-0.5 pb-1 gap-0.5" : "px-2.5 py-1 pb-2.5 gap-1"
            }`}
        >
            {label && <FieldLabel label={label} obligatorio={obligatorio} compact={isCompact} fontSize={fontSize} />}
            <input
                type="text"
                readOnly={!editable}
                tabIndex={editable ? 0 : -1}
                value={value}
                onChange={editable ? (e) => fill?.setValue(node.id, e.target.value) : undefined}
                placeholder={placeholder}
                style={{
                    fontSize: fontSizeCss(fontSize),
                    textAlign: align,
                }}
                className={`w-full border border-slate-300 bg-slate-50/50 text-slate-700 placeholder:text-slate-400 shadow-2xs ${
                    editable ? "focus:border-primary focus:bg-white focus:outline-none" : "pointer-events-none select-none"
                } ${
                    isCompact
                        ? "h-6 px-2 py-0 leading-tight rounded"
                        : "h-8 px-2.5 py-1.5 rounded-md"
                }`}
            />
            {soloLectura && !isCompact && (
                <span className="text-[10px] text-muted-foreground/50 mt-0.5">Solo lectura</span>
            )}
        </div>
    )
}
