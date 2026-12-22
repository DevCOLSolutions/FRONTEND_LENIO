import { describe, expect, it } from "vitest"
import { hasPlanContent } from "./plan-content"

describe("hasPlanContent", () => {
    it("una hoja sin nada escrito no tiene contenido", () => {
        expect(hasPlanContent({})).toBe(false)
        expect(hasPlanContent({ a: null, b: "  ", tabla: JSON.stringify([["", ""]]) } as never)).toBe(false)
    })
    it("basta una celda o un campo", () => {
        expect(hasPlanContent({ tabla: JSON.stringify([["", "Guía"]]) } as never)).toBe(true)
        expect(hasPlanContent({ a: "texto" } as never)).toBe(true)
    })
})
