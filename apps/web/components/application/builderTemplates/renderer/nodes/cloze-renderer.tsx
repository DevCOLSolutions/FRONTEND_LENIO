import { Fragment } from "react"
import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { ClozeNode } from "@/types/builderTemplate/template-node"
import { resolveVariables, useFill } from "../fill-context"
import { useQuestionNumber } from "../numbering-context"
import { parseStringList } from "./shared/answer-values"

interface ClozeRendererProps {
    node: ClozeNode
}

/** Cada grupo de guiones bajos del texto es un espacio por completar. */
const BLANK = /_{3,}/g

export default function ClozeRenderer({ node }: ClozeRendererProps) {
    const { texto, obligatorio } = node.props
    const fill = useFill()
    const number = useQuestionNumber(node.id)
    const editable = Boolean(fill) && !fill?.readOnly
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const answers = parseStringList(fill?.values[node.id])
    const source = fill ? resolveVariables(texto, fill.variables) : texto
    const parts = source.split(BLANK)

    const setAnswer = (index: number, value: string) => {
        if (!fill || !editable) return
        const next = Array.from({ length: parts.length - 1 }, (_, i) => answers[i] ?? "")
        next[index] = value
        fill.setValue(node.id, JSON.stringify(next))
    }

    if (!texto.trim()) {
        return (
            <p className="px-2.5 py-1 italic text-muted-foreground/40" style={{ fontSize: fontSizeCss(fontSize) }}>
                Escribe el texto y marca cada espacio con ___
            </p>
        )
    }

    return (
        <p className="h-full whitespace-pre-wrap px-2.5 py-1 pb-2 leading-loose text-foreground/80" style={{ fontSize: fontSizeCss(fontSize) }}>
            {number !== undefined && <span className="mr-1.5 font-semibold text-foreground">{number}.</span>}
            {parts.map((part, index) => (
                <Fragment key={index}>
                    {part}
                    {index < parts.length - 1 && (
                        <input
                            type="text"
                            value={answers[index] ?? ""}
                            readOnly={!editable}
                            tabIndex={editable ? 0 : -1}
                            aria-label={`Espacio ${index + 1}`}
                            onChange={(e) => setAnswer(index, e.target.value)}
                            className={`mx-1 inline-block w-28 border-0 border-b border-foreground/50 bg-transparent px-1 text-center align-baseline outline-none ${
                                editable ? "focus:border-primary" : "pointer-events-none"
                            }`}
                        />
                    )}
                </Fragment>
            ))}
            {obligatorio && <span className="ml-0.5 text-destructive">*</span>}
        </p>
    )
}
