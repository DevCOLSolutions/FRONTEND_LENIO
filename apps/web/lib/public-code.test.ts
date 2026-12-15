import { describe, expect, it } from "vitest"
import { isPublicCode, normalizePublicCode } from "./public-code"

describe("código público", () => {
    it("normaliza espacios y mayúsculas", () => {
        expect(normalizePublicCode("  A3F9C21E5B ")).toBe("a3f9c21e5b")
    })

    it("acepta el código nuevo de 10 hex y el anterior de 12 caracteres", () => {
        expect(isPublicCode("a3f9c21e5b")).toBe(true)
        expect(isPublicCode("A3F9C21E5B")).toBe(true)
        expect(isPublicCode("rkpylfppupe2")).toBe(true)
    })

    it("acepta un código nuevo que parece un número y lo conserva como texto", () => {
        expect(isPublicCode("2026010112")).toBe(true)
        expect(normalizePublicCode("0000123456")).toBe("0000123456")
        expect(normalizePublicCode("12e4567890")).toBe("12e4567890")
    })

    it("rechaza formatos inválidos", () => {
        expect(isPublicCode("a3f9c21e")).toBe(false)
        expect(isPublicCode("a3f9c21e5g")).toBe(false)
        expect(isPublicCode("noexiste123")).toBe(false)
        expect(isPublicCode("")).toBe(false)
    })
})
