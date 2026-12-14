import { describe, expect, it } from "vitest"
import { paginate } from "./flow-paginate"

const row = (id: string, height: number, breakAfter = false) => ({ id, height, breakAfter })

describe("paginate", () => {
    it("deja todo en una hoja cuando cabe", () => {
        expect(paginate([row("a", 100), row("b", 100)], 300)).toEqual([["a", "b"]])
    })

    it("pasa completa a la siguiente hoja la fila que no cabe", () => {
        expect(paginate([row("a", 200), row("b", 200), row("c", 50)], 300)).toEqual([["a"], ["b", "c"]])
    })

    it("deja sola la fila más alta que la hoja", () => {
        expect(paginate([row("a", 500), row("b", 10)], 300)).toEqual([["a"], ["b"]])
    })

    it("respeta el salto de página", () => {
        expect(paginate([row("a", 10, true), row("b", 10)], 300)).toEqual([["a"], ["b"]])
    })

    it("no crea una hoja vacía por un salto al final", () => {
        expect(paginate([row("a", 10), row("b", 10, true)], 300)).toEqual([["a", "b"]])
    })

    it("con el documento vacío hay una hoja", () => {
        expect(paginate([], 300)).toEqual([[]])
    })
})
