import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { ChoiceNode } from "@/types/builderTemplate/template-node"
import { useQuestionNumber } from "../numbering-context"
import { useFill } from "../fill-context"
import { parseStringList } from "./shared/answer-values"

interface ChoiceRendererProps {
    node: ChoiceNode
}

/** Pregunta de selección: una respuesta (círculos) o varias (casillas). */
export default function ChoiceRenderer({ node }: ChoiceRendererProps) {
    const { label, obligatorio, opciones, multiple } = node.props
    const fill = useFill()
    const number = useQuestionNumber(node.id)
    const editable = Boolean(fill) && !fill?.readOnly
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const stored = fill?.values[node.id]
    const selected = multiple ? parseStringList(stored) : typeof stored === "string" && stored ? [stored] : []

    const toggle = (optionId: string) => {
        if (!fill || !editable) return
        if (!multiple) return fill.setValue(node.id, optionId)
        fill.setValue(
            node.id,
            JSON.stringify(selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId])
        )
    }

    return (
        <div className="flex h-full flex-col gap-1.5 px-2.5 py-1 pb-2" style={{ fontSize: fontSizeCss(fontSize) }}>
            <p className="font-medium leading-snug text-foreground/80">
                {number !== undefined && <span className="mr-1.5 font-semibold text-foreground">{number}.</span>}
                {label || <span className="italic text-muted-foreground/40">Pregunta sin enunciado</span>}
                {obligatorio && <span className="ml-0.5 text-destructive">*</span>}
            </p>
            <div className="flex flex-col gap-1">
                {opciones.map((option, index) => (
                    <label key={option.id} className={`flex items-start gap-2 ${editable ? "cursor-pointer" : ""}`}>
                        <input
                            type={multiple ? "checkbox" : "radio"}
                            name={`fill-${node.id}`}
                            disabled={!editable}
                            checked={selected.includes(option.id)}
                            onChange={() => toggle(option.id)}
                            className="mt-[0.2em] size-4 shrink-0 accent-primary"
                        />
                        <span className="leading-snug text-foreground/80">
                            <span className="mr-1 font-medium">{String.fromCharCode(97 + (index % 26))})</span>
                            {option.label || <span className="italic text-muted-foreground/40">Opción {index + 1}</span>}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    )
}
