import { describe, expect, it } from "vitest"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import type { ChoiceNode, ClozeNode, TrueFalseNode } from "@/types/builderTemplate/template-node"
import { countBlanks, hasAnswerKey, isAnswerCorrect, normalizeAnswer } from "./answer-key"

const choice = (props: Partial<ChoiceNode["props"]>) => {
    const node = createNode("choice") as ChoiceNode
    return { ...node, props: { ...node.props, opciones: [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }], ...props } } as ChoiceNode
}

describe("clave de respuestas", () => {
    it("normaliza tildes, mayúsculas y espacios", () => {
        expect(normalizeAnswer("  BogOTÁ  ")).toBe("bogota")
        expect(normalizeAnswer("río   Magdalena")).toBe("rio magdalena")
    })

    it("cuenta los espacios en blanco", () => {
        expect(countBlanks("La capital es ___ y el río es ___.")).toBe(2)
        expect(countBlanks("Sin espacios")).toBe(0)
    })

    it("no califica preguntas sin clave", () => {
        const node = choice({})
        expect(hasAnswerKey(node)).toBe(false)
        expect(isAnswerCorrect(node, "a")).toBeNull()
    })

    it("califica selección única", () => {
        const node = choice({ correctas: ["b"] })
        expect(isAnswerCorrect(node, "b")).toBe(true)
        expect(isAnswerCorrect(node, "a")).toBe(false)
        expect(isAnswerCorrect(node, undefined)).toBe(false)
    })

    it("califica selección múltiple sin importar el orden", () => {
        const node = choice({ multiple: true, correctas: ["a", "c"] })
        expect(isAnswerCorrect(node, JSON.stringify(["c", "a"]))).toBe(true)
        expect(isAnswerCorrect(node, JSON.stringify(["a"]))).toBe(false)
        expect(isAnswerCorrect(node, JSON.stringify(["a", "b", "c"]))).toBe(false)
    })

    it("califica verdadero o falso, incluida la clave falsa", () => {
        const node = createNode("trueFalse") as TrueFalseNode
        const falsa = { ...node, props: { ...node.props, correcta: false } } as TrueFalseNode
        const verdadera = { ...node, props: { ...node.props, correcta: true } } as TrueFalseNode
        expect(isAnswerCorrect(falsa, "falso")).toBe(true)
        expect(isAnswerCorrect(falsa, "verdadero")).toBe(false)
        expect(isAnswerCorrect(verdadera, "verdadero")).toBe(true)
    })

    it("califica espacios en blanco e ignora los que no tienen clave", () => {
        const node = createNode("cloze") as ClozeNode
        const cloze = { ...node, props: { ...node.props, texto: "___ y ___", respuestas: ["Bogotá", ""] } } as ClozeNode
        expect(isAnswerCorrect(cloze, JSON.stringify(["bogota", "lo que sea"]))).toBe(true)
        expect(isAnswerCorrect(cloze, JSON.stringify(["Cali", ""]))).toBe(false)
    })
})
