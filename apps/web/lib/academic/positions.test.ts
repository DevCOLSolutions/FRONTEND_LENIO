import { describe, expect, it } from "vitest"
import { positionsText } from "./positions"

describe("positionsText", () => {
    it("une los cargos en el mismo orden, sin importar cómo lleguen", () => {
        expect(positionsText(["Counselor", "Coordinator"])).toBe("Coordinación y Orientación")
    })

    it("queda vacío sin cargos", () => {
        expect(positionsText([])).toBe("")
        expect(positionsText(undefined)).toBe("")
    })
})
