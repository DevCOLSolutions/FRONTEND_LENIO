import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { CheckboxNode } from "@/types/builderTemplate/template-node"
import { useFill } from "../fill-context"

interface CheckboxRendererProps {
    node: CheckboxNode
}

export default function CheckboxRenderer({ node }: CheckboxRendererProps) {
    const { label, obligatorio, marcadoPorDefecto } = node.props
    const fill = useFill()
    const editable = Boolean(fill) && !fill?.readOnly
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const checked = fill ? Boolean(fill.values[node.id] ?? marcadoPorDefecto ?? false) : (marcadoPorDefecto ?? false)

    return (
        <div className="flex items-center gap-2 h-full px-2.5 py-1 pb-2">
            <input
                type="checkbox"
                id={`fill-${node.id}`}
                disabled={!editable}
                checked={checked}
                onChange={editable ? (e) => fill?.setValue(node.id, e.target.checked) : undefined}
                readOnly={!editable}
                className={`size-4 rounded border-slate-300 ${editable ? "cursor-pointer" : "cursor-not-allowed"}`}
            />
            <label htmlFor={`fill-${node.id}`} style={{ fontSize: fontSizeCss(fontSize) }} className="text-foreground/80 font-medium">
                {label || <span className="text-muted-foreground/40 italic">Casilla sin etiqueta</span>}
                {obligatorio && <span className="text-destructive ml-0.5">*</span>}
            </label>
        </div>
    )
}
