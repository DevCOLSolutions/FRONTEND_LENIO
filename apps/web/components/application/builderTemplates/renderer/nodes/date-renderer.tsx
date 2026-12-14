import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { DateNode } from "@/types/builderTemplate/template-node"
import FieldLabel from "./shared/field-label"
import { CalendarDays } from "lucide-react"
import { useFill } from "../fill-context"

interface DateRendererProps {
    node: DateNode
}

export default function DateRenderer({ node }: DateRendererProps) {
    const { label, obligatorio, fechaPorDefecto } = node.props
    const fill = useFill()
    const editable = Boolean(fill) && !fill?.readOnly
    const rowSpan = node.placement?.rowSpan ?? 2
    const colSpan = node.placement?.colSpan ?? 3
    const isCompact = rowSpan <= 2
    const isNarrow = colSpan <= 2
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE

    return (
        <div
            className={`flex flex-col w-full h-full justify-center min-h-0 ${
                isCompact ? "px-2 py-0.5 pb-1 gap-0.5" : "px-2.5 py-1 pb-2.5 gap-1"
            }`}
        >
            {label && <FieldLabel label={label} obligatorio={obligatorio} compact={isCompact} fontSize={fontSize} />}
            {fill ? (
                <input
                    type="date"
                    readOnly={!editable}
                    value={String(fill.values[node.id] ?? fechaPorDefecto ?? "")}
                    onChange={editable ? (e) => fill.setValue(node.id, e.target.value) : undefined}
                    style={{ fontSize: fontSizeCss(fontSize) }}
                    className={`w-full border border-slate-300 bg-slate-50/50 text-slate-700 shadow-2xs focus:border-primary focus:bg-white focus:outline-none ${
                        isCompact ? "h-6 px-1.5 rounded" : "h-8 px-2.5 rounded-md"
                    }`}
                />
            ) : (
                <div
                    style={{ fontSize: fontSizeCss(fontSize) }}
                    className={`flex items-center border border-slate-300 bg-slate-50/50 text-slate-700 shadow-2xs w-full ${
                        isCompact
                            ? "h-6 px-1.5 gap-1 rounded"
                            : "h-8 px-2.5 gap-1.5 rounded-md"
                    }`}
                >
                    <CalendarDays className={`${isCompact ? "size-3" : "size-3.5"} text-slate-400 shrink-0`} />
                    <span className="truncate">{fechaPorDefecto ?? (isNarrow ? "dd/mm" : "dd/mm/aaaa")}</span>
                </div>
            )}
        </div>
    )
}
