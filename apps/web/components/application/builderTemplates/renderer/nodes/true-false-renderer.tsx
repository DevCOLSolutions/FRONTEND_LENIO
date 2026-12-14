import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { TrueFalseNode } from "@/types/builderTemplate/template-node"
import { useQuestionNumber } from "../numbering-context"
import { useFill } from "../fill-context"

interface TrueFalseRendererProps {
    node: TrueFalseNode
}

const ANSWERS = [
    { value: "verdadero", label: "Verdadero" },
    { value: "falso", label: "Falso" },
] as const

/** Afirmación para marcar como verdadera o falsa. */
export default function TrueFalseRenderer({ node }: TrueFalseRendererProps) {
    const { label, obligatorio } = node.props
    const fill = useFill()
    const number = useQuestionNumber(node.id)
    const editable = Boolean(fill) && !fill?.readOnly
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const answer = fill ? String(fill.values[node.id] ?? "") : ""

    return (
        <div className="flex h-full flex-col gap-1.5 px-2.5 py-1 pb-2" style={{ fontSize: fontSizeCss(fontSize) }}>
            <p className="font-medium leading-snug text-foreground/80">
                {number !== undefined && <span className="mr-1.5 font-semibold text-foreground">{number}.</span>}
                {label || <span className="italic text-muted-foreground/40">Afirmación sin texto</span>}
                {obligatorio && <span className="ml-0.5 text-destructive">*</span>}
            </p>
            <div className="flex gap-4">
                {ANSWERS.map((option) => (
                    <label key={option.value} className={`flex items-center gap-2 ${editable ? "cursor-pointer" : ""}`}>
                        <input
                            type="radio"
                            name={`fill-${node.id}`}
                            disabled={!editable}
                            checked={answer === option.value}
                            onChange={() => editable && fill?.setValue(node.id, option.value)}
                            className="size-4 accent-primary"
                        />
                        <span className="text-foreground/80">{option.label}</span>
                    </label>
                ))}
            </div>
        </div>
    )
}
