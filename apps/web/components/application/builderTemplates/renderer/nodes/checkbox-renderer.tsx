import { CheckboxNode } from "@/types/builderTemplate/template-node"

interface CheckboxRendererProps {
    node: CheckboxNode
}

export default function CheckboxRenderer({ node }: CheckboxRendererProps) {
    const { label, obligatorio, marcadoPorDefecto } = node.props

    return (
        <div className="flex items-center gap-2 h-full px-2.5 py-1 pb-2">
            <input
                type="checkbox"
                disabled
                checked={marcadoPorDefecto ?? false}
                readOnly
                className="size-4 rounded border-slate-300 cursor-not-allowed"
            />
            <label className="text-xs text-foreground/80 font-medium">
                {label || <span className="text-muted-foreground/40 italic">Casilla sin etiqueta</span>}
                {obligatorio && <span className="text-destructive ml-0.5">*</span>}
            </label>
        </div>
    )
}