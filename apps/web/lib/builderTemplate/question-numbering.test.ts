import { describe, expect, it } from "vitest"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import { computeQuestionNumbers } from "./question-numbering"
import { ensureFlowRoot } from "./flow/flow-migration"

const root = (children: TemplateNode[]): SectionNode => ensureFlowRoot(createNode("section", { children }))
const place = (node: TemplateNode, row: number): TemplateNode => ({ ...node, placement: { row, column: 1, colSpan: 12, rowSpan: 2 } }) as TemplateNode

describe("numeración de preguntas", () => {
    it("numera en orden las preguntas y salta el resto de bloques", () => {
        const a = place(createNode("choice"), 1)
        const text = place(createNode("text"), 3)
        const b = place(createNode("trueFalse"), 5)
        const c = place(createNode("cloze"), 7)
        const numbers = computeQuestionNumbers(root([a, text, b, c]).children as SectionNode[])
        expect(numbers).toEqual({ [a.id]: 1, [b.id]: 2, [c.id]: 3 })
    })

    it("no cuenta las preguntas con la numeración apagada", () => {
        const a = place(createNode("choice"), 1)
        const off = { ...place(createNode("trueFalse"), 3), props: { ...createNode("trueFalse").props, numerar: false } } as TemplateNode
        const c = place(createNode("cloze"), 5)
        const numbers = computeQuestionNumbers(root([a, off, c]).children as SectionNode[])
        expect(numbers[a.id]).toBe(1)
        expect(numbers[off.id]).toBeUndefined()
        expect(numbers[c.id]).toBe(2)
    })
})
